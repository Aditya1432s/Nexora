import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Optional dev proxy: set VITE_DEV_PROXY=true in .env to route /api and /health
// through the Vite dev server. This avoids CORS without touching the backend.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
  const proxy =
    env.VITE_DEV_PROXY === 'true'
      ? {
          '/api': { target, changeOrigin: true },
          '/health': { target, changeOrigin: true },
        }
      : undefined;
  return { plugins: [react()], server: { port: 5173, proxy } };
});
