import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Compass, Menu } from "lucide-react";
import Sidebar from "../components/Sidebar";
import "./DashboardLayout.css";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SidebarComponent = Sidebar as React.ComponentType<SidebarProps>;

const DashboardLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <div className="mobile-nav-bar">
        <button
          type="button"
          className="hamburger-btn"
          onClick={toggleMenu}
          aria-label="Abrir menú de navegación"
        >
          <Menu size={24} />
        </button>
        <span className="mobile-logo" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Compass size={20} /> CareerGenius
        </span>
      </div>

      {/* Sidebar con props para controlar su estado */}
      <SidebarComponent isOpen={isMobileMenuOpen} onClose={closeMenu} />

      {/* Overlay oscuro para cerrar el menú al hacer click afuera */}
      {isMobileMenuOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}

      <div className="dashboard-main-content">
        <Outlet />
      </div>
    </div>
  );
};

export default DashboardLayout;
