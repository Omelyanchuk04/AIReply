const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // 🔥 ДОДАНО: Масив адмінів
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  avatar: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Group", groupSchema);
