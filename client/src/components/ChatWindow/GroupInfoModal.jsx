import React, { useState, useEffect } from "react";
import api from "../../api/axios";

// --- 🔥 НАБІР ПРОФЕСІЙНИХ SVG ІКОНОК ---
const AdminShieldIcon = ({ size = 14, color = "var(--accent-green)" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      marginLeft: size === 14 ? "4px" : "0",
      marginTop: size === 14 ? "2px" : "0",
    }}
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
  </svg>
);

const CreatorSparklesIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 100 100"
    style={{
      marginLeft: "4px",
      marginTop: "2px",
      display: "inline-block",
      verticalAlign: "middle",
    }}
  >
    <defs>
      <linearGradient id="creatorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5a7bf9" />
        <stop offset="100%" stopColor="#641392" />
      </linearGradient>
    </defs>
    <g
      fill="none"
      stroke="url(#creatorGrad)"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 22 22 V 34 M 16 28 H 28" />
      <path
        d="M 50 15 A 30 30 0 0 0 80 45 A 30 30 0 0 0 50 75 A 30 30 0 0 0 20 45 A 30 30 0 0 0 50 15 Z"
        fill="url(#creatorGrad)"
      />
      <path
        d="M 78 68 A 12 12 0 0 0 90 80 A 12 12 0 0 0 78 92 A 12 12 0 0 0 66 80 A 12 12 0 0 0 78 68 Z"
        fill="url(#creatorGrad)"
      />
    </g>
  </svg>
);

const MenuDotsIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="1"></circle>
    <circle cx="12" cy="5" r="1"></circle>
    <circle cx="12" cy="19" r="1"></circle>
  </svg>
);

const GrantAdminIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="8.5" cy="7" r="4"></circle>
    <polyline points="17 11 19 13 23 9"></polyline>
  </svg>
);

const TrashIcon = ({ size = 14, color = "currentColor" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);

// --- ОСНОВНИЙ КОМПОНЕНТ ---
const GroupInfoModal = ({ activeChat, chats, onClose, currentUser }) => {
  const [members, setMembers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [admins, setAdmins] = useState([]);
  const [creatorId, setCreatorId] = useState(null);

  const [menuConfig, setMenuConfig] = useState(null);

  const [confirmGrantAdminUserId, setConfirmGrantAdminUserId] = useState(null);
  const [confirmRemoveUserId, setConfirmRemoveUserId] = useState(null);

  useEffect(() => {
    const fetchGroupInfo = async () => {
      try {
        const groupId = activeChat._id || activeChat.id;
        const response = await api.get(`/users/groups/${groupId}`);

        const fetchedMembers = response.data.members || [];
        setCreatorId(response.data.creator || activeChat.creator || null);

        const allAdmins = response.data.admins
          ? response.data.admins.map((id) => String(id))
          : [];
        if (
          response.data.creator &&
          !allAdmins.includes(String(response.data.creator))
        ) {
          allAdmins.push(String(response.data.creator));
        }
        setAdmins(allAdmins);

        const enrichedMembers = fetchedMembers.map((member) => {
          const knownUser = chats.find(
            (c) => String(c._id || c.id) === String(member._id || member.id),
          );
          if (
            knownUser &&
            !member.avatarUrl &&
            !member.avatar &&
            !member.profilePicture
          ) {
            return {
              ...member,
              avatarUrl:
                knownUser.avatarUrl ||
                knownUser.avatar ||
                knownUser.profilePicture,
            };
          }
          return member;
        });

        setMembers(enrichedMembers);
      } catch (error) {
        console.error("Помилка завантаження групи:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGroupInfo();
  }, [activeChat, chats]);

  // Закриваємо контекстне меню при кліку будь-де
  useEffect(() => {
    const closeMenu = () => setMenuConfig(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  const myId = currentUser?._id || currentUser?.id;
  const isMeAdmin = admins.includes(String(myId));

  const toggleUserSelection = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleAddMembers = async () => {
    if (selectedUsers.length === 0) return;
    try {
      const groupId = activeChat._id || activeChat.id;
      await api.post(`/users/groups/${groupId}/add`, {
        userIds: selectedUsers,
      });
      const addedUsers = availableUsers.filter((u) =>
        selectedUsers.includes(u.id || u._id),
      );
      setMembers([...members, ...addedUsers]);
      setSelectedUsers([]);
    } catch (error) {
      console.error("Помилка додавання користувачів:", error);
    }
  };

  const handleGrantAdmin = async (userIdToGrant) => {
    setConfirmGrantAdminUserId(null);
    try {
      const groupId = activeChat._id || activeChat.id;
      await api.post(`/users/groups/${groupId}/grant-admin`, {
        userId: userIdToGrant,
      });
      setAdmins([...admins, String(userIdToGrant)]);
    } catch (error) {
      console.error("Помилка надання прав адміна:", error);
    }
  };

  const handleRemoveMember = async (userIdToRemove) => {
    setConfirmRemoveUserId(null);
    try {
      const groupId = activeChat._id || activeChat.id;
      await api.post(`/users/groups/${groupId}/remove`, {
        userId: userIdToRemove,
      });
      setMembers(
        members.filter((m) => String(m._id || m.id) !== String(userIdToRemove)),
      );
    } catch (error) {
      console.error("Помилка видалення користувача:", error);
    }
  };

  const handleOpenMenu = (e, memberId) => {
    e.stopPropagation();
    if (menuConfig && menuConfig.memberId === memberId) {
      setMenuConfig(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuConfig({
      memberId,
      top: rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  };

  const memberIds = members.map((m) => String(m._id || m.id));
  const availableUsers = chats.filter(
    (c) => !c.isGroup && !memberIds.includes(String(c._id || c.id)),
  );

  const getAvatarSrc = (user) => {
    const avatarPath = user.avatarUrl || user.avatar || user.profilePicture;
    if (!avatarPath) return null;
    if (avatarPath.startsWith("http")) return avatarPath;
    return `http://10.72.66.81:5001${avatarPath}`;
  };

  // 🔥 ОНОВЛЕНИЙ СТИЛЬ: Ідеальний неоморфний екран підтвердження без блюру
  const confirmModalStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "var(--bg-main)", // Перекриваємо все кольором фону
    borderRadius: "20px",
    zIndex: 200,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px",
    color: "var(--text-primary)",
    textAlign: "center",
    animation: "fadeIn 0.2s ease",
  };

  // Стиль для неоморфних кнопок підтвердження
  const neoConfirmBtnStyle = {
    padding: "12px 24px",
    background: "var(--bg-main)",
    border: "none",
    borderRadius: "14px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    boxShadow:
      "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)",
    transition: "all 0.2s ease",
  };

  const handleBtnPress = (e) =>
    (e.currentTarget.style.boxShadow =
      "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)");
  const handleBtnRelease = (e) =>
    (e.currentTarget.style.boxShadow =
      "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)");

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        style={{
          position: "relative",
          background: "var(--bg-main)",
          padding: "24px",
          borderRadius: "20px",
          width: "340px",
          maxHeight: "85vh",
          boxShadow:
            "10px 10px 30px rgba(0,0,0,0.3), -10px -10px 30px rgba(255,255,255,0.05)",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
          overflow: "hidden",
        }}
      >
        {/* --- 🔥 ЧИСТИЙ ЕКРАН ПІДТВЕРДЖЕННЯ ВИДАЛЕННЯ --- */}
        {confirmRemoveUserId && (
          <div style={confirmModalStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                background: "var(--bg-main)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                boxShadow:
                  "inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light)",
                marginBottom: "20px",
              }}
            >
              <TrashIcon size={24} color="#e74c3c" />
            </div>
            <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
              Видалити учасника?
            </h3>
            <p
              style={{
                fontSize: "14px",
                color: "var(--text-secondary)",
                marginBottom: "24px",
                lineHeight: "1.4",
              }}
            >
              Ви дійсно хочете видалити{" "}
              <b>
                {
                  members.find(
                    (m) => String(m._id || m.id) === confirmRemoveUserId,
                  )?.username
                }
              </b>{" "}
              з цієї групи?
            </p>
            <div
              style={{
                display: "flex",
                gap: "16px",
                width: "100%",
                justifyContent: "center",
              }}
            >
              <button
                onClick={() => setConfirmRemoveUserId(null)}
                style={{
                  ...neoConfirmBtnStyle,
                  color: "var(--text-secondary)",
                }}
                onMouseDown={handleBtnPress}
                onMouseUp={handleBtnRelease}
                onMouseLeave={handleBtnRelease}
              >
                Відміна
              </button>
              <button
                onClick={() => handleRemoveMember(confirmRemoveUserId)}
                style={{ ...neoConfirmBtnStyle, color: "#e74c3c" }}
                onMouseDown={handleBtnPress}
                onMouseUp={handleBtnRelease}
                onMouseLeave={handleBtnRelease}
              >
                Видалити
              </button>
            </div>
          </div>
        )}

        {/* --- 🔥 ЧИСТИЙ ЕКРАН ПІДТВЕРДЖЕННЯ АДМІНА --- */}
        {confirmGrantAdminUserId && (
          <div style={confirmModalStyle} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                background: "var(--bg-main)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                boxShadow:
                  "inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light)",
                marginBottom: "20px",
              }}
            >
              <AdminShieldIcon size={26} color="var(--accent-green)" />
            </div>
            <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
              Надати права?
            </h3>
            <p
              style={{
                fontSize: "14px",
                color: "var(--text-secondary)",
                marginBottom: "24px",
                lineHeight: "1.4",
              }}
            >
              Ви впевнені, що хочете зробити{" "}
              <b>
                {
                  members.find(
                    (m) => String(m._id || m.id) === confirmGrantAdminUserId,
                  )?.username
                }
              </b>{" "}
              адміністратором?
            </p>
            <div
              style={{
                display: "flex",
                gap: "16px",
                width: "100%",
                justifyContent: "center",
              }}
            >
              <button
                onClick={() => setConfirmGrantAdminUserId(null)}
                style={{
                  ...neoConfirmBtnStyle,
                  color: "var(--text-secondary)",
                }}
                onMouseDown={handleBtnPress}
                onMouseUp={handleBtnRelease}
                onMouseLeave={handleBtnRelease}
              >
                Відміна
              </button>
              <button
                onClick={() => handleGrantAdmin(confirmGrantAdminUserId)}
                style={{ ...neoConfirmBtnStyle, color: "var(--accent-green)" }}
                onMouseDown={handleBtnPress}
                onMouseUp={handleBtnRelease}
                onMouseLeave={handleBtnRelease}
              >
                Надати
              </button>
            </div>
          </div>
        )}

        {/* Шапка модалки */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3
            style={{
              margin: 0,
              color: "var(--text-primary)",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "18px",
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
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            {activeChat.name}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "var(--bg-main)",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow:
                "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)",
              transition: "transform 0.2s",
            }}
            onMouseDown={(e) =>
              (e.currentTarget.style.boxShadow =
                "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)")
            }
            onMouseUp={(e) =>
              (e.currentTarget.style.boxShadow =
                "2px 2px 5px var(--shadow-dark), -2px -2px 5px var(--shadow-light)")
            }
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

        {isLoading ? (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "20px 0",
            }}
          >
            <div
              className="spinner"
              style={{
                width: "24px",
                height: "24px",
                border: "2px solid var(--accent-green)",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            ></div>
          </div>
        ) : (
          <>
            {/* Поточні учасники */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <h5
                style={{
                  color: "var(--text-secondary)",
                  margin: "0 0 8px 4px",
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Поточні учасники {isMeAdmin && "(Ви адмін)"}
              </h5>
              <div
                onScroll={() => setMenuConfig(null)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  maxHeight: "160px",
                  overflowY: "auto",
                  padding: "8px",
                  background: "var(--bg-main)",
                  borderRadius: "16px",
                  boxShadow:
                    "inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light)",
                }}
              >
                {members.length > 0 ? (
                  members.map((m) => {
                    const avatarSrc = getAvatarSrc(m);
                    const memberId = String(m._id || m.id);
                    const isAdmin = admins.includes(memberId);
                    const canManage = isMeAdmin && memberId !== String(myId);
                    const isCreator = memberId === String(creatorId);

                    return (
                      <div
                        key={m._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          padding: "6px 8px",
                          borderRadius: "12px",
                          background:
                            menuConfig?.memberId === memberId
                              ? "var(--shadow-light)"
                              : "transparent",
                          transition: "background 0.2s",
                        }}
                      >
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background: "var(--accent-green)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "14px",
                            boxShadow: "2px 2px 5px rgba(0,0,0,0.2)",
                            overflow: "hidden",
                            flexShrink: 0,
                          }}
                        >
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={m.username}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            m.username[0].toUpperCase()
                          )}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            flexGrow: 1,
                            minWidth: 0,
                          }}
                        >
                          <span
                            style={{
                              color: "var(--text-primary)",
                              fontWeight: "500",
                              fontSize: "14px",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {m.username}
                          </span>
                          {isCreator && <CreatorSparklesIcon />}
                          {!isCreator && isAdmin && <AdminShieldIcon />}
                        </div>

                        {canManage && (
                          <button
                            onClick={(e) => handleOpenMenu(e, memberId)}
                            style={{
                              background: "transparent",
                              border: "none",
                              color: "var(--text-secondary)",
                              cursor: "pointer",
                              width: "28px",
                              height: "28px",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              transition: "background 0.2s",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background =
                                "var(--shadow-light)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <MenuDotsIcon />
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p
                    style={{
                      margin: "4px 8px",
                      color: "var(--text-secondary)",
                      fontSize: "13px",
                    }}
                  >
                    Немає учасників
                  </p>
                )}
              </div>
            </div>

            {/* Додавання Нових */}
            {availableUsers.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: "4px",
                }}
              >
                <h5
                  style={{
                    color: "var(--text-secondary)",
                    margin: "0 0 8px 4px",
                    fontSize: "11px",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Додати користувачів
                </h5>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    maxHeight: "160px",
                    overflowY: "auto",
                    padding: "8px",
                    background: "var(--bg-main)",
                    borderRadius: "16px",
                    boxShadow:
                      "inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light)",
                  }}
                >
                  {availableUsers.map((u) => {
                    const uId = u.id || u._id;
                    const isSelected = selectedUsers.includes(uId);
                    const avatarSrc = getAvatarSrc(u);

                    return (
                      <div
                        key={uId}
                        onClick={() => toggleUserSelection(uId)}
                        style={{
                          padding: "8px 10px",
                          borderRadius: "10px",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          color: isSelected
                            ? "var(--accent-green)"
                            : "var(--text-primary)",
                          background: isSelected
                            ? "var(--shadow-light)"
                            : "transparent",
                          fontWeight: isSelected ? "bold" : "normal",
                          transition: "all 0.2s ease",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "26px",
                              height: "26px",
                              borderRadius: "50%",
                              background: "var(--accent-green)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontWeight: "bold",
                              fontSize: "11px",
                              overflow: "hidden",
                            }}
                          >
                            {avatarSrc ? (
                              <img
                                src={avatarSrc}
                                alt={u.username}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              u.username[0].toUpperCase()
                            )}
                          </div>
                          <span style={{ fontSize: "14px" }}>{u.username}</span>
                        </div>
                        {isSelected ? (
                          <svg
                            viewBox="0 0 24 24"
                            width="18"
                            height="18"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                        ) : (
                          <div
                            style={{
                              width: "18px",
                              height: "18px",
                              borderRadius: "50%",
                              border: "2px solid var(--border-color)",
                              opacity: 0.5,
                            }}
                          ></div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={handleAddMembers}
                  disabled={selectedUsers.length === 0}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "14px",
                    border: "none",
                    marginTop: "18px",
                    cursor:
                      selectedUsers.length > 0 ? "pointer" : "not-allowed",
                    background: "var(--bg-main)",
                    color:
                      selectedUsers.length > 0
                        ? "var(--accent-green)"
                        : "var(--text-secondary)",
                    fontWeight: "bold",
                    fontSize: "14px",
                    boxShadow:
                      selectedUsers.length > 0
                        ? "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)"
                        : "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)",
                    transition: "all 0.3s ease",
                  }}
                  onMouseDown={(e) => {
                    if (selectedUsers.length > 0)
                      e.currentTarget.style.boxShadow =
                        "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)";
                  }}
                  onMouseUp={(e) => {
                    if (selectedUsers.length > 0)
                      e.currentTarget.style.boxShadow =
                        "4px 4px 10px var(--shadow-dark), -4px -4px 10px var(--shadow-light)";
                  }}
                >
                  Додати вибраних{" "}
                  {selectedUsers.length > 0 ? `(${selectedUsers.length})` : ""}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* --- 🔥 АБСОЛЮТНЕ КОНТЕКСТНЕ МЕНЮ --- */}
      {menuConfig && (
        <div
          style={{
            position: "fixed",
            top: menuConfig.top,
            right: menuConfig.right,
            background: "var(--bg-main)",
            padding: "6px",
            borderRadius: "12px",
            zIndex: 9999,
            width: "180px",
            boxShadow:
              "4px 4px 15px rgba(0,0,0,0.3), -4px -4px 15px rgba(255,255,255,0.05)",
            border: "1px solid var(--border-color)",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            animation: "fadeIn 0.1s ease",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {!admins.includes(String(menuConfig.memberId)) && (
            <button
              onClick={() => {
                setConfirmGrantAdminUserId(menuConfig.memberId);
                setMenuConfig(null);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                width: "100%",
                padding: "10px 12px",
                background: "transparent",
                border: "none",
                color: "var(--text-primary)",
                cursor: "pointer",
                fontSize: "13px",
                borderRadius: "8px",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--shadow-light)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <GrantAdminIcon /> Надати адміна
            </button>
          )}

          {String(menuConfig.memberId) !== String(creatorId) && (
            <button
              onClick={() => {
                setConfirmRemoveUserId(menuConfig.memberId);
                setMenuConfig(null);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                width: "100%",
                padding: "10px 12px",
                background: "transparent",
                border: "none",
                color: "#e74c3c",
                cursor: "pointer",
                fontSize: "13px",
                borderRadius: "8px",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(231, 76, 60, 0.1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <TrashIcon size={14} /> Видалити
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default GroupInfoModal;
