const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const isProdProxyHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'hima-ti.uniku.ac.id' ||
    window.location.hostname.endsWith('.hima-ti.uniku.ac.id') ||
    window.location.hostname === 'hima-ti-uniku.vercel.app');

// Use same-origin /api rewrite (vercel.json) on production domains to avoid cross-origin CORS preflight blocks
const effectiveBase = isProdProxyHost ? '/api' : rawBase;

export const API_BASE = effectiveBase.replace(/\/+$/, '');

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
}
