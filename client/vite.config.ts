import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiPort = process.env.API_PORT || 3001;
const clientPort = parseInt(process.env.VITE_PORT || '5173');
const basePath = process.env.VITE_BASE_PATH || '/';

console.log(`[vite config] API_PORT=${apiPort}, VITE_PORT=${clientPort}, VITE_BASE_PATH=${basePath}`);

export default defineConfig({
  plugins: [react()],
  base: basePath,
  server: {
    port: clientPort,
    proxy: {
      '/api': `http://localhost:${apiPort}`
    }
  }
});
