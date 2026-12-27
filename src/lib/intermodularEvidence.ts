import type { ActionLog, PNTRecord } from '../types/models';
import type { TrapCaseResult } from '../app/store';

/** Passos del Projecte Intermodular (M1713), en ordre. */
export const INTERMODULAR_STEP_IDS = ['step-1', 'step-2', 'step-3', 'step-4', 'step-5'] as const;
export type IntermodularStepId = (typeof INTERMODULAR_STEP_IDS)[number];

export type IntermodularStatus = 'completed' | 'retry_needed' | 'pending';

/** Requisits que poden quedar pendents (les claus i18n són `intermodular.req.<codi>`). */
export type IntermodularRequirement =
  | 'order_reception'
  | 'cold_chain_decision'
  | 'pnt_iode'
  | 'trap_case_or_mission'
  | 'svb_or_mission'
  | 'sigre_game';

export interface IntermodularStepEvidence {
  stepId: IntermodularStepId;
  status: IntermodularStatus;
  route: string;
  /** Ruta secundària opcional (p. ex. el cas trampa TC20). */
  secondaryRoute?: string;
  /** Text curt de l'evidència quan el pas està completat. */
  evidenceSummary?: string;
  /** Data ISO de l'evidència més recent que completa el pas. */
  evidenceTimestamp?: string;
  /** Cert si hi ha hagut algun intent amb error registrat. */
  hadErrorAttempt: boolean;
  /** Requisits que falten per completar el pas. */
  missing: IntermodularRequirement[];
}

export interface IntermodularEvidenceInput {
  studentId: string;
  actionLogs: readonly ActionLog[];
  pntRecords: readonly PNTRecord[];
  completedMissions: readonly string[];
  completedTrapCases: readonly TrapCaseResult[];
}

export interface IntermodularEvidenceResult {
  steps: IntermodularStepEvidence[];
  completedCount: number;
  totalSteps: number;
  allCompleted: boolean;
}

export const INTERMODULAR_ROUTES: Record<IntermodularStepId, string> = {
  'step-1': '/backoffice',
  'step-2': '/laboratory/pnt',
  'step-3': '/gamification/mission/english-emergency',
  'step-4': '/health',
  'step-5': '/backoffice/sigre',
};

const IODE_PATTERN = /iode/i;
const TRAP_CASE_IDS = ['tc19', 'tc20'] as const;
const ENGLISH_MISSION_ID = 'english-emergency';

function latestTimestamp(timestamps: (string | undefined)[]): string | undefined {
  const valid = timestamps.filter((t): t is string => typeof t === 'string' && t.length > 0);
  if (valid.length === 0) return undefined;
  return valid.sort().at(-1);
}

/**
 * Avalua les 5 passes del Projecte Intermodular a partir de les evidències REALS
 * de l'alumne actiu (logs d'activitat, registres PNT, missions i casos trampa).
 * Funció pura: no llegeix localStorage ni IndexedDB.
 */
export function evaluateIntermodularSteps(input: IntermodularEvidenceInput): IntermodularEvidenceResult {
  const { studentId, completedMissions, completedTrapCases } = input;
  const logs = input.actionLogs.filter((l) => l.studentId === studentId);
  const pnts = input.pntRecords.filter((r) => r.studentId === studentId);
  const missionDone = completedMissions.includes(ENGLISH_MISSION_ID);

  const steps: IntermodularStepEvidence[] = [];

  // ── step-1: recepció de comanda + cadena de fred (Back-office) ──
  {
    const orderLogs = logs.filter((l) => l.action === 'order_reception');
    const coldLogs = logs.filter((l) => l.action === 'cold_chain_decision');
    const orderOk = orderLogs.filter((l) => !l.isError);
    const coldOk = coldLogs.filter((l) => !l.isError);
    const hadErrorAttempt = [...orderLogs, ...coldLogs].some((l) => l.isError);
    const missing: IntermodularRequirement[] = [];
    if (orderOk.length === 0) missing.push('order_reception');
    if (coldOk.length === 0) missing.push('cold_chain_decision');

    if (orderOk.length > 0 && coldOk.length > 0) {
      steps.push({
        stepId: 'step-1',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-1'],
        evidenceSummary: 'Recepció de comanda confirmada i decisió de cadena de fred correcta.',
        evidenceTimestamp: latestTimestamp([
          ...orderOk.map((l) => l.timestamp),
          ...coldOk.map((l) => l.timestamp),
        ]),
        hadErrorAttempt,
        missing: [],
      });
    } else {
      steps.push({
        stepId: 'step-1',
        status: hadErrorAttempt || orderOk.length > 0 || coldOk.length > 0 ? 'retry_needed' : 'pending',
        route: INTERMODULAR_ROUTES['step-1'],
        hadErrorAttempt,
        missing,
      });
    }
  }

  // ── step-2: PNT de la Solució de Iode 2 % (Laboratori) ──
  {
    const pntIode = pnts.filter((r) => r.isSigned && IODE_PATTERN.test(r.formulaName));
    const pntOk = pntIode
      .filter((r) => r.validationScore >= 60)
      .sort((a, b) => b.validationScore - a.validationScore)[0];
    const pntLogs = logs.filter((l) => l.action === 'pnt_sign' && IODE_PATTERN.test(l.details));
    const pntLogOk = pntLogs.find((l) => !l.isError);
    const hadErrorAttempt = pntLogs.some((l) => l.isError) || pntIode.some((r) => r.validationScore < 60);

    if (pntOk || pntLogOk) {
      const summary = pntOk
        ? `Fórmula magistral signada: ${pntOk.formulaName} (${pntOk.validationScore}/100).`
        : `PNT signat: ${pntLogOk?.details ?? 'Solució de Iode'}`;
      steps.push({
        stepId: 'step-2',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-2'],
        evidenceSummary: summary,
        evidenceTimestamp: latestTimestamp([
          ...pntLogs.filter((l) => !l.isError).map((l) => l.timestamp),
        ]),
        hadErrorAttempt,
        missing: [],
      });
    } else {
      const anyAttempt = pntIode.length > 0 || pntLogs.length > 0;
      steps.push({
        stepId: 'step-2',
        status: hadErrorAttempt || anyAttempt ? 'retry_needed' : 'pending',
        route: INTERMODULAR_ROUTES['step-2'],
        hadErrorAttempt,
        missing: ['pnt_iode'],
      });
    }
  }

  // ── step-3: TPV en anglès (TC19/TC20 o missió english-emergency) ──
  {
    const attempts = completedTrapCases.filter((r) => (TRAP_CASE_IDS as readonly string[]).includes(r.trapCaseId.toLowerCase()));
    const passed = attempts.find((r) => r.passed);
    const hadErrorAttempt = attempts.some((r) => !r.passed);

    if (passed) {
      steps.push({
        stepId: 'step-3',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-3'],
        secondaryRoute: '/gamification/trap-cases/TC20',
        evidenceSummary: `Cas trampa ${passed.trapCaseId.toUpperCase()} superat.`,
        evidenceTimestamp: passed.timestamp,
        hadErrorAttempt,
        missing: [],
      });
    } else if (missionDone) {
      steps.push({
        stepId: 'step-3',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-3'],
        secondaryRoute: '/gamification/trap-cases/TC20',
        evidenceSummary: 'Missió English Emergency completada.',
        evidenceTimestamp: latestTimestamp(attempts.map((r) => r.timestamp)),
        hadErrorAttempt,
        missing: [],
      });
    } else {
      steps.push({
        stepId: 'step-3',
        status: hadErrorAttempt ? 'retry_needed' : 'pending',
        route: INTERMODULAR_ROUTES['step-3'],
        secondaryRoute: '/gamification/trap-cases/TC20',
        hadErrorAttempt,
        missing: ['trap_case_or_mission'],
      });
    }
  }

  // ── step-4: emergència / SVB (Salut) o missió english-emergency ──
  {
    const svbLogs = logs.filter((l) => l.action === 'svb_sequence');
    const svbOk = svbLogs.filter((l) => !l.isError);
    const hadErrorAttempt = svbLogs.some((l) => l.isError);

    if (svbOk.length > 0 || missionDone) {
      steps.push({
        stepId: 'step-4',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-4'],
        evidenceSummary: svbOk.length > 0 ? 'Seqüència SVB completada.' : 'Missió English Emergency completada.',
        evidenceTimestamp: latestTimestamp(svbOk.map((l) => l.timestamp)),
        hadErrorAttempt,
        missing: [],
      });
    } else {
      steps.push({
        stepId: 'step-4',
        status: svbLogs.length > 0 ? 'retry_needed' : 'pending',
        route: INTERMODULAR_ROUTES['step-4'],
        hadErrorAttempt,
        missing: ['svb_or_mission'],
      });
    }
  }

  // ── step-5: classificació SIGRE ──
  {
    const sigreLogs = logs.filter((l) => l.action === 'sigre_game');
    const sigreOk = sigreLogs.filter((l) => !l.isError);
    const hadErrorAttempt = sigreLogs.some((l) => l.isError);

    if (sigreOk.length > 0) {
      steps.push({
        stepId: 'step-5',
        status: 'completed',
        route: INTERMODULAR_ROUTES['step-5'],
        evidenceSummary: 'Classificació de residus al Punt SIGRE finalitzada.',
        evidenceTimestamp: latestTimestamp(sigreOk.map((l) => l.timestamp)),
        hadErrorAttempt,
        missing: [],
      });
    } else {
      steps.push({
        stepId: 'step-5',
        status: sigreLogs.length > 0 ? 'retry_needed' : 'pending',
        route: INTERMODULAR_ROUTES['step-5'],
        hadErrorAttempt,
        missing: ['sigre_game'],
      });
    }
  }

  const completedCount = steps.filter((s) => s.status === 'completed').length;
  return {
    steps,
    completedCount,
    totalSteps: steps.length,
    allCompleted: completedCount === steps.length,
  };
}
