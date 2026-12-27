import { describe, expect, it } from 'vitest';
import { TRAP_CASES } from '../trapCases';
import type { TrapCaseReferenceOrganism } from '../trapCases';

const ORGANISMS: TrapCaseReferenceOrganism[] = [
  'BOE',
  'EUR-Lex/UE',
  'AEMPS/CIMA',
  'AESAN',
  'EFSA',
  'ISMP-España/SNS',
  'Ministerio de Sanidad/SNS',
  'ASPCAT/CAV-AEP',
  'NICE/CKS',
  'SIGRE',
  'CGCOF',
  'ERC',
  'WHO',
  'Estudi científic',
];

function tc(code: string) {
  const found = TRAP_CASES.find((c) => c.code === code);
  if (!found) throw new Error(`Cas ${code} no trobat`);
  return found;
}

describe('Trap Cases · referències oficials (20/20)', () => {
  it('hi ha 20 casos i tots tenen com a mínim una referència', () => {
    expect(TRAP_CASES).toHaveLength(20);
    for (const c of TRAP_CASES) {
      expect(c.references?.length ?? 0, `${c.code} ha de tenir referències`).toBeGreaterThanOrEqual(1);
    }
  });

  it('els 8 casos letals són presents', () => {
    const letals = TRAP_CASES.filter((c) => c.severity === 'letal').map((c) => c.code);
    expect(letals).toHaveLength(8);
    expect(letals).toEqual(expect.arrayContaining(['TC01', 'TC06', 'TC08', 'TC10', 'TC13', 'TC14', 'TC15', 'TC18']));
  });

  it('cap cas no cita el RD 1194/2011 (norma equivocada)', () => {
    expect(JSON.stringify(TRAP_CASES)).not.toContain('1194/2011');
  });

  it('TC11 cita el RD 1675/2012 i el règim sancionador del RDL 1/2015', () => {
    const serialized = JSON.stringify(tc('TC11'));
    expect(serialized).toContain('RD 1675/2012');
    expect(serialized).toContain('BOE-A-2012-15711');
    expect(serialized).toContain('RDL 1/2015');
    expect(serialized).toContain('arts. 111 i 114');
    expect(serialized).not.toContain('Delegació del Govern');
    expect(serialized).not.toContain('6.000€');
  });

  it('totes les referències tenen label, citation, organisme vàlid i URL https si n\'hi ha', () => {
    for (const c of TRAP_CASES) {
      for (const ref of c.references ?? []) {
        expect(ref.label.trim(), c.code).not.toBe('');
        expect(ref.citation.trim(), c.code).not.toBe('');
        expect(ORGANISMS, `${c.code}: ${ref.organism}`).toContain(ref.organism);
        if (ref.url !== undefined) {
          expect(ref.url, `${c.code}: ${ref.label}`).toMatch(/^https:\/\/\S+$/);
        }
      }
    }
  });

  it('TC01 no fa espòiler a l\'opció A (lug label no conté «(error:»)', () => {
    const optionA = tc('TC01').options.find((o) => o.id === 'tc01-a');
    expect(optionA).toBeDefined();
    expect(optionA?.label).not.toContain('(error:');
    expect(optionA?.feedback).toContain('requereix recepta');
  });

  it('TC07 no diu «hospitalari» (la hidroquinona és medicament amb recepta, no d\'ús hospitalari)', () => {
    const serialized = JSON.stringify(tc('TC07'));
    expect(serialized).not.toContain('hospitalari');
    expect(serialized.toLowerCase()).toContain('prescripció mèdica');
    expect(serialized).toContain('40 mg/g');
  });

  it('TC16 fa servir «tosseix» i no «tossiu»', () => {
    const serialized = JSON.stringify(tc('TC16'));
    expect(serialized).not.toContain('tossiu');
    expect(serialized).toContain('tosseix');
  });

  it('TC17 no cita la marca «glucola» i parla de 15–20 g de glucosa/dextrosa oral', () => {
    const serialized = JSON.stringify(tc('TC17'));
    expect(serialized).not.toContain('glucola');
    expect(serialized).toContain('15–20 g');
    expect(serialized).toContain('dextrosa');
  });

  it('TC02 precisa «10 dies naturals» i l\'excepció de 90 dies', () => {
    const serialized = JSON.stringify(tc('TC02'));
    expect(serialized).toContain('10 dies naturals');
    expect(serialized).toContain('90 dies naturals');
  });

  it('TC20 matisa la reactivitat creuada per COX-1 i el paracetamol a dosis altes', () => {
    const serialized = JSON.stringify(tc('TC20'));
    expect(serialized).toContain('COX-1');
    expect(serialized).toContain('20-25%');
    expect(serialized).not.toContain('10-20% dels pacients');
  });

  it('TC12 alineat amb TC10: quarantena «NO UTILITZAR» i no descartar a cegues', () => {
    const serialized = JSON.stringify(tc('TC12'));
    expect(serialized).toContain('NO UTILITZAR');
    expect(serialized).not.toContain('s\'han d\'eliminar');
  });
});
