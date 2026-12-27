/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le site pourra être servi depuis un sous-dossier.
  base: './',
  plugins: [react()],
  test: {
    restoreMocks: true,
  },
});
