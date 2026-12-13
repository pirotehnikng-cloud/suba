import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base works both on custom domains and on GitHub Pages (/<repo-name>/)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
