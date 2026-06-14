import React from "react";
import styles from "./ChatWindow.module.css";
import ThemeIcon from "./ThemeIcon";

const EmptyChat = ({ theme, toggleTheme, themeBtnStyles, handleBtnEvents }) => (
  <div className={styles.no_chat_selected} style={{ position: "relative" }}>
    <button
      onClick={toggleTheme}
      style={{
        ...themeBtnStyles,
        position: "absolute",
        top: "20px",
        right: "20px",
      }}
      title={
        theme === "light" ? "Увімкнути темну тему" : "Увімкнути світлу тему"
      }
      {...handleBtnEvents}
    >
      <ThemeIcon theme={theme} />
    </button>
    <div style={{ textAlign: "center" }}>
      <div
        className={styles.no_chat_icon}
        style={{ fontSize: "40px", marginBottom: "10px" }}
      ></div>
      <p>Оберіть чат, щоб почати спілкування</p>
    </div>
  </div>
);

export default EmptyChat;
