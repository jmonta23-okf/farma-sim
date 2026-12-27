import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const MODULE = read('../GamificationModule.tsx');
const GUARDIA = read('../missions/MissionGuardiaDeMati.tsx');
const RECEPCIO = read('../missions/MissionRecepcioSostenible.tsx');
const FORMULACIO = read('../missions/MissionFormulacioEmergencia.tsx');
const ENGLISH = read('../missions/MissionEnglishEmergency.tsx');

const MISSION_FILES: Record<string, string> = {
  'morning-shift': GUARDIA,
  'sustainable-reception': RECEPCIO,
  'emergency-formula': FORMULACIO,
  'english-emergency': ENGLISH,
};

describe('Missions · coherència de codi i regressions (Sprint 4.3)', () => {
  it("els IDs de completeMission coincideixen exactament amb el catàleg de GamificationModule", () => {
    const catalogue = [...MODULE.matchAll(/id: '(morning-shift|sustainable-reception|emergency-formula|english-emergency)'/g)]
      .map((m) => m[1])
      .sort();
    expect(catalogue).toEqual(['emergency-formula', 'english-emergency', 'morning-shift', 'sustainable-reception']);

    const completed = Object.values(MISSION_FILES)
      .flatMap((src) => [...src.matchAll(/completeMission\('([^']+)'\)/g)].map((m) => m[1]))
      .sort();
    expect(completed).toEqual(catalogue);
  });

  it("MissionGuardiaDeMati no fa servir l'ID antic 'guardia-de-mati' i valida el paracetamol oral (N02BE01)", () => {
    expect(GUARDIA).not.toContain('guardia-de-mati');
    expect(GUARDIA).toContain("completeMission('morning-shift')");
    expect(GUARDIA).toContain("atcCode === 'N02BE01'");
    expect(GUARDIA).not.toContain("| 'checkout'");
  });

  it('MissionGuardiaDeMati corregeix la fórmula de dosi i la llengua', () => {
    expect(GUARDIA).not.toContain('6g/dia');
    expect(GUARDIA).not.toContain('6 g/dia');
    expect(GUARDIA).toContain('8 g/dia');
    expect(GUARDIA).not.toContain('Prenc el ${sintromPrinciple}');
    expect(GUARDIA).toContain("Prenc l'${sintromPrinciple} de sempre");
    expect(GUARDIA).toContain('4 g/dia');
  });

  it('MissionRecepcioSostenible: «registre», custòdia correcta i nota SIGRE', () => {
    expect(RECEPCIO).not.toContain('El registro');
    expect(RECEPCIO).toContain('El registre');
    expect(RECEPCIO).not.toContain('doble armari');
    expect(RECEPCIO).toContain('armari de seguretat o caixa forta');
    expect(RECEPCIO).toContain('missionRecepcio.sigreNote');
    expect(RECEPCIO).not.toContain('brossa normal');
  });

  it('MissionFormulacioEmergencia: base de Beeler, csp explicat i article 42.2', () => {
    expect(FORMULACIO).not.toContain('LHP');
    expect(FORMULACIO).toContain('Beeler');
    expect(FORMULACIO).toContain('FN/2003/EX/002');
    expect(FORMULACIO).toContain('csp vol dir');
    expect(FORMULACIO).toContain('art. 42.2 del RDL 1/2015');
  });

  it('MissionEnglishEmergency: anglès i seqüència ERC 2025 sense regressions', () => {
    expect(ENGLISH).not.toContain('RCP or recovery position');
    expect(ENGLISH).toContain('CPR or recovery position');
    expect(ENGLISH).not.toContain('mask a cardiac issue');
    expect(ENGLISH).toContain('ERC 2025 sequence');
    expect(ENGLISH).toContain('DEA');
    expect(ENGLISH).toContain("t('missionEnglish.successMessage')");
    expect(ENGLISH).not.toContain('John Smith — Tourist');
    expect(ENGLISH).not.toContain('Reanimació completa — Continuar');
  });

  it('les 4 missions mostren el bloc de referències oficials al resultat', () => {
    for (const [id, src] of Object.entries(MISSION_FILES)) {
      expect(src, id).toContain("import MissionReferences from '../MissionReferences'");
      expect(src, id).toContain('const MISSION_REFERENCES: TrapCaseReference[]');
      expect(src, id).toContain('<MissionReferences references={MISSION_REFERENCES} />');
      expect(src, id).toMatch(/organism: '/);
    }
  });
});
