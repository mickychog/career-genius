import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  Lightbulb,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import apiClient from "../services/api";
import { CACHE_KEYS, CACHE_TTL, getCached, setCached } from "../services/cache";
import { toast } from "react-toastify";
import { DashboardSkeleton } from "../components/Skeleton";
import "./DashboardPage.css";

interface ImportantDate {
  date: string;
  event: string;
}

interface Suggestion {
  id: number;
  title: string;
  type: string;
  image: string;
  action: string;
}

interface DashboardStats {
  userName: string;
  profileCompletion: number;
  testCompleted: boolean;
  careerFocus: string | null;
  universityRecs: number;
  skillsCount: number;
  aptitudeScore: string;
  overallProgress: number;
  suggestions: Suggestion[];
  importantDates: ImportantDate[];
}

const EXTRA_BOLIVIA_DATES: ImportantDate[] = [
  { date: "10 MAR", event: "Admisión USFX (Sucre - Preuniversitario)" },
  { date: "25 MAR", event: "Examen PSA UMSS (Cochabamba)" },
  { date: "15 ABR", event: "Inscripciones UAGRM (Santa Cruz - CUP/PSA)" },
  { date: "05 JUL", event: "Admisión Segundo Semestre (Públicas y Privadas)" },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const initialCached = getCached<DashboardStats>(CACHE_KEYS.DASHBOARD_STATS);
  const [loading, setLoading] = useState(!initialCached);
  const [stats, setStats] = useState<DashboardStats | null>(initialCached);
  const [showFullCalendar, setShowFullCalendar] = useState(false);

  useEffect(() => {
    const cached = getCached<DashboardStats>(CACHE_KEYS.DASHBOARD_STATS);
    if (cached) {
      setStats(cached);
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        const { data } = await apiClient.get("/users/dashboard-stats");
        setStats(data);
        setCached(CACHE_KEYS.DASHBOARD_STATS, data, CACHE_TTL.SHORT);
      } catch (error) {
        console.error("Error al cargar estadísticas:", error);
        toast.error("Error al cargar el progreso.");
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  const handleStartTest = () => navigate("/dashboard/vocational-test");

  const handleViewCourses = () => {
    if (stats?.careerFocus) {
      navigate("/dashboard/skills-development");
    } else {
      toast.warning("Completa el test primero.");
    }
  };

  const handleSuggestionClick = (action: string) => {
    if (!action || action === "#") return;

    if (action.startsWith("http")) {
      window.open(action, "_blank", "noopener,noreferrer");
    } else {
      navigate(action);
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (!stats) {
    return (
      <div className="dashboard-page" style={{ textAlign: "center" }}>
        <h2>No se pudo cargar la información.</h2>
        <button
          type="button"
          className="btn-primary"
          onClick={() => window.location.reload()}
        >
          Reintentar
        </button>
      </div>
    );
  }

  const careerFocus = stats.careerFocus || "N/A (Inicia el Test)";
  const displayName = stats.userName || user?.name || "Usuario";

  return (
    <div className="dashboard-page animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h2>¡Hola, {displayName}!</h2>
          <p className="header-subtitle">
            Aquí tienes el resumen de tu camino vocacional y preparación.
          </p>
        </div>
        <Link
          to="/dashboard/profile"
          className="btn-primary"
          style={{ width: "auto" }}
        >
          Mi Perfil
        </Link>
      </div>

      <div className="dashboard-layout-grid">
        {/* COLUMNA IZQUIERDA */}
        <div className="main-column">
          <div className="stat-card focus-card">
            <div className="focus-header">
              <div className="stat-label">Tu Objetivo Profesional</div>
              <div
                className={`status-badge ${
                  stats.testCompleted ? "done" : "pending"
                }`}
              >
                {stats.testCompleted ? "Definido" : "Pendiente"}
              </div>
            </div>
            <div className="stat-value focus-value">{careerFocus}</div>
            <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
              {stats.testCompleted
                ? "Estás en camino. Explora universidades y fortalece tus habilidades."
                : "El primer paso es descubrir qué carrera encaja mejor contigo."}
            </p>
            <div className="focus-actions">
              <button
                type="button"
                onClick={
                  stats.testCompleted ? handleViewCourses : handleStartTest
                }
                className="btn-primary"
                style={{ gap: "8px" }}
              >
                <span>
                  {stats.testCompleted
                    ? "Ver Plan de Habilidades"
                    : "Iniciar Test Vocacional"}
                </span>
                <ArrowRight size={16} />
              </button>
              {stats.testCompleted && (
                <button
                  type="button"
                  onClick={() => navigate("/dashboard/university-search")}
                  className="btn-secondary"
                >
                  Explorar Universidades
                </button>
              )}
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card mini-stat">
              <div className="stat-icon">
                <UserCheck size={22} color="var(--accent-primary)" />
              </div>
              <div className="stat-info">
                <div className="stat-value">{stats.profileCompletion}%</div>
                <div className="stat-label">Perfil</div>
              </div>
            </div>

            <div className="stat-card mini-stat">
              <div className="stat-icon">
                <Building2 size={22} color="var(--accent-primary)" />
              </div>
              <div className="stat-info">
                <div className="stat-value">{stats.universityRecs}</div>
                <div className="stat-label">Universidades</div>
              </div>
            </div>

            <div className="stat-card mini-stat">
              <div className="stat-icon">
                <BookOpen size={22} color="var(--accent-primary)" />
              </div>
              <div className="stat-info">
                <div className="stat-value">{stats.skillsCount}</div>
                <div className="stat-label">Recursos</div>
              </div>
            </div>

            <div className="stat-card mini-stat">
              <div className="stat-icon">
                <Sparkles size={22} color="var(--accent-primary)" />
              </div>
              <div className="stat-info">
                <div className="stat-value">{stats.overallProgress}%</div>
                <div className="stat-label">Avance</div>
              </div>
            </div>
          </div>

          <div className="section suggestions-section">
            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Lightbulb size={18} color="var(--accent-primary)" /> Recomendado
              para ti
            </h3>
            <div className="suggestions-carousel">
              {stats.suggestions && stats.suggestions.length > 0 ? (
                stats.suggestions.map((item) => (
                  <div
                    key={item.id}
                    className="suggestion-card"
                    onClick={() => handleSuggestionClick(item.action)}
                  >
                    <div className="suggestion-icon">{item.image}</div>
                    <div className="suggestion-content">
                      <span className="suggestion-type">{item.type}</span>
                      <h4>{item.title}</h4>
                    </div>
                  </div>
                ))
              ) : (
                <div className="suggestion-card">
                  <p>¡Todo al día!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA */}
        <div className="side-column">
          <div className="stat-card progress-card">
            <h3>Progreso Global</h3>
            <div
              className="circular-progress"
              style={{
                background: `conic-gradient(var(--accent-primary) ${stats.overallProgress}%, var(--border-color) 0deg)`,
              }}
            >
              <div className="circle-inner">
                <span>{stats.overallProgress}%</span>
              </div>
            </div>
            <p
              className="stat-label"
              style={{ textAlign: "center", marginTop: "10px" }}
            >
              Nivel de preparación
            </p>
          </div>

          <div className="stat-card dates-card">
            <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Calendar size={18} color="var(--accent-primary)" /> Fechas Clave
              (Bolivia)
            </h3>
            <ul className="dates-list">
              {stats.importantDates && stats.importantDates.length > 0 ? (
                (showFullCalendar
                  ? [...stats.importantDates, ...EXTRA_BOLIVIA_DATES]
                  : stats.importantDates
                ).map((item, idx) => (
                  <li key={idx}>
                    <span className="date">{item.date}</span>
                    <span className="event">{item.event}</span>
                  </li>
                ))
              ) : (
                <li>
                  <span className="event">No hay fechas próximas</span>
                </li>
              )}
            </ul>
            <button
              type="button"
              className="btn-text"
              onClick={() => setShowFullCalendar((prev) => !prev)}
            >
              {showFullCalendar
                ? "Ver menos fechas"
                : "Ver calendario completo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
