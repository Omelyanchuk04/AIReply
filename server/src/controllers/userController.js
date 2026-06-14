const User = require("../models/User");
const Message = require("../models/Message");
const Group = require("../models/Group");

// 1. Пошук нових користувачів
exports.searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || query.trim() === "") return res.json([]);
    const currentUserId = req.user.id || req.user._id;

    const users = await User.find({
      _id: { $ne: currentUserId },
      $or: [
        { username: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    })
      .select("username email _id avatarUrl")
      .limit(10);

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка пошуку" });
  }
};

// 2. Отримання списку активних чатів з підрахунком нечитаних
exports.getUserChats = async (req, res) => {
  try {
    const currentUserId = req.user.id || req.user._id;

    // --- ЧАСТИНА 1: ПРИВАТНІ ЧАТИ ---
    const messagePartners = await Message.distinct("receiver", {
      sender: currentUserId,
    });
    const messageSenders = await Message.distinct("sender", {
      receiver: currentUserId,
    });
    const allPartnerIds = [...new Set([...messagePartners, ...messageSenders])];

    const privateUsers = await User.find({
      _id: { $in: allPartnerIds },
    }).select("username _id email avatarUrl");

    const formattedPrivate = await Promise.all(
      privateUsers.map(async (partner) => {
        const unreadCount = await Message.countDocuments({
          sender: partner._id,
          receiver: currentUserId,
          readBy: { $ne: currentUserId },
        });

        const lastMessage = await Message.findOne({
          $or: [
            { sender: currentUserId, receiver: partner._id },
            { sender: partner._id, receiver: currentUserId },
          ],
        }).sort({ timestamp: -1 });

        return {
          id: partner._id,
          _id: partner._id,
          username: partner.username,
          avatarUrl: partner.avatarUrl,
          isGroup: false,
          unreadCount,
          lastMsg: lastMessage
            ? lastMessage.content
            : "Натисніть, щоб відкрити чат",
          lastMsgTime: lastMessage ? lastMessage.timestamp : null,
        };
      }),
    );

    // --- ЧАСТИНА 2: ГРУПИ ---
    const userGroups = await Group.find({ members: currentUserId });

    const formattedGroups = await Promise.all(
      userGroups.map(async (group) => {
        const lastGroupMsg = await Message.findOne({ groupId: group._id }).sort(
          { timestamp: -1 },
        );

        const unreadCount = await Message.countDocuments({
          groupId: group._id,
          sender: { $ne: currentUserId },
          readBy: { $ne: currentUserId },
        });

        return {
          id: group._id,
          _id: group._id,
          name: group.name,
          isGroup: true,
          members: group.members,
          unreadCount: unreadCount,
          lastMsg: lastGroupMsg
            ? lastGroupMsg.content
            : "Повідомлень у групі ще немає",
          lastMsgTime: lastGroupMsg ? lastGroupMsg.timestamp : null,
        };
      }),
    );

    // Сортуємо всі чати за часом останнього повідомлення
    const allChats = [...formattedPrivate, ...formattedGroups].sort((a, b) => {
      const dateA = new Date(a.lastMsgTime || 0);
      const dateB = new Date(b.lastMsgTime || 0);
      return dateB - dateA;
    });

    res.json(allChats);
  } catch (error) {
    console.error("Помилка getUserChats:", error);
    res.status(500).json({ message: "Помилка завантаження чатів" });
  }
};

// 3. Функція виходу з групи
exports.leaveGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const currentUserId = req.user.id || req.user._id;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Групу не знайдено" });
    }

    // Видаляємо користувача з масиву members
    group.members = group.members.filter(
      (memberId) => memberId.toString() !== currentUserId.toString(),
    );

    // Якщо в групі більше нікого не залишилось — видаляємо саму групу
    if (group.members.length === 0) {
      await Group.findByIdAndDelete(groupId);
      await Message.deleteMany({ groupId: groupId }); // Чистимо повідомлення
    } else {
      await group.save();
    }

    res.json({ success: true, message: "Ви успішно покинули групу" });
  } catch (error) {
    console.error("Помилка при виході з групи:", error);
    res.status(500).json({ message: "Помилка сервера при виході з групи" });
  }
};

// 4. Оновлення аватарки користувача
exports.updateAvatar = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const { avatarUrl } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatarUrl },
      { new: true },
    ).select("-password");

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Помилка оновлення аватарки:", error);
    res.status(500).json({ message: "Помилка сервера" });
  }
};
