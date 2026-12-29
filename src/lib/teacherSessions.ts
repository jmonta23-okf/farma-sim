/**
 * teacherSessions.ts — persistència de les sessions importades pel docent a
 * `sessionStorage`: sobreviuen a un F5 però es tanquen en tancar la pestanya.
 * Cap dada surt del navegador.
 */

import { ExportedLogSchema } from './exportSchema';
import type { StudentLog } from './analytics';

export const TEACHER_IMPORTS_KEY = 'farma-sim-teacher-imports';

export interface StoredImportBatch {
  fileName: string;
  studentId: string;
  count: number;
  logs: StudentLog[];
  reflection?: string;
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Llegeix les sessions importades de `sessionStorage` (mai llança; descarta el que no val). */
export function readImportedBatches(): StoredImportBatch[] {
  const ss = storage();
  if (!ss) return [];
  try {
    const raw = ss.getItem(TEACHER_IMPORTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: StoredImportBatch[] = [];
    for (const item of parsed) {
      if (!isRecord(item) || typeof item.studentId !== 'string' || !Array.isArray(item.logs)) continue;
      const logs: StoredImportBatch['logs'] = [];
      for (const entry of item.logs) {
        if (!isRecord(entry)) continue;
        const parsedLog = ExportedLogSchema.safeParse({
          id: typeof entry.id === 'string' ? entry.id : undefined,
          timestamp: entry.timestamp,
          module: entry.module,
          action: entry.action,
          details: entry.details,
          isError: entry.isError,
          ...(typeof entry.durationMs === 'number' ? { durationMs: entry.durationMs } : {}),
        });
        if (!parsedLog.success) continue;
        logs.push({
          ...parsedLog.data,
          id: parsedLog.data.id ?? `imp-${out.length}-${logs.length}`,
          studentId: typeof entry.studentId === 'string' ? entry.studentId : item.studentId,
          ...(typeof entry.studentName === 'string' && entry.studentName
            ? { studentName: entry.studentName }
            : {}),
          ...(typeof entry.course === 'string' && entry.course ? { course: entry.course } : {}),
          source: 'imported' as const,
        });
      }
      if (logs.length === 0) continue;
      out.push({
        fileName: typeof item.fileName === 'string' ? item.fileName : '',
        studentId: item.studentId,
        count: logs.length,
        logs,
        ...(typeof item.reflection === 'string' && item.reflection.trim() ? { reflection: item.reflection } : {}),
      });
    }
    return out;
  } catch {
    return [];
  }
}

/** Desa les sessions importades a `sessionStorage` (si la quota falla, es queden en memòria). */
export function writeImportedBatches(batches: readonly StoredImportBatch[]): void {
  const ss = storage();
  if (!ss) return;
  try {
    ss.setItem(TEACHER_IMPORTS_KEY, JSON.stringify(batches));
  } catch {
    /* quota exhaurida o mode privat */
  }
}

/** Esborra les sessions importades de `sessionStorage`. */
export function clearImportedBatches(): void {
  const ss = storage();
  if (!ss) return;
  try {
    ss.removeItem(TEACHER_IMPORTS_KEY);
  } catch {
    /* res a fer */
  }
}
