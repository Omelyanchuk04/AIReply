import React from "react";
import styles from "./ChatWindow.module.css";
import MessageBubble from "./MessageBubble";

const getDateLabel = (dateStr) => {
  if (!dateStr) return "";
  const messageDate = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (messageDate.toDateString() === today.toDateString()) return "Сьогодні";
  if (messageDate.toDateString() === yesterday.toDateString()) return "Вчора";
  return messageDate.toLocaleDateString([], { day: "2-digit", month: "long" });
};

const MessageList = ({
  messages,
  isLoading,
  isLoadingMore,
  messagesAreaRef,
  handleScroll,
  messagesEndRef,
  activeChat,
  currentUser,
  handleLikeMessage,
  onEdit,
  onDelete,
  onReply, // 🔥 ДОДАНО: приймаємо onReply
}) => {
  return (
    <div
      className={styles.messages_area}
      ref={messagesAreaRef}
      onScroll={handleScroll}
    >
      {isLoading ? (
        <div className={styles.loader_container}>
          <div className={styles.spinner}></div>
        </div>
      ) : (
        <>
          {isLoadingMore && (
            <div
              style={{
                textAlign: "center",
                padding: "10px 0",
                color: "var(--text-secondary)",
              }}
            >
              <div
                className={styles.spinner}
                style={{
                  width: "20px",
                  height: "20px",
                  margin: "0 auto",
                  borderWidth: "2px",
                }}
              ></div>
            </div>
          )}

          {messages.length > 0 ? (
            messages.map((msg, index) => {
              const showDate =
                index === 0 ||
                new Date(messages[index - 1].rawDate).toDateString() !==
                  new Date(msg.rawDate).toDateString();
              const isLikedByMe =
                msg.likes?.some(
                  (liker) =>
                    (liker._id || liker.id) ===
                    (currentUser?._id || currentUser?.id),
                ) || msg.isLiked;

              return (
                <MessageBubble
                  key={msg.id || msg._id}
                  msg={msg}
                  showDate={showDate}
                  dateLabel={getDateLabel(msg.rawDate)}
                  isLikedByMe={isLikedByMe}
                  handleLikeMessage={handleLikeMessage}
                  activeChat={activeChat}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onReply={onReply} // 🔥 ПЕРЕДАЄМО ФУНКЦІЮ ДО КНОПКИ
                />
              );
            })
          ) : (
            <div
              className={styles.empty_chat}
              style={{
                color: "var(--text-secondary)",
                textAlign: "center",
                marginTop: "20px",
              }}
            >
              Повідомлень ще немає. Напишіть першим!
            </div>
          )}
          <div ref={messagesEndRef} style={{ float: "left", clear: "both" }} />
        </>
      )}
    </div>
  );
};

export default MessageList;
