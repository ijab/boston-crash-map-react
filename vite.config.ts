import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages serves a project site from /<repo-name>/, so the built asset
  // URLs need that prefix or they all 404. The dev server serves from the root,
  // so only the build gets it.
  base: command === 'build' ? '/boston-crash-map-react/' : '/',
  plugins: [react()],
}))
