import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  BookOpen,
  Briefcase,
  Clock,
  Coins,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  X,
} from "lucide-react";
import apiClient from "../services/api";
import {
  CACHE_KEYS,
  CACHE_TTL,
  getCached,
  getUniversityCacheKey,
  invalidateCacheByPrefixes,
  setCached,
} from "../services/cache";
import { toast } from "react-toastify";
import { CardsSkeletonGrid } from "../components/Skeleton";
import "./UniversitySearchPage.css";

interface UniversityDetail {
  years: string;
  admissionType: string;
  approxCost: string;
  ranking: string;
  employmentIndex: string;
  curriculumHighlights: string[];
  description: string;
}

interface University {
  name: string;
  type: "Pública" | "Privada" | "Instituto Técnico";
  city: string;
  summary: string;
  details: UniversityDetail;
}

const DEPARTAMENTOS = [
  "Bolivia",
  "La Paz",
  "Santa Cruz",
  "Cochabamba",
  "Oruro",
  "Potosí",
  "Chuquisaca",
  "Tarija",
  "Beni",
  "Pando",
];

const UniversitySearchPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [careerName, setCareerName] = useState<string>("");
  const [universities, setUniversities] = useState<University[]>([]);
  const [noTestFound, setNoTestFound] = useState(false);

  const [selectedRegion, setSelectedRegion] = useState("Bolivia");
  const [selectedUni, setSelectedUni] = useState<University | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const cacheKey = getUniversityCacheKey(selectedRegion);
    const cached = getCached<{
      career: string;
      recommendations: University[];
    }>(cacheKey);

    if (cached) {
      setCareerName(cached.career);
      setUniversities(cached.recommendations);
      setNoTestFound(false);
      setLoading(false);
      return;
    }

    const fetchUniversities = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get(
          "/university-search/recommendations",
          {
            params: { region: selectedRegion },
          }
        );
        if (!isCancelled) {
          setCareerName(response.data.career);
          setUniversities(response.data.recommendations);
          setNoTestFound(false);
          if (
            Array.isArray(response.data.recommendations) &&
            response.data.recommendations.length > 0
          ) {
            setCached(
              cacheKey,
              {
                career: response.data.career,
                recommendations: response.data.recommendations,
              },
              CACHE_TTL.LONG
            );
            invalidateCacheByPrefixes([CACHE_KEYS.DASHBOARD_STATS]);
          }
        }
      } catch (error: any) {
        if (!isCancelled) {
          if (error.response && error.response.status === 404) {
            setNoTestFound(true);
          } else {
            toast.error("Error al buscar universidades. Intenta más tarde.");
            console.error(error);
          }
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchUniversities();

    return () => {
      isCancelled = true;
    };
  }, [selectedRegion]);

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRegion(e.target.value);
  };

  if (loading) {
    return (
      <div className="uni-search-container">
        <div className="uni-header">
          <h2>Buscando opciones en {selectedRegion}...</h2>
          <p>Consultando universidades e institutos ideales para tu carrera.</p>
        </div>
        <CardsSkeletonGrid count={6} />
      </div>
    );
  }

  if (noTestFound) {
    return (
      <div className="uni-search-container">
        <div className="no-test-state">
          <div style={{ marginBottom: "20px", display: "flex", justifyContent: "center" }}>
            <GraduationCap size={64} color="var(--accent-primary)" />
          </div>
          <h2>¡Aún no conocemos tu perfil!</h2>
          <p style={{ marginBottom: "30px", color: "var(--text-secondary)" }}>
            Para recomendarte universidades, primero necesitamos saber qué
            carrera es ideal para ti.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate("/dashboard/vocational-test")}
          >
            Realizar Test Vocacional
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="uni-search-container animate-fade-in">
      <div className="uni-header">
        <h2>
          Universidades para{" "}
          <span className="career-highlight">{careerName}</span>
        </h2>
        <p>Las mejores opciones educativas en Bolivia seleccionadas para ti.</p>
        <div className="filter-container">
          <label htmlFor="region-select">Ubicación:</label>
          <select
            id="region-select"
            value={selectedRegion}
            onChange={handleRegionChange}
            className="region-select"
          >
            {DEPARTAMENTOS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="uni-grid">
        {universities.map((uni, index) => (
          <div
            key={index}
            className="uni-card"
            onClick={() => setSelectedUni(uni)}
          >
            <div
              className={`uni-type-badge badge-${uni.type
                .split(" ")[0]
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")}`}
            >
              {uni.type}
            </div>
            <h3 className="uni-name">{uni.name}</h3>
            <div className="uni-city">
              <MapPin size={15} /> {uni.city}
            </div>
            <p className="uni-summary">{uni.summary}</p>
            <button type="button" className="btn-details">
              Ver Detalles Completos
            </button>
          </div>
        ))}
      </div>

      {selectedUni && (
        <div className="modal-overlay" onClick={() => setSelectedUni(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="close-btn"
              onClick={() => setSelectedUni(null)}
              aria-label="Cerrar detalles"
            >
              <X size={22} />
            </button>

            <h2 style={{ color: "var(--text-primary)", marginBottom: "5px" }}>
              {selectedUni.name}
            </h2>
            <p
              style={{
                color: "var(--accent-primary)",
                fontWeight: "bold",
                marginBottom: "20px",
              }}
            >
              {selectedUni.type} · {selectedUni.city}
            </p>

            <p style={{ lineHeight: "1.6", color: "var(--text-secondary)" }}>
              {selectedUni.details.description}
            </p>

            <div className="detail-section">
              <div className="detail-row">
                <span className="detail-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <Clock size={15} /> Duración:
                </span>
                <span className="detail-value">
                  {selectedUni.details.years}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <FileText size={15} /> Admisión:
                </span>
                <span className="detail-value">
                  {selectedUni.details.admissionType}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <Coins size={15} /> Costo Aprox:
                </span>
                <span className="detail-value">
                  {selectedUni.details.approxCost}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <Award size={15} /> Ranking/Prestigio:
                </span>
                <span className="detail-value">
                  {selectedUni.details.ranking}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <Briefcase size={15} /> Índice de Empleo:
                </span>
                <span className="detail-value">
                  {selectedUni.details.employmentIndex}
                </span>
              </div>
            </div>

            <div className="detail-section">
              <h3 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <BookOpen size={17} /> Materias Clave de la Carrera
              </h3>
              <div className="pensum-list">
                {selectedUni.details.curriculumHighlights.map(
                  (subject, idx) => (
                    <span key={idx} className="pensum-tag">
                      {subject}
                    </span>
                  )
                )}
              </div>
            </div>

            <div style={{ marginTop: "30px", textAlign: "center" }}>
              <button
                type="button"
                className="btn-primary"
                style={{ width: "100%", gap: "8px" }}
                onClick={() =>
                  window.open(
                    `https://www.google.com/search?q=${encodeURIComponent(
                      `${selectedUni.name} ${careerName} Bolivia`
                    )}`,
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                <span>Buscar Más Info en Google</span>
                <ExternalLink size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UniversitySearchPage;
