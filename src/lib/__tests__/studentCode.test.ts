import { describe, expect, it } from 'vitest';
import { isValidStudentCode, STUDENT_CODE_ERROR_TEXT, validateStudentCode } from '../studentCode';

describe('studentCode · codi/àlies d\'alumne pseudonimitzat', () => {
  it.each(['A01', 'A12', 'B7', 'HBD01', 'STU001', 'G205', 'a01', 'G3-alumne7'])(
    'accepta el codi vàlid %s',
    (code) => {
      expect(validateStudentCode(code)).toBeNull();
      expect(isValidStudentCode(code)).toBe(true);
    }
  );

  it.each([
    '12345678Z',
    '12345678-Z',
    '12345678_Z',
    '12345678z',
    'X1234567L',
    'X1234567_L',
    'x-1234567-l',
    '12345678',
    '612345678',
  ])('rebutja el DNI/NIE o telèfon %s', (code) => {
    expect(validateStudentCode(code)).toBe('dni');
    expect(isValidStudentCode(code)).toBe(false);
  });

  it.each(['Maria.Garcia', 'Joan Marti', 'Josep.Montañà', 'anna@escola.cat', 'B7·núria'])(
    'rebutja noms, punts, espais i accents: %s',
    (code) => {
      expect(validateStudentCode(code)).not.toBeNull();
      expect(isValidStudentCode(code)).toBe(false);
    }
  );

  it('distingeix els motius d\'error', () => {
    expect(validateStudentCode('')).toBe('required');
    expect(validateStudentCode('   ')).toBe('required');
    expect(validateStudentCode('A')).toBe('too_short');
    expect(validateStudentCode('A 01')).toBe('spaces');
    expect(validateStudentCode('abcd')).toBe('format');
    expect(validateStudentCode('A01!')).toBe('chars');
    expect(validateStudentCode('A'.repeat(13))).toBe('chars');
  });

  it('té text de reserva per a cada codi d\'error', () => {
    for (const key of ['required', 'too_short', 'spaces', 'dni', 'name', 'chars', 'format'] as const) {
      expect(STUDENT_CODE_ERROR_TEXT[key].length).toBeGreaterThan(3);
    }
  });
});
