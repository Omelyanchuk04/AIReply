require("dotenv").config();
const mongoose = require("mongoose");
const Message = require("../models/Message");

// ФРАЗИ, ЯКІ ГЕНЕРУВАВ СТАРИЙ ШІ
const aiSpamPhrases = [
  "Ок 👌",
  "Добре 👍",
  "Зрозумів 🤝",
  "Цікаво 🤔",
  "Супер! 🔥",
];

async function cleanDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("✅ Підключено до MongoDB");

    // Знаходимо всі повідомлення, текст яких ТОЧНО збігається з нашими ШІ-фразами
    const result = await Message.updateMany(
      { content: { $in: aiSpamPhrases } },
      { $set: { isAiGenerated: true } },
    );

    console.log(`🧹 Очищення завершено!`);
    console.log(
      `🎯 Знайдено і позначено як ШІ: ${result.modifiedCount} повідомлень.`,
    );

    process.exit(0);
  } catch (error) {
    console.error("❌ Помилка:", error);
    process.exit(1);
  }
}

cleanDatabase();
