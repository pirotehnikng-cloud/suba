import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Root-absolute base is required for Tauri v2 (http://tauri.localhost/)
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
