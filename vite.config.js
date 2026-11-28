import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        // División de bundles para eliminar advertencias de tamaño y mejorar
        // la carga en dispositivos móviles con conexión limitada.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('html2canvas')) return 'html2canvas';
          if (id.includes('canvg')) return 'canvg';
          if (id.includes('dompurify')) return 'purify';
          if (id.includes('jspdf')) return 'jspdf';
          if (id.includes('xlsx') || id.includes('word') || id.includes('codepage')) {
            return 'xlsx';
          }
          if (
            id.includes('react-router') ||
            id.includes('@remix-run')
          ) {
            return 'router';
          }
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('axios') || id.includes('form-data') || id.includes('follow-redirects')) {
            return 'http';
          }
          return 'vendor';
        },
      },
    },
  },
});
