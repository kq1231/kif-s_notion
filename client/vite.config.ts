import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiPort = process.env.API_PORT || 3001;
const clientPort = parseInt(process.env.VITE_PORT || '5173');
const basePath = process.env.VITE_BASE_PATH || '/';

console.log(`[vite config] API_PORT=${apiPort}, VITE_PORT=${clientPort}, VITE_BASE_PATH=${basePath}`);

export default defineConfig({
  plugins: [react()],
  base: basePath,
  define: {
    __APP_BASE_PATH__: JSON.stringify(basePath.replace(/\/$/, '')),
  },
  server: {
    host: '127.0.0.1',
    port: clientPort,
    proxy: {
      '/api': `http://127.0.0.1:${apiPort}`
    },
    // HMR WebSocket must be served under the base path so the gateway
    // proxy can forward WebSocket upgrades. Without this, Vite tries to
    // open the WS at the root (/) which the gateway doesn't proxy.
    hmr: {
      path: basePath + '__vite_hmr',
    },
  }
});
