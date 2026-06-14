import React from "react";
import styles from "./Sidebar.module.css";

const SearchResultItem = ({
  foundUser,
  isFoundUserOnline,
  handleChatSelect,
}) => (
  <div
    className={styles.chat_item}
    onClick={() =>
      handleChatSelect({
        id: foundUser._id,
        username: foundUser.username,
        isNewChat: true,
      })
    }
  >
    <div className={styles.avatar_wrapper}>
      <div className={styles.user_avatar}>
        {foundUser.username[0].toUpperCase()}
      </div>
      {isFoundUserOnline && <span className={styles.online_status_dot} />}
    </div>
    <div className={styles.chat_info}>
      <h4 style={{ color: "var(--text-primary)" }}>{foundUser.username}</h4>
      <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>
        Написати повідомлення...
      </p>
    </div>
  </div>
);

export default SearchResultItem;
