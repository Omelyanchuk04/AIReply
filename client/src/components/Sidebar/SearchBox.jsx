import React from "react";
import styles from "./Sidebar.module.css";

const SearchBox = ({ searchQuery, handleSearch }) => (
  <div className={styles.search_box}>
    <input
      type="text"
      placeholder="Пошук користувачів..."
      className={styles.search_input}
      value={searchQuery}
      onChange={(e) => handleSearch(e.target.value)}
    />
  </div>
);

export default SearchBox;
