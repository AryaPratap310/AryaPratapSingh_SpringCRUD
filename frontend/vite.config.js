import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Forward frontend calls to your Spring Boot backend.
      // This avoids CORS issues during development.
      '/students': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});

