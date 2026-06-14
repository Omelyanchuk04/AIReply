import requests
import time
import re

API_URL = "http://127.0.0.1:8000/predict"

# Використовуємо нейтральні ключові слова для м'якого семантичного пошуку
DATASET = [
    {
        "chat_history": [{"sender": "them", "text": "Привіт! Ти сьогодні приєднаєшся до наради?"}],
        "keywords": ["так", "буду", "планую", "звісно", "приєднаюсь", "ні", "запізнюсь", "обов'язково"]
    },
    {
        "chat_history": [{"sender": "them", "text": "О котрій годині завтра зручно зідзвонитись?"}],
        "keywords": ["вранці", "після", "давай", "напишу", "будь-коли", "завтра", "ближче", "зручно"]
    },
    {
        "chat_history": [{"sender": "them", "text": "Ти вже подивився ті файли, що я скинув?"}],
        "keywords": ["так", "бачив", "переглянув", "ще", "ні", "читаю", "зараз", "подивлюсь", "в процесі"]
    },
    {
        "chat_history": [{"sender": "them", "text": "Скинеш мені посилання на матеріали?"}],
        "keywords": ["так", "зараз", "скину", "відправив", "лови", "секунду", "шукаю", "добре"]
    },
    {
        "chat_history": [{"sender": "them", "text": "Дуже дякую за допомогу з завданням!"}],
        "keywords": ["будь ласка", "нема за що", "радий допомогти", "звертайся", "завжди", "прошу", "супер"]
    }
]
def clean_text(text):
    return re.sub(r'[^\w\s]', '', text).strip().lower()

def warmup_model():
    print("🔥 Розігрів моделі (завантаження у VRAM)...")
    try:
        requests.post(API_URL, json={
            "user_id": "test_sashko",
            "chat_history": [{"sender": "them", "text": "Привіт"}],
            "retrieved_context": ""
        })
    except:
        pass

def run_tests():
    warmup_model()
    print(f"\n🚀 Запуск тестування на {len(DATASET)} діалогах...\n")
    
    top_1, top_3, top_5 = 0, 0, 0
    mrr_sum = 0.0
    total_ttft_ms = 0
    total_throughput = 0.0
    
    for i, data in enumerate(DATASET):
        payload = {
            "user_id": "test_sashko",
            "chat_history": data["chat_history"],
            "retrieved_context": ""
        }
        
        try:
            response = requests.post(API_URL, json=payload)
            response.raise_for_status()
            res_data = response.json()
            
            suggestions = res_data.get("suggestions", [])
            metrics = res_data.get("metrics", {})
            
            # Перевірка на збіг ключових слів
            rank = 0
            for idx, sugg in enumerate(suggestions):
                sugg_clean = clean_text(sugg)
                if any(kw in sugg_clean for kw in data["keywords"]):
                    rank = idx + 1
                    break
            
            if rank == 1: top_1 += 1
            if 1 <= rank <= 3: top_3 += 1
            if 1 <= rank <= 5: top_5 += 1
            if rank > 0: mrr_sum += (1.0 / rank)
                
            ttft_ms = metrics.get("prompt_eval_duration", 0) / 1_000_000
            total_ttft_ms += ttft_ms
            
            eval_sec = metrics.get("eval_duration", 1) / 1_000_000_000
            eval_count = metrics.get("eval_count", 0)
            throughput = eval_count / eval_sec if eval_sec > 0 else 0
            total_throughput += throughput
            
            print(f"✅ Тест {i+1}. Ранг: {rank if rank > 0 else 'Не вгадано'}, TTFT: {ttft_ms:.1f}мс")
            
        except Exception as e:
            print(f"❌ Помилка на тесті {i+1}: {e}")

    n = len(DATASET)
    print("\n" + "="*40)
    print("📊 РЕЗУЛЬТАТИ ТЕСТУВАННЯ ДЛЯ ДИПЛОМА:")
    print(f"Top-1 Accuracy: {(top_1 / n) * 100:.1f}%")
    print(f"Top-3 Accuracy: {(top_3 / n) * 100:.1f}%")
    print(f"Top-5 Accuracy: {(top_5 / n) * 100:.1f}%")
    print(f"MRR: {mrr_sum / n:.3f}")
    print(f"Середній TTFT: {total_ttft_ms / n:.1f} мс")
    print(f"Середня пропускна здатність: {total_throughput / n:.1f} токенів/с")
    print("="*40)

if __name__ == "__main__":
    run_tests()