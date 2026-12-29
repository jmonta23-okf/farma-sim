import { db } from '../database/db';
import type { ActionLog } from '../types/models';
import { generateId } from './utils';
import { buildExportPayload, csvCell } from './exportSchema';

/**
 * Registra una acció de l'estudiant a la base de dades.
 * S'ha de cridar des de qualsevol mòdul quan l'alumne fa una acció rellevant.
 */
export async function logAction(
  studentId: string,
  module: ActionLog['module'],
  action: string,
  details: string,
  isError: boolean = false,
  durationMs?: number
): Promise<void> {
  const log: ActionLog = {
    id: generateId(),
    studentId,
    timestamp: new Date().toISOString(),
    module,
    action,
    details,
    isError,
    ...(typeof durationMs === 'number' ? { durationMs } : {}),
  };
  await db.actionLogs.add(log);
}

export interface ExportOptions {
  /** Si és cert (per defecte), l'informe JSON omet `meta.studentName`. */
  anonymized?: boolean;
  /** Reflexió metacognitiva opcional de l'alumne (màx. 1.000 caràcters). */
  reflection?: string;
}

/**
 * Exporta tots els logs d'un estudiant com a fitxer JSON descarregable.
 * Dissenyat per al Projecte Intermodular (M1713).
 * Per defecte l'exportació és ANONIMITZADA: només s'inclou el codi d'alumne.
 */
export async function exportStudentLogs(
  studentId: string,
  studentName?: string,
  course?: string,
  options: ExportOptions = {}
): Promise<void> {
  const anonymized = options.anonymized ?? true;
  const logs = await db.actionLogs
    .where('studentId')
    .equals(studentId)
    .sortBy('timestamp');

  // Contracte versionat (schemaVersion: 1): vegeu src/lib/exportSchema.ts
  const report = buildExportPayload({
    studentId,
    studentName: anonymized ? undefined : studentName,
    course,
    reflection: options.reflection,
    logs,
  });

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `FARMA-SIM_logs_${studentId}_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporta un informe resumit en format CSV.
 */
export async function exportStudentLogsCSV(studentId: string): Promise<void> {
  const logs = await db.actionLogs
    .where('studentId')
    .equals(studentId)
    .sortBy('timestamp');

  const header = 'timestamp,module,action,details,isError';
  // Totes les cel·les de text passen per csvCell (neutralitza fórmules = + - @).
  const rows = logs.map((l) =>
    [l.timestamp, l.module, l.action, l.details, String(l.isError)].map((v) => csvCell(v)).join(',')
  );
  const csv = [header, ...rows].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `FARMA-SIM_logs_${studentId}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
