// src/utils/chatUtils.js

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const checkIsRead = (msg) => {
  const readBy = msg.readBy || [];
  if (readBy.length > 1) return true;
  return msg.isRead || false;
};

export const formatReadBy = (readByArray, senderId) => {
  if (!readByArray || readByArray.length === 0) return null;

  const readers = readByArray
    .filter(u => {
      const id = u._id || u; 
      return String(id) !== String(senderId);
    })
    .map(u => u.username || "Користувач"); 

  if (readers.length === 0) return null;

  return `Прочитали: ${readers.join(", ")}`;
};