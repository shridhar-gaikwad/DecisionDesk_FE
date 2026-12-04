import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// In development the dashboard runs on :5173 and forwards API calls to the Spring Boot backend,
// so the browser sees one origin (no CORS setup needed).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.BACKEND_URL || 'http://localhost:8080';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': backend,
        '/a/': backend,
        '/actuator': backend,
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
