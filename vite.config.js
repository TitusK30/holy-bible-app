import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { VERSION } from './src/version.js';

// data/manifest.json: every data file, its size and a hash of its contents, so installed apps
// notice any changed file (even one whose size stayed the same) and fetch it again.
function dataManifest() {
  const root = 'public/data';
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const build = () => JSON.stringify({
    built: new Date().toISOString(),
    files: walk(root).map((p) => [relative(root, p).split('\\').join('/'), p])
      .filter(([f]) => f.endsWith('.json') && f !== 'manifest.json')
      .map(([f, p]) => [f, statSync(p).size, createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 10)])
      .sort((a, b) => (a[0] < b[0] ? -1 : 1)),
  });
  return {
    name: 'data-manifest',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url.split('?')[0].endsWith('/data/manifest.json')) return next();
        res.setHeader('Content-Type', 'application/json'); res.end(build());
      });
    },
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'data/manifest.json', source: build() }); },
  };
}

// Unique per build: lets a launching app tell whether the server has a newer build (src/gate.js).
const BUILD = Date.now().toString(36);

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(BUILD) },
  plugins: [
    dataManifest(),
    { name: 'app-version', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: VERSION, build: BUILD }) }); } },
    VitePWA({
      registerType: 'autoUpdate', // skipWaiting + clientsClaim: a new service worker takes over as soon as it installs
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Holy Bible · Interlinear',
        short_name: 'Bible',
        description: 'A calm Bible reader with tap-a-word Greek and Hebrew.',
        version: VERSION,
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#15130f', // Night, the first-run theme, so a new install doesn't flash light
        theme_color: '#15130f',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Stamps the version into sw.js, so a new VERSION always ships a new service worker.
        importScripts: ['push-sw.js'], // push + notification-click handlers (public/push-sw.js)
        additionalManifestEntries: [{ url: 'version.json', revision: BUILD }],
        globPatterns: ['**/*.{js,css,html,woff2,png,webp}', 'data/books.json'],
        globIgnores: ['data/**/!(books).json', 'data/ls/**'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // The offline fill (src/offline.js) sends its downloads with an x-fill header so they skip
        // these cache-first routes and really reach the network; it stores the result itself.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/data/manifest.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'manifest-v1' },
          },
          {
            urlPattern: ({ url, request }) => url.pathname.includes('/data/ls') && !request.headers.has('x-fill'),
            handler: 'CacheFirst',
            options: { cacheName: 'ls-v1', expiration: { maxEntries: 4000 } },
          },
          {
            urlPattern: ({ url, request }) => url.pathname.includes('/data/') && !request.headers.has('x-fill'),
            handler: 'CacheFirst',
            options: { cacheName: 'bible-data-v1', expiration: { maxEntries: 1500 } },
          },
        ],
      },
    }),
  ],
});
