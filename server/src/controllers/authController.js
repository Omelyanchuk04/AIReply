const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Функція реєстрації
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Перевірка існування
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Такий email вже використовується" });
    }

    // Хешування
    const hashedPassword = await bcrypt.hash(password, 10);

    // Створення
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    // 2. ГЕНЕРУЄМО ТОКЕН (Обов'язково!)
    const token = jwt.sign(
      { id: newUser._id, username: newUser.username },
      process.env.JWT_SECRET || "secret_key_random", // Має співпадати з тим, що в login
      { expiresIn: "30d" },
    );

    // 3. Відправляємо токен і user на фронт
    res.status(201).json({
      message: "Успішна реєстрація",
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        avatarUrl: newUser.avatarUrl, // 🔥 ДОДАНО СЮДИ
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка сервера", error });
  }
};

// Функція входу (Login)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Шукаємо користувача за поштою
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Невірний email або пароль" });
    }

    // 2. Перевіряємо пароль (порівнюємо той, що ввели, із зашифрованим у базі)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Невірний email або пароль" });
    }

    // 3. Якщо все ок — видаємо токен (це як перепустка)
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }, // Токен діє 1 день
    );

    res.json({
      message: "Успішний вхід!",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl, // 🔥 ТА ДОДАНО СЮДИ
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Помилка сервера", error });
  }
};
