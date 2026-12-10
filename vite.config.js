import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Holy Bible · Interlinear',
        short_name: 'Bible',
        description: 'A calm Bible reader with tap-a-word Greek and Hebrew.',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#FBF8F3',
        theme_color: '#FBF8F3',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png}', 'data/books.json'],
        globIgnores: ['data/**/!(books).json', 'data/ls/**'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/data/ls'),
            handler: 'CacheFirst',
            options: { cacheName: 'ls-v1', expiration: { maxEntries: 3500 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/data/'),
            handler: 'CacheFirst',
            options: { cacheName: 'bible-data-v1', expiration: { maxEntries: 400 } },
          },
        ],
      },
    }),
  ],
});
