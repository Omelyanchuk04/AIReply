import { useState } from "react";
// 🔥 1. ЗМІНИЛИ BrowserRouter на HashRouter ось тут:
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage/LoginPage.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import SignupPage from "./pages/SignUpPage/SignUpPage.jsx";
import { ThemeProvider } from "./components/ThemeContext";
import "./App.css";

function App() {
  return (
    <ThemeProvider>
      {/* 🔥 2. І змінили обгортку ось тут: */}
      <HashRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/signup" element={<SignupPage />} />
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
}

export default App;
