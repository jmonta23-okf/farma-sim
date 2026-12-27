import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

type Json = string | { [k: string]: Json };

const LOCALES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../locales');
const LANGS = ['ca', 'es', 'en'] as const;

function load(lang: string): Record<string, Json> {
  return JSON.parse(readFileSync(resolve(LOCALES_DIR, `${lang}.json`), 'utf-8')) as Record<string, Json>;
}

function flatten(obj: Record<string, Json>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = `${prefix}${k}`;
    if (typeof v === 'object' && v !== null) {
      Object.assign(out, flatten(v, `${key}.`));
    } else {
      out[key] = v;
    }
  }
  return out;
}

const flat = Object.fromEntries(LANGS.map((l) => [l, flatten(load(l))])) as Record<
  (typeof LANGS)[number],
  Record<string, string>
>;

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
}

describe('i18n · paritat de claus', () => {
  it('ca, es i en tenen exactament les mateixes claus', () => {
    const ca = Object.keys(flat.ca).sort();
    const es = Object.keys(flat.es).sort();
    const en = Object.keys(flat.en).sort();
    expect(ca.length).toBeGreaterThan(500);
    expect(es).toEqual(ca);
    expect(en).toEqual(ca);
  });

  it('cap idioma no té cap valor buit ni només espais', () => {
    for (const lang of LANGS) {
      const buits = Object.entries(flat[lang])
        .filter(([, v]) => v.trim() === '')
        .map(([k]) => k);
      expect(buits, `${lang} té claus buides`).toEqual([]);
    }
  });

  it('les claus són idèntiques secció a secció', () => {
    const seccions = (lang: (typeof LANGS)[number]) =>
      Object.keys(load(lang)).sort();
    expect(seccions('es')).toEqual(seccions('ca'));
    expect(seccions('en')).toEqual(seccions('ca'));
  });

  it('les interpolacions {{...}} coincideixen entre idiomes', () => {
    const desajustos: string[] = [];
    for (const [key, value] of Object.entries(flat.ca)) {
      const ref = placeholders(value).join(',');
      for (const lang of ['es', 'en'] as const) {
        if (placeholders(flat[lang][key]).join(',') !== ref) {
          desajustos.push(`${lang}:${key}`);
        }
      }
    }
    expect(desajustos).toEqual([]);
  });

  it('les insígnies tenen títol i descripció en els tres idiomes', () => {
    for (const id of ['expiry-lynx', 'surgeon-dust', 'english-pharm', 'first-responder', 'trap-master', 'survivor']) {
      for (const lang of LANGS) {
        expect(flat[lang][`badges.${id}.title`], `${lang} ${id} title`).toBeTruthy();
        expect(flat[lang][`badges.${id}.description`], `${lang} ${id} description`).toBeTruthy();
      }
    }
  });
});
