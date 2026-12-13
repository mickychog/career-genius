import React, { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Compass, Rocket, ShieldCheck } from "lucide-react";
import apiClient, { API_BASE_URL } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { PasswordInput } from "../components/PasswordInput";
import "./AuthPage.css";
import { toast } from "react-toastify";

interface LoginFormInputs {
  email: string;
  password: string;
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l4-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l4 3.09c.94-2.83 3.58-4.94 6.7-4.94z"
    />
  </svg>
);

const LoginPage: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      apiClient
        .get("/users/me")
        .then((res) => {
          login(token, res.data);
          toast.success("¡Acceso con Google exitoso!");
          navigate("/dashboard", { replace: true });
        })
        .catch(() => {
          toast.error("Error al validar sesión de Google.");
        });
    }
  }, [location, login, navigate]);

  const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await apiClient.post("/auth/login", data);
      login(response.data.access_token, response.data.user);
      toast.success("¡Bienvenido de vuelta!");
      navigate("/dashboard");
    } catch (error: any) {
      const msg = error.response?.data?.message || "Credenciales incorrectas.";
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  return (
    <div className="auth-page-container animate-fade-in">
      <div className="auth-card">
        <div className="auth-visual-side">
          <div className="visual-content">
            <h2>Bienvenido de vuelta</h2>
            <p>
              Accede a tu cuenta para continuar construyendo tu futuro
              profesional.
            </p>
            <ul className="benefits-list">
              <li>
                <span className="benefit-icon">
                  <Rocket size={22} />
                </span>
                <div>
                  <strong>Continúa tu progreso</strong>
                  <span>Retoma tus tests, universidades y cursos.</span>
                </div>
              </li>
              <li>
                <span className="benefit-icon">
                  <ShieldCheck size={22} />
                </span>
                <div>
                  <strong>Perfil protegido</strong>
                  <span>Tus recomendaciones y avances se guardan de forma segura.</span>
                </div>
              </li>
            </ul>
          </div>
          <div className="visual-overlay"></div>
        </div>

        <div className="auth-form-side">
          <div className="form-header">
            <div className="auth-logo">
              <Compass size={26} /> CareerGenius
            </div>
            <h2>Iniciar Sesión</h2>
            <p>Ingresa tus credenciales para continuar.</p>
          </div>

          {apiError && <div className="api-error-banner">⚠️ {apiError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Correo Electrónico</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`form-input ${errors.email ? "input-error" : ""}`}
                placeholder="tu@email.com"
                {...register("email", { required: "El correo es requerido" })}
              />
              {errors.email && (
                <p className="error-msg">{errors.email.message}</p>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                hasError={Boolean(errors.password)}
                placeholder="••••••••"
                {...register("password", { required: "La contraseña es requerida" })}
              />
              {errors.password && (
                <p className="error-msg">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={isLoading}
              style={{ marginTop: "20px" }}
            >
              {isLoading ? "Entrando..." : "Iniciar Sesión"}
            </button>
          </form>

          <div className="divider">
            <span>o continúa con</span>
          </div>
          <div className="social-login-buttons">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="social-btn"
            >
              <GoogleIcon /> Google
            </button>
          </div>

          <div className="auth-footer">
            ¿No tienes cuenta?{" "}
            <Link to="/register" className="link-highlight">
              Regístrate gratis aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
