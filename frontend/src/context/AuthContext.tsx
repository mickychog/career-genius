import React, { createContext, useCallback, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import apiClient from "../services/api";
import {
  CACHE_KEYS,
  CACHE_TTL,
  clearAllCache,
  setCached,
} from "../services/cache";

const USER_STORAGE_KEY = "career-genius-user";

interface AuthContextType {
  user: any;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: any) => void;
  updateUser: (partial: Record<string, any>) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("token")
  );
  const [user, setUser] = useState<any>(() =>
    localStorage.getItem("token") ? readCachedUser() : null
  );
  // Si hay token y usuario cacheado (o no hay token), pintamos de inmediato sin bloquear
  const [isLoading, setIsLoading] = useState<boolean>(
    () => Boolean(localStorage.getItem("token")) && !readCachedUser()
  );

  useEffect(() => {
    let isCancelled = false;

    const verifyTokenInBackground = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // /users/me siempre devuelve name, email, role y perfil completo
        const response = await apiClient.get("/users/me");
        if (!isCancelled && response.data) {
          setUser(response.data);
          setCached(CACHE_KEYS.USER_PROFILE, response.data, CACHE_TTL.SHORT);
          try {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data));
          } catch {
            // Ignorar error de quota
          }
        }
      } catch (error: any) {
        // Solo cerrar sesión si el servidor confirmó 401 (no por fallo temporal de red)
        if (!isCancelled && error?.response?.status === 401) {
          setToken(null);
          setUser(null);
          localStorage.removeItem("token");
          localStorage.removeItem(USER_STORAGE_KEY);
          clearAllCache();
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    verifyTokenInBackground();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const handleSessionExpired = () => {
      setToken(null);
      setUser(null);
      localStorage.removeItem(USER_STORAGE_KEY);
      clearAllCache();
      toast.warning("Tu sesión expiró. Por favor inicia sesión nuevamente.", {
        toastId: "session-expired",
      });
    };

    window.addEventListener("auth:expired", handleSessionExpired);
    return () => {
      window.removeEventListener("auth:expired", handleSessionExpired);
    };
  }, []);

  const login = useCallback((newToken: string, newUser: any) => {
    clearAllCache();
    localStorage.setItem("token", newToken);
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    } catch {
      // Ignorar error de quota
    }
    setToken(newToken);
    setUser(newUser);
    setIsLoading(false);
  }, []);

  const updateUser = useCallback((partial: Record<string, any>) => {
    setUser((prev: any) => {
      const next = { ...(prev || {}), ...partial };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignorar error de quota
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem(USER_STORAGE_KEY);
    clearAllCache();
    setToken(null);
    setUser(null);
    setIsLoading(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        updateUser,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};
