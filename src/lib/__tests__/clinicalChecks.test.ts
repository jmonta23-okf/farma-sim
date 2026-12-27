import { describe, expect, it } from 'vitest';
import {
  atcMatchesGroup,
  checkAllergy,
  checkInteractions,
  clinicalCoverage,
  isPrescriptionExpired,
  normalizeAtc,
} from '../clinicalChecks';

describe('checkAllergy', () => {
  it('detecta coincidència exacta d\'ATC', () => {
    const res = checkAllergy('J01CA04', ['J01CA04']);
    expect(res).toMatchObject({ matched: true, matchType: 'exact', allergyCode: 'J01CA04', drugAtc: 'J01CA04' });
  });

  it('detecta coincidència per prefix de grup (J01CA → J01CA04)', () => {
    const res = checkAllergy('J01CA04', ['J01CA']);
    expect(res.matched).toBe(true);
    expect(res.matchType).toBe('group');
    expect(res.allergyCode).toBe('J01CA');
  });

  it('no dona fals positiu amb un grup diferent (J01CR02 ≠ J01CA)', () => {
    const res = checkAllergy('J01CR02', ['J01CA']);
    expect(res.matched).toBe(false);
    expect(res.drugAtc).toBe('J01CR02');
  });

  it('ignora prefixos massa curts (longitud < 3)', () => {
    expect(checkAllergy('J01CA04', ['J0']).matched).toBe(false);
    expect(checkAllergy('N02BE01', ['N0']).matched).toBe(false);
  });

  it('normalitza majúscules i espais', () => {
    expect(checkAllergy(' j01ca04 ', ['J01CA04']).matched).toBe(true);
    expect(checkAllergy('J01CA04', [' j01ca ']).matched).toBe(true);
    expect(normalizeAtc('  b01aa07 ')).toBe('B01AA07');
  });

  it('sense al·lèrgies o sense ATC no salta', () => {
    expect(checkAllergy('J01CA04', []).matched).toBe(false);
    expect(checkAllergy('', ['J01CA04']).matched).toBe(false);
    expect(checkAllergy(undefined, ['J01CA04']).matched).toBe(false);
  });
});

describe('atcMatchesGroup', () => {
  it('accepta igualtat i prefix de grup', () => {
    expect(atcMatchesGroup('J01CA', 'J01CA04')).toBe(true);
    expect(atcMatchesGroup('J01CA04', 'J01CA04')).toBe(true);
    expect(atcMatchesGroup('J01', 'J01CA04')).toBe(true);
  });
  it('rebutja grups curts i codis no relacionats', () => {
    expect(atcMatchesGroup('J0', 'J01CA04')).toBe(false);
    expect(atcMatchesGroup('J01CA', 'J01CR02')).toBe(false);
  });
});

describe('checkInteractions', () => {
  const base = { drugAtc: 'N02BE01', interactionsWith: ['B01AA07'] };

  it('detecta interacció amb un medicament del tiquet', () => {
    const conflicts = checkInteractions({
      ...base,
      ticket: [{ atc: 'B01AA07', name: 'Sintrom 4mg comp.' }],
      activePrescriptions: [],
    });
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]).toMatchObject({
      triggerAtc: 'N02BE01',
      withAtc: 'B01AA07',
      source: 'ticket',
      withDrugName: 'Sintrom 4mg comp.',
    });
  });

  it('detecta interacció amb una recepta activa del pacient', () => {
    const conflicts = checkInteractions({
      ...base,
      ticket: [],
      activePrescriptions: [{ atc: 'B01AA07', name: 'Sintrom 4mg comp.' }],
    });
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].source).toBe('activeRx');
  });

  it('accepta grups ATC a interactionsWith i també a l\'altre medicament', () => {
    const perGrup = checkInteractions({
      drugAtc: 'M01AE01',
      interactionsWith: ['B01A'],
      ticket: [{ atc: 'B01AA07' }],
      activePrescriptions: [],
    });
    expect(perGrup).toHaveLength(1);

    const invers = checkInteractions({
      drugAtc: 'M01AE01',
      interactionsWith: ['B01AA07'],
      ticket: [{ atc: 'B01A' }],
      activePrescriptions: [],
    });
    expect(invers).toHaveLength(1);
  });

  it('no marca res si no hi ha interacció o no hi ha dades', () => {
    expect(
      checkInteractions({ ...base, ticket: [{ atc: 'C10AA01' }], activePrescriptions: [] })
    ).toEqual([]);
    expect(
      checkInteractions({
        drugAtc: 'N02BE01',
        interactionsWith: [],
        ticket: [{ atc: 'B01AA07' }],
        activePrescriptions: [{ atc: 'B01AA07' }],
      })
    ).toEqual([]);
    expect(checkInteractions({ ...base, ticket: [], activePrescriptions: [] })).toEqual([]);
  });

  it('deduplica el mateix conflict repetit al tiquet', () => {
    const conflicts = checkInteractions({
      ...base,
      ticket: [{ atc: 'B01AA07', name: 'Sintrom' }, { atc: 'B01AA07', name: 'Sintrom' }],
      activePrescriptions: [],
    });
    expect(conflicts).toHaveLength(1);
  });

  it('pot retornar conflictes de les dues fonts alhora', () => {
    const conflicts = checkInteractions({
      drugAtc: 'N02BE01',
      interactionsWith: ['B01AA07'],
      ticket: [{ atc: 'B01AA07', name: 'Sintrom' }],
      activePrescriptions: [{ atc: 'B01AA07', name: 'Sintrom' }],
    });
    expect(conflicts.map((c) => c.source).sort()).toEqual(['activeRx', 'ticket']);
  });
});

describe('clinicalCoverage', () => {
  it('classifica la cobertura clínica real del medicament', () => {
    expect(clinicalCoverage('', [])).toBe('none');
    expect(clinicalCoverage(undefined, ['B01AA07'])).toBe('none');
    expect(clinicalCoverage('J01CA04', [])).toBe('partial');
    expect(clinicalCoverage('J01CA04', undefined)).toBe('partial');
    expect(clinicalCoverage('N02BE01', ['B01AA07'])).toBe('full');
  });
});

describe('isPrescriptionExpired', () => {
  it('és vàlida fins al final del dia de la data de validesa', () => {
    expect(isPrescriptionExpired('2026-12-31', new Date('2026-12-31T10:00:00'))).toBe(false);
    expect(isPrescriptionExpired('2026-12-31', new Date('2026-12-31T23:59:00'))).toBe(false);
    expect(isPrescriptionExpired('2026-12-31', new Date('2027-01-01T00:00:01'))).toBe(true);
    expect(isPrescriptionExpired('2026-01-01', new Date('2026-12-31T10:00:00'))).toBe(true);
  });

  it('una data no vàlida es tracta com a caducada', () => {
    expect(isPrescriptionExpired('', new Date('2026-01-01T00:00:00'))).toBe(true);
    expect(isPrescriptionExpired('data-invalida', new Date('2026-01-01T00:00:00'))).toBe(true);
  });
});
