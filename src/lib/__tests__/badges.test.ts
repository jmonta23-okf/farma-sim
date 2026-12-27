import { describe, expect, it } from 'vitest';
import {
  BADGES,
  FAST_RESPONSE_MS,
  LETHAL_TRAP_IDS,
  TRAP_MASTER_THRESHOLD,
  countUnlockedBadges,
  evaluateBadges,
  getBadgeStatuses,
  passedTrapCaseIds,
} from '../badges';
import type { BadgeEvidence } from '../badges';
import type { ActionLog } from '../../types/models';
import type { TrapCaseResult } from '../../app/store';
import { TRAP_CASES } from '../../modules/gamification/trapCases';

function log(overrides: Partial<ActionLog> = {}): ActionLog {
  return {
    id: 'l1',
    studentId: 'A12',
    timestamp: '2026-12-26T10:00:00.000Z',
    module: 'gamification',
    action: 'svb_sequence',
    details: 'detall',
    isError: false,
    ...overrides,
  };
}

function trapCase(id: string, passed = true): TrapCaseResult {
  return { trapCaseId: id, passed, score: passed ? 100 : 0, timestamp: '2026-12-26T10:00:00.000Z' };
}

function evidence(overrides: Partial<BadgeEvidence> = {}): BadgeEvidence {
  return {
    logs: [],
    completedMissions: [],
    completedTrapCases: [],
    pntRecords: [],
    ...overrides,
  };
}

const ALL_LOCKED: Record<string, boolean> = {
  'expiry-lynx': false,
  'surgeon-dust': false,
  'english-pharm': false,
  'first-responder': false,
  'trap-master': false,
  survivor: false,
};

describe('definicions de les insígnies', () => {
  it('hi ha 6 insígnies amb claus i18n pròpies', () => {
    expect(BADGES).toHaveLength(6);
    for (const b of BADGES) {
      expect(b.titleKey).toBe(`badges.${b.id}.title`);
      expect(b.descriptionKey).toBe(`badges.${b.id}.description`);
    }
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(6);
  });

  it('els casos letals surten del catàleg real de trap cases', () => {
    expect(LETHAL_TRAP_IDS.length).toBeGreaterThan(0);
    for (const id of LETHAL_TRAP_IDS) {
      expect(TRAP_CASES.find((tc) => tc.id === id)?.severity).toBe('letal');
    }
  });
});

describe('evaluateBadges amb cap evidència', () => {
  it('cap insígnia no es desbloqueja sense activitat', () => {
    expect(evaluateBadges(evidence())).toEqual(ALL_LOCKED);
    expect(countUnlockedBadges(evidence())).toBe(0);
  });
});

describe('expiry-lynx', () => {
  it('es bloqueja sense evidència', () => {
    expect(evaluateBadges(evidence())['expiry-lynx']).toBe(false);
  });

  it('es desbloqueja en superar el cas TC02 (la recepta vella)', () => {
    const e = evidence({ completedTrapCases: [trapCase('tc02')] });
    expect(evaluateBadges(e)['expiry-lynx']).toBe(true);
  });

  it('es desbloqueja en bloquejar una recepta caducada al TPV', () => {
    const e = evidence({ logs: [log({ module: 'pos', action: 'prescription_expired_blocked', isError: true })] });
    expect(evaluateBadges(e)['expiry-lynx']).toBe(true);
  });

  it('un TC02 fallit no compta', () => {
    const e = evidence({ completedTrapCases: [trapCase('tc02', false)] });
    expect(evaluateBadges(e)['expiry-lynx']).toBe(false);
  });
});

describe('surgeon-dust', () => {
  it('es bloqueja si el PNT no arriba a 100', () => {
    const e = evidence({ pntRecords: [{ studentId: 'A12', validationScore: 90 }] });
    expect(evaluateBadges(e)['surgeon-dust']).toBe(false);
  });

  it('es desbloqueja amb un PNT signat amb 100 punts', () => {
    const e = evidence({ pntRecords: [{ studentId: 'A12', validationScore: 100 }] });
    expect(evaluateBadges(e)['surgeon-dust']).toBe(true);
  });

  it('també es desbloqueja amb el registre pnt_sign de 100/100', () => {
    const e = evidence({
      logs: [log({ module: 'laboratory', action: 'pnt_sign', details: 'PNT signat: Solució — puntuació 100/100 — 0 ingredient(s) fora de tolerància' })],
    });
    expect(evaluateBadges(e)['surgeon-dust']).toBe(true);
  });
});

describe('english-pharm', () => {
  it('es bloqueja sense la missió ni els dos casos trampa', () => {
    expect(evaluateBadges(evidence({ completedTrapCases: [trapCase('tc19')] }))['english-pharm']).toBe(false);
  });

  it('es desbloqueja en completar la missió english-emergency', () => {
    const e = evidence({ completedMissions: ['english-emergency'] });
    expect(evaluateBadges(e)['english-pharm']).toBe(true);
  });

  it('es desbloqueja superant TC19 i TC20', () => {
    const e = evidence({ completedTrapCases: [trapCase('tc19'), trapCase('tc20')] });
    expect(evaluateBadges(e)['english-pharm']).toBe(true);
  });
});

describe('first-responder', () => {
  it('es bloqueja si el SVB supera els 60 s o falla', () => {
    const lent = evidence({ logs: [log({ durationMs: FAST_RESPONSE_MS })] });
    const fallit = evidence({ logs: [log({ durationMs: 4000, isError: true })] });
    expect(evaluateBadges(lent)['first-responder']).toBe(false);
    expect(evaluateBadges(fallit)['first-responder']).toBe(false);
  });

  it('es desbloqueja amb un SVB completat en menys de 60 s', () => {
    const e = evidence({ logs: [log({ durationMs: 23_000 })] });
    expect(evaluateBadges(e)['first-responder']).toBe(true);
  });

  it('es desbloqueja amb un cas trampa superat en menys de 60 s', () => {
    const e = evidence({ logs: [log({ action: 'trap_case_TC08', durationMs: 15_000 })] });
    expect(evaluateBadges(e)['first-responder']).toBe(true);
  });

  it('sense durationMs no compta', () => {
    expect(evaluateBadges(evidence({ logs: [log()] }))['first-responder']).toBe(false);
  });
});

describe('trap-master', () => {
  const nineIds = TRAP_CASES.slice(0, TRAP_MASTER_THRESHOLD - 1).map((tc) => tc.id);
  const tenIds = TRAP_CASES.slice(0, TRAP_MASTER_THRESHOLD).map((tc) => tc.id);

  it('es bloqueja amb 9 casos diferents (encara que repetits)', () => {
    const e = evidence({ completedTrapCases: [...nineIds.map((id) => trapCase(id)), trapCase(nineIds[0])] });
    expect(evaluateBadges(e)['trap-master']).toBe(false);
  });

  it('es desbloqueja amb 10 casos diferents superats', () => {
    const e = evidence({ completedTrapCases: tenIds.map((id) => trapCase(id)) });
    expect(evaluateBadges(e)['trap-master']).toBe(true);
  });

  it('els casos fallits no compten', () => {
    const e = evidence({ completedTrapCases: tenIds.map((id) => trapCase(id, false)) });
    expect(passedTrapCaseIds(e.completedTrapCases)).toEqual([]);
    expect(evaluateBadges(e)['trap-master']).toBe(false);
  });
});

describe('survivor', () => {
  it('es bloqueja amb un cas no letal', () => {
    const nonLethal = TRAP_CASES.find((tc) => tc.severity !== 'letal');
    expect(nonLethal).toBeDefined();
    const e = evidence({ completedTrapCases: [trapCase(nonLethal!.id)] });
    expect(evaluateBadges(e)['survivor']).toBe(false);
  });

  it('es desbloqueja superant un cas de gravetat letal', () => {
    const e = evidence({ completedTrapCases: [trapCase(LETHAL_TRAP_IDS[0])] });
    expect(evaluateBadges(e)['survivor']).toBe(true);
  });

  it('un cas letal fallit no compta', () => {
    const e = evidence({ completedTrapCases: [trapCase(LETHAL_TRAP_IDS[0], false)] });
    expect(evaluateBadges(e)['survivor']).toBe(false);
  });
});

describe('getBadgeStatuses', () => {
  it('retorna les 6 insígnies amb el seu estat i compta les desbloquejades', () => {
    const e = evidence({
      logs: [log({ durationMs: 10_000 })],
      completedTrapCases: [trapCase('tc02'), trapCase(LETHAL_TRAP_IDS[0])],
    });
    const statuses = getBadgeStatuses(e);
    expect(statuses).toHaveLength(6);
    const unlocked = statuses.filter((s) => s.unlocked).map((s) => s.id).sort();
    expect(unlocked).toEqual(['expiry-lynx', 'first-responder', 'survivor']);
    expect(countUnlockedBadges(e)).toBe(3);
  });
});
