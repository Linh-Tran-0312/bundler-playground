import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Separate output so you can compare with webpack's dist/
    outDir: 'dist-vite',
  },
});
