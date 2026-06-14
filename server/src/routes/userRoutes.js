const express = require("express");
const router = express.Router();

const Group = require("../models/Group");
const authMiddleware = require("../middleware/authMiddleware");

// Контролери
const {
  searchUsers,
  getUserChats,
  leaveGroup,
  updateAvatar,
} = require("../controllers/userController");
const groupController = require("../controllers/groupController");

// --- 1. МАРШРУТИ КОРИСТУВАЧІВ ---

// Пошук користувачів
router.get("/search", authMiddleware, searchUsers);

// Отримання списку чатів
router.get("/chats", authMiddleware, getUserChats);

// Оновлення аватарки
router.put("/avatar", authMiddleware, updateAvatar);

// --- 2. МАРШРУТИ ГРУП ---

// Створити нову групу
router.post("/groups", authMiddleware, groupController.createGroup);

// Отримати інформацію про конкретну групу
router.get("/groups/:groupId", authMiddleware, async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId).populate(
      "members",
      "username email",
    );

    if (!group) return res.status(404).json({ message: "Групу не знайдено" });
    res.json(group);
  } catch (error) {
    console.error("Помилка завантаження групи:", error);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// Додати користувачів у групу
router.post("/groups/:groupId/add", authMiddleware, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userIds } = req.body;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Групу не знайдено" });

    userIds.forEach((id) => {
      if (!group.members.includes(id)) {
        group.members.push(id);
      }
    });

    await group.save();
    res.json({ success: true, group });
  } catch (error) {
    console.error("Помилка додавання в групу:", error);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// 🔥 Видалити користувача з групи (ТІЛЬКИ ДЛЯ ТВОРЦЯ)
router.post("/groups/:groupId/remove", authMiddleware, async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body; // ID користувача, якого виганяють
    const currentUserId = req.user.id || req.user._id;

    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Групу не знайдено" });

    // 🛑 ПЕРЕВІРКА НА ТВОРЦЯ (використовуємо поле creator з твоєї моделі)
    if (group.creator.toString() !== currentUserId.toString()) {
      return res
        .status(403)
        .json({ message: "Тільки творець групи може видаляти учасників" });
    }

    // Забороняємо творцю видалити самого себе через цю кнопку
    if (userId.toString() === currentUserId.toString()) {
      return res
        .status(400)
        .json({ message: "Ви не можете видалити самі себе" });
    }

    // Фільтруємо масив: залишаємо всіх, окрім того, кого видаляємо
    group.members = group.members.filter(
      (memberId) => memberId.toString() !== userId.toString(),
    );

    await group.save();
    res.json({ success: true, message: "Користувача успішно видалено" });
  } catch (error) {
    console.error("Помилка видалення з групи:", error);
    res.status(500).json({ message: "Помилка сервера" });
  }
});

// 🔥 Надати права адміна користувачу
router.post(
  "/groups/:groupId/grant-admin",
  authMiddleware,
  async (req, res) => {
    try {
      const { groupId } = req.params;
      const { userId } = req.body; // Кому даємо права
      const currentUserId = req.user.id || req.user._id; // Хто натиснув кнопку

      const group = await Group.findById(groupId);
      if (!group) return res.status(404).json({ message: "Групу не знайдено" });

      // 🛑 Перевіряємо, чи має поточний користувач право роздавати адмінки.
      // Право має або Творець (creator), або вже існуючий Адмін.
      const isCreator = group.creator.toString() === currentUserId.toString();
      const isAdmin = group.admins.some(
        (adminId) => adminId.toString() === currentUserId.toString(),
      );

      if (!isCreator && !isAdmin) {
        return res
          .status(403)
          .json({ message: "Тільки адміністратори можуть надавати права" });
      }

      // Перевіряємо, чи цей користувач взагалі є в групі
      const isMember = group.members.some(
        (memberId) => memberId.toString() === userId.toString(),
      );
      if (!isMember) {
        return res
          .status(400)
          .json({ message: "Цей користувач не є учасником групи" });
      }

      // Додаємо юзера в масив адмінів, якщо його там ще немає
      const isAlreadyAdmin = group.admins.some(
        (adminId) => adminId.toString() === userId.toString(),
      );
      if (!isAlreadyAdmin) {
        group.admins.push(userId);
        await group.save();
      }

      res.json({ success: true, message: "Права адміна успішно надано!" });
    } catch (error) {
      console.error("Помилка надання прав адміна:", error);
      res.status(500).json({ message: "Помилка сервера" });
    }
  },
);

// Покинути групу
router.post("/groups/:groupId/leave", authMiddleware, leaveGroup);

module.exports = router;
