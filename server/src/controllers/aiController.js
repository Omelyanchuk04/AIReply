// server/controllers/aiController.js
const axios = require("axios");
const mongoose = require("mongoose");
const Message = require("../models/Message");

async function getOllamaEmbedding(text) {
  try {
    const response = await axios.post("http://localhost:11434/api/embeddings", {
      model: "nomic-embed-text",
      prompt: text,
    });
    return response.data.embedding;
  } catch (error) {
    console.error("Помилка генерації вектора:", error.message);
    return null;
  }
}

exports.getSuggestions = async (req, res) => {
  try {
    const { chatHistory } = req.body;

    // 🔥 Отримуємо ID поточного користувача з токена (authMiddleware)
    const currentUserId = req.user?.id || req.user?._id || req.userId;

    if (!chatHistory || chatHistory.length === 0) {
      return res.json({ suggestions: ["Привіт!", "Як справи?", "Що робиш?"] });
    }

    const lastMessage = chatHistory[chatHistory.length - 1].text;
    let contextText = "";

    const queryEmbedding = await getOllamaEmbedding(lastMessage);

    // Здійснюємо безпечний Vector Search (тільки серед СВОЇХ повідомлень)
    if (queryEmbedding && currentUserId) {
      const similarMessages = await Message.aggregate([
        {
          $vectorSearch: {
            index: "vector_index",
            path: "embedding",
            queryVector: queryEmbedding,
            numCandidates: 50,
            limit: 5,
            // Жорсткий фільтр приватності! Шукаємо тільки мої повідомлення
            filter: {
              sender: new mongoose.Types.ObjectId(currentUserId),
            },
          },
        },
        {
          $project: {
            content: 1,
            text: 1, // Підстраховка, якщо поле називається text
            score: { $meta: "vectorSearchScore" }, // Витягуємо оцінку схожості
          },
        },
      ]);

      // Відсіюємо "сміття"! Залишаємо тільки ті, де score більше 0.8
      const trulySimilarMessages = similarMessages.filter((m) => m.score > 0.8);

      if (trulySimilarMessages.length > 0) {
        contextText = trulySimilarMessages
          // Беремо m.content або m.text залежно від твоєї схеми MongoDB
          .map((m) => `- ${m.content || m.text} (score: ${m.score.toFixed(2)})`)
          .join("\n");
        console.log(
          "🔒 [Приватний RAG] Знайдено ДІЙСНО схожі фрази:\n",
          contextText,
        );
      } else {
        console.log(
          "🔒 [Приватний RAG] Схожих фраз у минулому ще не знайдено (score занадто низький).",
        );
      }
    }

    // 🔥 ГОЛОВНА ЗМІНА: Тепер ми передаємо user_id на Python!
    const response = await fetch("http://localhost:8000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: currentUserId ? currentUserId.toString() : "default_user",
        chat_history: chatHistory,
        retrieved_context: contextText,
      }),
    });

    if (!response.ok) {
      throw new Error(`Помилка Python сервера: ${response.status}`);
    }

    const data = await response.json();
    res.json({ suggestions: data.suggestions });
  } catch (error) {
    console.error("❌ Помилка зв'язку з AI-сервісом:", error.message);
    res.json({
      suggestions: [
        "Добре 👍",
        "Ок 👌",
        "Зрозумів 🤝",
        "Супер 🔥",
        "Цікаво 🤔",
      ],
    });
  }
};
