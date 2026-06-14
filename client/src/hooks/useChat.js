import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import api from "../api/axios";
import { formatTime, checkIsRead, formatReadBy } from "../utils/chatUtils";

// Функція відтворення звуку
const playNotificationSound = () => {
  const audio = new Audio("/notification.mp3");
  audio.play().catch((err) => {
    console.warn("Браузер заблокував автозапуск звуку:", err);
  });
};

// Функція для системних сповіщень браузера
const showBrowserNotification = (msg, isGroupMsg) => {
  if (!("Notification" in window) || Notification.permission !== "granted")
    return;

  if (document.visibilityState === "visible") return;

  const title = isGroupMsg
    ? `Груповий чат: ${msg.senderName}`
    : `Повідомлення від ${msg.senderName}`;

  let bodyText = msg.content;
  if (msg.imageUrl) bodyText = "📷 Фото";
  else if (msg.fileUrl) bodyText = `📎 ${msg.fileName}`;

  const notification = new Notification(title, {
    body: bodyText,
    icon: "/favicon.ico",
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
};

export const useChat = (user) => {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const socketRef = useRef(null);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // --- 1. Ініціалізація Сокета ---
  useEffect(() => {
    if (!user) return;

    if (!socketRef.current) {
      socketRef.current = io("http://10.72.66.81:5001", {
        transports: ["websocket", "polling"],
        withCredentials: true,
        autoConnect: false,
      });
    }

    const sckt = socketRef.current;
    if (!sckt.connected) sckt.connect();

    sckt.on("connect", () => {
      sckt.emit("join", user._id || user.id);
    });

    sckt.on("get_online_users", (users) => setOnlineUsers(users));

    return () => {
      if (sckt) sckt.disconnect();
    };
  }, [user]);

  // --- 2. Завантаження списку чатів ---
  const fetchChats = async () => {
    try {
      const response = await api.get("/users/chats");
      setChats(response.data);
    } catch (err) {
      console.error("Помилка чатів:", err);
    }
  };

  useEffect(() => {
    if (user) fetchChats();
  }, [user]);

  // --- 3. Обробка подій сокета ---
  useEffect(() => {
    const sckt = socketRef.current;
    if (!sckt) return;

    const handleReadUpdate = ({ chatId, readerId, readerName, isGroup }) => {
      setActiveChat((prevActive) => {
        const activeId = prevActive?._id || prevActive?.id;
        if (!activeId) return prevActive;

        let shouldUpdate = false;

        if (isGroup) {
          if (String(chatId) === String(activeId)) shouldUpdate = true;
        } else {
          if (String(readerId) === String(activeId)) shouldUpdate = true;
        }

        if (shouldUpdate) {
          setMessages((prevMsgs) =>
            prevMsgs.map((msg) => {
              if (!isGroup && msg.sender === "me") {
                return { ...msg, isRead: true };
              }

              const alreadyInList =
                msg.readBy &&
                msg.readBy.some((u) => String(u._id || u) === String(readerId));
              if (!alreadyInList) {
                const newReader = {
                  _id: readerId,
                  username: readerName || "Хтось",
                };
                const newReadBy = [...(msg.readBy || []), newReader];
                const isNowRead = newReadBy.length > 1;

                return {
                  ...msg,
                  isRead: isNowRead,
                  readBy: newReadBy,
                  readByText: formatReadBy(newReadBy, msg.senderIdOriginal),
                };
              }
              return msg;
            }),
          );
        }
        return prevActive;
      });
    };

    const handleNewMessage = (msg, isGroupMsg) => {
      const currentUserId = user._id || user.id;

      if (String(msg.senderId) !== String(currentUserId)) {
        playNotificationSound();
        showBrowserNotification(msg, isGroupMsg);
      }

      setChats((prevChats) => {
        let targetChatId;
        if (isGroupMsg) {
          targetChatId = msg.groupId;
        } else {
          targetChatId =
            String(msg.senderId) === String(currentUserId)
              ? activeChat?._id || activeChat?.id
              : msg.senderId;
        }

        if (!targetChatId) return prevChats;

        const chatExists = prevChats.some(
          (c) => String(c._id || c.id) === String(targetChatId),
        );

        let lastMsgText = msg.content;
        if (msg.imageUrl) lastMsgText = "📷 Фото";
        else if (msg.fileUrl) lastMsgText = `📎 ${msg.fileName}`;

        let updatedChats;

        if (chatExists) {
          updatedChats = prevChats.map((chat) => {
            const chatId = String(chat._id || chat.id);
            if (chatId === String(targetChatId)) {
              const activeId = activeChat?._id || activeChat?.id;
              const isActive = activeId && String(activeId) === chatId;
              const isFromMe = String(msg.senderId) === String(currentUserId);

              const newUnreadCount =
                !isActive && !isFromMe
                  ? (chat.unreadCount || 0) + 1
                  : chat.unreadCount;

              return {
                ...chat,
                unreadCount: newUnreadCount,
                lastMsg: lastMsgText,
                lastMsgTime: msg.timestamp || new Date().toISOString(),
              };
            }
            return chat;
          });
        } else {
          if (String(msg.senderId) === String(currentUserId)) return prevChats;

          const newChat = {
            _id: targetChatId,
            id: targetChatId,
            username: msg.senderName || "Новий користувач",
            isGroup: isGroupMsg,
            lastMsg: lastMsgText,
            lastMsgTime: msg.timestamp || new Date().toISOString(),
            unreadCount: 1,
          };
          updatedChats = [newChat, ...prevChats];
        }

        return updatedChats.sort(
          (a, b) => new Date(b.lastMsgTime) - new Date(a.lastMsgTime),
        );
      });

      setActiveChat((prevActive) => {
        const activeId = prevActive?._id || prevActive?.id;

        let isRelevant = false;
        if (isGroupMsg) {
          if (activeId && String(msg.groupId) === String(activeId))
            isRelevant = true;
        } else {
          const isFromPartner = String(msg.senderId) === String(activeId);
          const isFromMe = String(msg.senderId) === String(currentUserId);
          if (activeId && (isFromPartner || isFromMe)) isRelevant = true;
        }

        if (isRelevant) {
          setMessages((prevMsgs) => {
            if (prevMsgs.some((m) => m.id === msg._id)) return prevMsgs;

            const filteredMsgs = prevMsgs.filter((m) => m.id !== msg.tempId);
            const readByList = msg.readBy || [];

            return [
              ...filteredMsgs,
              {
                id: msg._id,
                text: msg.content,
                imageUrl: msg.imageUrl || null,
                fileUrl: msg.fileUrl || null,
                fileName: msg.fileName || null,
                fileSize: msg.fileSize || null,
                sender:
                  String(msg.senderId) === String(currentUserId)
                    ? "me"
                    : "them",
                senderName: msg.senderName,
                senderIdOriginal: msg.senderId,
                isRead: checkIsRead(msg),
                readBy: readByList,
                readByText: formatReadBy(readByList, msg.senderId),
                rawDate: msg.timestamp || new Date().toISOString(),
                time: formatTime(msg.timestamp || new Date()),
                isLiked: false,
                likes: [],
                isEdited: false,
                replyTo: msg.replyTo || null,
                // 🔥 ДОДАНО ПРАПОРЕЦЬ ДЛЯ НОВОГО ПОВІДОМЛЕННЯ
                isAiGenerated: msg.isAiGenerated || false,
              },
            ];
          });
        }
        return prevActive;
      });
    };

    const handleMessageLiked = (updatedMsg) => {
      setMessages((prevMsgs) =>
        prevMsgs.map((msg) => {
          const msgId = msg.id || msg._id;
          if (String(msgId) === String(updatedMsg._id)) {
            return {
              ...msg,
              likes: updatedMsg.likes,
            };
          }
          return msg;
        }),
      );

      setChats((prevChats) => {
        return prevChats.map((chat) => {
          const chatId = String(chat._id || chat.id);
          let isTargetChat = false;

          if (updatedMsg.groupId) {
            isTargetChat = chatId === String(updatedMsg.groupId);
          } else {
            const senderId = updatedMsg.sender?._id || updatedMsg.sender;
            const receiverId = updatedMsg.receiver?._id || updatedMsg.receiver;
            isTargetChat =
              chatId === String(senderId) || chatId === String(receiverId);
          }

          const activeId = activeChat?._id || activeChat?.id;
          const isActive = activeId && String(activeId) === chatId;

          if (isTargetChat && !isActive) {
            return {
              ...chat,
              hasNewLike: true,
            };
          }
          return chat;
        });
      });
    };

    const handleMessageEdited = ({ messageId, newContent }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          String(msg.id || msg._id) === String(messageId)
            ? { ...msg, text: newContent, isEdited: true }
            : msg,
        ),
      );
    };

    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) =>
        prev.filter((msg) => String(msg.id || msg._id) !== String(messageId)),
      );
    };

    sckt.on("messages_read_update", handleReadUpdate);
    sckt.on("new_group_message", (msg) => handleNewMessage(msg, true));
    sckt.on("new_message", (msg) => handleNewMessage(msg, false));
    sckt.on("messageLiked", handleMessageLiked);
    sckt.on("message_edited", handleMessageEdited);
    sckt.on("message_deleted", handleMessageDeleted);

    return () => {
      sckt.off("messages_read_update", handleReadUpdate);
      sckt.off("new_group_message");
      sckt.off("new_message");
      sckt.off("messageLiked", handleMessageLiked);
      sckt.off("message_edited", handleMessageEdited);
      sckt.off("message_deleted", handleMessageDeleted);
    };
  }, [user, activeChat]);

  // --- 4. Логіка "Я прочитав" ---
  useEffect(() => {
    if (activeChat && messages.length > 0 && socketRef.current) {
      const chatId = activeChat._id || activeChat.id;
      const currentUserId = user._id || user.id;

      const hasUnread = messages.some((m) => {
        if (m.sender === "me") return false;
        const isReadByMe =
          m.readBy &&
          m.readBy.some((u) => String(u._id || u) === String(currentUserId));
        return !isReadByMe;
      });

      if (hasUnread) {
        setMessages((prev) =>
          prev.map((m) => {
            if (m.sender === "me") return m;
            const isReadByMe =
              m.readBy &&
              m.readBy.some(
                (u) => String(u._id || u) === String(currentUserId),
              );
            if (!isReadByMe) {
              const newReadBy = [
                ...(m.readBy || []),
                { _id: currentUserId, username: user.username },
              ];
              return {
                ...m,
                isRead: true,
                readBy: newReadBy,
                readByText: formatReadBy(newReadBy, m.senderIdOriginal),
              };
            }
            return m;
          }),
        );

        setChats((prevChats) =>
          prevChats.map((c) => {
            const cId = c._id || c.id;
            if (String(cId) === String(chatId)) {
              return { ...c, unreadCount: 0 };
            }
            return c;
          }),
        );

        api
          .post("/messages/read", {
            chatId,
            isGroup: activeChat.isGroup,
            userId: currentUserId,
          })
          .catch((err) => console.error("DB Error"));

        socketRef.current.emit("messages_read", {
          chatId,
          senderId: chatId,
          isGroup: activeChat.isGroup,
          readerId: currentUserId,
          readerName: user.username,
        });
      }
    }
  }, [activeChat, messages, user]);

  // --- 5. Дії користувача: Вибір чату ---
  const handleChatSelect = async (chat) => {
    setActiveChat(chat);

    if (!chat) {
      setMessages([]);
      return;
    }

    setMessages([]);
    setIsLoading(true);
    setPage(1);
    setHasMore(true);

    setChats((prevChats) =>
      prevChats.map((c) =>
        c.id === chat.id || c._id === chat._id
          ? { ...c, unreadCount: 0, hasNewLike: false }
          : c,
      ),
    );

    const currentUserId = user?._id || user?.id;
    const chatId = chat.id || chat._id;
    const url = chat.isGroup
      ? `/messages/group/${chatId}?page=1`
      : `/messages/${currentUserId}/${chatId}?page=1`;

    try {
      const response = await api.get(url);

      if (response.data.length < 50) {
        setHasMore(false);
      }

      const mappedMessages = response.data.map((msg) => {
        const readByList = msg.readBy || [];
        const senderId = msg.sender?._id || msg.sender;

        const hasLiked =
          msg.likes &&
          msg.likes.some(
            (like) => String(like._id || like) === String(currentUserId),
          );

        return {
          id: msg._id,
          text: msg.content,
          imageUrl: msg.imageUrl || null,
          fileUrl: msg.fileUrl || null,
          fileName: msg.fileName || null,
          fileSize: msg.fileSize || null,
          sender: String(senderId) === String(currentUserId) ? "me" : "them",
          senderName: msg.sender?.username || "Користувач",
          senderIdOriginal: senderId,
          isRead: checkIsRead(msg),
          readBy: readByList,
          readByText: formatReadBy(readByList, senderId),
          rawDate: msg.timestamp,
          time: formatTime(msg.timestamp),
          isLiked: hasLiked,
          likes: msg.likes || [],
          isEdited: msg.isEdited || false,
          replyTo: msg.replyTo || null,
          // 🔥 ДОДАНО ПРАПОРЕЦЬ ПРИ ЗАВАНТАЖЕННІ ІСТОРІЇ
          isAiGenerated: msg.isAiGenerated || false,
        };
      });

      setMessages(mappedMessages);

      if (chat.isGroup) socketRef.current.emit("join_group", chatId);
    } catch (error) {
      console.warn("Помилка історії чату", error);
    } finally {
      setIsLoading(false);
    }
  };

  // --- 6. Підвантаження старих повідомлень ---
  const loadMoreMessages = async () => {
    if (isLoadingMore || !hasMore || !activeChat) return;
    setIsLoadingMore(true);

    const nextPage = page + 1;
    const currentUserId = user?._id || user?.id;
    const chatId = activeChat.id || activeChat._id;

    const url = activeChat.isGroup
      ? `/messages/group/${chatId}?page=${nextPage}`
      : `/messages/${currentUserId}/${chatId}?page=${nextPage}`;

    try {
      const response = await api.get(url);

      if (response.data.length < 50) {
        setHasMore(false);
      }

      const mappedMessages = response.data.map((msg) => {
        const readByList = msg.readBy || [];
        const senderId = msg.sender?._id || msg.sender;

        const hasLiked =
          msg.likes &&
          msg.likes.some(
            (like) => String(like._id || like) === String(currentUserId),
          );

        return {
          id: msg._id,
          text: msg.content,
          imageUrl: msg.imageUrl || null,
          fileUrl: msg.fileUrl || null,
          fileName: msg.fileName || null,
          fileSize: msg.fileSize || null,
          sender: String(senderId) === String(currentUserId) ? "me" : "them",
          senderName: msg.sender?.username || "Користувач",
          senderIdOriginal: senderId,
          isRead: checkIsRead(msg),
          readBy: readByList,
          readByText: formatReadBy(readByList, senderId),
          rawDate: msg.timestamp,
          time: formatTime(msg.timestamp),
          isLiked: hasLiked,
          likes: msg.likes || [],
          isEdited: msg.isEdited || false,
          replyTo: msg.replyTo || null,
          // 🔥 ДОДАНО ПРАПОРЕЦЬ ПРИ ПАГІНАЦІЇ
          isAiGenerated: msg.isAiGenerated || false,
        };
      });

      setMessages((prev) => [...mappedMessages, ...prev]);
      setPage(nextPage);
    } catch (error) {
      console.warn("Помилка підвантаження історії чату", error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // --- 7. Дії користувача: Відправка ---
  const handleSendMessage = async (
    text,
    replyTo = null,
    file = null,
    isAiGenerated = false,
  ) => {
    const currentUserId = user?._id || user?.id;
    const chatId = activeChat?.id || activeChat?._id;
    if (!chatId || !currentUserId || !socketRef.current) return;

    let uploadedImageUrl = null;
    let uploadedFileUrl = null;
    let uploadedFileName = null;
    let uploadedFileSize = null;

    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const uploadRes = await api.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (uploadRes.data.isImage) {
          uploadedImageUrl = uploadRes.data.fileUrl;
        } else {
          uploadedFileUrl = uploadRes.data.fileUrl;
          uploadedFileName = uploadRes.data.fileName;
          uploadedFileSize = uploadRes.data.fileSize;
        }
      } catch (err) {
        console.error("Помилка завантаження файлу:", err);
        return;
      }
    }

    if (!text.trim() && !uploadedImageUrl && !uploadedFileUrl) return;

    const tempId = `temp-${Date.now()}`;
    const readByList = [{ _id: currentUserId, username: user.username }];

    const newMessageObj = {
      id: tempId,
      text: text,
      imageUrl: uploadedImageUrl,
      fileUrl: uploadedFileUrl,
      fileName: uploadedFileName,
      fileSize: uploadedFileSize,
      sender: "me",
      senderName: user.username,
      senderIdOriginal: currentUserId,
      isRead: false,
      readBy: readByList,
      readByText: null,
      rawDate: new Date().toISOString(),
      time: formatTime(new Date()),
      isLiked: false,
      likes: [],
      isEdited: false,
      replyTo: replyTo,
      // 🔥 ДОДАНО ПРАПОРЕЦЬ ДЛЯ МИТТЄВОГО ВІДОБРАЖЕННЯ У ВІДПРАВНИКА
      isAiGenerated: isAiGenerated,
    };
    setMessages((prev) => [...prev, newMessageObj]);

    setChats((prevChats) => {
      const chatIdStr = String(chatId);
      const chatExists = prevChats.some(
        (c) => String(c.id || c._id) === chatIdStr,
      );

      let lastMsgText = text;
      if (uploadedImageUrl) lastMsgText = "📷 Фото";
      else if (uploadedFileUrl) lastMsgText = `📎 ${uploadedFileName}`;

      let updatedChats;

      if (chatExists) {
        updatedChats = prevChats.map((c) => {
          if (String(c.id || c._id) === chatIdStr) {
            return {
              ...c,
              lastMsg: lastMsgText,
              lastMsgTime: new Date().toISOString(),
            };
          }
          return c;
        });
      } else {
        const newChat = {
          ...activeChat,
          lastMsg: lastMsgText,
          lastMsgTime: new Date().toISOString(),
          unreadCount: 0,
        };
        updatedChats = [newChat, ...prevChats];
      }

      return updatedChats.sort(
        (a, b) => new Date(b.lastMsgTime) - new Date(a.lastMsgTime),
      );
    });

    const payload = {
      senderId: currentUserId,
      senderName: user.username,
      content: text,
      imageUrl: uploadedImageUrl,
      fileUrl: uploadedFileUrl,
      fileName: uploadedFileName,
      fileSize: uploadedFileSize,
      tempId,
      replyTo: replyTo,
      isAiGenerated: isAiGenerated,
    };

    if (activeChat.isGroup) {
      socketRef.current.emit("group_message", { ...payload, groupId: chatId });
    } else {
      socketRef.current.emit("private_message", {
        ...payload,
        receiverId: chatId,
      });
    }
  };

  // --- 8. Сповіщення про лайк через Socket.io ---
  const notifyLike = (updatedMessage, receiverId, isGroup) => {
    if (socketRef.current) {
      socketRef.current.emit("send_like", {
        message: updatedMessage,
        receiverId,
        isGroup,
      });
    }
  };

  // --- 9. Редагування повідомлення ---
  const handleEditMessage = async (messageId, newContent) => {
    setMessages((prev) =>
      prev.map((msg) =>
        String(msg.id || msg._id) === String(messageId)
          ? { ...msg, text: newContent, isEdited: true }
          : msg,
      ),
    );

    try {
      await api.put(`/messages/${messageId}`, { content: newContent });

      const receiverId = activeChat?._id || activeChat?.id;
      if (socketRef.current) {
        socketRef.current.emit("edit_message", {
          messageId,
          newContent,
          receiverId,
          isGroup: activeChat?.isGroup,
        });
      }
    } catch (error) {
      console.error("Помилка редагування", error);
    }
  };

  // --- 10. Видалення повідомлення ---
  const handleDeleteMessage = async (messageId) => {
    setMessages((prev) =>
      prev.filter((msg) => String(msg.id || msg._id) !== String(messageId)),
    );

    try {
      await api.delete(`/messages/${messageId}`);

      const receiverId = activeChat?._id || activeChat?.id;
      if (socketRef.current) {
        socketRef.current.emit("delete_message", {
          messageId,
          receiverId,
          isGroup: activeChat?.isGroup,
        });
      }
    } catch (error) {
      console.error("Помилка видалення", error);
    }
  };

  // --- 11. Видалення / Вихід з чату ---
  const handleDeleteChat = async (chatIdToDel, isGroup) => {
    const currentUserId = user?._id || user?.id;
    if (!currentUserId) return;

    setChats((prevChats) =>
      prevChats.filter((c) => String(c.id || c._id) !== String(chatIdToDel)),
    );

    if (
      activeChat &&
      String(activeChat.id || activeChat._id) === String(chatIdToDel)
    ) {
      setActiveChat(null);
      setMessages([]);
    }

    try {
      if (isGroup) {
        await api.post(`/users/groups/${chatIdToDel}/leave`);
      } else {
        await api.delete(
          `/messages/chat/${chatIdToDel}?isGroup=false&userId=${currentUserId}`,
        );
      }
    } catch (error) {
      console.error("Помилка при обробці чату:", error);
    }
  };

  return {
    chats,
    activeChat,
    messages,
    isLoading,
    onlineUsers,
    setMessages,
    handleChatSelect,
    handleSendMessage,
    notifyLike,
    loadMoreMessages,
    hasMore,
    isLoadingMore,
    handleEditMessage,
    handleDeleteMessage,
    handleDeleteChat,
  };
};
