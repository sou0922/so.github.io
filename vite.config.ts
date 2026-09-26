import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const avatar = ['@react-three/fiber', '@pixiv/three-vrm'];

export default defineConfig({
  plugins: [react()],
  base: './',
  optimizeDeps: { include: ['react', 'react-dom/client', 'three', ...avatar] },
  build: {
    rollupOptions: {
      output: { manualChunks: { three: ['three'], avatar } },
    },
  },
});
