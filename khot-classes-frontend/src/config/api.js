// Automatically sanitizes URL by removing any accidental trailing slashes
const rawUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080').trim();
export const API_BASE_URL = rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl;

