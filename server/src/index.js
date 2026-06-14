require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

// Імпорт обробника сокетів (правильний відносний шлях)
const setupSocket = require("./sockets/socketHandler");

// Імпорт роутів
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const messageRoutes = require("./routes/messageRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const server = http.createServer(app);

// 1. Налаштування middleware
app.use(cors());
app.use(express.json());

// РОЗДАЧА СТАТИКИ
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Автоматичне створення папки uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📁 Папку uploads створено автоматично!");
}

// НАЛАШТУВАННЯ MULTER
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// 2. Маршрути API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);

// 🔥 МАРШРУТ ДЛЯ ЗАВАНТАЖЕННЯ БУДЬ-ЯКИХ ФАЙЛІВ
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Файл не завантажено" });
  }

  // Перевіряємо, чи це картинка, щоб фронтенд знав, як її відображати
  const isImage = req.file.mimetype.startsWith("image/");

  res.json({
    fileUrl: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    isImage: isImage,
  });
});

// 3. Налаштування Socket.io
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://10.100.100.169:5173",
      "http://26.49.245.239:5173",
      "http://192.168.1.102:5173",
      "http://10.72.66.81:5173",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// ПЕРЕДАЄМО io В НАШ ОКРЕМИЙ ФАЙЛ
setupSocket(io);

// 4. Підключення та запуск
const PORT = process.env.PORT || 5001;
const MONGO_URL = process.env.MONGO_URL;

mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log("✅ MongoDB Connected (Atlas)");
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 SERVER RUNNING ON PORT ${PORT}`);
    });
  })
  .catch((err) => console.error("❌ DB Connection Error:", err));
