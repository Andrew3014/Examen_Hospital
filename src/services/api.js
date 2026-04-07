import axios from 'axios';

// En desarrollo el proxy de Vite envía /api → localhost:4000 (evita CORS si abres el front con 127.0.0.1).
const baseURL = import.meta.env.DEV
  ? '/api'
  : import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL,
  timeout: 10000,
});

export default api;
