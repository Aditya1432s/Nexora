import api from './axios';

// GET /health
export async function checkHealth() {
  const { data } = await api.get('/health', { timeout: 5000 });
  return data;
}
