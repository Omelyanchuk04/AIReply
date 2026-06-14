import React from "react";
import styles from "./Sidebar.module.css";

const CreateGroupModal = ({
  setIsModalOpen,
  groupName,
  setGroupName,
  selectedUsers,
  toggleUserSelection,
  handleCreateGroup,
  chats,
}) => (
  <div className={styles.modal_overlay}>
    <div className={styles.modal_content}>
      <h3 style={{ color: "var(--text-primary)" }}>Створити нову групу</h3>
      <input
        type="text"
        placeholder="Назва групи..."
        className={styles.search_input}
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        style={{ marginBottom: "15px", marginTop: "15px" }}
      />
      <p
        style={{
          fontSize: "12px",
          margin: "10px 0",
          color: "var(--text-secondary)",
        }}
      >
        Виберіть учасників:
      </p>
      <div className={styles.modal_user_list}>
        {chats
          .filter((c) => !c.isGroup)
          .map((u) => (
            <div
              key={u.id || u._id}
              className={`${styles.modal_user_item} ${selectedUsers.includes(u.id || u._id) ? styles.selected : ""}`}
              onClick={() => toggleUserSelection(u.id || u._id)}
            >
              {u.username}
            </div>
          ))}
      </div>
      <div className={styles.modal_actions}>
        <button
          onClick={() => setIsModalOpen(false)}
          style={{
            background: "transparent",
            border: "none",
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          Скасувати
        </button>
        <button
          className={styles.create_btn}
          onClick={handleCreateGroup}
          disabled={!groupName.trim() || selectedUsers.length === 0}
        >
          Створити
        </button>
      </div>
    </div>
  </div>
);

export default CreateGroupModal;
