const CACHE_PREFIX = 'cg_cache:';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

// Caché en memoria (acceso síncrono en 0 ms) respaldado por sessionStorage
const memoryCache = new Map<string, CacheEntry<unknown>>();

export const CACHE_KEYS = {
  DASHBOARD_STATS: 'dashboard-stats',
  USER_PROFILE: 'user-profile',
  SKILLS: 'skills-recommendations',
  TEST_STATUS: 'test-status',
  UNIVERSITIES_PREFIX: 'universities:',
  TEST_RESULTS_PREFIX: 'test-results:',
} as const;

export const CACHE_TTL = {
  SHORT: 5 * 60 * 1000,   // 5 minutos (dashboard, perfil, estado del test)
  LONG: 30 * 60 * 1000,   // 30 minutos (universidades, cursos, resultados)
} as const;

export function getUniversityCacheKey(region: string): string {
  const normalized = (region || 'bolivia').trim().toLowerCase();
  return `${CACHE_KEYS.UNIVERSITIES_PREFIX}${normalized}`;
}

export function getTestResultsCacheKey(sessionId: string): string {
  return `${CACHE_KEYS.TEST_RESULTS_PREFIX}${sessionId}`;
}

export function getCached<T>(key: string): T | null {
  const now = Date.now();

  const memEntry = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (memEntry) {
    if (memEntry.expiresAt > now) {
      return memEntry.data;
    }
    memoryCache.delete(key);
  }

  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (parsed.expiresAt > now) {
      memoryCache.set(key, parsed);
      return parsed.data;
    }
    sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch {
    // Ignorar errores de storage (ej. modo privado estricto)
  }

  return null;
}

export function setCached<T>(key: string, data: T, ttlMs: number): void {
  const entry: CacheEntry<T> = {
    data,
    expiresAt: Date.now() + ttlMs,
  };
  memoryCache.set(key, entry);

  try {
    sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Si sessionStorage está lleno, el caché en memoria sigue funcionando
  }
}

export function invalidateCacheByPrefixes(prefixes: string[]): void {
  for (const key of Array.from(memoryCache.keys())) {
    if (prefixes.some((prefix) => key === prefix || key.startsWith(prefix))) {
      memoryCache.delete(key);
    }
  }

  try {
    const storageKeys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const fullKey = sessionStorage.key(i);
      if (fullKey && fullKey.startsWith(CACHE_PREFIX)) {
        const shortKey = fullKey.slice(CACHE_PREFIX.length);
        if (prefixes.some((prefix) => shortKey === prefix || shortKey.startsWith(prefix))) {
          storageKeys.push(fullKey);
        }
      }
    }
    storageKeys.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignorar errores de storage
  }
}

/**
 * Invalida todo el caché vocacional cuando el usuario cambia de carrera,
 * inicia/finaliza un nuevo test o borra su historial.
 */
export function invalidateVocationalCache(): void {
  invalidateCacheByPrefixes([
    CACHE_KEYS.UNIVERSITIES_PREFIX,
    CACHE_KEYS.SKILLS,
    CACHE_KEYS.DASHBOARD_STATS,
    CACHE_KEYS.TEST_STATUS,
    CACHE_KEYS.TEST_RESULTS_PREFIX,
  ]);
}

/**
 * Invalida el caché del perfil y métricas del dashboard al editar datos personales.
 */
export function invalidateProfileCache(): void {
  invalidateCacheByPrefixes([
    CACHE_KEYS.USER_PROFILE,
    CACHE_KEYS.DASHBOARD_STATS,
  ]);
}

/**
 * Limpia absolutamente todo el caché del cliente (al cerrar sesión o expirar token).
 */
export function clearAllCache(): void {
  memoryCache.clear();
  try {
    const toDelete: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const fullKey = sessionStorage.key(i);
      if (fullKey && fullKey.startsWith(CACHE_PREFIX)) {
        toDelete.push(fullKey);
      }
    }
    toDelete.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignorar errores de storage
  }
}
