import axios from 'axios';
import { toast } from 'react-toastify';

// Lógica para seleccionar la URL:
// 1. Usa VITE_API_URL o REACT_APP_API_URL (compatible con Vercel actual).
// 2. Si no existe, usa localhost (Desarrollo por defecto).
export const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    import.meta.env.REACT_APP_API_URL ||
    'http://localhost:3000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
});

// Control para aviso amable de cold-start en Render Free
let pendingSlowRequests = 0;
let slowTimer: ReturnType<typeof setTimeout> | null = null;

const startSlowRequestWatch = () => {
    pendingSlowRequests += 1;
    if (!slowTimer) {
        slowTimer = setTimeout(() => {
            if (pendingSlowRequests > 0) {
                toast.info('Despertando el servidor gratuito, espera unos segundos...', {
                    toastId: 'render-cold-start',
                    autoClose: 8000,
                });
            }
        }, 4500);
    }
};

const finishSlowRequestWatch = () => {
    pendingSlowRequests = Math.max(0, pendingSlowRequests - 1);
    if (pendingSlowRequests === 0) {
        if (slowTimer) {
            clearTimeout(slowTimer);
            slowTimer = null;
        }
        toast.dismiss('render-cold-start');
    }
};

// --- Interceptor de Petición ---
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        startSlowRequestWatch();
        return config;
    },
    (error) => {
        finishSlowRequestWatch();
        return Promise.reject(error);
    }
);

// --- Interceptor de Respuesta (401 sesión expirada + limpieza cold-start) ---
apiClient.interceptors.response.use(
    (response) => {
        finishSlowRequestWatch();
        return response;
    },
    (error) => {
        finishSlowRequestWatch();

        const status = error.response?.status;
        const requestUrl: string = error.config?.url || '';
        const isCredentialCheck =
            requestUrl.includes('/auth/login') ||
            requestUrl.includes('/auth/change-password');

        if (status === 401 && !isCredentialCheck && localStorage.getItem('token')) {
            localStorage.removeItem('token');
            window.dispatchEvent(new Event('auth:expired'));
        }

        return Promise.reject(error);
    }
);

// --- Métodos Helper ---

export const saveDemographics = async (sessionId: string, age: number, gender: string) => {
    return apiClient.post(`/vocational-test/${sessionId}/demographics`, { age, gender });
};

export const selectCareer = async (sessionId: string, careerName: string) => {
    return apiClient.post(`/vocational-test/${sessionId}/select-career`, { careerName });
};

export const getTestStatus = async () => {
    return apiClient.get('/vocational-test/status');
};

export default apiClient;
