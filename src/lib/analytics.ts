import type { ActionLog } from '../types/models';

export type ModuleKey = ActionLog['module'];

export const MODULE_ORDER: ModuleKey[] = [
  'pos',
  'backoffice',
  'laboratory',
  'merchandising',
  'health',
  'gamification',
];

/** Log amb dades de context opcionals (nom/curs de l'alumne, origen). */
export interface StudentLog extends ActionLog {
  studentName?: string;
  course?: string;
  source?: 'local' | 'imported';
}

/** Clau de deduplicació: alumne + instant + mòdul + acció. */
export function logKey(log: Pick<ActionLog, 'studentId' | 'timestamp' | 'module' | 'action'>): string {
  return `${log.studentId}|${log.timestamp}|${log.module}|${log.action}`;
}

/** Elimina registres repetits conservant la primera aparició. */
export function dedupeLogs<T extends ActionLog>(logs: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const log of logs) {
    const key = logKey(log);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(log);
  }
  return out;
}

function pct(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export interface ModuleStat {
  module: ModuleKey;
  total: number;
  correct: number;
  errors: number;
  accuracyPct: number;
  errorPct: number;
}

export function computeModuleStats(logs: ActionLog[]): ModuleStat[] {
  return MODULE_ORDER.map((module) => {
    const list = logs.filter((l) => l.module === module);
    const total = list.length;
    const errors = list.filter((l) => l.isError).length;
    const correct = total - errors;
    return {
      module,
      total,
      correct,
      errors,
      accuracyPct: pct(correct, total),
      errorPct: pct(errors, total),
    };
  });
}

export interface KpiSummary {
  activeStudents: number;
  totalActions: number;
  correct: number;
  errors: number;
  accuracyPct: number | null;
  avgDurationMs: number | null;
  logsWithDuration: number;
}

export function computeKpis(logs: ActionLog[]): KpiSummary {
  const totalActions = logs.length;
  const errors = logs.filter((l) => l.isError).length;
  const correct = totalActions - errors;
  const students = new Set(logs.map((l) => l.studentId));
  const withDuration = logs.filter(
    (l) => typeof l.durationMs === 'number' && Number.isFinite(l.durationMs) && l.durationMs >= 0
  );
  const avgDurationMs =
    withDuration.length > 0
      ? Math.round(withDuration.reduce((sum, l) => sum + (l.durationMs as number), 0) / withDuration.length)
      : null;
  return {
    activeStudents: students.size,
    totalActions,
    correct,
    errors,
    accuracyPct: totalActions > 0 ? pct(correct, totalActions) : null,
    avgDurationMs,
    logsWithDuration: withDuration.length,
  };
}

export interface StudentStat {
  studentId: string;
  studentName: string;
  course: string;
  total: number;
  correct: number;
  errors: number;
  accuracyPct: number;
  lastActivity: string | null;
  avgDurationMs: number | null;
}

export function computeStudentStats(logs: StudentLog[]): StudentStat[] {
  const byStudent = new Map<string, StudentLog[]>();
  for (const log of logs) {
    const list = byStudent.get(log.studentId) ?? [];
    list.push(log);
    byStudent.set(log.studentId, list);
  }
  const out: StudentStat[] = [];
  for (const [studentId, list] of byStudent) {
    const total = list.length;
    const errors = list.filter((l) => l.isError).length;
    const correct = total - errors;
    const withDuration = list.filter((l) => typeof l.durationMs === 'number');
    const lastActivity = list.reduce<string | null>(
      (acc, l) => (acc === null || l.timestamp > acc ? l.timestamp : acc),
      null
    );
    const name = list.find((l) => l.studentName)?.studentName ?? '';
    const course = list.find((l) => l.course)?.course ?? '';
    out.push({
      studentId,
      studentName: name || studentId,
      course,
      total,
      correct,
      errors,
      accuracyPct: pct(correct, total),
      lastActivity,
      avgDurationMs:
        withDuration.length > 0
          ? Math.round(withDuration.reduce((s, l) => s + (l.durationMs as number), 0) / withDuration.length)
          : null,
    });
  }
  return out.sort((a, b) => a.studentId.localeCompare(b.studentId));
}

export interface ModuleChartPoint {
  module: ModuleKey;
  name: string;
  encert: number;
  error: number;
  total: number;
}

/** Punt de la gràfica Recharts: % d'encert i % d'error per mòdul (només mòduls amb dades). */
export function buildModuleChartData(
  stats: ModuleStat[],
  labelFor: (module: ModuleKey) => string
): ModuleChartPoint[] {
  return stats
    .filter((s) => s.total > 0)
    .map((s) => ({
      module: s.module,
      name: labelFor(s.module),
      encert: s.accuracyPct,
      error: s.errorPct,
      total: s.total,
    }));
}

/** CSV resumit per alumne (sense BOM: el BOM l'afegeix qui genera el fitxer). */
export function buildAggregateCsv(stats: StudentStat[]): string {
  const header = ['studentId', 'studentName', 'course', 'accions', 'encerts', 'errors', '% encert', 'ultima activitat'];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = stats.map((s) =>
    [
      s.studentId,
      s.studentName,
      s.course,
      s.total,
      s.correct,
      s.errors,
      s.accuracyPct,
      s.lastActivity ?? '',
    ]
      .map(esc)
      .join(',')
  );
  return [header.map(esc).join(','), ...rows].join('\n');
}
