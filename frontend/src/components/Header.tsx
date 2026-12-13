import React from "react";
import { Link } from "react-router-dom";
import { Compass, LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Header.css";

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const rawName = user?.name?.trim();
  const displayName =
    rawName || user?.email?.split("@")[0] || "Usuario";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <header className="app-header">
      <Link to={isAuthenticated ? "/dashboard" : "/"} className="header-logo">
        <span className="logo-mark">
          <Compass size={20} />
        </span>
        <span>CareerGenius</span>
      </Link>
      <nav className="header-nav">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle-btn"
          aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
          title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        >
          <span className="theme-toggle-icon">
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </span>
          <span className="theme-toggle-label">
            {isDark ? "Claro" : "Oscuro"}
          </span>
        </button>

        {isAuthenticated ? (
          <>
            <Link
              to="/dashboard/profile"
              className="user-greeting"
              title="Ir a Mi Perfil"
            >
              <span className="user-avatar-chip">{avatarInitial}</span>
              <span className="user-greeting-text">Hola, {displayName}</span>
            </Link>
            <button type="button" onClick={logout} className="logout-button">
              <LogOut size={16} />
              <span>Salir</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/about" className="nav-link nav-link-about">
              Acerca de
            </Link>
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
