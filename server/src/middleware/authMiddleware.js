const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  try {
    // 1. Отримуємо токен із заголовка Authorization: "Bearer <token>"
    const token = req.headers.authorization.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Немає авторизації" });
    }

    // 2. Розшифровуємо токен
    // ВАЖЛИВО: Використовуй той самий секретний ключ, що і при логіні/реєстрації!
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret_key_random",
    );

    // 3. Додаємо дані юзера до запиту
    req.user = decoded;

    next(); // Пропускаємо далі
  } catch (e) {
    res.status(401).json({ message: "Немає авторизації" });
  }
};
