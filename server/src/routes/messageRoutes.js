const express = require("express");
const router = express.Router();
// 🔥 ВИПРАВЛЕНО: Додано deleteChat до імпортів
const {
  markAsRead,
  getGroupMessages,
  deleteChat,
} = require("../controllers/messageController");
const authMiddleware = require("../middleware/authMiddleware");
const Message = require("../models/Message");

// 1. СТАТИЧНІ РОУТИ (Мають бути ПЕРШИМИ)
// Роут для позначення повідомлень прочитаними
router.post("/read", authMiddleware, markAsRead);

// 2. ГРУПОВІ ТА СПЕЦИФІЧНІ РОУТИ
// Отримання історії повідомлень групи
router.get("/group/:groupId", authMiddleware, getGroupMessages);

// 🔥 ДОДАНО ТА ВИПРАВЛЕНО: Роут для видалення чату (Має бути ДО /:messageId)
router.delete("/chat/:chatId", authMiddleware, deleteChat);

// РОУТ ДЛЯ ЛАЙКІВ
// POST /api/messages/:messageId/like
router.post("/:messageId/like", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id || req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Повідомлення не знайдено" });
    }

    // Перевіряємо, чи юзер вже лайкав це повідомлення
    const hasLiked = message.likes.includes(userId);

    if (hasLiked) {
      message.likes.pull(userId);
    } else {
      message.likes.push(userId);
    }

    await message.save();

    // Отримуємо оновлене повідомлення, ВІДРІЗАЄМО embedding і підтягуємо імена
    const updatedMessage = await Message.findById(messageId)
      .select("-embedding")
      .populate("likes", "username");

    res.json(updatedMessage);
  } catch (err) {
    console.error("Помилка обробки лайка:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// РОУТ ДЛЯ РЕДАГУВАННЯ ПОВІДОМЛЕННЯ
// PUT /api/messages/:messageId
router.put("/:messageId", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    const message = await Message.findById(messageId);
    if (!message) return res.status(404).json({ message: "Не знайдено" });

    message.content = content;
    message.isEdited = true; // Позначаємо, що воно відредаговане
    await message.save();

    // Повертаємо оновлене повідомлення (без вектора)
    const updatedMessage = await Message.findById(messageId)
      .select("-embedding")
      .populate("likes", "username");

    res.json(updatedMessage);
  } catch (err) {
    console.error("Помилка редагування повідомлення:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// РОУТ ДЛЯ ВИДАЛЕННЯ ПОВІДОМЛЕННЯ
// DELETE /api/messages/:messageId
router.delete("/:messageId", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    await Message.findByIdAndDelete(messageId);
    res.json({ success: true });
  } catch (err) {
    console.error("Помилка видалення повідомлення:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// 3. ДИНАМІЧНІ РОУТИ ДЛЯ ПРИВАТНИХ ЧАТІВ
router.get("/:userId/:partnerId", authMiddleware, async (req, res) => {
  try {
    const { userId, partnerId } = req.params;
    // Читаємо номер сторінки з URL (за замовчуванням 1)
    const page = parseInt(req.query.page) || 1;
    const limit = 50; // Кількість повідомлень за раз

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: partnerId },
        { sender: partnerId, receiver: userId },
      ],
    })
      .select("-embedding")
      .populate("likes", "username")
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit) // Пропускаємо старі повідомлення
      .limit(limit);

    res.json(messages.reverse());
  } catch (err) {
    res.status(500).json({ message: "Помилка сервера" });
  }
});

module.exports = router;
