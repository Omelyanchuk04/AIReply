const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  position: {
    type: String,
    default: "Співробітник",
  },
  role: {
    type: String,
    enum: ["admin", "user"],
    default: "user",
  },
  avatarUrl: {
    type: String,
    default: null, // Посилання на картинку
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("User", userSchema);
