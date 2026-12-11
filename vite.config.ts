import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Default: XAMPP/Apache serving this project at http://localhost/hailo/
      // (rewrites /api -> /hailo/api). If you instead run `php -S 127.0.0.1:8000`
      // from the project root, change target to 'http://127.0.0.1:8000' and remove the rewrite lines.
      '/api': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (p) => `/hailo${p}`,
      },
      '/uploads': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (p) => `/hailo${p}`,
      },
    },
  },
});
