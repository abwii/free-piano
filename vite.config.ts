/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le site pourra être servi depuis un sous-dossier.
  base: './',
  plugins: [react()],
  // L'affichage des partitions est lourd, mais chargé seulement sur sa page.
  build: { chunkSizeWarningLimit: 1600 },
  test: {
    restoreMocks: true,
  },
});
