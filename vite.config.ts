/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import pkg from './package.json' with { type: 'json' };

// Basispfad: lokal "/", für GitHub Pages per VITE_BASE=/LendA-Baukasten-LI-HH-LIDT-3-/
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { port: 5173, strictPort: true, host: 'localhost' },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
