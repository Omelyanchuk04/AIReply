import React, { useState } from "react";
import styles from "./ChatWindow.module.css";
// 🔥 ДОДАНО: Імпорт Twemoji
import Twemoji from "react-twemoji";

const isOnlyEmojis = (text) => {
  if (!text || text.trim().length === 0) return false;
  const regex = /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+$/u;
  return regex.test(text);
};

const MessageBubble = ({
  msg,
  showDate,
  dateLabel,
  isLikedByMe,
  handleLikeMessage,
  activeChat,
  onEdit,
  onDelete,
  onReply,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isImageOpen, setIsImageOpen] = useState(false);

  const jumboEmoji = isOnlyEmojis(msg.text) && !msg.imageUrl && !msg.fileUrl;

  const actionBtnStyle = {
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg-main)",
    border: "none",
    borderRadius: "50%",
    width: "32px",
    height: "32px",
    minWidth: "32px",
    padding: 0,
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow:
      "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)",
  };

  const handleMouseDown = (e) =>
    (e.currentTarget.style.boxShadow =
      "inset 2px 2px 4px var(--shadow-dark), inset -2px -2px 4px var(--shadow-light)");
  const handleMouseUp = (e) =>
    (e.currentTarget.style.boxShadow =
      "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)");

  const handleDownload = async (e) => {
    e.stopPropagation();
    try {
      const imageUrl = `http://10.72.66.81:5001${msg.imageUrl}`;
      const response = await fetch(imageUrl);
      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;

      const fileName = msg.imageUrl.split("/").pop() || "downloaded_image.jpg";
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Помилка при завантаженні зображення:", error);
    }
  };

  return (
    <React.Fragment>
      {showDate && (
        <div className={styles.date_separator}>
          <span>{dateLabel}</span>
        </div>
      )}

      {isImageOpen && msg.imageUrl && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(5px)",
            zIndex: 99999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: 1,
            animation: "fadeIn 0.2s ease",
          }}
          onClick={(e) => {
            e.stopPropagation();
            setIsImageOpen(false);
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "20px",
              right: "30px",
              display: "flex",
              gap: "15px",
              zIndex: 100000,
            }}
          >
            <button
              onClick={handleDownload}
              title="Завантажити"
              style={{
                background: "rgba(0,0,0,0.5)",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(0,0,0,0.8)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(0,0,0,0.5)")
              }
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
            </button>

            <button
              onClick={() => setIsImageOpen(false)}
              title="Закрити"
              style={{
                background: "rgba(0,0,0,0.5)",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(0,0,0,0.8)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(0,0,0,0.5)")
              }
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <img
            src={`http://10.72.66.81:5001${msg.imageUrl}`}
            alt="Збільшене зображення"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              objectFit: "contain",
              borderRadius: "8px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}
          />
        </div>
      )}

      <div
        className={`${styles.message} ${msg.sender === "me" ? styles.sent : styles.received} ${styles.fade_in}`}
        onDoubleClick={() =>
          handleLikeMessage && handleLikeMessage(msg.id || msg._id)
        }
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: "relative",
          ...(msg.imageUrl || msg.fileUrl
            ? { padding: 0, maxWidth: "300px", borderRadius: "18px" }
            : {}),
          ...(jumboEmoji
            ? {
                background: "transparent",
                boxShadow: "none",
                border: "none",
                padding: "10px 0",
              }
            : {}),
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            [msg.sender === "me" ? "right" : "left"]: "100%",
            padding: msg.sender === "me" ? "0 10px 0 0" : "0 0 0 10px",
            display: "flex",
            alignItems: "center",
            opacity: isHovered ? 1 : 0,
            pointerEvents: isHovered ? "auto" : "none",
            transition: "opacity 0.2s ease",
            zIndex: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "var(--bg-main)",
              padding: "5px 6px",
              borderRadius: "30px",
              boxShadow:
                "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)",
            }}
          >
            <button
              onClick={() => onReply(msg)}
              title="Відповісти"
              style={actionBtnStyle}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 17 4 12 9 7"></polyline>
                <path d="M20 18v-2a4 4 0 0 0-4-4H4"></path>
              </svg>
            </button>

            {msg.sender === "me" && (
              <>
                <button
                  onClick={() => onEdit(msg)}
                  title="Редагувати"
                  style={actionBtnStyle}
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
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
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>

                <button
                  onClick={() => onDelete(msg.id || msg._id)}
                  title="Видалити"
                  style={{ ...actionBtnStyle, color: "#e74c3c" }}
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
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
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.message_content_wrapper}>
          {activeChat.isGroup && msg.sender === "them" && (
            <div
              className={styles.sender_name}
              style={{
                padding:
                  msg.imageUrl || msg.fileUrl ? "10px 12px 4px 12px" : "0",
              }}
            >
              {msg.senderName}
            </div>
          )}

          {msg.replyTo && (
            <div
              style={{
                fontSize: "12px",
                padding: "6px 10px",
                margin:
                  msg.imageUrl || msg.fileUrl
                    ? "10px 12px 8px 12px"
                    : "0 0 6px 0",
                background:
                  msg.sender === "me"
                    ? "rgba(255,255,255,0.15)"
                    : "rgba(0,0,0,0.05)",
                borderLeft: `3px solid ${msg.sender === "me" ? "#fff" : "var(--accent-green)"}`,
                borderRadius: "4px 8px 8px 4px",
                opacity: 0.85,
              }}
            >
              <div
                style={{
                  fontWeight: "bold",
                  marginBottom: "3px",
                  color: msg.sender === "me" ? "#fff" : "var(--accent-green)",
                }}
              >
                {msg.replyTo.senderName}
              </div>
              <div
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "200px",
                }}
              >
                {msg.replyTo.text}
              </div>
            </div>
          )}

          {msg.imageUrl && (
            <div
              style={{
                width: "100%",
                borderTopLeftRadius: "18px",
                borderTopRightRadius: "18px",
                borderBottomLeftRadius: "0",
                borderBottomRightRadius: "0",
                overflow: "hidden",
                marginBottom: msg.text ? "8px" : "0",
              }}
            >
              <img
                src={`http://10.72.66.81:5001${msg.imageUrl}`}
                alt="Прикріплене зображення"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsImageOpen(true);
                }}
                style={{
                  width: "100%",
                  maxHeight: "220px",
                  objectFit: "cover",
                  display: "block",
                  cursor: "zoom-in",
                }}
              />
            </div>
          )}

          {msg.fileUrl && !msg.imageUrl && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 12px",
                background:
                  msg.sender === "me"
                    ? "rgba(255,255,255,0.15)"
                    : "rgba(0,0,0,0.05)",
                marginBottom: msg.text ? "8px" : "0",
                flexGrow: 1,
                borderRadius: "18px",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background:
                    msg.sender === "me"
                      ? "rgba(255,255,255,0.2)"
                      : "rgba(0,0,0,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow:
                    msg.sender !== "me"
                      ? "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)"
                      : "none",
                  flexShrink: 0,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    color: msg.sender === "me" ? "#fff" : "var(--accent-green)",
                  }}
                >
                  <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                  <polyline points="13 2 13 9 20 9"></polyline>
                </svg>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  flexGrow: 1,
                }}
              >
                <span
                  style={{
                    fontWeight: "bold",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    color: msg.sender === "me" ? "#fff" : "var(--text-primary)",
                  }}
                >
                  {msg.fileName || "Документ"}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    opacity: 0.7,
                    color:
                      msg.sender === "me" ? "#fff" : "var(--text-secondary)",
                  }}
                >
                  {msg.fileSize
                    ? (msg.fileSize / 1024 / 1024).toFixed(2) + " MB"
                    : "Невідомий розмір"}
                </span>
              </div>
              <a
                href={`http://10.72.66.81:5001${msg.fileUrl}`}
                download={msg.fileName}
                target="_blank"
                rel="noreferrer"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background:
                    msg.sender === "me" ? "#fff" : "var(--accent-green)",
                  color: msg.sender === "me" ? "var(--accent-green)" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                  boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </a>
            </div>
          )}

          <div
            className={styles.message_text}
            style={{
              padding: msg.imageUrl || msg.fileUrl ? "0 12px" : "0",
              fontSize: jumboEmoji ? "45px" : "inherit",
              lineHeight: jumboEmoji ? "1.2" : "inherit",
              textAlign: jumboEmoji ? "center" : "left",
            }}
          >
            <Twemoji
              options={{
                className: "twemoji",
                folder: "svg",
                ext: ".svg",
                base: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/",
              }}
              tag="span"
            >
              {msg.text}
            </Twemoji>

            {msg.isEdited && (
              <span
                style={{
                  fontSize: "10px",
                  opacity: 0.5,
                  marginLeft: "5px",
                  verticalAlign: "middle",
                }}
              >
                (ред.)
              </span>
            )}
          </div>

          <div
            className={styles.message_meta}
            style={{
              padding: msg.imageUrl || msg.fileUrl ? "4px 12px 10px 12px" : "0",
            }}
          >
            <div className={styles.likes_shell}>
              {msg.likes && msg.likes.length > 0 && (
                <div className={styles.avatar_stack}>
                  {msg.likes.map((liker, i) => (
                    <div
                      key={liker._id || liker.id || i}
                      title={liker.username}
                      className={styles.mini_avatar}
                      style={{
                        marginLeft: i === 0 ? "0" : "-8px",
                        zIndex: msg.likes.length - i,
                      }}
                    >
                      {liker.username ? liker.username[0].toUpperCase() : "U"}
                    </div>
                  ))}
                </div>
              )}

              <button
                className={`${styles.like_btn} ${isLikedByMe ? styles.liked : ""}`}
                onClick={() =>
                  handleLikeMessage && handleLikeMessage(msg.id || msg._id)
                }
                title={isLikedByMe ? "Прибрати лайк" : "Лайкнути"}
              >
                <svg
                  className={styles.heart}
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="currentColor"
                >
                  <path d="M12 20.73C12 20.73 3.5 15 3.5 8.5C3.5 5.5 5.5 3.5 8.5 3.5C10.28 3.5 11.37 4.29 12 5.15C12.63 4.29 13.72 3.5 15.5 3.5C18.5 3.5 20.5 5.5 20.5 8.5C20.5 15 12 20.73 12 20.73Z" />
                </svg>
              </button>
            </div>

            <div className={styles.meta_right}>
              {/* 🔥 ДОДАНО: Позначка ШІ з SVG */}
              {msg.isAiGenerated && (
                <span
                  title="Згенеровано ШІ"
                  style={{
                    fontSize: "11px",
                    marginRight: "6px",
                    color:
                      msg.sender === "me"
                        ? "rgba(255, 255, 255, 0.85)"
                        : "var(--accent-green)",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    fontWeight: "600",
                    background:
                      msg.sender === "me"
                        ? "rgba(255, 255, 255, 0.15)"
                        : "var(--bg-main)",
                    padding: "2px 8px",
                    borderRadius: "10px",
                    boxShadow:
                      msg.sender !== "me"
                        ? "inset 1px 1px 3px var(--shadow-dark), inset -1px -1px 3px var(--shadow-light)"
                        : "none",
                  }}
                >
                  <svg
                    viewBox="0 0 100 100"
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    style={{ display: "inline-block", verticalAlign: "middle" }}
                  >
                    <g
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M 22 18 V 26 M 18 22 H 26" />
                      <path d="M 50 15 A 30 30 0 0 0 80 45 A 30 30 0 0 0 50 75 A 30 30 0 0 0 20 45 A 30 30 0 0 0 50 15 Z" />
                      <path d="M 78 68 A 12 12 0 0 0 90 80 A 12 12 0 0 0 78 92 A 12 12 0 0 0 66 80 A 12 12 0 0 0 78 68 Z" />
                      <path d="M 76 18 A 8 8 0 0 0 84 26 A 8 8 0 0 0 76 34 A 8 8 0 0 0 68 26 A 8 8 0 0 0 76 18 Z" />
                    </g>
                  </svg>
                  AI
                </span>
              )}

              <span className={styles.message_time}>{msg.time}</span>
              {msg.sender === "me" && (
                <span className={styles.read_status}>
                  {msg.isRead ? " ✓✓" : " ✓"}
                </span>
              )}
            </div>
          </div>

          {activeChat.isGroup && msg.sender === "me" && msg.readByText && (
            <div
              className={styles.read_by_label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: msg.imageUrl || msg.fileUrl ? "0 12px 8px 12px" : "0",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="12"
                height="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0.7 }}
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              {msg.readByText.replace("Прочитали: ", "")}
            </div>
          )}
        </div>
      </div>
    </React.Fragment>
  );
};

export default MessageBubble;
