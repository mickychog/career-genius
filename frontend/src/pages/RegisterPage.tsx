import React, { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Brain, Building2, Compass, Rocket } from "lucide-react";
import apiClient, { API_BASE_URL } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  PasswordInput,
  PasswordStrengthMeter,
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from "../components/PasswordInput";
import "./AuthPage.css";
import { toast } from "react-toastify";

interface RegisterFormInputs {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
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

const RegisterPage: React.FC = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInputs>();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const watchedPassword = watch("password", "");

  const onSubmit: SubmitHandler<RegisterFormInputs> = async (data) => {
    const { terms, confirmPassword, ...apiData } = data;
    void terms;
    void confirmPassword;

    const payload = { ...apiData, role: "student" };

    setIsLoading(true);

    try {
      const response = await apiClient.post("/auth/register", payload);
      login(response.data.access_token, response.data.user);
      toast.success("¡Bienvenido a CareerGenius!");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Error en el registro:", error);
      const rawMsg = error.response?.data?.message;
      const msg = Array.isArray(rawMsg)
        ? rawMsg.join(" • ")
        : rawMsg || "Error al crear la cuenta.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    if (provider === "Google") {
      window.location.href = `${API_BASE_URL}/auth/google`;
    } else {
      toast.info(`El registro con ${provider} estará disponible pronto.`);
    }
  };

  return (
    <div className="auth-page-container animate-fade-in">
      <div className="auth-card">
        <div className="auth-visual-side">
          <div className="visual-content">
            <h2>
              Tu futuro profesional <br />
              comienza en Bolivia
            </h2>
            <p>
              Únete a la plataforma de orientación vocacional potenciada por
              Inteligencia Artificial.
            </p>
            <ul className="benefits-list">
              <li>
                <span className="benefit-icon">
                  <Brain size={22} />
                </span>
                <div>
                  <strong>Test Adaptativo IA</strong>
                  <span>Descubre tu perfil real en 3 fases.</span>
                </div>
              </li>
              <li>
                <span className="benefit-icon">
                  <Building2 size={22} />
                </span>
                <div>
                  <strong>Universidades Locales</strong>
                  <span>Encuentra dónde estudiar en tu departamento.</span>
                </div>
              </li>
              <li>
                <span className="benefit-icon">
                  <Rocket size={22} />
                </span>
                <div>
                  <strong>Plan de Carrera</strong>
                  <span>Cursos gratuitos y preuniversitarios para destacar.</span>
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
            <h2>Crear Cuenta</h2>
            <p>Completa tus datos para empezar gratis.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label htmlFor="name">Nombre Completo</label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                className={`form-input ${errors.name ? "input-error" : ""}`}
                placeholder="Ej. Juan Pérez"
                {...register("name", {
                  required: "El nombre es requerido",
                  minLength: { value: 2, message: "Mínimo 2 caracteres" },
                })}
              />
              {errors.name && (
                <p className="error-msg">{errors.name.message}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo Electrónico</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`form-input ${errors.email ? "input-error" : ""}`}
                placeholder="nombre@ejemplo.com"
                {...register("email", {
                  required: "El correo es requerido",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Correo electrónico inválido",
                  },
                })}
              />
              {errors.email && (
                <p className="error-msg">{errors.email.message}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                hasError={Boolean(errors.password)}
                placeholder="Ej. MiClave2026!"
                {...register("password", {
                  required: "La contraseña es requerida",
                  pattern: {
                    value: STRONG_PASSWORD_REGEX,
                    message: STRONG_PASSWORD_MESSAGE,
                  },
                })}
              />
              <PasswordStrengthMeter password={watchedPassword} />
              {errors.password && (
                <p className="error-msg">{errors.password.message}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmar Contraseña</label>
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                hasError={Boolean(errors.confirmPassword)}
                placeholder="Repite tu contraseña"
                {...register("confirmPassword", {
                  required: "Debes confirmar tu contraseña",
                  validate: (value) =>
                    value === watchedPassword || "Las contraseñas no coinciden",
                })}
              />
              {errors.confirmPassword && (
                <p className="error-msg">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div className="form-check">
              <input
                type="checkbox"
                id="terms"
                {...register("terms", {
                  required: "Debes aceptar los términos",
                })}
              />
              <label htmlFor="terms">
                Acepto los{" "}
                <button
                  type="button"
                  className="link-highlight"
                  onClick={() =>
                    toast.info(
                      "Tus datos y resultados del test son privados y se usan únicamente para tus recomendaciones vocacionales."
                    )
                  }
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    font: "inherit",
                  }}
                >
                  términos y condiciones
                </button>
              </label>
            </div>
            {errors.terms && (
              <p className="error-msg">{errors.terms.message}</p>
            )}

            <button
              type="submit"
              className="btn-primary btn-block"
              disabled={isLoading}
            >
              {isLoading ? "Creando cuenta..." : "Registrarse"}
            </button>
          </form>

          <div className="divider">
            <span>o regístrate con</span>
          </div>

          <div className="social-login-buttons">
            <button
              type="button"
              onClick={() => handleSocialLogin("Google")}
              className="social-btn"
            >
              <GoogleIcon />
              <span>Google</span>
            </button>
          </div>

          <div className="auth-footer">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="link-highlight">
              Inicia sesión aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
