const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
  },

  // Зв'язок: Хто створив задачу? (посилаємось на User)
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  // Хто виконує?
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  // Статус задачі
  status: {
    type: String,
    enum: ["new", "in_progress", "review", "done"],
    default: "new",
  },

  // Пріоритет
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },

  // Дедлайн
  deadline: { type: Date },

  // Коментарі всередині задачі
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      text: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Task", taskSchema);
