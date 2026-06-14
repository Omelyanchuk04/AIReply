import React, { useState, useRef, useEffect } from "react";
import styles from "./ChatWindow.module.css";
import api from "../../api/axios";
import { useTheme } from "../../components/ThemeContext";

import ChatHeader from "./ChatHeader";
import EmptyChat from "./EmptyChat";
import ChatInput from "./ChatInput";
import AISuggestions from "./AISuggestions";
import MessageList from "./MessageList";
import GroupInfoModal from "./GroupInfoModal";

const ChatWindow = ({
  activeChat,
  messages,
  isLoading,
  chats,
  handleSendMessage,
  handleLikeMessage,
  isMobile,
  handleBackToList,
  currentUser,
  loadMoreMessages,
  hasMore,
  isLoadingMore,
  handleEditMessage,
  handleDeleteMessage,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [editingMessage, setEditingMessage] = useState(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [replyingMessage, setReplyingMessage] = useState(null);

  const [showScrollButton, setShowScrollButton] = useState(false);

  const { theme, toggleTheme } = useTheme();

  const messagesEndRef = useRef(null);
  const messagesAreaRef = useRef(null);
  const prevChatIdRef = useRef(null);
  const previousScrollHeightRef = useRef(0);
  const prevMessagesLengthRef = useRef(0);
  const lastProcessedMessageIdRef = useRef(null);

  // Реф для запам'ятовування ID останнього повідомлення
  const prevLastMessageIdRef = useRef(null);

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;

    if (scrollTop <= 10 && hasMore && !isLoadingMore) {
      previousScrollHeightRef.current = scrollHeight;
      if (loadMoreMessages) loadMoreMessages();
    }

    const isFarFromBottom = scrollHeight - scrollTop - clientHeight > 300;
    setShowScrollButton(isFarFromBottom);
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "auto" });
    }
  };

  // ІДЕАЛЬНА ЛОГІКА СКРОЛУ (Відрізняє нові повідомлення від пагінації)
  useEffect(() => {
    if (isLoading || !messages || messages.length === 0) return;

    const currentChatId = activeChat?._id || activeChat?.id;
    const isNewChat = currentChatId !== prevChatIdRef.current;

    // Беремо ID найнижчого (останнього) повідомлення
    const currentLastMessage = messages[messages.length - 1];
    const currentLastMessageId =
      currentLastMessage?._id ||
      currentLastMessage?.id ||
      currentLastMessage?.text;

    // Перевіряємо, чи змінилося САМЕ останнє повідомлення (хтось написав нове)
    const isNewMessageAtBottom =
      prevLastMessageIdRef.current !== null &&
      prevLastMessageIdRef.current !== currentLastMessageId &&
      !isNewChat;

    // Оновлюємо рефи для наступного рендеру
    prevLastMessageIdRef.current = currentLastMessageId;

    const forceScrollDown = (behavior) => {
      setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior });
        }
      }, 100);
    };

    if (isNewChat) {
      // 1. Відкрили новий чат — миттєво падаємо вниз
      forceScrollDown("auto");
      prevChatIdRef.current = currentChatId;
      previousScrollHeightRef.current = 0;
    } else if (previousScrollHeightRef.current > 0) {
      // 2. ПАГІНАЦІЯ (підвантажили старі повідомлення зверху)
      // Компенсуємо висоту нових блоків, щоб візуально залишитись на тому ж місці!
      if (messagesAreaRef.current) {
        messagesAreaRef.current.scrollTop =
          messagesAreaRef.current.scrollHeight -
          previousScrollHeightRef.current;
      }
      previousScrollHeightRef.current = 0; // Скидаємо після використання
    } else if (isNewMessageAtBottom) {
      // 3. ПРИЙШЛО АБО ВІДПРАВЛЕНО НОВЕ ПОВІДОМЛЕННЯ (знизу)
      forceScrollDown("smooth");
    }

    // Оновлюємо довжину (про всяк випадок для інших логік)
    prevMessagesLengthRef.current = messages.length;
  }, [messages, activeChat, isLoading]);

  useEffect(() => {
    setSuggestions([]);
    setEditingMessage(null);
    setReplyingMessage(null);
    setIsGroupModalOpen(false);
    setShowScrollButton(false);
    lastProcessedMessageIdRef.current = null;
  }, [activeChat]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!messages || messages.length === 0) return setSuggestions([]);
      const lastMessage = messages[messages.length - 1];
      const messageId = lastMessage._id || lastMessage.id || lastMessage.text;

      if (lastProcessedMessageIdRef.current === messageId) return;

      if (lastMessage.sender === "them") {
        lastProcessedMessageIdRef.current = messageId;
        setIsAiLoading(true);
        try {
          const chatHistory = messages.slice(-10).map((m) => ({
            sender: m.sender,
            text: m.text,
            time: m.time,
            senderName:
              m.sender === "them"
                ? activeChat.username || activeChat.name || "Співрозмовник"
                : "Я",
          }));
          const response = await api.post("/ai/suggest", { chatHistory });
          setSuggestions(response.data.suggestions || []);
        } catch (error) {
          console.error("Помилка ШІ:", error);
          setSuggestions([]);
        } finally {
          setIsAiLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    };
    fetchSuggestions();
  }, [messages, activeChat]);

  const handleSuggestionClick = (text) => {
    // 🔥 Текст, replyTo=null, file=null, isAiGenerated=true
    handleSendMessage(text, null, null, true);
    setSuggestions([]);
  };

  const themeBtnStyles = {
    background: "var(--bg-main)",
    border: "none",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    boxShadow:
      "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)",
    transition:
      "background-color 0.3s ease, color 0.3s ease, transform 0.3s ease, box-shadow 0.1s ease",
  };

  const handleBtnEvents = {
    onMouseDown: (e) =>
      (e.currentTarget.style.boxShadow =
        "inset 3px 3px 7px var(--shadow-dark), inset -3px -3px 7px var(--shadow-light)"),
    onMouseUp: (e) =>
      (e.currentTarget.style.boxShadow =
        "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)"),
    onMouseLeave: (e) =>
      (e.currentTarget.style.boxShadow =
        "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)"),
  };

  return (
    <main className={styles.chat_window} style={{ position: "relative" }}>
      {activeChat ? (
        <>
          <ChatHeader
            activeChat={activeChat}
            isMobile={isMobile}
            handleBackToList={handleBackToList}
            theme={theme}
            toggleTheme={toggleTheme}
            themeBtnStyles={themeBtnStyles}
            handleBtnEvents={handleBtnEvents}
            onOpenGroupInfo={() => setIsGroupModalOpen(true)}
          />

          {isGroupModalOpen && activeChat.isGroup && (
            <GroupInfoModal
              activeChat={activeChat}
              chats={chats}
              onClose={() => setIsGroupModalOpen(false)}
              currentUser={currentUser}
            />
          )}

          <MessageList
            messages={messages}
            isLoading={isLoading}
            isLoadingMore={isLoadingMore}
            messagesAreaRef={messagesAreaRef}
            handleScroll={handleScroll}
            messagesEndRef={messagesEndRef}
            activeChat={activeChat}
            currentUser={currentUser}
            handleLikeMessage={handleLikeMessage}
            onEdit={setEditingMessage}
            onDelete={handleDeleteMessage}
            onReply={setReplyingMessage}
          />

          {/* ПЛАВАЮЧА КНОПКА "ВНИЗ" */}
          {showScrollButton && (
            <button
              onClick={scrollToBottom}
              title="Прогорнути вниз"
              style={{
                position: "absolute",
                bottom: "100px",
                right: "20px",
                width: "45px",
                height: "45px",
                borderRadius: "50%",
                background: "var(--bg-main)",
                color: "var(--text-primary)",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)",
                zIndex: 50,
                transition: "opacity 0.3s ease, transform 0.2s ease",
                animation: "popIn 0.3s ease",
              }}
              onMouseDown={(e) =>
                (e.currentTarget.style.boxShadow =
                  "inset 3px 3px 7px var(--shadow-dark), inset -3px -3px 7px var(--shadow-light)")
              }
              onMouseUp={(e) =>
                (e.currentTarget.style.boxShadow =
                  "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.boxShadow =
                  "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)")
              }
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
          )}

          {inputValue.trim() === "" && !editingMessage && !replyingMessage && (
            <AISuggestions
              suggestions={suggestions}
              isAiLoading={isAiLoading}
              handleSuggestionClick={handleSuggestionClick}
            />
          )}

          <ChatInput
            inputValue={inputValue}
            setInputValue={setInputValue}
            handleSendMessage={handleSendMessage}
            editingMessage={editingMessage}
            setEditingMessage={setEditingMessage}
            handleEditMessage={handleEditMessage}
            replyingMessage={replyingMessage}
            setReplyingMessage={setReplyingMessage}
          />
        </>
      ) : (
        <EmptyChat
          theme={theme}
          toggleTheme={toggleTheme}
          themeBtnStyles={themeBtnStyles}
          handleBtnEvents={handleBtnEvents}
        />
      )}
    </main>
  );
};

export default ChatWindow;
