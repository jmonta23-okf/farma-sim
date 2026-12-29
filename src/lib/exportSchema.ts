import { z } from 'zod';
import type { ActionLog } from '../types/models';
import { REFLECTION_MAX_LENGTH } from './reflection';
import { isValidStudentCode } from './studentCode';

/** Versió actual del contracte d'exportació/importació. */
export const SCHEMA_VERSION = 1 as const;

export const MODULE_KEYS = [
  'pos',
  'backoffice',
  'laboratory',
  'merchandising',
  'health',
  'gamification',
] as const;

const timestampSchema = z
  .string()
  .min(1)
  .refine((v) => !Number.isNaN(Date.parse(v)), { message: 'timestamp no vàlid (cal una data ISO)' });

export const ExportedLogSchema = z.object({
  id: z.string().optional(),
  timestamp: timestampSchema,
  module: z.enum(MODULE_KEYS),
  action: z.string().min(1),
  details: z.string(),
  isError: z.boolean(),
  durationMs: z.number().finite().nonnegative().optional(),
});

export const ExportMetaSchema = z.object({
  exportDate: z.string().optional(),
  studentId: z.string().min(1),
  studentName: z.string().optional(),
  course: z.string().optional(),
  application: z.string().optional(),
  version: z.string().optional(),
});

export const ExportPayloadV1Schema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  meta: ExportMetaSchema,
  summary: z.unknown().optional(),
  reflection: z.string().max(REFLECTION_MAX_LENGTH).optional(),
  logs: z.array(ExportedLogSchema),
});

/** Format antic (sense `schemaVersion`), amb la mateixa forma meta + logs. */
export const LegacyExportPayloadSchema = z.object({
  meta: ExportMetaSchema,
  summary: z.unknown().optional(),
  reflection: z.string().max(REFLECTION_MAX_LENGTH).optional(),
  logs: z.array(ExportedLogSchema),
});

export type ExportedLog = z.infer<typeof ExportedLogSchema>;
export type ExportMeta = z.infer<typeof ExportMetaSchema>;

export type ImportFormat = 'json-v1' | 'json-legacy' | 'csv' | 'unknown';

export interface ParsedImport {
  ok: boolean;
  format: ImportFormat;
  studentId: string;
  studentName?: string;
  course?: string;
  reflection?: string;
  logs: ExportedLog[];
  error?: string;
}

function describeIssues(error: z.ZodError): string {
  return error.issues
    .slice(0, 5)
    .map((issue) => `${issue.path.join('.') || '(arrel)'}: ${issue.message}`)
    .join('; ');
}

function failed(error: string, format: ImportFormat = 'unknown'): ParsedImport {
  return { ok: false, format, studentId: '', logs: [], error };
}

/** Valida un JSON exportat per FARMA-SIM (v1 amb `schemaVersion` o llegat sense). */
export function parseJsonExport(text: string): ParsedImport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return failed('El fitxer no és un JSON vàlid.');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return failed('El JSON ha de ser un objecte amb els camps «meta» i «logs».');
  }
  const record = data as Record<string, unknown>;
  const hasVersion = 'schemaVersion' in record;
  if (hasVersion && record.schemaVersion !== SCHEMA_VERSION) {
    return failed(
      `Versió d'esquema no suportada: ${String(record.schemaVersion)} (aquesta versió admet la ${SCHEMA_VERSION}).`
    );
  }
  const parsed = hasVersion
    ? ExportPayloadV1Schema.safeParse(data)
    : LegacyExportPayloadSchema.safeParse(data);
  if (!parsed.success) {
    return failed(`El contingut no compleix l'esquema: ${describeIssues(parsed.error)}`);
  }
  const payload = parsed.data;
  const sid = payload.meta.studentId;
  if (sid !== 'ANONIM' && !isValidStudentCode(sid)) {
    return failed(
      `El codi d'alumne «${sid}» no és vàlid: fes servir un codi o àlies pseudonimitzat (p. ex. A01, HBD01).`
    );
  }
  return {
    ok: true,
    format: hasVersion ? 'json-v1' : 'json-legacy',
    studentId: payload.meta.studentId,
    studentName: payload.meta.studentName,
    course: payload.meta.course,
    reflection: payload.reflection,
    logs: payload.logs,
  };
}

/** Separa una línia CSV respectant les cometes dobles i els camps entre cometes. */
export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

function parseCsvBoolean(value: string): boolean | null {
  const v = value.trim().toLowerCase();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return null;
}

/** Llegeix tot el text CSV en registres RFC-4180 (respecta cometes, salts de línia dins cometes i el delimitador). */
export function parseCsvRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let current = '';
  let inQuotes = false;
  let recordStarted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
      recordStarted = true;
    } else if (ch === delimiter) {
      record.push(current);
      current = '';
      recordStarted = true;
    } else if (ch === '\n') {
      record.push(current);
      current = '';
      records.push(record);
      record = [];
      recordStarted = false;
    } else if (ch === '\r') {
      if (text[i + 1] !== '\n') {
        record.push(current);
        current = '';
        records.push(record);
        record = [];
        recordStarted = false;
      }
    } else {
      current += ch;
      recordStarted = true;
    }
  }
  if (recordStarted || current.length > 0 || record.length > 0) {
    record.push(current);
    records.push(record);
  }
  return records;
}

/** Detecta el delimitador del CSV (`,` o `;`) a la primera línia (sense comptar les cometes). */
export function detectCsvDelimiter(text: string): ',' | ';' {
  let commas = 0;
  let semicolons = 0;
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ',') commas++;
      else if (ch === ';') semicolons++;
      else if (ch === '\n') break;
    }
  }
  return semicolons > commas ? ';' : ',';
}

/** Valida un CSV amb capçalera `timestamp,module,action,details,isError` (RFC-4180: cometes, salts de línia i `,` o `;`). */
export function parseCsvExport(text: string): ParsedImport {
  const clean = text.replace(/^\uFEFF/, '');
  if (!clean.trim()) return failed('El fitxer CSV és buit.', 'csv');
  const delimiter = detectCsvDelimiter(clean);
  const records = parseCsvRecords(clean, delimiter).filter((r) => r.some((c) => c.trim().length > 0));
  if (records.length === 0) return failed('El fitxer CSV és buit.', 'csv');
  const header = records[0].map((h) => h.trim().toLowerCase());
  const required = ['timestamp', 'module', 'action', 'details', 'iserror'];
  if (required.some((h) => !header.includes(h))) {
    return failed(
      'Capçalera CSV no reconeguda: calen les columnes timestamp,module,action,details,isError.',
      'csv'
    );
  }
  const idx = (name: string) => header.indexOf(name);
  const logs: ExportedLog[] = [];
  for (let i = 1; i < records.length; i++) {
    const cells = records[i];
    const flag = parseCsvBoolean(cells[idx('iserror')] ?? '');
    const candidate = {
      timestamp: (cells[idx('timestamp')] ?? '').trim(),
      module: (cells[idx('module')] ?? '').trim().toLowerCase(),
      action: cells[idx('action')] ?? '',
      details: cells[idx('details')] ?? '',
      isError: flag === null ? cells[idx('iserror')] : flag,
    };
    const result = ExportedLogSchema.safeParse(candidate);
    if (!result.success) {
      return failed(`Fila ${i + 1} del CSV no vàlida: ${describeIssues(result.error)}`, 'csv');
    }
    logs.push(result.data);
  }
  if (logs.length === 0) return failed('El CSV no conté cap registre.', 'csv');
  return { ok: true, format: 'csv', studentId: '', logs };
}

/** Mitjana de durada (ms) només amb els logs que informen `durationMs`. */
export function meanDurationMs(logs: readonly ActionLog[]): number | null {
  const durations = logs
    .map((l) => l.durationMs)
    .filter((d): d is number => typeof d === 'number' && Number.isFinite(d));
  if (durations.length === 0) return null;
  return durations.reduce((a, b) => a + b, 0) / durations.length;
}

/**
 * Cel·la CSV segura: neutralitza la injecció de fórmules (si comença per `=`,
 * `+`, `-`, `@`, tabulador o retorn de carro — fins i tot amb espais o salts
 * inicials, s'hi afegeix un `'` davant) i l'embolica amb cometes dobles.
 */
export function csvCell(value: string | number): string {
  let v = String(value ?? '');
  if (/^\s*[=+\-@]/.test(v) || /^[\t\r]/.test(v)) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
}

/** Dedueix el codi d'alumne del nom de fitxer generat per `exportStudentLogsCSV`. */
export function studentIdFromFileName(fileName: string): string {
  const base = fileName.replace(/^.*[\\/]/, '');
  const match = /^FARMA-SIM_logs_(.+)_(\d{4}-\d{2}-\d{2})\.csv$/i.exec(base);
  return match ? match[1] : '';
}

/** Punt d'entrada: decideix format pel nom del fitxer (o pel contingut si cal). */
export function parseImportFile(fileName: string, text: string): ParsedImport {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.json')) return parseJsonExport(text);
  if (lower.endsWith('.csv')) {
    const parsed = parseCsvExport(text);
    if (parsed.ok && !parsed.studentId) {
      parsed.studentId = studentIdFromFileName(fileName) || `fitxer:${fileName}`;
    }
    return parsed;
  }
  const trimmed = text.trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return parseJsonExport(text);
  return parseCsvExport(text);
}

export interface BuildExportParams {
  studentId: string;
  studentName?: string;
  course?: string;
  reflection?: string;
  logs: ActionLog[];
  version?: string;
  exportDate?: string;
}

export interface ExportPayloadV1 {
  schemaVersion: typeof SCHEMA_VERSION;
  meta: {
    exportDate: string;
    studentId: string;
    studentName?: string;
    course?: string;
    application: 'FARMA-SIM';
    version: string;
  };
  summary: {
    totalActions: number;
    correctActions: number;
    errors: number;
    accuracy: string;
    moduleBreakdown: { module: string; total: number; errors: number; accuracy: string }[];
  };
  /** Reflexió metacognitiva opcional de l'alumne (màx. 1.000 caràcters). */
  reflection?: string;
  logs: ExportedLog[];
}

/** Construeix el payload v1 a partir dels logs (el resum es recalcula sempre). */
export function buildExportPayload(params: BuildExportParams): ExportPayloadV1 {
  const logs: ExportedLog[] = params.logs.map((l) => ({
    id: l.id,
    timestamp: l.timestamp,
    module: l.module,
    action: l.action,
    details: l.details,
    isError: l.isError,
    ...(typeof l.durationMs === 'number' ? { durationMs: l.durationMs } : {}),
  }));
  const totalActions = logs.length;
  const errors = logs.filter((l) => l.isError).length;
  const correctActions = totalActions - errors;
  const accuracy = totalActions > 0 ? Math.round((correctActions / totalActions) * 100) : 0;
  const modules = Array.from(new Set(logs.map((l) => l.module)));
  const moduleBreakdown = modules.map((module) => {
    const list = logs.filter((l) => l.module === module);
    const modErrors = list.filter((l) => l.isError).length;
    return {
      module,
      total: list.length,
      errors: modErrors,
      accuracy: `${list.length > 0 ? Math.round(((list.length - modErrors) / list.length) * 100) : 0}%`,
    };
  });
  // `exportDate` determinista: el timestamp més recent dels logs (o ara si no n'hi ha).
  const latestTimestamp = logs.reduce<string | null>(
    (acc, l) => (acc === null || l.timestamp > acc ? l.timestamp : acc),
    null
  );
  return {
    schemaVersion: SCHEMA_VERSION,
    meta: {
      exportDate: params.exportDate ?? latestTimestamp ?? new Date().toISOString(),
      studentId: params.studentId,
      ...(params.studentName ? { studentName: params.studentName } : {}),
      ...(params.course ? { course: params.course } : {}),
      application: 'FARMA-SIM',
      version: params.version ?? '1.0.4',
    },
    summary: {
      totalActions,
      correctActions,
      errors,
      accuracy: `${accuracy}%`,
      moduleBreakdown,
    },
    ...(params.reflection && params.reflection.trim() ? { reflection: params.reflection.trim().slice(0, REFLECTION_MAX_LENGTH) } : {}),
    logs,
  };
}
