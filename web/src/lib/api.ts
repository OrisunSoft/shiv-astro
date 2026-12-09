const ENV_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const LOCAL_PORT = process.env.PORT || '4000';

export const API_URL = (() => {
  // Server-side (SSR) inside unified Hostinger server or local dev
  if (typeof window === 'undefined') {
    if (ENV_API_URL.includes('hostingersite.com') || process.env.NODE_ENV === 'production') {
      return `http://127.0.0.1:${LOCAL_PORT}`;
    }
    return ENV_API_URL;
  }

  // Client-side (Browser)
  if (window.location.port === '' || window.location.port === '4000' || window.location.hostname.includes('hostingersite.com')) {
    return ''; // Same-origin relative /api/...
  }
  if (ENV_API_URL.includes('localhost') && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return ENV_API_URL;
})();

export function assetUrl(path?: string | null): string {
  if (!path) return '/assets/logo-en.png';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/uploads/')) {
    // Never leak 127.0.0.1 into SSR HTML; in production/unified server use relative /uploads/...
    if (typeof window === 'undefined') {
      if (ENV_API_URL.includes('hostingersite.com') || process.env.NODE_ENV === 'production') {
        return path;
      }
      return ENV_API_URL + path;
    }
    return `${API_URL}${path}`;
  }
  return path;
}

export function pickLang(
  locale: string,
  enVal?: string | null,
  hiVal?: string | null
): string {
  if (locale === 'hi') {
    return (hiVal && hiVal.trim()) || (enVal && enVal.trim()) || '';
  }
  return (enVal && enVal.trim()) || (hiVal && hiVal.trim()) || '';
}

export async function fetchApi<T>(endpoint: string, init?: RequestInit): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...init,
      signal: controller.signal,
      cache: 'no-store'
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface PublicSettingEntry {
  value: string | null;
  valueEn: string | null;
  valueHi: string | null;
}

export type PublicSettingsMap = Record<string, PublicSettingEntry>;

export function getSettingText(
  settings: PublicSettingsMap | null | undefined,
  key: string,
  locale: string,
  fallback = ''
): string {
  const entry = settings?.[key];
  if (!entry) return fallback;
  if (locale === 'hi') {
    return entry.valueHi || entry.valueEn || entry.value || fallback;
  }
  return entry.valueEn || entry.valueHi || entry.value || fallback;
}
