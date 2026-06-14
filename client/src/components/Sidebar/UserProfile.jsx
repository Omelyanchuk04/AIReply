import React, { useRef, useState, useEffect } from "react";
import styles from "./Sidebar.module.css";
import api from "../../api/axios";

const UserProfile = ({ user, theme, setIsModalOpen, handleLogout }) => {
  // Локальний стан, щоб відразу показувати нову аватарку після завантаження
  const [localAvatar, setLocalAvatar] = useState(user?.avatarUrl || null);
  const [isHovered, setIsHovered] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Якщо пропс юзера оновився ззовні - синхронізуємо
  useEffect(() => {
    if (user?.avatarUrl) setLocalAvatar(user.avatarUrl);
  }, [user?.avatarUrl]);

  // Функція завантаження аватарки
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      // 1. Завантажуємо файл на сервер
      const uploadRes = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedUrl = uploadRes.data.fileUrl || uploadRes.data.imageUrl;

      if (uploadedUrl) {
        // 2. Зберігаємо посилання в базу даних
        const response = await api.put("/users/avatar", {
          avatarUrl: uploadedUrl,
        });

        // 🔥 3. ГОЛОВНЕ ВИПРАВЛЕННЯ: Оновлюємо дані користувача в localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          parsedUser.avatarUrl = uploadedUrl; // Додаємо нову аватарку
          localStorage.setItem("user", JSON.stringify(parsedUser)); // Зберігаємо назад
        }

        // 4. Миттєво оновлюємо картинку в інтерфейсі
        setLocalAvatar(uploadedUrl);
      }
    } catch (error) {
      console.error("Помилка завантаження аватарки:", error);
      alert("Не вдалося завантажити аватарку");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className={styles.user_profile}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* 🔥 КЛІКАБЕЛЬНА АВАТАРКА */}
        <div
          className={styles.user_avatar}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => !isUploading && fileInputRef.current.click()}
          style={{
            position: "relative",
            cursor: isUploading ? "wait" : "pointer",
            overflow: "hidden", // Щоб затемнення не вилазило за круглі краї
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
          title="Змінити фото профілю"
        >
          {/* Прихований інпут для вибору файлу */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          {/* Показуємо картинку, якщо вона є, інакше — першу літеру */}
          {localAvatar ? (
            <img
              src={`http://10.72.66.81:5001${localAvatar}`}
              alt="Avatar"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : user?.username ? (
            user.username[0].toUpperCase()
          ) : (
            "U"
          )}

          {/* Напівпрозоре накладання при наведенні (іконка камери) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: isHovered || isUploading ? 1 : 0,
              transition: "opacity 0.2s ease",
              color: "#fff",
            }}
          >
            {isUploading ? (
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "bold",
                  animation: "pulse 1s infinite",
                }}
              >
                ...
              </span>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                <circle cx="12" cy="13" r="4"></circle>
              </svg>
            )}
          </div>
        </div>

        <div>
          <h4 style={{ margin: 0, color: "var(--text-primary)" }}>
            {user?.username}
          </h4>
          <span style={{ fontSize: 12, color: "var(--accent-green)" }}>
            Online
          </span>
        </div>
      </div>

      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        {/* Кнопка створення групи */}
        <button
          className={styles.add_group_chat_btn}
          onClick={() => setIsModalOpen(true)}
          title="Створити групу"
          style={{
            color: "var(--text-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "5px",
          }}
        >
          <svg viewBox="0 0 24 24" width="24" height="24">
            <circle cx="7" cy="8" r="3" fill="currentColor" />
            <path
              d="M2 19c0-2.5 2-4.5 4.5-4.5h2.5v7H2v-2.5z"
              fill="currentColor"
            />
            <circle cx="17" cy="8" r="3" fill="currentColor" />
            <path
              d="M22 19c0-2.5-2-4.5-4.5-4.5h-2.5v7H22v-2.5z"
              fill="currentColor"
            />
            <circle
              cx="12"
              cy="12.5"
              r="3.5"
              fill="currentColor"
              stroke="var(--bg-main)"
              strokeWidth="2"
            />
            <path
              d="M6 22c0-3.3 2.7-6 6-6s6 2.7 6 6v1H6v-1z"
              fill="currentColor"
              stroke="var(--bg-main)"
              strokeWidth="2"
            />
            <circle cx="19" cy="18" r="5" fill="var(--bg-main)" />
            <path
              d="M19 15v6m-3-3h6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* Кнопка виходу */}
        <button
          onClick={handleLogout}
          className={styles.logout_btn}
          title="Вийти"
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
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default UserProfile;
