import { defineConfig } from 'vite';
import { attachMultiplayer } from './server/multiplayer.js';

export default defineConfig({
  plugins: [{name:'cinq-multiplayer',configureServer(server){attachMultiplayer(server.httpServer);},configurePreviewServer(server){attachMultiplayer(server.httpServer);}}],
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true },
  build: { target: ['es2020', 'safari15'], cssTarget: 'safari15', chunkSizeWarningLimit: 600, rollupOptions: { output: { manualChunks: { three: ['three'] } } } },
});
