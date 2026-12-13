import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Heart,
  Home,
  Printer,
  RefreshCw,
  Rocket,
  Sparkles,
} from "lucide-react";
import apiClient, { selectCareer } from "../services/api";
import {
  CACHE_TTL,
  getCached,
  getTestResultsCacheKey,
  invalidateVocationalCache,
  setCached,
} from "../services/cache";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./TestResultsPage.css";

interface Career {
  name: string;
  duration: string;
  reason: string;
}

interface FinalResult {
  resultProfile: string;
  analysisReport: string;
  recommendedCareers: Career[];
  selectedCareer?: string;
}

const TestResultsPage = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [result, setResult] = useState<FinalResult | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [savingCareer, setSavingCareer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) return;
    const cacheKey = getTestResultsCacheKey(sessionId);
    const cached = getCached<FinalResult>(cacheKey);
    if (cached) {
      setResult(cached);
      setSelectedCareer(cached.selectedCareer || null);
      setIsLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        const response = await apiClient.get(
          `/vocational-test/session/${sessionId}`
        );
        setResult(response.data);
        setSelectedCareer(response.data.selectedCareer || null);
        setCached(cacheKey, response.data, CACHE_TTL.LONG);
      } catch (error) {
        toast.error("Error cargando resultados.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchResults();
  }, [sessionId]);

  const handleRestart = () => {
    navigate("/dashboard/vocational-test");
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleSaveCareer = async (careerName: string) => {
    if (!sessionId || savingCareer) return;

    setSavingCareer(careerName);
    try {
      await selectCareer(sessionId, careerName);
      setSelectedCareer(careerName);
      // Borrar caché vocacional (universidades, cursos, dashboard) al cambiar de carrera
      invalidateVocationalCache();
      if (result) {
        setCached(
          getTestResultsCacheKey(sessionId),
          { ...result, selectedCareer: careerName },
          CACHE_TTL.LONG
        );
      }
      toast.success(
        `¡Genial! Has seleccionado "${careerName}". Tus universidades y cursos se actualizarán para esta carrera.`
      );
    } catch (error) {
      console.error(error);
      toast.error("No se pudo guardar la elección. Intenta de nuevo.");
    } finally {
      setSavingCareer(null);
    }
  };

  if (isLoading)
    return <div className="results-loading">Analizando tu futuro...</div>;
  if (!result) return <div className="results-loading">No se encontraron resultados.</div>;

  return (
    <div className="results-container animate-fade-in">
      <div className="results-header-card">
        <div className="profile-badge">TU PERFIL PROFESIONAL</div>
        <h1 className="profile-title">{result.resultProfile}</h1>
        <p className="profile-subtitle">
          Basado en tus respuestas y el contexto educativo de Bolivia
        </p>
        <div className="results-header-actions no-print">
          <button
            type="button"
            className="btn-print-report"
            onClick={handlePrintReport}
          >
            <Printer size={16} /> Descargar / Imprimir PDF
          </button>
        </div>
      </div>

      <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <GraduationCap size={26} color="var(--accent-primary)" /> Carreras Recomendadas para Ti
      </h2>
      <div className="careers-grid">
        {result.recommendedCareers &&
          result.recommendedCareers.map((career, index) => {
            const isSelected = selectedCareer === career.name;
            return (
              <div
                key={index}
                className={`career-card ${isSelected ? "career-card-selected" : ""}`}
              >
                <div className="career-card-top">
                  <div className="career-icon-badge">
                    <Rocket size={22} />
                  </div>
                  {isSelected && (
                    <span className="selected-career-pill">
                      <CheckCircle2 size={14} /> Elegida
                    </span>
                  )}
                </div>
                <h3 className="career-name">{career.name}</h3>
                <div className="career-duration">
                  <Clock size={14} /> {career.duration}
                </div>
                <p className="career-reason">{career.reason}</p>
                <button
                  type="button"
                  disabled={savingCareer === career.name}
                  className={`btn-save-career no-print ${
                    isSelected ? "is-selected" : ""
                  }`}
                  onClick={() => handleSaveCareer(career.name)}
                >
                  {isSelected ? (
                    <>
                      <CheckCircle2 size={16} /> Carrera Seleccionada
                    </>
                  ) : savingCareer === career.name ? (
                    "Guardando..."
                  ) : (
                    <>
                      <Heart size={16} /> Seleccionar esta Opción
                    </>
                  )}
                </button>
              </div>
            );
          })}
      </div>

      {selectedCareer && (
        <div className="next-steps-banner no-print">
          <div className="next-steps-text">
            <span className="next-steps-eyebrow">Siguiente paso recomendado</span>
            <h3>Continúa tu camino en {selectedCareer}</h3>
          </div>
          <div className="next-steps-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate("/dashboard/university-search")}
              style={{ gap: "8px" }}
            >
              <Building2 size={16} /> Explorar Universidades <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/dashboard/skills-development")}
              style={{ gap: "8px" }}
            >
              <BookOpen size={16} /> Ver Plan de Cursos
            </button>
          </div>
        </div>
      )}

      <div className="analysis-section">
        <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Sparkles size={24} color="var(--accent-primary)" /> Análisis de Fortalezas
        </h2>
        <div className="markdown-box">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {result.analysisReport}
          </ReactMarkdown>
        </div>
      </div>

      <div className="actions-footer no-print">
        <button
          type="button"
          className="btn-secondary"
          onClick={handleRestart}
          style={{ gap: "8px" }}
        >
          <RefreshCw size={16} /> Reiniciar Test
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate("/dashboard")}
          style={{ gap: "8px" }}
        >
          <Home size={16} /> Ir al Dashboard
        </button>
      </div>
    </div>
  );
};

export default TestResultsPage;
