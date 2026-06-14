import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import styles from "./SignupPage.module.css";

// 🔥 ДОДАНО: Імпорт хука теми та нашої нової іконки
import { useTheme } from "../../components/ThemeContext";
import ThemeIcon from "../../components/ChatWindow/ThemeIcon"; // Перевір, чи правильний шлях!

const SignupPage = () => {
  const navigate = useNavigate();

  // Витягуємо тему та функцію перемикання
  const { theme, toggleTheme } = useTheme();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 chars";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://10.72.66.81:5001/api/auth/register",
        {
          username: formData.username,
          email: formData.email,
          password: formData.password,
        },
      );

      console.log("Реєстрація:", response.data);

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        navigate("/dashboard");
      } else {
        navigate("/login", { state: { email: formData.email } });
      }
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      const msg = err.response?.data?.message || "Помилка реєстрації";
      setErrors({ email: msg });
    }
  };

  return (
    <div className={styles.signup_container}>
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

      <div className={styles.signup_card}>
        <div className={styles.signup_header}>
          <div className={styles.neu_icon}>
            <svg
              viewBox="0 0 24 24"
              width="30"
              height="30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <h2>Create Account</h2>
          <p>Join us to start chatting</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* USERNAME */}
          <div
            className={`${styles.form_group} ${errors.username ? styles.error : ""}`}
          >
            <div className={styles.neu_input}>
              <input
                type="text"
                name="username"
                placeholder=" "
                value={formData.username}
                onChange={handleChange}
              />
              <label>Username</label>
              <div className={styles.input_icon}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </div>
            <div className={styles.error_text}>{errors.username}</div>
          </div>

          {/* EMAIL */}
          <div
            className={`${styles.form_group} ${errors.email ? styles.error : ""}`}
          >
            <div className={styles.neu_input}>
              <input
                type="email"
                name="email"
                placeholder=" "
                value={formData.email}
                onChange={handleChange}
              />
              <label>Email Address</label>
              <div className={styles.input_icon}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
            </div>
            <div className={styles.error_text}>{errors.email}</div>
          </div>

          {/* PASSWORD */}
          <div
            className={`${styles.form_group} ${errors.password ? styles.error : ""}`}
          >
            <div className={`${styles.neu_input} ${styles.password_group}`}>
              <input
                type={showPass ? "text" : "password"}
                name="password"
                placeholder=" "
                value={formData.password}
                onChange={handleChange}
              />
              <label>Password</label>
              <div className={styles.input_icon}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
              <button
                type="button"
                className={styles.neu_toggle}
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                )}
              </button>
            </div>
            <div className={styles.error_text}>{errors.password}</div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div
            className={`${styles.form_group} ${errors.confirmPassword ? styles.error : ""}`}
          >
            <div className={`${styles.neu_input} ${styles.password_group}`}>
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder=" "
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <label>Confirm Password</label>
              <div className={styles.input_icon}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
              <button
                type="button"
                className={styles.neu_toggle}
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                )}
              </button>
            </div>
            <div className={styles.error_text}>{errors.confirmPassword}</div>
          </div>

          <button
            type="submit"
            className={styles.neu_button}
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>

          <div className={styles.login_link}>
            <p>
              Already have an account? <Link to="/login">Sign In</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupPage;
