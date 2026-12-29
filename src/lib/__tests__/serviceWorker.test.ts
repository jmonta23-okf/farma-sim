import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const SW_PATH = resolve(ROOT, 'dist/sw.js');

/** Retorna el contingut de `dist/sw.js`; si encara no existeix, executa el build. */
function loadServiceWorker(): string {
  if (!existsSync(SW_PATH)) {
    execFileSync(
      process.execPath,
      [resolve(ROOT, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'silent'],
      { cwd: ROOT, stdio: 'pipe' }
    );
  }
  return readFileSync(SW_PATH, 'utf-8');
}

const sw = loadServiceWorker();

describe('Service Worker Cloudflare-safe (dist/sw.js)', () => {
  it('precacheja \'/\' (mai el fitxer index.html) i conserva el Nomenclàtor', () => {
    expect(sw).toMatch(/"\/"\s*\];/);
    expect(sw).toContain('"/nomenclator_enriched.csv"');
    expect(sw).toContain('"/favicon.svg"');
    expect(sw).toContain('"/manifest.json"');
    // Les icones PNG generades també entren al precache
    expect(sw).toContain('"/icon-192.png"');
    expect(sw).toContain('"/icon-512.png"');
  });

  it('no precacheja artefactes de Cloudflare ni fitxers ocults', () => {
    for (const banned of [
      '/index.html',
      '/_headers',
      '/_redirects',
      '/wrangler.json',
      '/.assetsignore',
      '/.DS_Store',
      '"/sw.js"',
    ]) {
      expect(sw, `no hauria de contenir ${banned}`).not.toContain(banned);
    }
  });

  it('inclou el fallback SPA a \'/\' amb reconstrucció de respostes redirigides', () => {
    expect(sw).toContain("caches.match('/')");
    expect(sw).toContain('hit.redirected === true');
    expect(sw).toContain('new Response(hit.body, {');
    expect(sw).toContain("url.pathname.startsWith('/assets/')");
    expect(sw).toContain("url.pathname.endsWith('.csv')");
    expect(sw).toContain("CACHE_NAME = 'farma-sim-'");
    expect(sw).toContain('SKIP_WAITING');
  });
});
