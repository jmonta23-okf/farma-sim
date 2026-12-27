import { describe, expect, it } from 'vitest';
import { SEED_DRUGS, SEED_PATIENTS, SEED_PRESCRIPTIONS } from '../seed';

describe('seed de FARMA-SIM', () => {
  it('té 142 fàrmacs i cap CN duplicat', () => {
    expect(SEED_DRUGS).toHaveLength(142);
    const cns = SEED_DRUGS.map((d) => d.cn);
    expect(new Set(cns).size).toBe(cns.length);
  });

  it('acenocumarol és B01AA07 i cap fàrmac no porta B01AA04 (fenprocumona)', () => {
    const sintrom = SEED_DRUGS.find((d) => d.cn === '712020');
    expect(sintrom?.atcCode).toBe('B01AA07');
    expect(SEED_DRUGS.filter((d) => d.atcCode === 'B01AA04')).toEqual([]);

    const withAceno = (cn: string) => SEED_DRUGS.find((d) => d.cn === cn)?.interactionsWith ?? [];
    expect(withAceno('712006')).toContain('B01AA07'); // Ibuprofèn 600
    expect(withAceno('712010')).toContain('B01AA07'); // Naproxèn
    expect(withAceno('712009')).toContain('B01AA07'); // Enantyum
    expect(withAceno('712020')).toContain('M01AE01'); // Sintrom ↔ AINE

    // TC01: el paracetamol 1g no ha de disparar la mateixa alerta que un AINE
    expect(withAceno('712001')).not.toContain('B01AA07');
    expect(withAceno('712002')).not.toContain('B01AA07');
    expect(withAceno('712003')).not.toContain('B01AA07');
  });

  it('els AINE i el metamizol injectable també porten B01AA07 (forats detectats per la Missió 1)', () => {
    const withAceno = (cn: string) => SEED_DRUGS.find((d) => d.cn === cn)?.interactionsWith ?? [];
    expect(withAceno('712008')).toContain('B01AA07'); // Ibuprofèn 20 mg/ml susp. oral
    expect(withAceno('712005')).toContain('B01AA07'); // Nolotil 2 g/5 ml ampolles
    expect(withAceno('712020')).toContain('N02BB02'); // Sintrom ↔ metamizol
  });

  it('tots els fàrmacs tenen atcCode informat', () => {
    const senseAtc = SEED_DRUGS.filter((d) => !d.atcCode || d.atcCode.trim().length < 3);
    expect(senseAtc.map((d) => `${d.cn} ${d.name}`)).toEqual([]);
  });

  it('el CN 712105 és Colchicina i el gel d\'àloe viu a 199105 (parafarmàcia renumerada)', () => {
    expect(SEED_DRUGS.find((d) => d.cn === '712105')?.name).toBe('Colchicina 1mg comp.');
    expect(SEED_DRUGS.find((d) => d.cn === '199105')?.name).toMatch(/àloe/i);
    expect(SEED_DRUGS.find((d) => d.cn === '712105')?.category).toBe('RX');
    expect(SEED_DRUGS.find((d) => d.cn === '199105')?.category).toBe('PARA');
  });

  it('cap producte de parafarmàcia no fa servir el bloc 712100–712105', () => {
    // 712106–712109 són productes de parafarmàcia únics i no formaven part del conflicte
    const paraEnBloc = SEED_DRUGS.filter((d) => d.category === 'PARA' && /^71210[0-5]$/.test(d.cn));
    expect(paraEnBloc).toEqual([]);
    const paraRenvats = SEED_DRUGS.filter((d) => /^19910\d$/.test(d.cn)).map((d) => d.category);
    expect(paraRenvats).toEqual(['PARA', 'PARA', 'PARA', 'PARA', 'PARA', 'PARA']);
  });

  it('les 50 receptes referencien CN existents', () => {
    const cns = new Set(SEED_DRUGS.map((d) => d.cn));
    expect(SEED_PRESCRIPTIONS).toHaveLength(50);
    const orfes = SEED_PRESCRIPTIONS.filter((rx) => !cns.has(rx.drugCn)).map((rx) => rx.drugCn);
    expect(orfes).toEqual([]);
  });

  it('la recepta de Colchicina és coherent amb la pauta', () => {
    const rx = SEED_PRESCRIPTIONS.filter((r) => r.drugCn === '712105');
    expect(rx).toHaveLength(1);
    expect(rx[0].dosageInstructions).toMatch(/cada 8h durant la crisi/i);
    const drug = SEED_DRUGS.find((d) => d.cn === rx[0].drugCn);
    expect(drug?.name).toMatch(/Colchicina/i);
  });

  it('té 30 pacients amb CIP únic i dades clíniques coherents', () => {
    expect(SEED_PATIENTS).toHaveLength(30);
    const cips = SEED_PATIENTS.map((p) => p.cip);
    expect(new Set(cips).size).toBe(cips.length);
    for (const p of SEED_PATIENTS) {
      expect(p.cip, p.fullName).toMatch(/^[A-Z]{4}\d{5}\d{3}[A-Z]{2}$/);
    }
    expect(SEED_PATIENTS.some((p) => p.allergiesATC.length > 0)).toBe(true);
    expect(SEED_PATIENTS.some((p) => p.chronicConditions.length > 0)).toBe(true);
  });
});
