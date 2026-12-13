import React from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  GraduationCap,
  Rocket,
  Sparkles,
} from "lucide-react";
import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  const handleStartNow = () => {
    navigate("/register");
  };

  return (
    <div className="home-container animate-fade-in">
      {/* --- HERO SECTION --- */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <Sparkles size={16} /> Orientación Vocacional con IA para Bolivia
          </div>
          <h1 className="hero-title">
            Descubre tu verdadero{" "}
            <span className="highlight">potencial profesional</span> con
            Inteligencia Artificial
          </h1>
          <p className="hero-subtitle">
            Olvídate de los tests tradicionales. Nuestra IA analiza tus
            intereses reales en 3 fases y te conecta con carreras, universidades
            y cursos gratuitos en Bolivia que se adaptan a ti.
          </p>
          <div className="hero-buttons">
            <button
              type="button"
              className="btn-primary btn-lg"
              onClick={handleStartNow}
              style={{ gap: "8px" }}
            >
              <span>Comenzar Test Gratis</span>
              <ArrowRight size={18} />
            </button>
            <Link to="/about" className="btn-secondary btn-lg">
              Conocer Más
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">3 Fases</span>
              <span className="stat-desc">Test Adaptativo</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">9 Deptos</span>
              <span className="stat-desc">Universidades Bolivia</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">Gemini IA</span>
              <span className="stat-desc">Análisis en Tiempo Real</span>
            </div>
          </div>
        </div>

        <div className="hero-image-container">
          <div className="hero-blob"></div>
          <div className="hero-card-mockup">
            <div className="mockup-header">
              <div className="mockup-avatar">
                <Brain size={24} color="var(--accent-primary)" />
              </div>
              <div>
                <div className="mockup-title">Análisis Completado</div>
                <div className="mockup-subtitle">
                  Perfil: Innovador Tecnológico
                </div>
              </div>
            </div>
            <div className="mockup-body">
              <div className="mockup-chip-row">
                <span className="mockup-chip">Ing. de Sistemas · 96%</span>
                <span className="mockup-chip">Ing. Mecatrónica · 91%</span>
              </div>
              <div className="mockup-meta-line">
                <Building2 size={14} /> 6 universidades recomendadas en tu departamento
              </div>
              <div className="mockup-meta-line">
                <GraduationCap size={14} /> 30 cursos gratuitos preuniversitarios
              </div>
              <div className="mockup-button">Ver Recomendaciones</div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section className="features-section">
        <h2 className="section-title">Tu camino al éxito en 3 pasos</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper icon-purple">
              <GraduationCap size={34} />
            </div>
            <h3>1. Descubre</h3>
            <p>
              Realiza nuestro <strong>Test Vocacional Adaptativo</strong>. Las
              preguntas se ajustan en tiempo real para entender quién eres
              realmente.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrapper icon-blue">
              <Building2 size={34} />
            </div>
            <h3>2. Encuentra</h3>
            <p>
              Explora recomendaciones de{" "}
              <strong>Universidades e Institutos en Bolivia</strong>. Filtra por
              departamento, costos, pensum y modalidad de admisión.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon-wrapper icon-green">
              <Rocket size={34} />
            </div>
            <h3>3. Prepárate</h3>
            <p>
              No esperes a inscribirte. Accede a nuestro módulo de{" "}
              <strong>Desarrollo de Habilidades</strong> con cursos gratuitos
              preuniversitarios y de fundamentos para tu carrera.
            </p>
          </div>
        </div>
      </section>

      {/* --- VALUE PROP SECTION --- */}
      <section className="value-section">
        <div className="value-content">
          <h2>¿Por qué CareerGenius?</h2>
          <p>
            Entendemos que elegir carrera en Bolivia es un desafío único.
            Combinamos inteligencia artificial de última generación con contexto
            académico local.
          </p>
          <ul className="value-list">
            <li>
              <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0, marginTop: "3px" }} />
              <span>
                <strong>Adaptativo:</strong> El test profundiza dinámicamente
                según tus respuestas.
              </span>
            </li>
            <li>
              <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0, marginTop: "3px" }} />
              <span>
                <strong>Realista:</strong> Recomendamos carreras e instituciones
                viables en el mercado laboral boliviano.
              </span>
            </li>
            <li>
              <CheckCircle2 size={20} color="#10b981" style={{ flexShrink: 0, marginTop: "3px" }} />
              <span>
                <strong>Integral:</strong> Desde el descubrimiento vocacional
                hasta tu preparación preuniversitaria y reporte imprimible.
              </span>
            </li>
          </ul>
          <Link to="/register" className="btn-primary">
            Crear mi Perfil Ahora
          </Link>
        </div>
      </section>

      {/* --- FOOTER CTA --- */}
      <section className="footer-cta">
        <h2>Tu futuro empieza hoy</h2>
        <p>Únete a cientos de estudiantes que ya encontraron su vocación.</p>
        <button type="button" className="btn-white" onClick={handleStartNow}>
          Empezar Aventura
        </button>
      </section>
    </div>
  );
};

export default HomePage;
