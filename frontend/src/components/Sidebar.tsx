import React from "react";
import { NavLink } from "react-router-dom";
import {
  BookOpen,
  Building2,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Settings,
  User,
  X,
} from "lucide-react";
import "./Sidebar.css";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <div className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-header-mobile">
        <div className="sidebar-logo">
          <Compass size={20} /> CareerGenius
        </div>
        <button
          type="button"
          className="close-menu-btn"
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <X size={24} />
        </button>
      </div>

      <div className="sidebar-section-label">Navegación</div>
      <ul className="sidebar-menu">
        <li>
          <NavLink to="/dashboard" end onClick={handleLinkClick}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/dashboard/vocational-test" onClick={handleLinkClick}>
            <GraduationCap size={18} />
            <span>Test Vocacional</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/dashboard/university-search" onClick={handleLinkClick}>
            <Building2 size={18} />
            <span>Universidades</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/dashboard/skills-development" onClick={handleLinkClick}>
            <BookOpen size={18} />
            <span>Habilidades</span>
          </NavLink>
        </li>
      </ul>

      <div className="sidebar-section-label">Cuenta</div>
      <ul className="sidebar-menu">
        <li>
          <NavLink to="/dashboard/profile" onClick={handleLinkClick}>
            <User size={18} />
            <span>Mi Perfil</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/dashboard/settings" onClick={handleLinkClick}>
            <Settings size={18} />
            <span>Configuración</span>
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
