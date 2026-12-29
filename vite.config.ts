import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { buildServiceWorkerSource } from './src/lib/swSource';

/** Prefix de les cachés i dels noms de fitxer generats per l'app. */
const CACHE_PREFIX = 'farma-sim-';

/** Llista recursiva de fitxers d'un directori (camins relatius amb `/`). */
function listFiles(dir: string, base: string = dir): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...listFiles(full, base));
    } else {
      files.push(relative(base, full).replace(/\\/g, '/'));
    }
  }
  return files;
}

/**
 * farmaSimServiceWorker(): genera `dist/sw.js` en acabar el build amb
 * `buildServiceWorkerSource()` (src/lib/swSource.ts).
 *
 * - Calcula un hash SHA-256 truncat (12 hex) de tots els fitxers de `dist/`
 *   i el fa servir com a versió de caché (`farma-sim-<hash>`).
 * - Precacheja els fitxers reals del build (assets, manifest, icones,
 *   `nomenclator_enriched.csv`…) i `'/'` (mai el fitxer index.html, que
 *   Cloudflare redirigeix) perquè l'aplicació funcioni offline.
 * - Exclou `sw.js`, els `.map`, els fitxers ocults (`.DS_Store`…),
 *   `wrangler.json`, `.assetsignore`, `_headers` i `_redirects` (artefactes de
 *   Cloudflare Pages que no es poden precachejar: un 404 trencaria `addAll`).
 */
function farmaSimServiceWorker(): Plugin {
  let outDir = resolve(process.cwd(), 'dist');
  let log = false;
  return {
    name: 'farma-sim-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      log = config.logLevel !== 'silent';
    },
    closeBundle() {
      if (!existsSync(outDir)) return;

      const files = listFiles(outDir)
        .filter(
          (f) =>
            f !== 'sw.js' &&
            !f.endsWith('.map') &&
            f !== 'wrangler.json' &&
            f !== '.assetsignore' &&
            f !== '_headers' &&
            f !== '_redirects' &&
            !f.split('/').some((part) => part.startsWith('.'))
        )
        .sort();

      const hash = createHash('sha256');
      for (const f of files) {
        hash.update(f);
        hash.update(readFileSync(join(outDir, f)));
      }
      const version = hash.digest('hex').slice(0, 12);
      // Cloudflare redirigeix /index.html → /: es precacheja '/' i mai el fitxer index.html.
      const precache = files
        .filter((f) => f !== 'index.html')
        .map((f) => `/${f}`)
        .concat(['/']);

      const sw = buildServiceWorkerSource({ cachePrefix: CACHE_PREFIX, version, precache });
      writeFileSync(join(outDir, 'sw.js'), sw, 'utf-8');
      if (log) {
        const kb = (
          precache.reduce((sum, f) => sum + (f === '/' ? 0 : statSync(join(outDir, f.slice(1))).size), 0) / 1024
        ).toFixed(0);
        console.log(
          `\n  sw.js generat · versió ${version} · ${precache.length} fitxers precachejats (${kb} kB)`
        );
      }
    },
  };
}

// Configuració optimitzada per a FARMA-SIM
// Amb code splitting avançat per millorar el rendiment de càrrega
export default defineConfig({
  plugins: [
    react(),
    // PWA pròpia: service worker generat al build (offline real sobre dist/)
    farmaSimServiceWorker(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@components': resolve(__dirname, './src/components'),
      '@modules': resolve(__dirname, './src/modules'),
      '@database': resolve(__dirname, './src/database'),
      '@types': resolve(__dirname, './src/types'),
      '@lib': resolve(__dirname, './src/lib'),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  build: {
    chunkSizeWarningLimit: 500,
    // Optimització de CSS
    cssCodeSplit: true,
    // Source maps per a desenvolupament
    sourcemap: process.env.NODE_ENV === 'development',
    // Code splitting avançat amb Rolldown (Vite 8)
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 20000, // 20KB mínim per chunk
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)/,
              priority: 30,
            },
            {
              name: 'locales',
              test: /src[\\/]locales[\\/]/,
              priority: 28,
            },
            {
              name: 'vendor-ui',
              test: /node_modules[\\/](lucide-react|@radix-ui|tailwindcss)/,
              priority: 25,
            },
            {
              name: 'vendor-dnd',
              test: /node_modules[\\/]@dnd-kit/,
              priority: 20,
            },
            {
              name: 'vendor-db',
              test: /node_modules[\\/](dexie|zustand)/,
              priority: 15,
            },
            {
              name: 'vendor-charts',
              test: /node_modules[\\/]recharts/,
              priority: 10,
            },
            {
              name: 'vendor-zod',
              test: /node_modules[\\/]zod/,
              priority: 12,
            },
            {
              name: 'common',
              minShareCount: 2,
              minSize: 10000,
              priority: 5,
            },
          ],
        },
      },
    },
  },
  // Optimització per a producció
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'zustand', 'dexie'],
  },
});
