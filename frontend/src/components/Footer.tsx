import React from "react";
import "./Footer.css";

const Footer: React.FC = () => {
  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span className="footer-brand">
          🎯 <strong>CareerGenius</strong> · Orientación Vocacional con IA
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
