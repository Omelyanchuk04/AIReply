const Message = require("../models/Message"); // Виходимо з sockets у src, потім у models
const axios = require("axios");

// 1. Допоміжна функція для Ollama
async function getOllamaEmbedding(text) {
  if (!text || text.trim() === "") return [];
  try {
    const response = await axios.post("http://localhost:11434/api/embeddings", {
      model: "nomic-embed-text",
      prompt: text,
    });
    return response.data.embedding;
  } catch (error) {
    console.error("❌ Помилка генерації вектора Ollama:", error.message);
    return [];
  }
}

// 2. Стан онлайн користувачів (живе поки працює сервер)
let onlineUsers = {};

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("⚡ New connection:", socket.id);

    // Вхід користувача
    socket.on("join", (userId) => {
      socket.join(userId);
      onlineUsers[userId] = socket.id;
      io.emit("get_online_users", Object.keys(onlineUsers));
      console.log(`👤 User joined room: ${userId}`);
    });

    // --- ПРИВАТНІ ПОВІДОМЛЕННЯ ---
    socket.on("private_message", async (data) => {
      const {
        senderId,
        receiverId,
        content,
        tempId,
        replyTo,
        imageUrl,
        fileUrl,
        fileName,
        fileSize,
        isAiGenerated,
      } = data;

      try {
        const vectorEmbedding = await getOllamaEmbedding(content);

        const newMessage = new Message({
          sender: senderId,
          receiver: receiverId,
          content: content || "",
          imageUrl: imageUrl || null,
          fileUrl: fileUrl || null,
          fileName: fileName || null,
          fileSize: fileSize || null,
          readBy: [senderId],
          embedding: vectorEmbedding,
          replyTo: replyTo,
          isAiGenerated: isAiGenerated || false,
        });
        const savedMessage = await newMessage.save();

        const payload = {
          senderId,
          content: savedMessage.content,
          imageUrl: savedMessage.imageUrl,
          fileUrl: savedMessage.fileUrl,
          fileName: savedMessage.fileName,
          fileSize: savedMessage.fileSize,
          timestamp: savedMessage.timestamp,
          _id: savedMessage._id,
          readBy: savedMessage.readBy,
          tempId: tempId,
          replyTo: savedMessage.replyTo,
          isAiGenerated: savedMessage.isAiGenerated,
        };

        io.to(receiverId).emit("new_message", payload);
        io.to(senderId).emit("new_message", payload);
      } catch (err) {
        console.error("❌ Database Error (Private):", err.message);
      }
    });

    // --- ГРУПОВІ ПОВІДОМЛЕННЯ ---
    socket.on("join_group", (groupId) => {
      socket.join(groupId);
      console.log(`👥 Joined group room: ${groupId}`);
    });

    socket.on("group_message", async (data) => {
      const {
        groupId,
        content,
        senderId,
        senderName,
        tempId,
        replyTo,
        imageUrl,
        fileUrl,
        fileName,
        fileSize,
        isAiGenerated,
      } = data;

      try {
        const vectorEmbedding = await getOllamaEmbedding(content);

        const newMessage = new Message({
          sender: senderId,
          content: content || "",
          imageUrl: imageUrl || null,
          fileUrl: fileUrl || null,
          fileName: fileName || null,
          fileSize: fileSize || null,
          groupId: groupId,
          readBy: [senderId],
          embedding: vectorEmbedding,
          replyTo: replyTo,
          isAiGenerated: isAiGenerated || false,
        });
        const savedMessage = await newMessage.save();

        io.to(groupId).emit("new_group_message", {
          groupId,
          content: savedMessage.content,
          imageUrl: savedMessage.imageUrl,
          fileUrl: savedMessage.fileUrl,
          fileName: savedMessage.fileName,
          fileSize: savedMessage.fileSize,
          senderId,
          senderName,
          _id: savedMessage._id,
          timestamp: savedMessage.timestamp,
          readBy: savedMessage.readBy,
          tempId: tempId,
          replyTo: savedMessage.replyTo,
          isAiGenerated: savedMessage.isAiGenerated,
        });
      } catch (err) {
        console.error("❌ Group Message Error:", err);
      }
    });

    // --- СТАТУС ПРОЧИТАННЯ ---
    socket.on("messages_read", (data) => {
      if (data.isGroup) {
        io.to(data.chatId).emit("messages_read_update", {
          chatId: data.chatId,
          readerId: data.readerId,
          readerName: data.readerName,
          isGroup: true,
        });
      } else {
        if (data.senderId) {
          io.to(data.senderId).emit("messages_read_update", {
            chatId: data.readerId,
            readerId: data.readerId,
            readerName: data.readerName,
            isGroup: false,
          });
        }
      }
    });

    // --- ЛАЙКИ, РЕДАГУВАННЯ ТА ВИДАЛЕННЯ ---
    socket.on("send_like", ({ message, receiverId, isGroup }) => {
      socket.to(receiverId).emit("messageLiked", message);
    });

    socket.on(
      "edit_message",
      ({ messageId, newContent, receiverId, isGroup }) => {
        socket.to(receiverId).emit("message_edited", { messageId, newContent });
      },
    );

    socket.on("delete_message", ({ messageId, receiverId, isGroup }) => {
      socket.to(receiverId).emit("message_deleted", { messageId });
    });

    // --- ВІДКЛЮЧЕННЯ ---
    socket.on("disconnect", () => {
      const userId = Object.keys(onlineUsers).find(
        (key) => onlineUsers[key] === socket.id,
      );
      if (userId) {
        delete onlineUsers[userId];
        io.emit("get_online_users", Object.keys(onlineUsers));
        console.log(`❌ User offline: ${userId}`);
      }
    });
  });
};
