import asyncio
import httpx
import time

async def fetch_prediction(client, request_id):
    start_time = time.time()
    print(f"🚀 [Юзер {request_id}] Відправив повідомлення...")
    
    payload = {
        "chat_history": [
            {
                "senderName": f"Користувач {request_id}", 
                "sender": "them", 
                "text": f"Привіт! Це тестове повідомлення номер {request_id}.", 
                "time": "12:00"
            }
        ]
    }
    
    try:
        # порт 8000 (стандартний для FastAPI). 
        response = await client.post('http://127.0.0.1:8000/predict', json=payload, timeout=120.0)
        elapsed = time.time() - start_time
        print(f"✅ [Юзер {request_id}] Отримав відповідь за {elapsed:.2f} сек.")
    except Exception as e:
        elapsed = time.time() - start_time
        print(f"❌ [Юзер {request_id}] Помилка за {elapsed:.2f} сек: {e}")

async def main():
    # Робимо 5 запитів, щоб перевірити наш ліміт у 4 потоки
    num_users = 20
    print(f"🔥 Починаємо стрес-тест: {num_users} одночасних запитів до ШІ...\n")
    
    async with httpx.AsyncClient() as client:
        # Запускаємо всі запити паралельно
        tasks = [fetch_prediction(client, i+1) for i in range(num_users)]
        await asyncio.gather(*tasks)
        
    print("\n🏁 Тест завершено!")

if __name__ == "__main__":
    asyncio.run(main())
