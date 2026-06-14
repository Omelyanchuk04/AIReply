require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const Message = require("../models/Message");

// 🔥 ТВІЙ ID
const TARGET_USER_ID = "697f7479d93ef075ca0bec37";

async function exportData() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("✅ Підключено до MongoDB");

    // 🔥 БЕРЕМО ТІЛЬКИ ТІ ПОВІДОМЛЕННЯ, ЯКІ ПИСАЛА ЛЮДИНА (ігноруємо ШІ-спам)
    const allMessages = await Message.find({
      content: { $ne: "" },
      isAiGenerated: { $ne: true }, // Відкидаємо все, що згенеровано ШІ
    })
      .sort({ timestamp: 1 })
      .lean();

    console.log(
      `📦 Знайдено ЧИСТИХ повідомлень з текстом: ${allMessages.length}`,
    );

    const chats = {};

    for (const msg of allMessages) {
      let chatKey;
      if (msg.groupId) {
        chatKey = `group_${msg.groupId.toString()}`;
      } else if (msg.receiver) {
        const participants = [
          msg.sender.toString(),
          msg.receiver.toString(),
        ].sort();
        chatKey = `private_${participants[0]}_${participants[1]}`;
      } else continue;

      if (!chats[chatKey]) chats[chatKey] = [];
      chats[chatKey].push(msg);
    }

    const dataset = [];

    for (const chatKey in chats) {
      const messages = chats[chatKey];

      for (let i = 1; i < messages.length; i++) {
        const currentMsg = messages[i];

        if (currentMsg.sender.toString() === TARGET_USER_ID) {
          const historySlice = messages.slice(Math.max(0, i - 5), i);

          let historyText = historySlice
            .map((msg) => {
              const senderName =
                msg.sender.toString() === TARGET_USER_ID
                  ? "Я"
                  : "Співрозмовник";
              const safeText = (msg.content || "").replace(/\n/g, " ");
              return `${senderName}: ${safeText}`;
            })
            .join("\\n");

          // 🔥 ЧИСТИЙ ФОРМАТ БЕЗ МАСИВІВ
          const instruction = `Історія чату:\\n${historyText}\\n\\nМоя відповідь:`;
          const realReply = (currentMsg.content || "")
            .replace(/"/g, '\\"')
            .replace(/\n/g, " ");

          dataset.push({
            instruction: instruction,
            output: realReply,
          });
        }
      }
    }

    console.log(
      `🎯 Сформовано ${dataset.length} ЧИСТИХ прикладів для тренування!`,
    );

    const fileName = `/Users/oleksandr/Desktop/dataset_${TARGET_USER_ID}.jsonl`;
    const fileContent = dataset.map((item) => JSON.stringify(item)).join("\n");
    fs.writeFileSync(fileName, fileContent);

    console.log(
      `🚀 Готово! Файл 100% збережено на Робочому столі: ${fileName}`,
    );
    process.exit(0);
  } catch (error) {
    console.error("❌ Помилка:", error);
    process.exit(1);
  }
}

exportData();
