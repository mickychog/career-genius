import React from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Brain,
  Building2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./AboutPage.css";

const AboutPage = () => {
  return (
    <div className="about-container animate-fade-in">
      <div className="about-header">
        <h1 style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
          <Compass size={32} color="var(--accent-primary)" /> CareerGenius
        </h1>
        <p>Orientación Vocacional Inteligente para el Futuro de Bolivia</p>
      </div>

      <div className="features-grid">
        <div className="feature-box">
          <div className="feature-icon">
            <Brain size={28} />
          </div>
          <h3>Test Vocacional Adaptativo</h3>
          <p>
            Olvídate de los tests aburridos. Nuestro sistema usa un algoritmo de
            embudo en 3 fases que adapta las preguntas según tus respuestas para
            profundizar en tus verdaderos intereses.
          </p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <Sparkles size={28} />
          </div>
          <h3>Potenciado por Google Gemini</h3>
          <p>
            Utilizamos Google Gemini 3.5 Flash-Lite vía el SDK oficial{" "}
            <code>@google/genai</code> para analizar tu perfil y generar
            reportes estructurados de forma rápida y eficiente.
          </p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <MapPin size={28} />
          </div>
          <h3>Enfoque 100% Boliviano</h3>
          <p>
            Recomendaciones ajustadas a la realidad nacional. Sugerimos carreras
            disponibles en universidades (UMSA, USFX, UMSS, UAGRM, UCB, UPB) e
            institutos técnicos reales de tu departamento.
          </p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <Building2 size={28} />
          </div>
          <h3>Buscador Universitario</h3>
          <p>
            Una vez definida tu carrera, nuestra IA busca las mejores opciones
            de estudio en Bolivia detallando costos, duración, pensum y
            requisitos de admisión.
          </p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <BookOpen size={28} />
          </div>
          <h3>Plan de Habilidades</h3>
          <p>
            Cerramos la brecha educativa recomendándote cursos gratuitos y
            preuniversitarios filtrables por categoría para que empieces a
            prepararte hoy mismo.
          </p>
        </div>

        <div className="feature-box">
          <div className="feature-icon">
            <ShieldCheck size={28} />
          </div>
          <h3>Privacidad y Seguridad</h3>
          <p>
            Tu perfil es tuyo. Protegemos tu cuenta con contraseñas fuertes,
            encriptación bcrypt, rate limiting y control total sobre tu
            historial.
          </p>
        </div>
      </div>

      <div className="tech-section">
        <h2>Tecnología de Vanguardia</h2>
        <p>
          Construido con un stack moderno para garantizar velocidad y precisión:
        </p>
        <div className="tech-logos">
          <div className="tech-logo">Google Gemini AI</div>
          <div className="tech-logo">React 19 + Vite + TypeScript</div>
          <div className="tech-logo">NestJS 11 Backend</div>
          <div className="tech-logo">MongoDB Atlas</div>
        </div>
      </div>

      <div className="testimonials">
        <h2>Historias de Éxito</h2>
        <div className="testimonial-grid">
          <div className="testimonial">
            <div className="testimonial-avatar">L</div>
            <h4>Lucía M. (La Paz)</h4>
            <p>
              "No sabía si estudiar Medicina o Biología. El test adaptativo
              entendió que me gusta la investigación más que la clínica y me
              sugirió Biotecnología."
            </p>
          </div>
          <div className="testimonial">
            <div className="testimonial-avatar">J</div>
            <h4>Jorge T. (Santa Cruz)</h4>
            <p>
              "Encontré cursos preuniversitarios exactos para la carrera que me
              salió en el test. Me siento mucho más preparado para el examen de
              ingreso."
            </p>
          </div>
          <div className="testimonial">
            <div className="testimonial-avatar">A</div>
            <h4>Ana K. (Cochabamba)</h4>
            <p>
              "Me encantó que las sugerencias de universidades fueran reales y
              de mi ciudad. Ahorré mucho tiempo investigando."
            </p>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <h2>¿Listo para descubrir tu camino?</h2>
        <div className="cta-buttons">
          <Link to="/register" className="btn-primary">
            Crear Cuenta Gratis
          </Link>
          <Link to="/" className="btn-secondary">
            Volver al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
