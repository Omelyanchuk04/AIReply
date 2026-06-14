import React from "react";
import styles from "./ChatWindow.module.css";

const AISuggestions = ({ suggestions, isAiLoading, handleSuggestionClick }) => {
  if (suggestions.length === 0 && !isAiLoading) return null;

  return (
    <div
      style={{
        display: "flex",
        gap: "10px",
        padding: "12px 20px",
        overflowX: "auto",
        backgroundColor: "var(--bg-main)",
        borderTop: "1px solid var(--border-color)",
        alignItems: "center",
        transition: "background-color 0.3s ease",
      }}
    >
      {isAiLoading ? (
        <span
          style={{
            fontSize: "13px",
            color: "var(--text-secondary)",
            fontStyle: "italic",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <span
            className={styles.spinner}
            style={{ width: "12px", height: "12px", borderWidth: "2px" }}
          ></span>
          ШІ генерує відповідь...
        </span>
      ) : (
        suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => handleSuggestionClick(suggestion)}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              border: "none",
              backgroundColor: "var(--bg-main)",
              color: "var(--text-primary)",
              cursor: "pointer",
              fontSize: "14px",
              whiteSpace: "nowrap",
              boxShadow:
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
            onMouseDown={(e) =>
              (e.currentTarget.style.boxShadow =
                "inset 2px 2px 5px var(--shadow-dark), inset -2px -2px 5px var(--shadow-light)")
            }
            onMouseUp={(e) =>
              (e.currentTarget.style.boxShadow =
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow =
                "3px 3px 6px var(--shadow-dark), -3px -3px 6px var(--shadow-light)")
            }
          >
            <span style={{ color: "var(--accent-green)" }}>✨</span>{" "}
            {suggestion}
          </button>
        ))
      )}
    </div>
  );
};

export default AISuggestions;
