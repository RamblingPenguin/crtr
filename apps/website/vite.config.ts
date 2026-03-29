import { defineConfig } from 'vite';

export default defineConfig({
  base: '/crtr/www/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 5174,
    strictPort: true,
  },
});
