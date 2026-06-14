import React from "react";
import styles from "./ChatWindow.module.css";
import ThemeIcon from "./ThemeIcon";

const ChatHeader = ({
  activeChat,
  isMobile,
  handleBackToList,
  theme,
  toggleTheme,
  themeBtnStyles,
  handleBtnEvents,
  onOpenGroupInfo,
}) => (
  <div
    className={styles.chat_header}
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
      {isMobile && (
        <button
          onClick={handleBackToList}
          className={styles.back_btn}
          title="Назад до чатів"
          {...handleBtnEvents}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}

      {/* Назва клікабельна для груп */}
      <h3
        style={{
          margin: 0,
          cursor: activeChat.isGroup ? "pointer" : "default",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
        onClick={activeChat.isGroup ? onOpenGroupInfo : undefined}
        title={activeChat.isGroup ? "Клікніть, щоб побачити учасників" : ""}
      >
        {activeChat.username || activeChat.name}

        {/* 🔥 ЗАМІНЕНО: Неоморфна SVG іконка інформації замість емодзі */}
        {activeChat.isGroup && (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "26px",
              height: "26px",
              color: "var(--text-secondary)",
              background: "var(--bg-main)",
              borderRadius: "50%",
              boxShadow:
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)",
              transition: "all 0.2s ease",
            }}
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
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </span>
        )}
      </h3>
    </div>

    <button
      onClick={toggleTheme}
      style={themeBtnStyles}
      title={
        theme === "light" ? "Увімкнути темну тему" : "Увімкнути світлу тему"
      }
      {...handleBtnEvents}
    >
      <ThemeIcon theme={theme} />
    </button>
  </div>
);

export default ChatHeader;
