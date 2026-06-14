import React, { useState, useEffect, useRef } from "react";

const ThemeIcon = ({ theme }) => {
  // Стан для кута повороту
  const [rotation, setRotation] = useState(0);
  const isFirstRender = useRef(true);

  // Додаємо рівно 90 градусів при кожній зміні теми
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setRotation((prev) => prev + 90);
  }, [theme]);

  // Підбираємо кольори інь-янь залежно від теми
  const getColors = () => {
    switch (theme) {
      case "dark":
        return { c1: "var(--accent-green)", c2: "var(--bg-main)" };
      case "pink":
        return { c1: "var(--accent-red)", c2: "var(--bg-main)" };
      case "blue":
        return { c1: "var(--accent-green)", c2: "var(--bg-main)" };
      case "light":
      default:
        return { c1: "var(--text-primary)", c2: "var(--bg-main)" };
    }
  };

  const { c1, c2 } = getColors();

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 200 200"
      style={{
        display: "block",
        transform: `rotate(${rotation}deg)`,
        // Анімація пружинки для солідного обертання
        transition: "transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      }}
    >
      <circle
        cx="100"
        cy="100"
        r="95"
        fill={c1}
        style={{ transition: "fill 0.4s ease" }}
      />
      {/* 🔥 ВИПРАВЛЕНО: Прибрали transform="rotate(-15...)", тепер іконка ідеально рівна */}
      <g>
        <path
          d="M 100 20 A 80 80 0 0 1 100 180 Z"
          fill={c1}
          style={{ transition: "fill 0.4s ease" }}
        />
        <path
          d="M 100 20 A 80 80 0 0 0 100 180 Z"
          fill={c2}
          style={{ transition: "fill 0.4s ease" }}
        />
        <path
          d="M 100 60 A 40 40 0 0 1 100 140 Z"
          fill={c2}
          style={{ transition: "fill 0.4s ease" }}
        />
        <path
          d="M 100 60 A 40 40 0 0 0 100 140 Z"
          fill={c1}
          style={{ transition: "fill 0.4s ease" }}
        />
      </g>
    </svg>
  );
};

export default ThemeIcon;
