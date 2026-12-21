// In development, Vite proxies same-origin requests to the local backend.
const defaultOrigin = import.meta.env.PROD
  ? "https://pizzanova.onrender.com"
  : window.location.origin;
export const backendOrigin = (
  import.meta.env.VITE_API_URL || defaultOrigin
).replace(/\/+$/, "");
