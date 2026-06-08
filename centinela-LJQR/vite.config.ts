import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the built game works when served from a subfolder
// (e.g. the AI4Devs game index linking to centinela-LJQR/dist).
export default defineConfig({
  base: './',
  plugins: [react()],
});
