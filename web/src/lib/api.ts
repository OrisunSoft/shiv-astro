const ENV_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const API_URL =
  typeof window !== 'undefined' &&
  (!ENV_API_URL || ENV_API_URL.includes('localhost')) &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
    ? `${window.location.protocol}//${window.location.hostname}:4000`
    : ENV_API_URL;

export function assetUrl(path?: string | null): string {
  if (!path) return '/assets/logo-en.png';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/uploads/')) return `${API_URL}${path}`;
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
    const timer = setTimeout(() => controller.abort(), 900);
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
