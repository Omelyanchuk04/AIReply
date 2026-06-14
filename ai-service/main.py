from fastapi import FastAPI
from pydantic import BaseModel
import httpx
import json
import re
import asyncio
from datetime import datetime

app = FastAPI(title="AI Prediction Service")
gpu_semaphore = asyncio.Semaphore(4)

# 🔥 ДОДАНО: user_id у модель даних, щоб приймати його з Node.js
class ChatContext(BaseModel):
    user_id: str = "default_user" 
    chat_history: list
    retrieved_context: str = "" 

@app.post("/predict")
async def get_prediction(data: ChatContext):
    messages_list = []
    for msg in data.chat_history[-10:]:
        sender_name = msg.get('senderName', 'Співрозмовник') if msg.get('sender') == 'them' else 'Я'
        time_str = msg.get('time', '')
        time_prefix = f"[{time_str}] " if time_str else ""
        messages_list.append(f"{time_prefix}{sender_name}: {msg.get('text')}")
        
    recent_messages = "\n".join(messages_list)
    
    # ЖОРСТКЕ ПРАВИЛО ДЛЯ ПАМ'ЯТІ
    memory_block = ""
    if data.retrieved_context:
        memory_block = f"\n[МИНУЛИЙ ДОСВІД]\nОсь мої минулі фрази: {data.retrieved_context}\nУВАГА: Використовуй їх ТІЛЬКИ якщо вони ідеально підходять по змісту до поточного діалогу. Якщо вони не в тему - повністю ігноруй їх!\n"
    
    current_time = datetime.now().strftime("%H:%M")
    time_block = f"\n[ПОТОЧНИЙ ЧАС]\nЗараз {current_time}.\n"

    # Строгий системний промпт
    system_prompt = f"""Ти — це я. Твоя єдина задача: придумати 5 варіантів моєї короткої, логічної відповіді на останнє повідомлення.
{time_block}{memory_block}
СУВОРІ ПРАВИЛА:
1. Відповідай ТІЛЬКИ на останнє повідомлення співрозмовника. Відповідь має бути 100% в тему розмови.
2. НІЯКОЇ МАЯЧНІ. Якщо минулий досвід не підходить, придумуй нові логічні фрази.
3. НІКОЛИ не повторюй повідомлення співрозмовника.
4. Відповіді мають бути дуже короткими (1-4 слова) + 1 емодзі.
5. Поверни ТІЛЬКИ JSON масив.

Приклад правильної відповіді на "молодець":
["Дякую! 😊", "Старався 🔥", "Ага, супер 😎", "Ну так 😅", "Тепер відпочивати 🛋️"]"""

    # 🔥 ФОРМУЄМО НАЗВУ ПЕРСОНАЛЬНОЇ МОДЕЛІ (наприклад, llama3.1-64abc123...)
    target_model = f"llama3.1-{data.user_id}"

    async with gpu_semaphore:
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                
                # 1. Спроба викликати персональну модель юзера (з LoRA адаптером)
                generate_payload = {
                    "model": target_model, 
                    "prompt": f"Історія чату:\n{recent_messages}\n\nЗгенеруй JSON масив з 5 моїх відповідей:",
                    "system": system_prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.4, 
                        "top_p": 0.9
                    }
                }
                
                response = await client.post('http://localhost:11434/api/generate', json=generate_payload)
                
                # 2. Якщо персональна модель не знайдена (користувач новий, ще не натренували)
                if response.status_code == 404:
                    print(f"⚠️ Персональна модель '{target_model}' не знайдена. Фолбек на базову llama3.1")
                    generate_payload["model"] = "llama3.1" # Повертаємось до базової
                    response = await client.post('http://localhost:11434/api/generate', json=generate_payload)

                response.raise_for_status() # Перевіряємо, чи немає інших помилок (наприклад 500)
                result = response.json()
            
            if 'error' in result:
                return {"suggestions": ["Дякую 👍", "Ок 👌", "Зрозумів 🤝", "Супер 🔥", "Цікаво 🤔"]}
            
            response_text = result.get('response', '')
            model_used = result.get('model', 'unknown')
            print(f"\n🤖 ШІ ({model_used}) відповів: {response_text}\n") 
            
            # Парсинг JSON
            raw_data = []
            match = re.search(r'\[.*\]', response_text, re.DOTALL)
            if match:
                json_str = match.group(0)
                try:
                    raw_data = json.loads(json_str)
                except json.JSONDecodeError as e:
                    pass
            
            suggestions = []
            if isinstance(raw_data, list):
                suggestions = raw_data
            elif isinstance(raw_data, dict):
                suggestions = raw_data.get("suggestions", list(raw_data.values()))
            
            # Очищення результатів
            clean_suggestions = []
            for s in suggestions[:5]:
                text = str(s).strip(" \n.{}[]\"'")
                text = re.sub(r'^(Варіант\s*\d*:?\s*|\d+\.\s*)', '', text, flags=re.IGNORECASE)
                if text:
                    clean_suggestions.append(text)
            
            # Додаємо запасні варіанти, якщо ШІ згенерував менше 5
            defaults = ["Добре 👍", "Ок 👌", "Зрозумів 🤝", "Супер 🔥", "Цікаво 🤔"]
            while len(clean_suggestions) < 5:
                clean_suggestions.append(defaults[len(clean_suggestions)])

            return {
                "suggestions": clean_suggestions[:5],
                "metrics": {
                    "prompt_eval_duration": result.get("prompt_eval_duration", 0),
                    "eval_count": result.get("eval_count", 0),
                    "eval_duration": result.get("eval_duration", 0)
                }
            }
            
        except Exception as e:
            print(f"❌ Помилка в Python сервісі: {e}")
            return {"suggestions": ["Добре 👍", "Ок 👌", "Зрозумів 🤝", "Супер 🔥", "Цікаво 🤔"]}