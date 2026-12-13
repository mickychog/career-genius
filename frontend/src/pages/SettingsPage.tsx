import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import apiClient, { getTestStatus } from "../services/api";
import {
  CACHE_KEYS,
  CACHE_TTL,
  getCached,
  invalidateProfileCache,
  invalidateVocationalCache,
  setCached,
} from "../services/cache";
import "./SettingsPage.css";

interface TestStatus {
  hasCompletedTest: boolean;
  selectedCareer: string | null;
  sessionId: string | null;
}

const DEPARTAMENTOS_BOLIVIA = [
  "Nacional (Bolivia)",
  "Beni",
  "Chuquisaca",
  "Cochabamba",
  "La Paz",
  "Oruro",
  "Pando",
  "Potosí",
  "Santa Cruz",
  "Tarija",
];

interface NotificationState {
  weeklyNewsletter: boolean;
}

const SettingsPage = () => {
  const { logout, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationState>({
    weeklyNewsletter: false,
  });
  const [educationPriority, setEducationPriority] = useState<string>(
    "Universidad (4-5 años)"
  );
  const [location, setLocation] = useState<string>("Nacional (Bolivia)");
  const [accountSummary, setAccountSummary] = useState({
    name: user?.name || "",
    email: user?.email || "",
    headline: "",
  });

  const [statusData, setStatusData] = useState<TestStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const applyData = (status: TestStatus, profileData: any) => {
      setStatusData(status);
      setAccountSummary({
        name: profileData.name || user?.name || "",
        email: profileData.email || user?.email || "",
        headline: profileData.headline || "Estudiante",
      });
      setLocation(profileData.location || "Nacional (Bolivia)");
      setNotifications({
        weeklyNewsletter: Boolean(profileData.weeklyNewsletter),
      });
      if (profileData.educationPriority) {
        setEducationPriority(profileData.educationPriority);
      }
    };

    const cachedStatus = getCached<TestStatus>(CACHE_KEYS.TEST_STATUS);
    const cachedProfile = getCached<any>(CACHE_KEYS.USER_PROFILE);
    if (cachedStatus && cachedProfile) {
      applyData(cachedStatus, cachedProfile);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const [{ data: status }, { data: profileData }] = await Promise.all([
          getTestStatus(),
          apiClient.get("/users/me"),
        ]);

        setCached(CACHE_KEYS.TEST_STATUS, status, CACHE_TTL.SHORT);
        setCached(CACHE_KEYS.USER_PROFILE, profileData, CACHE_TTL.SHORT);
        applyData(status, profileData);
      } catch (error) {
        console.error("Error cargando datos de configuración:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleLocationChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newLocation = e.target.value;
    setLocation(newLocation);
    try {
      await apiClient.patch("/users/me", { location: newLocation });
      invalidateProfileCache();
      toast.success(`Departamento guardado: ${newLocation}`);
    } catch (error) {
      console.error("Error guardando departamento:", error);
      toast.error("No se pudo guardar el departamento de interés.");
    }
  };

  const handleFocusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPriority = e.target.value;
    setEducationPriority(newPriority);
    try {
      await apiClient.patch("/users/me", { educationPriority: newPriority });
      invalidateProfileCache();
      toast.success(`Prioridad guardada: ${newPriority}`);
    } catch (error) {
      console.error("Error guardando prioridad educativa:", error);
      toast.error("No se pudo guardar tu prioridad educativa.");
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("Sesión cerrada.");
  };

  const handleResetVocationalData = async () => {
    if (
      window.confirm(
        "¿Estás seguro de que quieres borrar tu historial de test y empezar de nuevo? Esta acción no se puede deshacer."
      )
    ) {
      try {
        await apiClient.delete("/vocational-test/history");
        // Borrar todo el caché vocacional (universidades, cursos, resultados, dashboard)
        invalidateVocationalCache();
        setStatusData({
          hasCompletedTest: false,
          selectedCareer: null,
          sessionId: null,
        });
        toast.success(
          "Historial vocacional eliminado. ¡Listo para un nuevo test!"
        );
      } catch (error) {
        console.error("Error eliminando historial vocacional:", error);
        toast.error("No se pudo eliminar el historial vocacional.");
      }
    }
  };

  const toggleNotification = async (key: keyof NotificationState) => {
    const nextValue = !notifications[key];
    setNotifications((prev) => ({ ...prev, [key]: nextValue }));
    try {
      await apiClient.patch("/users/me", { [key]: nextValue });
      invalidateProfileCache();
      toast.success("Configuración de notificación guardada.");
    } catch (error) {
      setNotifications((prev) => ({ ...prev, [key]: !nextValue }));
      toast.error("No se pudo guardar la preferencia de notificación.");
    }
  };

  if (loading) {
    return (
      <div className="settings-container">
        <h2>Cargando configuración...</h2>
      </div>
    );
  }

  return (
    <div className="settings-container animate-fade-in">
      <div className="settings-header">
        <h2>⚙️ Configuración</h2>
        <p>
          Administra tus preferencias de orientación, apariencia y seguridad de
          cuenta.
        </p>
      </div>

      {/* RESUMEN DE PERFIL (Sin duplicar el formulario de ProfilePage) */}
      <div className="settings-section settings-account-banner">
        <div className="account-banner-left">
          <div className="account-avatar">
            {accountSummary.name ? accountSummary.name[0].toUpperCase() : "U"}
          </div>
          <div>
            <div className="account-name">{accountSummary.name}</div>
            <div className="account-meta">
              {accountSummary.headline} · {accountSummary.email}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn-edit"
          onClick={() => navigate("/dashboard/profile")}
        >
          Editar Perfil →
        </button>
      </div>

      {/* CONTEXTO DE ORIENTACIÓN VOCACIONAL */}
      <div className="settings-section">
        <h3>🎯 Contexto de Búsqueda</h3>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Carrera Seleccionada</div>
            <div className="setting-description">
              Tu foco actual:{" "}
              <strong>{statusData?.selectedCareer || "No definida"}</strong>
            </div>
          </div>
          <button
            type="button"
            className="btn-edit"
            onClick={() =>
              navigate(
                statusData?.sessionId
                  ? `/dashboard/results/${statusData.sessionId}`
                  : "/dashboard/vocational-test"
              )
            }
          >
            {statusData?.sessionId ? "Cambiar Carrera" : "Hacer Test"}
          </button>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Departamento de Interés</div>
            <div className="setting-description">
              Guarda tu región preferida en Bolivia para tus recomendaciones.
            </div>
          </div>
          <select
            name="location"
            value={location}
            onChange={handleLocationChange}
            className="toggle-select"
            style={{ width: "210px" }}
          >
            {DEPARTAMENTOS_BOLIVIA.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Prioridad Educativa</div>
            <div className="setting-description">
              Define si priorizas formación universitaria (largo) o técnica
              (corta).
            </div>
          </div>
          <select
            className="toggle-select"
            value={educationPriority}
            onChange={handleFocusChange}
            style={{ width: "240px" }}
          >
            <option value="Universidad (4-5 años)">
              Universidad (4-5 años)
            </option>
            <option value="Instituto Técnico (2-3 años)">
              Instituto Técnico (2-3 años)
            </option>
            <option value="Emprendimiento/Oficio (Capacitación)">
              Emprendimiento/Oficio (Capacitación)
            </option>
          </select>
        </div>
      </div>

      {/* APARIENCIA, NOTIFICACIONES Y SESIÓN */}
      <div className="settings-section">
        <h3>🎨 Apariencia y Notificaciones</h3>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Modo Oscuro</div>
            <div className="setting-description">
              Cambia entre apariencia clara y oscura para mayor comodidad
              visual.
            </div>
          </div>
          <div
            role="switch"
            aria-checked={isDark}
            tabIndex={0}
            className={`toggle-switch ${isDark ? "active" : ""}`}
            onClick={toggleTheme}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleTheme();
              }
            }}
          ></div>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Recibir Newsletter Semanal</div>
            <div className="setting-description">
              Novedades sobre becas, fechas de admisión y recursos gratuitos en
              Bolivia.
            </div>
          </div>
          <div
            role="switch"
            aria-checked={notifications.weeklyNewsletter}
            tabIndex={0}
            className={`toggle-switch ${
              notifications.weeklyNewsletter ? "active" : ""
            }`}
            onClick={() => toggleNotification("weeklyNewsletter")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleNotification("weeklyNewsletter");
              }
            }}
          ></div>
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <div className="setting-title">Cerrar Sesión</div>
            <div className="setting-description">
              Finaliza tu sesión actual en este navegador.
            </div>
          </div>
          <button
            type="button"
            className="btn-danger"
            onClick={handleLogout}
            style={{ width: "auto", padding: "8px 18px" }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* ZONA DE REINICIO */}
      <div className="danger-zone">
        <h4>⚠️ Zona de Reinicio</h4>
        <p style={{ marginBottom: "15px" }}>
          Eliminar tu historial borrará tus sesiones y recomendaciones actuales
          para empezar desde cero:
        </p>
        <button
          type="button"
          className="btn-danger"
          onClick={handleResetVocationalData}
          style={{ width: "auto" }}
        >
          Borrar Test Vocacional
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
