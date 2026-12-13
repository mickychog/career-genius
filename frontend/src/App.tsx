import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import { useTheme } from "./context/ThemeContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Code-splitting por ruta: cada pantalla se descarga bajo demanda
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const VocationalTestPage = lazy(() => import("./pages/VocationalTestPage"));
const TestResultsPage = lazy(() => import("./pages/TestResultsPage"));
const UniversitySearchPage = lazy(() => import("./pages/UniversitySearchPage"));
const SkillsDevelopmentPage = lazy(() => import("./pages/SkillsDevelopmentPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

const RouteFallback = () => (
  <div
    style={{
      minHeight: "55vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "var(--text-secondary)",
      fontWeight: 600,
    }}
  >
    Cargando...
  </div>
);

function App() {
  const { theme } = useTheme();

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />

        <main className="app-main">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* --- RUTAS PÚBLICAS (Solo accesibles si NO estás logueado) --- */}
              <Route element={<PublicRoute />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* --- RUTAS PROTEGIDAS (Solo accesibles si ESTÁS logueado) --- */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="vocational-test" element={<VocationalTestPage />} />
                  <Route path="results/:sessionId" element={<TestResultsPage />} />
                  <Route
                    path="university-search"
                    element={<UniversitySearchPage />}
                  />
                  <Route
                    path="skills-development"
                    element={<SkillsDevelopmentPage />}
                  />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Route>

              <Route
                path="*"
                element={
                  <div className="not-found-page">
                    <h2>404 - Página no encontrada</h2>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>

        <Footer />
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
    </BrowserRouter>
  );
}

export default App;
