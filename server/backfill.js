require("dotenv").config(); // Підключаємо змінні оточення
const mongoose = require("mongoose");
const axios = require("axios");

// Підключаємо твою модель (переконайся, що шлях правильний)
const Message = require("./src/models/Message");

const OLLAMA_URL = "http://localhost:11434/api/embeddings";
const OLLAMA_MODEL = "nomic-embed-text";

// Функція для генерації векторів через Ollama
async function generateEmbedding(text) {
  try {
    const response = await axios.post(OLLAMA_URL, {
      model: OLLAMA_MODEL,
      prompt: text,
    });
    return response.data.embedding;
  } catch (error) {
    console.error(
      `❌ Помилка Ollama для тексту "${text.substring(0, 20)}...":`,
      error.message,
    );
    return null;
  }
}

async function run() {
  try {
    console.log("🔄 Підключення до MongoDB...");

    // 🔥 ВИПРАВЛЕНО: Тепер використовуємо твій MONGO_URL з .env
    await mongoose.connect(process.env.MONGO_URL);
    console.log("✅ Підключено успішно!");

    // Шукаємо повідомлення, у яких Є текст, але НЕМАЄ вектора (embedding)
    const messages = await Message.find({
      content: { $exists: true, $ne: "" },
      embedding: { $exists: false },
    });

    console.log(
      `🔍 Знайдено ${messages.length} старих повідомлень без векторів. Починаємо магію...`,
    );

    let successCount = 0;
    let errorCount = 0;

    // Проходимося циклом по кожному повідомленню
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      const textPreview =
        msg.content.length > 30
          ? msg.content.substring(0, 30) + "..."
          : msg.content;

      process.stdout.write(
        `⏳ Обробка [${i + 1}/${messages.length}]: "${textPreview}"... `,
      );

      const embedding = await generateEmbedding(msg.content);

      if (embedding) {
        msg.embedding = embedding;
        await msg.save();
        console.log("✅ OK");
        successCount++;
      } else {
        console.log("❌ Помилка");
        errorCount++;
      }

      // Робимо малесеньку паузу (50 мілісекунд), щоб Ollama не "задихнулася" від швидкості
      await new Promise((res) => setTimeout(res, 50));
    }

    console.log("\n🎉 ВСЕ ГОТОВО!");
    console.log(`✅ Успішно векторизовано: ${successCount}`);
    console.log(`❌ Помилок: ${errorCount}`);
  } catch (error) {
    console.error("🔥 Критична помилка:", error);
  } finally {
    // Відключаємося від бази після завершення
    await mongoose.disconnect();
    console.log("🔌 Відключено від БД. Скрипт завершив роботу.");
    process.exit(0);
  }
}

// Запускаємо скрипт
run();
