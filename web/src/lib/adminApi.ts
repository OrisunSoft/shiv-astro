import { API_URL } from './api';

export function getCsrfToken(): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|;\s*)shivastro_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

export async function adminFetch<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string> | undefined)
  };
  if (method !== 'GET' && method !== 'HEAD') {
    const csrf = getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  if (!(init?.body instanceof FormData) && !headers['Content-Type'] && init?.body) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...init,
    headers,
    credentials: 'include'
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function adminUploadFile(
  file: File,
  kind: 'image' | 'pdf-preview' | 'pdf-private' | 'video' = 'image'
): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await adminFetch<{ path: string }>(`/api/admin/upload?kind=${kind}`, {
    method: 'POST',
    body: fd
  });
  return res.path;
}
