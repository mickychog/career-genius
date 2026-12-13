import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";
import apiClient, { saveDemographics, getTestStatus } from "../services/api";
import {
  CACHE_KEYS,
  invalidateCacheByPrefixes,
  invalidateVocationalCache,
} from "../services/cache";
import "./VocationalTestPage.css";

interface TestOption {
  text: string;
  originalIndex: number;
}

interface TestQuestion {
  _id: string;
  questionText: string;
  options: (TestOption | string)[];
  type: string; // 'GENERAL', 'SPECIFIC', 'CONFIRMATION'
}

interface TestStatus {
  hasCompletedTest: boolean;
  selectedCareer: string | null;
  sessionId: string | null;
}

const VocationalTestPage = () => {
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<"loading" | "summary" | "test">(
    "loading"
  );
  const [statusData, setStatusData] = useState<TestStatus | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);

  // Control de Pasos: 0=Edad, 1=Sexo, 2=Pregunta 1...
  const [currentStep, setCurrentStep] = useState(0);

  // Respuestas + memoria local para poder volver atrás
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});

  const startOrResumeTest = useCallback(async () => {
    setViewMode("loading");
    try {
      const response = await apiClient.post("/vocational-test/start");
      const { sessionId, questions, answersCount, userAge, userGender } =
        response.data;

      invalidateCacheByPrefixes([
        CACHE_KEYS.DASHBOARD_STATS,
        CACHE_KEYS.TEST_STATUS,
      ]);
      setSessionId(sessionId);
      setQuestions(questions);
      setSelectedAnswers({});

      if (userAge) setAge(String(userAge));
      else setAge("");
      if (userGender) setGender(userGender);
      else setGender(null);

      let initialStep = 0;
      if (userAge) initialStep = 1;
      if (userAge && userGender) initialStep = 2;

      if (answersCount > 0) {
        initialStep = 2 + answersCount;
      }

      setCurrentStep(initialStep);
      setViewMode("test");
    } catch (err) {
      toast.error("Error conectando con el test.");
      setViewMode("test");
    }
  }, []);

  const checkStatus = useCallback(async () => {
    try {
      const { data } = await getTestStatus();
      if (data.hasCompletedTest && data.selectedCareer) {
        setStatusData(data);
        setViewMode("summary");
      } else {
        startOrResumeTest();
      }
    } catch (error) {
      console.error("Error verificando estado:", error);
      startOrResumeTest();
    }
  }, [startOrResumeTest]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const refreshAndCheck = async () => {
    try {
      const response = await apiClient.post("/vocational-test/start");
      const newQuestions = response.data.questions;

      if (newQuestions.length > questions.length) {
        setQuestions(newQuestions);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error sync:", error);
      return false;
    }
  };

  const questionIndex = currentStep - 2;
  const currentQuestion =
    questionIndex >= 0 && questionIndex < questions.length
      ? questions[questionIndex]
      : null;

  const selectedOptionIndex =
    currentQuestion && selectedAnswers[currentQuestion._id] !== undefined
      ? selectedAnswers[currentQuestion._id]
      : null;

  const handleOptionClick = (optionIdx: number) => {
    if (!currentQuestion) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion._id]: optionIdx,
    }));
  };

  const handleBack = () => {
    if (isSubmitting || currentStep <= 0) return;
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleFinish = async () => {
    setIsAnalyzing(true);
    try {
      await apiClient.post(`/vocational-test/${sessionId}/finish`);
      // Nuevo test finalizado: borrar todo el caché vocacional anterior
      invalidateVocationalCache();
      toast.success("¡Test finalizado!");
      navigate(`/dashboard/results/${sessionId}`);
    } catch (err: any) {
      setIsAnalyzing(false);
      toast.error(err.response?.data?.message || "Error al finalizar.");
    }
  };

  const handleNext = async () => {
    if (isSubmitting) return;

    // PASO 0: EDAD
    if (currentStep === 0) {
      if (!age || Number(age) < 10 || Number(age) > 99) {
        toast.warning("Ingresa una edad válida (10-99)");
        return;
      }
      setCurrentStep(1);
      return;
    }

    // PASO 1: GÉNERO
    if (currentStep === 1) {
      if (!gender) {
        toast.warning("Selecciona una opción");
        return;
      }
      setIsSubmitting(true);
      try {
        if (sessionId) await saveDemographics(sessionId, Number(age), gender);
        setCurrentStep(2);
      } catch (e) {
        toast.error("Error de conexión al guardar datos.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // PASO 2+: PREGUNTAS
    const qIndex = currentStep - 2;
    const activeQuestion = questions[qIndex];
    if (!activeQuestion || selectedOptionIndex === null) {
      toast.warning("Selecciona una opción para continuar");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.post(
        `/vocational-test/${sessionId}/answer`,
        {
          questionId: activeQuestion._id,
          selectedOptionIndex,
        }
      );

      if (
        response.data.nextPhase === "SPECIFIC" ||
        response.data.nextPhase === "CONFIRMATION"
      ) {
        toast.info(response.data.message || "Avanzando a la siguiente fase...");
        await refreshAndCheck();
        setCurrentStep((prev) => prev + 1);
      } else if (response.data.nextPhase === "FINISHED") {
        await handleFinish();
      } else if (qIndex < questions.length - 1) {
        setCurrentStep((prev) => prev + 1);
      } else {
        const hasNewQuestions = await refreshAndCheck();
        if (hasNewQuestions) {
          setCurrentStep((prev) => prev + 1);
        } else if (activeQuestion.type === "CONFIRMATION") {
          await handleFinish();
        } else {
          toast.info(
            "Procesando fase... espera un momento y presiona Siguiente de nuevo."
          );
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Error al guardar respuesta. Intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="analysis-overlay">
        <div className="analysis-content">
          <div className="brain-loader">
            <Brain size={64} color="var(--accent-primary)" />
          </div>
          <h2>Analizando tu perfil...</h2>
          <p>
            Nuestra IA está conectando tus respuestas con oportunidades reales
            en Bolivia.
          </p>
          <div className="loading-bar-container">
            <div className="loading-bar-fill"></div>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "loading") {
    return (
      <div className="test-container">
        <h2>Cargando test vocacional...</h2>
      </div>
    );
  }

  if (viewMode === "summary" && statusData) {
    return (
      <div className="test-container">
        <div
          className="question-card animate-fade-in"
          style={{ textAlign: "center" }}
        >
          <div style={{ marginBottom: "20px", display: "flex", justifyContent: "center" }}>
            <GraduationCap size={64} color="var(--accent-primary)" />
          </div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "10px" }}>
            Ya tienes una carrera elegida
          </h2>
          <div
            style={{
              background: "var(--accent-soft)",
              color: "var(--accent-primary)",
              padding: "20px",
              borderRadius: "15px",
              fontWeight: "bold",
              fontSize: "1.5rem",
              marginBottom: "40px",
            }}
          >
            {statusData.selectedCareer}
          </div>
          <div
            style={{
              display: "flex",
              gap: "15px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                navigate(`/dashboard/results/${statusData.sessionId}`)
              }
            >
              Ver Detalles
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={startOrResumeTest}
            >
              Realizar Nuevo Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalEstimatedSteps = 18;
  const progress = Math.min(
    ((currentStep + 1) / totalEstimatedSteps) * 100,
    100
  );

  const isFinalQuestion =
    currentStep >= 2 &&
    currentQuestion?.type === "CONFIRMATION" &&
    questionIndex === questions.length - 1;

  return (
    <div className="test-container">
      <h2 className="test-title">Test Vocacional Adaptativo</h2>
      <div className="test-progress">
        <div
          className="test-progress-bar"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {currentStep === 0 && (
        <div className="question-card animate-fade-in">
          <div className="question-number">Paso 1 de 2 · Datos básicos</div>
          <div className="question-text" style={{ textAlign: "center" }}>
            ¿Cuál es tu edad?
          </div>
          <div className="demographic-input-container">
            <input
              type="number"
              min={10}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="age-input"
              placeholder="18"
              autoFocus
            />
            <p className="hint-text">
              Para recomendarte formación universitaria o técnica acorde a tu
              etapa.
            </p>
          </div>
        </div>
      )}

      {currentStep === 1 && (
        <div className="question-card animate-fade-in">
          <div className="question-number">Paso 2 de 2 · Datos básicos</div>
          <div className="question-text">¿Género?</div>
          <div className="options">
            {["Masculino", "Femenino", "Prefiero no decir"].map((g) => (
              <div
                key={g}
                onClick={() => setGender(g)}
                className={`option ${gender === g ? "selected" : ""}`}
              >
                {g}
              </div>
            ))}
          </div>
        </div>
      )}

      {currentStep >= 2 && currentQuestion && (
        <div className="question-card animate-fade-in">
          <div className="question-header-row">
            <span className="question-number">Pregunta {currentStep - 1}</span>
            {currentQuestion.type === "GENERAL" && (
              <span className="phase-badge phase-specific">Filtro General</span>
            )}
            {currentQuestion.type === "SPECIFIC" && (
              <span className="phase-badge phase-specific">Profundización</span>
            )}
            {currentQuestion.type === "CONFIRMATION" && (
              <span className="phase-badge phase-confirm">Confirmación</span>
            )}
          </div>

          <div className="question-text">{currentQuestion.questionText}</div>

          <div className="options">
            {currentQuestion.options.map((opt, idx) => {
              const text = typeof opt === "string" ? opt : opt.text || "Opción";
              const optionIndex =
                typeof opt === "string" ? idx : opt.originalIndex;
              return (
                <div
                  key={idx}
                  className={`option ${
                    selectedOptionIndex === optionIndex ? "selected" : ""
                  }`}
                  onClick={() => handleOptionClick(optionIndex)}
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + idx)}
                  </span>{" "}
                  {text}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div
        className="test-actions"
        style={{ justifyContent: currentStep > 0 ? "space-between" : "flex-end" }}
      >
        {currentStep > 0 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={handleBack}
            disabled={isSubmitting}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <ArrowLeft size={16} /> Anterior
          </button>
        )}
        <button
          type="button"
          className="btn-primary"
          onClick={handleNext}
          disabled={isSubmitting}
          style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
        >
          {isSubmitting ? (
            "Guardando..."
          ) : isFinalQuestion ? (
            <>
              <CheckCircle2 size={17} /> Finalizar Test
            </>
          ) : (
            <>
              Siguiente <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default VocationalTestPage;
