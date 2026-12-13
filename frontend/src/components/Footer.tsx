import React from "react";
import { Compass } from "lucide-react";
import "./Footer.css";

const Footer: React.FC = () => {
  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span className="footer-brand" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
          <Compass size={16} color="var(--accent-primary)" />
          <strong>CareerGenius</strong> · Orientación Vocacional con IA
        </span>
        <span className="footer-credit">
          Hecho por{" "}
          <a
            href="https://github.com/mickychog"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-author"
          >
            mickychog
          </a>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
