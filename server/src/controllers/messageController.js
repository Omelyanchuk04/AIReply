// 🔥 ЗНЯТО КОМЕНТАР, інакше модель Message буде недоступна
const Message = require("../models/Message");

// 1. Отримання історії повідомлень між двома користувачами
exports.getMessages = async (req, res) => {
  try {
    const { userId, partnerId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: partnerId },
        { sender: partnerId, receiver: userId },
      ],
    })
      .select("-embedding") // ВІДРІЗАЛИ ВЕКТОР
      .populate("likes", "username")
      .sort({ timestamp: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Помилка в getMessages:", err);
    res
      .status(500)
      .json({ message: "Помилка сервера при завантаженні повідомлень" });
  }
};

// 2. Позначення повідомлень як прочитаних
exports.markAsRead = async (req, res) => {
  try {
    const { chatId, isGroup, userId } = req.body;

    let filter;

    if (isGroup) {
      filter = {
        groupId: chatId,
        sender: { $ne: userId },
        readBy: { $ne: userId },
      };
    } else {
      filter = {
        sender: chatId,
        receiver: userId,
        readBy: { $ne: userId },
      };
    }

    const result = await Message.updateMany(filter, {
      $addToSet: { readBy: userId },
    });

    res.json({ success: true, updatedCount: result.modifiedCount });
  } catch (error) {
    console.error("Помилка в markAsRead:", error);
    res.status(500).json({ message: "Помилка оновлення статусу прочитання" });
  }
};

// 3. Отримання історії повідомлень групи
exports.getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 50;

    const messages = await Message.find({ groupId })
      .select("-embedding")
      .populate("sender", "username")
      .populate("readBy", "username")
      .populate("likes", "username")
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json(messages.reverse());
  } catch (err) {
    console.error("❌ Помилка в getGroupMessages:", err);
    res.status(500).json({ message: "Помилка сервера" });
  }
};

// 4. Обробка лайків (додавання/видалення)
exports.toggleLike = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { userId } = req.body;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: "Повідомлення не знайдено" });
    }

    const hasLiked = message.likes.includes(userId);

    if (hasLiked) {
      message.likes = message.likes.filter(
        (id) => id.toString() !== userId.toString(),
      );
    } else {
      message.likes.push(userId);
    }

    await message.save();

    const updatedMessage = await Message.findById(messageId)
      .select("-embedding")
      .populate("sender", "username")
      .populate("readBy", "username")
      .populate("likes", "username");

    res.json(updatedMessage);
  } catch (error) {
    console.error("Помилка лайка:", error);
    res.status(500).json({ message: "Помилка сервера при обробці лайка" });
  }
};

// 🔥 Видалення всього чату
exports.deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { isGroup, userId } = req.query;

    if (isGroup === "true") {
      // Видаляємо всі повідомлення групи
      await Message.deleteMany({ groupId: chatId });
    } else {
      // Видаляємо всі приватні повідомлення між двома користувачами
      await Message.deleteMany({
        $or: [
          { sender: userId, receiver: chatId },
          { sender: chatId, receiver: userId },
        ],
      });
    }

    res.status(200).json({ message: "Чат успішно видалено" });
  } catch (error) {
    console.error("Помилка видалення чату:", error);
    res.status(500).json({ message: "Помилка сервера при видаленні чату" });
  }
};
