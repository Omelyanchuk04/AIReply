const Group = require("../models/Group");

exports.createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;
    const currentUserId = req.user.id;

    const newGroup = new Group({
      name,
      creator: currentUserId,
      members: [...members, currentUserId] // Додаємо творця до учасників
    });

    await newGroup.save();
    res.status(201).json(newGroup);
  } catch (err) {
    res.status(500).json({ message: "Помилка створення групи" });
  }
};