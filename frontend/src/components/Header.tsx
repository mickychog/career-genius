// frontend/src/components/Header.tsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Header.css";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="app-header">
      <Link to={isAuthenticated ? "/dashboard" : "/"} className="header-logo">
        🎯 CareerGenius
      </Link>
      <nav className="header-nav">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle-btn"
          aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          <span className="theme-toggle-icon">{isDark ? "☀️" : "🌙"}</span>
          <span className="theme-toggle-label">
            {isDark ? "Claro" : "Oscuro"}
          </span>
        </button>

        {isAuthenticated && user ? (
          <>
            <span className="user-greeting">Hola, {user.name}</span>
            <button onClick={logout} className="logout-button">
              Cerrar Sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Iniciar Sesión
            </Link>
            <Link to="/register" className="nav-link register-link">
              Registrarse
            </Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
