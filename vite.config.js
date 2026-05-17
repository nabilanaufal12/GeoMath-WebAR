import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  server: {
    port: 5173,
    host: true,    // Allow access from network (for mobile testing)
    open: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
