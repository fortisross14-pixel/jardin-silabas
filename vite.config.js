import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Rutas relativas: funciona en https://<usuario>.github.io/jardin-silabas/
  base: './',
  plugins: [tailwindcss()],
  test: { include: ['tests/**/*.test.js'] },
});
