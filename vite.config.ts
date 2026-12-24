import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-192.png'],
      manifest: {
        name: 'Study and interview practice',
        short_name: 'Study',
        description: 'Data Analyst, Data Scientist and AI Engineer practice',
        start_url: './',
        display: 'standalone',
        background_color: '#f8f6ee',
        theme_color: '#0f6b48',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm,data,gz,csv}'],
        globIgnores: ['runtime/**'],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.includes('/runtime/pyodide/'), handler: 'CacheFirst', options: { cacheName: 'python-runtime-v1', matchOptions: { ignoreVary: true } } },
          { urlPattern: ({ url }) => url.pathname.includes('/daily/'), handler: 'NetworkFirst', options: { cacheName: 'daily', networkTimeoutSeconds: 5, expiration: { maxEntries: 60 } } },
        ],
      },
    }),
  ],
  optimizeDeps: { exclude: ['@electric-sql/pglite', '@electric-sql/pglite-pgvector', 'pyodide', '@ironcalc/wasm'] },
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 2000 },
  test: { testTimeout: 180000, maxWorkers: 4, include: ['tests/**/*.test.ts'] },
});
