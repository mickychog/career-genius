import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ExternalLink,
  GraduationCap,
  Play,
  Search,
  X,
} from "lucide-react";
import apiClient from "../services/api";
import {
  CACHE_KEYS,
  CACHE_TTL,
  getCached,
  invalidateCacheByPrefixes,
  setCached,
} from "../services/cache";
import { toast } from "react-toastify";
import { CardsSkeletonGrid } from "../components/Skeleton";
import "./SkillsDevelopmentPage.css";

interface Course {
  title: string;
  platform: string;
  type: "Preuniversitario" | "Fundamentos" | "Habilidad Blanda";
  description: string;
  searchQuery: string;
  difficulty: string;
}

const FILTER_OPTIONS = [
  "Todos",
  "Preuniversitario",
  "Fundamentos",
  "Habilidad Blanda",
] as const;

type FilterType = (typeof FILTER_OPTIONS)[number];

const SkillsDevelopmentPage = () => {
  const navigate = useNavigate();
  const initialSkills = getCached<{ career: string; courses: Course[] }>(
    CACHE_KEYS.SKILLS
  );
  const [loading, setLoading] = useState(!initialSkills);
  const [careerName, setCareerName] = useState<string>(
    initialSkills?.career || ""
  );
  const [courses, setCourses] = useState<Course[]>(
    initialSkills?.courses || []
  );
  const [noTestFound, setNoTestFound] = useState(false);

  // Filtros y paginación
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<FilterType>("Todos");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    const cached = getCached<{ career: string; courses: Course[] }>(
      CACHE_KEYS.SKILLS
    );
    if (cached) {
      setCareerName(cached.career);
      setCourses(cached.courses);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const response = await apiClient.get(
          "/skills-development/recommendations"
        );
        setCareerName(response.data.career);
        setCourses(response.data.courses);
        if (
          Array.isArray(response.data.courses) &&
          response.data.courses.length > 0
        ) {
          setCached(
            CACHE_KEYS.SKILLS,
            {
              career: response.data.career,
              courses: response.data.courses,
            },
            CACHE_TTL.LONG
          );
          invalidateCacheByPrefixes([CACHE_KEYS.DASHBOARD_STATS]);
        }
      } catch (error: any) {
        console.error("Error fetching skills:", error);
        if (error.response && error.response.status === 404) {
          setNoTestFound(true);
        } else {
          toast.error("Error al cargar recomendaciones. Intenta más tarde.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const countsByType = useMemo(() => {
    const counts: Record<string, number> = { Todos: courses.length };
    for (const c of courses) {
      counts[c.type] = (counts[c.type] || 0) + 1;
    }
    return counts;
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesType =
        selectedType === "Todos" || course.type === selectedType;
      const matchesQuery =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.platform.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [courses, selectedType, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedType, searchTerm]);

  const handleOpenCourse = (query: string, platform: string) => {
    let url = "";
    if (platform.toLowerCase().includes("youtube")) {
      url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
        query
      )}`;
    } else {
      url = `https://www.google.com/search?q=${encodeURIComponent(
        query + " curso gratis online"
      )}`;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCourses = filteredCourses.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="skills-container">
        <div className="skills-header">
          <h2>Diseñando tu plan de estudio...</h2>
          <p>Preparando recursos gratuitos y preuniversitarios para ti.</p>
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
          <h2>Primero descubre tu vocación</h2>
          <p>
            Necesitamos saber qué carrera te interesa para recomendarte cursos.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate("/dashboard/vocational-test")}
          >
            Ir al Test Vocacional
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="skills-container animate-fade-in">
      <div className="skills-header">
        <h2>
          Plan de Desarrollo:{" "}
          <span style={{ color: "var(--accent-primary)" }}>{careerName}</span>
        </h2>
        <p>
          Hemos seleccionado {courses.length} recursos gratuitos para que
          empieces a prepararte hoy mismo, enfocados en el ingreso universitario
          y fundamentos de tu carrera.
        </p>

        <div className="skills-toolbar">
          <div className="skills-search-box">
            <Search size={18} className="skills-search-icon" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar curso, tema o plataforma..."
              className="skills-search-input"
              aria-label="Buscar cursos"
            />
            {searchTerm && (
              <button
                type="button"
                className="skills-clear-btn"
                onClick={() => setSearchTerm("")}
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="skills-filter-pills" role="tablist" aria-label="Filtrar por categoría">
            {FILTER_OPTIONS.map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={selectedType === type}
                className={`filter-pill ${
                  selectedType === type ? "active" : ""
                }`}
                onClick={() => setSelectedType(type)}
              >
                <span>{type}</span>
                <span className="filter-pill-count">
                  {countsByType[type] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentCourses.length === 0 ? (
        <div className="no-test-state" style={{ padding: "40px" }}>
          <h3>No se encontraron cursos con ese filtro</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
            Prueba con otra palabra clave o selecciona "Todos".
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearchTerm("");
              setSelectedType("Todos");
            }}
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="course-grid">
          {currentCourses.map((course, index) => {
            const isYoutube = course.platform
              .toLowerCase()
              .includes("youtube");
            return (
              <div key={index} className="course-card">
                <div
                  className={`course-thumbnail ${
                    isYoutube ? "thumbnail-youtube" : "thumbnail-khan"
                  }`}
                >
                  {isYoutube ? <Play size={42} /> : <BookOpen size={40} />}
                </div>
                <div className="course-content">
                  <div
                    className={`course-type ${
                      course.type === "Preuniversitario"
                        ? "badge-preu"
                        : course.type === "Fundamentos"
                        ? "badge-funda"
                        : "badge-soft"
                    }`}
                  >
                    {course.type} • {course.difficulty}
                  </div>
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-desc">{course.description}</p>
                  <button
                    type="button"
                    className="btn-start-course"
                    onClick={() =>
                      handleOpenCourse(course.searchQuery, course.platform)
                    }
                  >
                    <span>Ver en {course.platform}</span>
                    <ExternalLink size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="btn-page-nav"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            ← Anterior
          </button>

          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              type="button"
              className={`btn-page-number ${
                currentPage === i + 1 ? "active" : ""
              }`}
              onClick={() => handlePageChange(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          <button
            type="button"
            className="btn-page-nav"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
};

export default SkillsDevelopmentPage;
