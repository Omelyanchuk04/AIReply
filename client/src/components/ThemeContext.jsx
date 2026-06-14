import React, { createContext, useState, useEffect, useContext } from "react";

// Створюємо контекст
const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Визначаємо початкову тему
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("messenger-theme");
    if (savedTheme) return savedTheme;
    // Якщо нічого не збережено, перевіряємо систему
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  // При кожній зміні теми оновлюємо HTML і зберігаємо вибір у localStorage
  useEffect(() => {
    // Якщо тема світла — прибираємо атрибут (працюють дефолтні стилі)
    if (theme === "light") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      // Для dark та pink встановлюємо відповідний data-theme
      document.documentElement.setAttribute("data-theme", theme);
    }
    localStorage.setItem("messenger-theme", theme);
  }, [theme]);

  // Функція для перемикання по колу (4 теми)
  const toggleTheme = () => {
    setTheme((prevTheme) => {
      if (prevTheme === "light") return "dark";
      if (prevTheme === "dark") return "pink";
      if (prevTheme === "pink") return "blue"; // Додали блакитну
      return "light"; // Замикаємо коло
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Зручний хук для використання в будь-якому компоненті
export const useTheme = () => useContext(ThemeContext);
