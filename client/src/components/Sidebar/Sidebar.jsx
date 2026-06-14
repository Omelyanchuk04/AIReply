import React, { useState } from "react";
import styles from "./Sidebar.module.css";
import api from "../../api/axios";
import { useTheme } from "../../components/ThemeContext";

// Імпортуємо розбиті компоненти
import UserProfile from "./UserProfile";
import CreateGroupModal from "./CreateGroupModal";
import SearchBox from "./SearchBox";
import ChatList from "./ChatList";

const Sidebar = ({
  user,
  chats,
  activeChat,
  handleChatSelect,
  handleDeleteChat, // 👈 Функція зайшла сюди
  handleLogout,
  searchQuery,
  handleSearch,
  searchResults,
  isSearching,
  onlineUsers = [],
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);

  const { theme } = useTheme();

  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;
    try {
      await api.post("/users/groups", {
        name: groupName,
        members: selectedUsers,
      });
      setIsModalOpen(false);
      setGroupName("");
      setSelectedUsers([]);
    } catch (error) {
      console.error("Помилка створення групи:", error);
    }
  };

  const sortedChats = [...chats].sort((a, b) => {
    const aNeedsAttention = (a.unreadCount || 0) > 0 || a.hasNewLike;
    const bNeedsAttention = (b.unreadCount || 0) > 0 || b.hasNewLike;

    if (aNeedsAttention && !bNeedsAttention) return -1;
    if (!aNeedsAttention && bNeedsAttention) return 1;

    const timeA = new Date(a.lastMsgTime || a.lastMessageTime || 0).getTime();
    const timeB = new Date(b.lastMsgTime || b.lastMessageTime || 0).getTime();

    return timeB - timeA;
  });

  return (
    <aside className={styles.sidebar}>
      <UserProfile
        user={user}
        theme={theme}
        setIsModalOpen={setIsModalOpen}
        handleLogout={handleLogout}
      />

      {isModalOpen && (
        <CreateGroupModal
          setIsModalOpen={setIsModalOpen}
          groupName={groupName}
          setGroupName={setGroupName}
          selectedUsers={selectedUsers}
          toggleUserSelection={toggleUserSelection}
          handleCreateGroup={handleCreateGroup}
          chats={chats}
        />
      )}

      <SearchBox searchQuery={searchQuery} handleSearch={handleSearch} />

      <ChatList
        searchQuery={searchQuery}
        searchResults={searchResults}
        isSearching={isSearching}
        sortedChats={sortedChats}
        activeChat={activeChat}
        onlineUsers={onlineUsers}
        handleChatSelect={handleChatSelect}
        handleDeleteChat={handleDeleteChat} // 🔥 ПЕРЕДАЄМО ФУНКЦІЮ ДАЛІ!
      />
    </aside>
  );
};

export default Sidebar;
