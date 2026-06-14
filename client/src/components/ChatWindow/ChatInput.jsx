import React, { useEffect, useRef, useState } from "react";
import styles from "./ChatWindow.module.css";
import EmojiPicker from "emoji-picker-react";

const ChatInput = ({
  inputValue,
  setInputValue,
  handleSendMessage,
  editingMessage,
  setEditingMessage,
  handleEditMessage,
  replyingMessage,
  setReplyingMessage,
}) => {
  const inputRef = useRef(null);

  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    if (editingMessage) setInputValue(editingMessage.text);
    if (replyingMessage && inputRef.current) inputRef.current.focus();
  }, [editingMessage, replyingMessage, setInputValue]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onEmojiClick = (emojiObject) => {
    setInputValue((prev) => prev + emojiObject.emoji);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith("image/")) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
      if (inputRef.current) inputRef.current.focus();
    }
  };

  // 🔥 ДОДАНО: Функція для обробки вставки (Ctrl+V / Cmd+V)
  const handlePaste = (e) => {
    // Отримуємо дані з буфера обміну
    const clipboardItems = e.clipboardData?.items;
    if (!clipboardItems) return;

    // Перебираємо всі елементи в буфері
    for (let i = 0; i < clipboardItems.length; i++) {
      const item = clipboardItems[i];

      // Якщо це файл (картинка, документ тощо)
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) {
          setSelectedFile(file);

          // Якщо це картинка — робимо прев'ю
          if (file.type.startsWith("image/")) {
            setPreviewUrl(URL.createObjectURL(file));
          } else {
            setPreviewUrl(null); // Якщо інший файл — показуємо іконку документа
          }

          // Зупиняємо цикл, якщо знайшли файл, щоб не обробляти зайве
          break;
        }
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (!inputValue.trim() && !selectedFile) return;

    if (editingMessage) {
      handleEditMessage(editingMessage.id || editingMessage._id, inputValue);
      setEditingMessage(null);
    } else {
      const replyData = replyingMessage
        ? {
            messageId: replyingMessage.id || replyingMessage._id,
            text: replyingMessage.text || "📷 Фото/Файл",
            senderName:
              replyingMessage.senderName ||
              (replyingMessage.sender === "me" ? "Ви" : "Співрозмовник"),
          }
        : null;

      handleSendMessage(inputValue, replyData, selectedFile);
      setReplyingMessage(null);
    }

    setInputValue("");
    clearFile();
    setShowEmojiPicker(false);
  };

  const iconBtnStyles = {
    background: "var(--bg-main)",
    border: "none",
    color: "var(--text-secondary)",
    cursor: "pointer",
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow:
      "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)",
    transition: "all 0.2s",
    flexShrink: 0,
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-main)",
        transition: "all 0.3s ease",
        position: "relative",
      }}
    >
      {editingMessage && (
        <div
          style={{
            padding: "8px 20px",
            fontSize: "13px",
            color: "var(--text-secondary)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--accent-green)",
            }}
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
            Редагування повідомлення...
          </span>
          <button
            onClick={() => {
              setEditingMessage(null);
              setInputValue("");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#e74c3c",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "13px",
            }}
          >
            Скасувати{" "}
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
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      )}

      {replyingMessage && !editingMessage && (
        <div
          style={{
            padding: "8px 20px",
            fontSize: "13px",
            color: "var(--text-secondary)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid var(--shadow-light)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              overflow: "hidden",
            }}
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
              style={{ color: "var(--accent-green)", flexShrink: 0 }}
            >
              <polyline points="9 17 4 12 9 7"></polyline>
              <path d="M20 18v-2a4 4 0 0 0-4-4H4"></path>
            </svg>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  fontWeight: "bold",
                  color: "var(--accent-green)",
                  fontSize: "11px",
                }}
              >
                Відповідь для{" "}
                {replyingMessage.senderName ||
                  (replyingMessage.sender === "me" ? "Вас" : "Співрозмовника")}
              </span>
              <span
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "250px",
                  opacity: 0.8,
                }}
              >
                {replyingMessage.text}
              </span>
            </div>
          </div>
          <button
            onClick={() => setReplyingMessage(null)}
            style={{
              background: "none",
              border: "none",
              color: "#e74c3c",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "13px",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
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
      )}

      {(previewUrl || selectedFile) && !editingMessage && (
        <div
          style={{
            padding: "10px 20px",
            display: "flex",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: previewUrl ? "6px" : "12px 16px",
              background: "var(--bg-main)",
              borderRadius: "14px",
              boxShadow:
                "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)",
            }}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  height: "80px",
                  borderRadius: "8px",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  color: "var(--text-primary)",
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "rgba(255,255,255,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.2)",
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
                    style={{ color: "var(--accent-green)" }}
                  >
                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                    <polyline points="13 2 13 9 20 9"></polyline>
                  </svg>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    maxWidth: "200px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {selectedFile.name}
                  </span>
                  <span
                    style={{ fontSize: "11px", color: "var(--text-secondary)" }}
                  >
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
            )}
            <button
              onClick={clearFile}
              type="button"
              style={{
                position: "absolute",
                top: "-8px",
                right: "-8px",
                background: "var(--bg-main)",
                color: "#e74c3c",
                border: "none",
                borderRadius: "50%",
                width: "24px",
                height: "24px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                width="14"
                height="14"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
      )}

      {showEmojiPicker && (
        <div
          ref={emojiPickerRef}
          style={{
            position: "absolute",
            bottom: "80px",
            left: "20px",
            zIndex: 100,
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            borderRadius: "8px",
          }}
        >
          <EmojiPicker
            onEmojiClick={onEmojiClick}
            theme="auto"
            searchPlaceHolder="Пошук..."
            emojiStyle="twitter"
          />
        </div>
      )}

      <form
        className={styles.input_area}
        onSubmit={onSubmit}
        style={{
          paddingTop:
            editingMessage || replyingMessage || selectedFile ? "8px" : "20px",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: "12px", marginRight: "12px" }}>
          <button
            type="button"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            title="Емодзі"
            style={iconBtnStyles}
            onMouseDown={(e) =>
              (e.currentTarget.style.boxShadow =
                "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)")
            }
            onMouseUp={(e) =>
              (e.currentTarget.style.boxShadow =
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow =
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
            }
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
            >
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
              <line x1="9" y1="9" x2="9.01" y2="9"></line>
              <line x1="15" y1="9" x2="15.01" y2="9"></line>
            </svg>
          </button>

          {!editingMessage && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                title="Прикріпити файл"
                style={iconBtnStyles}
                onMouseDown={(e) =>
                  (e.currentTarget.style.boxShadow =
                    "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)")
                }
                onMouseUp={(e) =>
                  (e.currentTarget.style.boxShadow =
                    "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow =
                    "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
                }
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
                >
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                </svg>
              </button>
            </>
          )}
        </div>

        {/* 🔥 ДОДАНО: onPaste={handlePaste} */}
        <input
          ref={inputRef}
          type="text"
          placeholder="Напишіть повідомлення..."
          className={styles.message_input}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onPaste={handlePaste}
          style={{ flexGrow: 1 }}
        />

        <button
          type="submit"
          className={styles.send_btn}
          style={{ marginLeft: "12px" }}
        >
          {editingMessage ? (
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
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          ) : (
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
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatInput;
