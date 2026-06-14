import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import styles from "./LoginPage.module.css";
import api from "../../api/axios";

// 🔥 ДОДАНО: Імпорт хука теми та нашої нової іконки
import { useTheme } from "../../components/ThemeContext";
import ThemeIcon from "../../components/ChatWindow/ThemeIcon"; // Перевір, чи правильний шлях до файлу!

const LoginPage = () => {
  // --- STATE ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [errors, setErrors] = useState({ email: "", password: "" });
  const [shake, setShake] = useState(false);

  const cardRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Витягуємо тему та функцію перемикання
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    // Якщо ми прийшли зі сторінки реєстрації і там був email
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location]);

  // --- ЕФЕКТИ (Тіні та Анімації) ---
  const handleMouseMove = (e) => {
    if (!cardRef.current || success) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const angleX = (x - centerX) / centerX;
    const angleY = (y - centerY) / centerY;
    const shadowX = angleX * 20;
    const shadowY = angleY * 20;

    cardRef.current.style.boxShadow = `
            ${shadowX}px ${shadowY}px 60px var(--shadow-dark, #bec3cf),
            ${-shadowX}px ${-shadowY}px 60px var(--shadow-light, #ffffff)
        `;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.boxShadow =
      "20px 20px 60px var(--shadow-dark), -20px -20px 60px var(--shadow-light)";
  };

  // --- ЛОГІКА ВАЛІДАЦІЇ ---
  const validateForm = () => {
    let isValid = true;
    const newErrors = { email: "", password: "" };

    if (!email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
  };

  // --- ОБРОБКА ВХОДУ ---
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsLoading(true);

    try {
      console.log("Відправка запиту...");
      const response = await api.post("/auth/login", { email, password });

      console.log("Відповідь сервера:", response.data);

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        setSuccess(true);

        setTimeout(() => {
          console.log("Виконується навігація...");
          navigate("/dashboard");
        }, 1500);
      } else {
        throw new Error("Токен не отримано від сервера");
      }
    } catch (err) {
      console.error("Помилка при вході:", err);
      setIsLoading(false);

      const serverMsg =
        err.response?.data?.message || err.message || "Login failed";
      setErrors((prev) => ({ ...prev, password: serverMsg }));

      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className={styles.login_container}>
      {/* 🔥 ОНОВЛЕНО: Плаваюча кнопка перемикання теми з новою іконкою */}
      <button
        onClick={toggleTheme}
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          background: "var(--bg-main)",
          border: "none",
          width: "45px",
          height: "45px",
          borderRadius: "50%",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow:
            "5px 5px 10px var(--shadow-dark), -5px -5px 10px var(--shadow-light)",
          transition: "all 0.3s ease",
          zIndex: 1000,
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
        title="Змінити тему"
      >
        {/* Викликаємо наш новий компонент, передаючи йому поточну тему */}
        <ThemeIcon theme={theme} />
      </button>

      {success ? (
        // --- SUCCESS CARD ---
        <div
          className={styles.login_card}
          style={{
            textAlign: "center",
            animation: "successPulse 0.6s ease-out",
          }}
        >
          <div
            className={styles.neu_icon}
            style={{ color: "var(--accent-green)", margin: "0 auto 20px" }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              width="40"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3>Success!</h3>
          <p>Redirecting to dashboard...</p>
        </div>
      ) : (
        // --- LOGIN CARD ---
        <div
          className={`${styles.login_card} ${shake ? styles.shake : ""}`}
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className={styles.login_header}>
            <div className={styles.neu_icon}>
              <div className={styles.icon_inner}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </div>
            <h2>Welcome back</h2>
            <p>Please sign in to continue</p>
          </div>

          <form className={styles.login_form} noValidate onSubmit={handleLogin}>
            {/* --- EMAIL GROUP --- */}
            <div
              className={`${styles.form_group} ${errors.email ? styles.error : ""}`}
            >
              <div className={`${styles.input_group} ${styles.neu_input}`}>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder=" "
                  value={email}
                  onChange={handleEmailChange}
                  autoComplete="email"
                />
                <label htmlFor="email">Email address</label>
                <div className={styles.input_icon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
              </div>

              <div
                className={`${styles.error_message} ${errors.email ? styles.show : ""}`}
              >
                {errors.email}
              </div>
            </div>

            {/* --- PASSWORD GROUP --- */}
            <div
              className={`${styles.form_group} ${errors.password ? styles.error : ""}`}
            >
              <div
                className={`${styles.input_group} ${styles.neu_input} ${styles.password_group}`}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder=" "
                  value={password}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                />
                <label htmlFor="password">Password</label>

                <div className={styles.input_icon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    width="20"
                    height="20"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={styles.neu_toggle}
                >
                  {showPassword ? (
                    <svg
                      className="eye-closed"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      className="eye-open"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div
                className={`${styles.error_message} ${errors.password ? styles.show : ""}`}
              >
                {errors.password}
              </div>
            </div>

            <div className={styles.form_options}>
              <div className={styles.remember_wrapper}>
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                />
                <label htmlFor="remember" className={styles.checkbox_label}>
                  <div className={styles.neu_checkbox}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      style={{
                        opacity: rememberMe ? 1 : 0,
                        transform: rememberMe ? "scale(1)" : "scale(0)",
                      }}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  Remember me
                </label>
              </div>
            </div>

            <button
              type="submit"
              className={`${styles.neu_button} ${isLoading ? styles.loading : ""}`}
              disabled={isLoading}
            >
              <span className={styles.btn_text}>
                {isLoading ? "Signing In..." : "Sign In"}
              </span>
              {isLoading && (
                <div className={styles.btn_loader} style={{ opacity: 1 }}>
                  <div className={styles.neu_spinner}></div>
                </div>
              )}
            </button>
          </form>

          <div className={styles.signup_link}>
            <p>
              Don't have an account? <a href="/signup">Sign up</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
