import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Neither archive lets a browser on another website read its replies, so requests go through our own server.
// vercel.json repeats these two rules for the deployed site: change both together.
const proxy = {
  '/api/exoplanets': {
    target: 'https://exoplanetarchive.ipac.caltech.edu',
    changeOrigin: true,
    rewrite: (path: string) => path.replace('/api/exoplanets', '/TAP/sync'),
  },
  '/api/breakthrough-listen': {
    // The https address only redirects back to http.
    target: 'http://seti.berkeley.edu',
    changeOrigin: true,
    rewrite: (path: string) => path.replace('/api/breakthrough-listen', '/opendata/api'),
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: { proxy },
  preview: { proxy },
});
