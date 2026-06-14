import React from "react";
import styles from "./Sidebar.module.css";
import ChatItem from "./ChatItem";
import SearchResultItem from "./SearchResultItem";

const ChatList = ({
  searchQuery,
  searchResults,
  isSearching,
  sortedChats,
  activeChat,
  onlineUsers,
  handleChatSelect,
  handleDeleteChat, // 🔥 ДОДАНО: Отримуємо функцію видалення
}) => {
  return (
    <div className={styles.chat_list}>
      {searchQuery && searchQuery.trim().length > 0 ? (
        searchResults.length > 0 ? (
          searchResults.map((foundUser) => {
            const isFoundUserOnline = onlineUsers.includes(foundUser._id);
            return (
              <SearchResultItem
                key={foundUser._id}
                foundUser={foundUser}
                isFoundUserOnline={isFoundUserOnline}
                handleChatSelect={handleChatSelect}
              />
            );
          })
        ) : (
          <div
            style={{
              padding: "20px",
              textAlign: "center",
              color: "var(--text-secondary)",
            }}
          >
            {isSearching ? "Пошук..." : "Користувачів не знайдено"}
          </div>
        )
      ) : (
        sortedChats.map((chat) => {
          const chatId = chat._id || chat.id;
          const isChatOnline =
            !chat.isGroup && onlineUsers.includes(String(chatId));
          return (
            <ChatItem
              key={chatId}
              chat={chat}
              activeId={activeChat?._id || activeChat?.id}
              isChatOnline={isChatOnline}
              handleChatSelect={handleChatSelect}
              handleDeleteChat={handleDeleteChat} // 🔥 ПЕРЕДАЄМО ДАЛІ В САМУ ПЛАШКУ ЧАТУ
            />
          );
        })
      )}
    </div>
  );
};

export default ChatList;
