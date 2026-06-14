// server/routes/aiRoutes.js
const express = require("express");
const router = express.Router();

// 1. Імпортуємо функцію з твого контролера
const { getSuggestions } = require("../controllers/aiController");

// 2. Імпортуємо middleware для перевірки токена (переконайся, що шлях правильний)
const authMiddleware = require("../middleware/authMiddleware");

// 3. Створюємо сам маршрут
router.post("/suggest", authMiddleware, getSuggestions);

// 4. НАЙВАЖЛИВІШИЙ РЯДОК: експортуємо роутер, щоб index.js міг його прочитати
module.exports = router;
