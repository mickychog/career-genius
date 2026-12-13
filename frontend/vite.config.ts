import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Mantiene compatibilidad directa con REACT_APP_API_URL ya configurado en Vercel
  envPrefix: ['VITE_', 'REACT_APP_'],
  server: {
    port: 3001,
    host: true,
    watch: {
      usePolling: process.env.CHOKIDAR_USEPOLLING === 'true',
    },
  },
  preview: {
    port: 3001,
  },
  build: {
    // Mantiene la carpeta `build` para compatibilidad sin cambios en Vercel
    outDir: 'build',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'markdown-vendor': ['react-markdown', 'remark-gfm'],
        },
      },
    },
  },
});
