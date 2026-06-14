import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Dashboard.module.css";
import Sidebar from "../../components/Sidebar/Sidebar.jsx";
import ChatWindow from "../../components/ChatWindow/ChatWindow.jsx";
import api from "../../api/axios";
import { useChat } from "../../hooks/useChat";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  const {
    chats,
    activeChat,
    messages,
    onlineUsers,
    isLoading,
    handleChatSelect,
    handleSendMessage,
    setMessages,
    notifyLike,
    loadMoreMessages,
    hasMore,
    isLoadingMore,
    handleEditMessage,
    handleDeleteMessage,
    handleDeleteChat,
  } = useChat(user);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      setIsSearching(true);
      const response = await api.get(`/users/search?query=${query}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const onSelectChat = (chat) => {
    handleChatSelect(chat);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleLikeMessage = async (messageId) => {
    // 1. ОПТИМІСТИЧНЕ ОНОВЛЕННЯ (Миттєва реакція UI)
    setMessages((prevMessages) =>
      prevMessages.map((msg) => {
        const id = msg._id || msg.id;

        if (id === messageId) {
          const currentLikes = msg.likes || [];
          const currentUserId = user._id || user.id;

          // Перевіряємо, чи ми вже лайкали
          const hasLiked = currentLikes.some(
            (liker) => String(liker._id || liker.id) === String(currentUserId),
          );

          let newLikes;
          if (hasLiked) {
            // Знімаємо лайк (видаляємо себе з локального масиву)
            newLikes = currentLikes.filter(
              (liker) =>
                String(liker._id || liker.id) !== String(currentUserId),
            );
          } else {
            // Ставимо лайк (додаємо себе в локальний масив, щоб одразу намалювати аватарку)
            newLikes = [
              ...currentLikes,
              { _id: currentUserId, username: user.username },
            ];
          }

          return { ...msg, likes: newLikes };
        }
        return msg;
      }),
    );

    // 2. ФОНОВИЙ ЗАПИТ НА СЕРВЕР (Користувач цього вже не чекає)
    try {
      const response = await api.post(`/messages/${messageId}/like`);
      const updatedMessage = response.data; // Точні дані з БД

      // (Опціонально) Фінальна синхронізація, щоб переконатися, що все 100% співпадає з БД
      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          const id = msg._id || msg.id;
          if (id === messageId) {
            return { ...msg, likes: updatedMessage.likes };
          }
          return msg;
        }),
      );

      // Сповіщаємо співрозмовника через Socket.io
      const receiverId = activeChat?._id || activeChat?.id;
      notifyLike(updatedMessage, receiverId, activeChat?.isGroup);
    } catch (error) {
      console.error("Помилка при обробці лайка:", error);
    }
  };

  const handleBackToList = () => {
    handleChatSelect(null);
  };

  if (!user) return null;

  return (
    <div className={styles.dashboard_container}>
      {(!isMobile || !activeChat) && (
        <Sidebar
          user={user}
          chats={chats}
          activeChat={activeChat}
          handleChatSelect={onSelectChat}
          handleLogout={handleLogout}
          searchQuery={searchQuery}
          handleSearch={handleSearch}
          searchResults={searchResults}
          isSearching={isSearching}
          onlineUsers={onlineUsers}
          handleDeleteChat={handleDeleteChat}
        />
      )}

      {(!isMobile || activeChat) && (
        <ChatWindow
          activeChat={activeChat}
          messages={messages}
          isLoading={isLoading}
          handleSendMessage={handleSendMessage}
          handleLikeMessage={handleLikeMessage}
          isMobile={isMobile}
          handleBackToList={handleBackToList}
          currentUser={user}
          loadMoreMessages={loadMoreMessages}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          chats={chats}
          handleEditMessage={handleEditMessage}
          handleDeleteMessage={handleDeleteMessage}
        />
      )}
    </div>
  );
};

export default Dashboard;
