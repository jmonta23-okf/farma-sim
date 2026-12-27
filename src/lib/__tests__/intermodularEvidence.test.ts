import { describe, expect, it } from 'vitest';
import {
  evaluateIntermodularSteps,
  INTERMODULAR_ROUTES,
  INTERMODULAR_STEP_IDS,
  type IntermodularEvidenceInput,
  type IntermodularStepId,
} from '../intermodularEvidence';
import type { ActionLog, PNTRecord } from '../../types/models';
import type { TrapCaseResult } from '../../app/store';

const T = '2026-12-26T10:00:00.000Z';

function log(overrides: Partial<ActionLog> & Pick<ActionLog, 'studentId' | 'module' | 'action'>): ActionLog {
  return {
    id: `${overrides.studentId}-${overrides.action}-${overrides.timestamp ?? T}`,
    timestamp: T,
    details: 'detall',
    isError: false,
    ...overrides,
  };
}

function pnt(overrides: Partial<PNTRecord>): PNTRecord {
  return {
    id: 'pnt-1',
    formulaName: 'Solució de Iode al 2%',
    studentId: 'A01',
    selectedTools: ['balance'],
    ingredients: [],
    isSigned: true,
    validationScore: 85,
    ...overrides,
  };
}

function trap(trapCaseId: string, passed: boolean, timestamp = T): TrapCaseResult {
  return { trapCaseId, passed, score: passed ? 100 : 0, timestamp };
}

function input(overrides: Partial<IntermodularEvidenceInput> = {}): IntermodularEvidenceInput {
  return {
    studentId: 'A01',
    actionLogs: [],
    pntRecords: [],
    completedMissions: [],
    completedTrapCases: [],
    ...overrides,
  };
}

function step(inp: IntermodularEvidenceInput, id: IntermodularStepId) {
  const found = evaluateIntermodularSteps(inp).steps.find((s) => s.stepId === id);
  if (!found) throw new Error(`pas ${id} no trobat`);
  return found;
}

describe('evaluateIntermodularSteps · evidències reals (Sprint 4.5)', () => {
  it('sense evidències → 0/5 i tots els passos pendents amb la ruta correcta', () => {
    const res = evaluateIntermodularSteps(input());
    expect(res.totalSteps).toBe(5);
    expect(res.completedCount).toBe(0);
    expect(res.allCompleted).toBe(false);
    expect(res.steps.map((s) => s.stepId)).toEqual([...INTERMODULAR_STEP_IDS]);
    expect(res.steps.every((s) => s.status === 'pending')).toBe(true);
    expect(res.steps.map((s) => s.route)).toEqual([
      '/backoffice',
      '/laboratory/pnt',
      '/gamification/mission/english-emergency',
      '/health',
      '/backoffice/sigre',
    ]);
    expect(INTERMODULAR_ROUTES['step-5']).toBe('/backoffice/sigre');
  });

  it('step-1: només order_reception no completa el pas i indica que falta la cadena de fred', () => {
    const order = log({ studentId: 'A01', module: 'backoffice', action: 'order_reception' });
    const s1 = step(input({ actionLogs: [order] }), 'step-1');
    expect(s1.status).toBe('retry_needed');
    expect(s1.status).not.toBe('completed');
    expect(s1.missing).toEqual(['cold_chain_decision']);
    expect(s1.hadErrorAttempt).toBe(false);
  });

  it('step-1: order_reception + cold_chain_decision sense error → completed amb data', () => {
    const order = log({ studentId: 'A01', module: 'backoffice', action: 'order_reception', timestamp: '2026-12-26T09:00:00.000Z' });
    const cold = log({ studentId: 'A01', module: 'backoffice', action: 'cold_chain_decision', timestamp: '2026-12-26T09:05:00.000Z' });
    const s1 = step(input({ actionLogs: [order, cold] }), 'step-1');
    expect(s1.status).toBe('completed');
    expect(s1.missing).toEqual([]);
    expect(s1.evidenceSummary).toMatch(/Recepció de comanda/i);
    expect(s1.evidenceTimestamp).toBe('2026-12-26T09:05:00.000Z');
    expect(evaluateIntermodularSteps(input({ actionLogs: [order, cold] })).completedCount).toBe(1);
  });

  it('step-1: un intent amb error (cold_chain_decision isError) marca retry_needed', () => {
    const order = log({ studentId: 'A01', module: 'backoffice', action: 'order_reception' });
    const coldErr = log({ studentId: 'A01', module: 'backoffice', action: 'cold_chain_decision', isError: true });
    const s1 = step(input({ actionLogs: [order, coldErr] }), 'step-1');
    expect(s1.status).toBe('retry_needed');
    expect(s1.hadErrorAttempt).toBe(true);
    expect(s1.missing).toEqual(['cold_chain_decision']);
  });

  it('step-2: PNT de Iode 2 % amb 40 punts → retry_needed; amb 85 → completed', () => {
    const low = step(input({ pntRecords: [pnt({ validationScore: 40 })] }), 'step-2');
    expect(low.status).toBe('retry_needed');
    expect(low.status).not.toBe('completed');
    expect(low.hadErrorAttempt).toBe(true);
    expect(low.missing).toEqual(['pnt_iode']);

    const good = step(input({ pntRecords: [pnt({ validationScore: 85 })] }), 'step-2');
    expect(good.status).toBe('completed');
    expect(good.evidenceSummary).toMatch(/Iode/);
    expect(good.evidenceSummary).toMatch(/85\/100/);
  });

  it('step-2: un PNT d\'una altra fórmula (Òxid de Zinc) NO completa el pas', () => {
    const other = step(
      input({ pntRecords: [pnt({ formulaName: "Pomada d'Òxid de Zinc al 10%", validationScore: 95 })] }),
      'step-2'
    );
    expect(other.status).toBe('pending');
    expect(other.status).not.toBe('completed');
    expect(other.missing).toEqual(['pnt_iode']);
  });

  it('step-2: pnt_sign sense error que cita Iode també compta (i amb error no)', () => {
    const okLog = log({
      studentId: 'A01',
      module: 'laboratory',
      action: 'pnt_sign',
      details: 'PNT signat: Solució de Iode al 2% — puntuació 80/100 — 0 ingredient(s) fora de tolerància',
    });
    expect(step(input({ actionLogs: [okLog] }), 'step-2').status).toBe('completed');

    const errLog = { ...okLog, isError: true, details: 'PNT signat: Solució de Iode al 2% — puntuació 40/100' };
    const failed = step(input({ actionLogs: [errLog] }), 'step-2');
    expect(failed.status).toBe('retry_needed');
    expect(failed.hadErrorAttempt).toBe(true);
  });

  it('step-3: tc19 fallat → retry_needed; tc20 superat → completed', () => {
    const failed = step(input({ completedTrapCases: [trap('tc19', false)] }), 'step-3');
    expect(failed.status).toBe('retry_needed');
    expect(failed.hadErrorAttempt).toBe(true);
    expect(failed.missing).toEqual(['trap_case_or_mission']);
    expect(failed.route).toBe('/gamification/mission/english-emergency');
    expect(failed.secondaryRoute).toBe('/gamification/trap-cases/TC20');

    const passed = step(input({ completedTrapCases: [trap('tc20', true)] }), 'step-3');
    expect(passed.status).toBe('completed');
    expect(passed.evidenceSummary).toMatch(/TC20/);

    // La missió english-emergency també completa step-3
    const viaMission = step(input({ completedMissions: ['english-emergency'] }), 'step-3');
    expect(viaMission.status).toBe('completed');
  });

  it('step-4: svb_sequence fallat → retry_needed; completat → completed (o missió english-emergency)', () => {
    const failed = step(
      input({ actionLogs: [log({ studentId: 'A01', module: 'health', action: 'svb_sequence', isError: true })] }),
      'step-4'
    );
    expect(failed.status).toBe('retry_needed');
    expect(failed.hadErrorAttempt).toBe(true);

    const ok = step(
      input({ actionLogs: [log({ studentId: 'A01', module: 'health', action: 'svb_sequence' })] }),
      'step-4'
    );
    expect(ok.status).toBe('completed');
    expect(ok.route).toBe('/health');

    const viaMission = step(input({ completedMissions: ['english-emergency'] }), 'step-4');
    expect(viaMission.status).toBe('completed');
  });

  it('step-5: sigre_game sense error → completed; amb error → retry_needed', () => {
    const ok = step(
      input({ actionLogs: [log({ studentId: 'A01', module: 'backoffice', action: 'sigre_game' })] }),
      'step-5'
    );
    expect(ok.status).toBe('completed');
    expect(ok.route).toBe('/backoffice/sigre');

    const failed = step(
      input({ actionLogs: [log({ studentId: 'A01', module: 'backoffice', action: 'sigre_game', isError: true })] }),
      'step-5'
    );
    expect(failed.status).toBe('retry_needed');
  });

  it('aïllament: les evidències d\'un altre alumne (B99) no compten per a A01', () => {
    const foreignLogs = [
      log({ studentId: 'B99', module: 'backoffice', action: 'order_reception' }),
      log({ studentId: 'B99', module: 'backoffice', action: 'cold_chain_decision' }),
      log({ studentId: 'B99', module: 'health', action: 'svb_sequence' }),
      log({ studentId: 'B99', module: 'backoffice', action: 'sigre_game' }),
      log({ studentId: 'B99', module: 'laboratory', action: 'pnt_sign', details: 'PNT signat: Solució de Iode al 2% — 90/100' }),
    ];
    const foreignPnt = [pnt({ studentId: 'B99', validationScore: 90 })];

    // Nota: els casos trampa i les missions viuen a useMissionStore indexats per alumne actiu,
    // per tant aquí la fuita possible només pot venir de logs i registres PNT d'un altre studentId.
    const res = evaluateIntermodularSteps(input({ actionLogs: foreignLogs, pntRecords: foreignPnt }));
    expect(res.completedCount).toBe(0);
    expect(res.steps.every((s) => s.status === 'pending')).toBe(true);
  });

  it('amb totes les evidències reals → 5/5 completed', () => {
    const res = evaluateIntermodularSteps(
      input({
        actionLogs: [
          log({ studentId: 'A01', module: 'backoffice', action: 'order_reception' }),
          log({ studentId: 'A01', module: 'backoffice', action: 'cold_chain_decision' }),
          log({ studentId: 'A01', module: 'health', action: 'svb_sequence' }),
          log({ studentId: 'A01', module: 'backoffice', action: 'sigre_game' }),
        ],
        pntRecords: [pnt({ validationScore: 85 })],
        completedTrapCases: [trap('tc19', true)],
      })
    );
    expect(res.completedCount).toBe(5);
    expect(res.allCompleted).toBe(true);
    expect(res.steps.every((s) => s.status === 'completed')).toBe(true);
  });
});
