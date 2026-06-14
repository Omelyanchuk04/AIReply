import React, { useState } from "react";
import styles from "./Sidebar.module.css";

const formatShortTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { day: "2-digit", month: "2-digit" });
};

const ChatItem = ({
  chat,
  activeId,
  isChatOnline,
  handleChatSelect,
  handleDeleteChat,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const chatId = chat._id || chat.id;
  const unreadCount = chat.unreadCount || 0;
  const hasNewLike = chat.hasNewLike;
  const chatName = chat.name || chat.username || "Unknown";
  const lastMessageText =
    chat.lastMsg ||
    (chat.isGroup ? "Група створена" : "Натисніть, щоб відкрити чат");
  const lastMessageTime = formatShortTime(
    chat.lastMsgTime || chat.lastMessageTime,
  );

  return (
    <div
      className={`${styles.chat_item} ${String(activeId) === String(chatId) ? styles.active : ""}`}
      onClick={() => handleChatSelect(chat)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ position: "relative" }}
    >
      <div className={styles.avatar_wrapper}>
        {/* 🔥 ВІДОБРАЖЕННЯ АВАТАРКИ */}
        <div className={styles.user_avatar} style={{ overflow: "hidden" }}>
          {chat.isGroup ? (
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          ) : chat.avatarUrl ? (
            // ЯКЩО Є АВАТАРКА — ПОКАЗУЄМО ФОТО
            <img
              src={`http://10.72.66.81:5001${chat.avatarUrl}`}
              alt={chatName}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            // ЯКЩО НЕМАЄ — ПОКАЗУЄМО ПЕРШУ ЛІТЕРУ
            chatName[0].toUpperCase()
          )}
        </div>

        {isChatOnline && <span className={styles.online_status_dot} />}
      </div>

      <div className={styles.chat_info} style={{ width: "100%" }}>
        <div className={styles.chat_info_header}>
          <h4 style={{ color: "var(--text-primary)", margin: 0 }}>
            {chatName}
          </h4>
          {lastMessageTime && (
            <span
              style={{
                fontSize: "10px",
                color: "var(--text-secondary)",
                opacity: isHovered ? 0 : 1,
                transition: "opacity 0.2s",
              }}
            >
              {lastMessageTime}
            </span>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "4px",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              color: "var(--text-secondary)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "150px",
              fontWeight: hasNewLike || unreadCount > 0 ? "bold" : "normal",
            }}
          >
            {lastMessageText}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              opacity: isHovered ? 0 : 1,
              transition: "opacity 0.2s",
            }}
          >
            {hasNewLike && (
              <span
                title="Новий лайк!"
                style={{
                  display: "flex",
                  alignItems: "center",
                  filter: "drop-shadow(0 0 2px rgba(231, 76, 60, 0.4))",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="#ff4d6d"
                  stroke="#ff4d6d"
                  strokeWidth="1"
                >
                  <path d="M12 20.73C12 20.73 3.5 15 3.5 8.5C3.5 5.5 5.5 3.5 8.5 3.5C10.28 3.5 11.37 4.29 12 5.15C12.63 4.29 13.72 3.5 15.5 3.5C18.5 3.5 20.5 5.5 20.5 8.5C20.5 15 12 20.73 12 20.73Z" />
                </svg>
              </span>
            )}
            {unreadCount > 0 && (
              <span className={styles.unread_badge}>{unreadCount}</span>
            )}
          </div>
        </div>
      </div>

      {/* КНОПКА ВИДАЛЕННЯ / ВИХОДУ З ЧАТУ */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          const confirmText = chat.isGroup
            ? "Ви впевнені, що хочете покинути цю групу?"
            : "Ви впевнені, що хочете видалити цей чат та всю історію повідомлень?";

          if (window.confirm(confirmText)) {
            handleDeleteChat(chatId, chat.isGroup);
          }
        }}
        title={chat.isGroup ? "Покинути групу" : "Видалити чат"}
        style={{
          position: "absolute",
          right: "15px",
          top: "50%",
          transform: "translateY(-50%)",
          background: "var(--bg-main)",
          border: "none",
          color: "#e74c3c",
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          opacity: isHovered ? 1 : 0,
          pointerEvents: isHovered ? "auto" : "none",
          transition: "all 0.2s ease",
          boxShadow:
            "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)",
          zIndex: 10,
        }}
        onMouseDown={(e) =>
          (e.currentTarget.style.boxShadow =
            "inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light)")
        }
        onMouseUp={(e) =>
          (e.currentTarget.style.boxShadow =
            "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)")
        }
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow =
            "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)";
        }}
      >
        {chat.isGroup ? (
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        )}
      </button>
    </div>
  );
};

export default ChatItem;
