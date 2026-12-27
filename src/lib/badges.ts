/**
 * Insígnies de FARMA-SIM: regles pures avaluades sobre evidències reals de l'alumne actiu
 * (db.actionLogs, progrés de missions/trap cases desat i registres PNT).
 */
import { TRAP_CASES } from '../modules/gamification/trapCases';
import type { ActionLog, PNTRecord } from '../types/models';
import type { TrapCaseResult } from '../app/store';

export type BadgeId =
  | 'expiry-lynx'
  | 'surgeon-dust'
  | 'english-pharm'
  | 'first-responder'
  | 'trap-master'
  | 'survivor';

export interface BadgeDefinition {
  id: BadgeId;
  icon: string;
  /** Claus i18n sota l'espai `badges.<id>.title` i `badges.<id>.description`. */
  titleKey: string;
  descriptionKey: string;
}

export const BADGES: readonly BadgeDefinition[] = [
  {
    id: 'expiry-lynx',
    icon: '🐱',
    titleKey: 'badges.expiry-lynx.title',
    descriptionKey: 'badges.expiry-lynx.description',
  },
  {
    id: 'surgeon-dust',
    icon: '🧪',
    titleKey: 'badges.surgeon-dust.title',
    descriptionKey: 'badges.surgeon-dust.description',
  },
  {
    id: 'english-pharm',
    icon: '🇬🇧',
    titleKey: 'badges.english-pharm.title',
    descriptionKey: 'badges.english-pharm.description',
  },
  {
    id: 'first-responder',
    icon: '🩺',
    titleKey: 'badges.first-responder.title',
    descriptionKey: 'badges.first-responder.description',
  },
  {
    id: 'trap-master',
    icon: '🎯',
    titleKey: 'badges.trap-master.title',
    descriptionKey: 'badges.trap-master.description',
  },
  {
    id: 'survivor',
    icon: '💀',
    titleKey: 'badges.survivor.title',
    descriptionKey: 'badges.survivor.description',
  },
];

export interface BadgeEvidence {
  logs: ActionLog[];
  completedMissions: string[];
  completedTrapCases: TrapCaseResult[];
  pntRecords: Pick<PNTRecord, 'studentId' | 'validationScore'>[];
}

/** Llindar de l'insígnia de primera intervenció (60 s). */
export const FAST_RESPONSE_MS = 60_000;
/** Llindar de casos trampa superats per a la insígnia de caçador de trampes. */
export const TRAP_MASTER_THRESHOLD = 10;

/** Ids dels casos trampa de gravetat letal (tc01, tc06, tc08, tc10, …). */
export const LETHAL_TRAP_IDS: readonly string[] = TRAP_CASES.filter(
  (tc) => tc.severity === 'letal'
).map((tc) => tc.id);

/** Ids de casos trampa superats, sense duplicats. */
export function passedTrapCaseIds(trapCases: TrapCaseResult[]): string[] {
  return [...new Set(trapCases.filter((r) => r.passed).map((r) => r.trapCaseId))];
}

/** Cert si algú ha signat un PNT amb 100 punts (o hi ha el registre d'activitat equivalent). */
export function hasPerfectPnt(logs: ActionLog[], pntRecords: BadgeEvidence['pntRecords']): boolean {
  return (
    pntRecords.some((r) => r.validationScore === 100) ||
    logs.some((l) => l.action === 'pnt_sign' && l.details.includes('puntuació 100/100'))
  );
}

/** Avaluació de les 6 insígnies sobre les evidències de l'alumne actiu. */
export function evaluateBadges(evidence: BadgeEvidence): Record<BadgeId, boolean> {
  const passedIds = new Set(passedTrapCaseIds(evidence.completedTrapCases));
  const missions = new Set(evidence.completedMissions);
  const { logs } = evidence;

  const blockedExpiredRx = logs.some((l) => l.action === 'prescription_expired_blocked');

  const fastResponse = logs.some(
    (l) =>
      !l.isError &&
      typeof l.durationMs === 'number' &&
      l.durationMs < FAST_RESPONSE_MS &&
      (l.action === 'svb_sequence' || l.action.startsWith('trap_case_TC'))
  );

  return {
    'expiry-lynx': blockedExpiredRx || passedIds.has('tc02'),
    'surgeon-dust': hasPerfectPnt(logs, evidence.pntRecords),
    'english-pharm': missions.has('english-emergency') || (passedIds.has('tc19') && passedIds.has('tc20')),
    'first-responder': fastResponse,
    'trap-master': passedIds.size >= TRAP_MASTER_THRESHOLD,
    survivor: [...passedIds].some((id) => LETHAL_TRAP_IDS.includes(id)),
  };
}

export interface BadgeStatus {
  id: BadgeId;
  unlocked: boolean;
}

export function getBadgeStatuses(evidence: BadgeEvidence): BadgeStatus[] {
  const unlocked = evaluateBadges(evidence);
  return BADGES.map((b) => ({ id: b.id, unlocked: unlocked[b.id] }));
}

export function countUnlockedBadges(evidence: BadgeEvidence): number {
  return getBadgeStatuses(evidence).filter((b) => b.unlocked).length;
}
