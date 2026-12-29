import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Vite 6's default target only covers Safari 16+; compile down so older
    // iPhones/iPads (Safari 14/15) can load the bundle too
    target: ['es2020', 'safari14'],
    cssTarget: ['safari14'],
  },
});
