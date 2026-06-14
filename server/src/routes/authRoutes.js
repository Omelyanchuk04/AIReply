const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Маршрут для реєстрації
router.post("/register", authController.register);

// Маршрут для входу
router.post("/login", authController.login);

module.exports = router;
