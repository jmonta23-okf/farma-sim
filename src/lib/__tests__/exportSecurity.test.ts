import { describe, expect, it } from 'vitest';
import {
  buildExportPayload,
  csvCell,
  meanDurationMs,
  parseCsvExport,
  parseJsonExport,
} from '../exportSchema';
import { buildAggregateCsv, computeStudentStats, gradableLogs, type StudentLog } from '../analytics';
import { isSafeHttpUrl } from '../urlSafety';
import { readReflection, reflectionKey, writeReflection } from '../reflection';
import type { ActionLog } from '../../types/models';

const T1 = '2026-12-26T10:00:00.000Z';
const T2 = '2026-12-26T10:07:30.000Z';

function log(over: Partial<ActionLog> & Pick<ActionLog, 'studentId' | 'module' | 'action'>): ActionLog {
  return {
    id: `${over.studentId}-${over.action}-${over.timestamp ?? T1}`,
    timestamp: T1,
    details: 'detall',
    isError: false,
    ...over,
  };
}

describe('csvCell · neutralització de fórmules CSV', () => {
  it('neutralitza = + - @ i tabulador/retorn, fins i tot amb espais o salts inicials', () => {
    expect(csvCell('=1+1')).toBe(`"'=1+1"`);
    expect(csvCell('+SUM(A1)')).toBe(`"'+SUM(A1)"`);
    expect(csvCell('-2')).toBe(`"'-2"`);
    expect(csvCell('@foo')).toBe(`"'@foo"`);
    expect(csvCell('\tbar')).toBe(`"'\tbar"`);
    expect(csvCell('\rfoo')).toBe(`"'\rfoo"`);
    expect(csvCell(' =1+1')).toBe(`"' =1+1"`);
    expect(csvCell('\n=1+1')).toBe(`"'\n=1+1"`);
  });

  it('escapa les cometes dobles i embolica la cel·la', () => {
    expect(csvCell('text normal')).toBe('"text normal"');
    expect(csvCell('diu "hola"')).toBe('"diu ""hola"""');
    expect(csvCell(67)).toBe('"67"');
    expect(csvCell('a;b,c\nd')).toBe('"a;b,c\nd"');
  });
});

describe('buildAggregateCsv · CSV segur i «—» quan no hi ha intents avaluables', () => {
  it('aplica csvCell a totes les cel·les (inclòs un nom maliciós)', () => {
    const rows: StudentLog[] = [
      { ...log({ studentId: 'A12', module: 'pos', action: 'payment' }), studentName: '=HYPERLINK("http://x")' },
    ];
    const stats = computeStudentStats(rows);
    const csv = buildAggregateCsv(stats);
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`);
    expect(csv.split('\n')[0]).toContain('"studentId"');
    expect(csv).not.toContain(',"=HYPERLINK');
  });

  it('un alumne amb 0 intents avaluables (només accions de sistema) mostra «—», no 0 %', () => {
    const rows = [
      log({ studentId: 'S01', module: 'pos', action: 'session_start' }),
      log({ studentId: 'S01', module: 'pos', action: 'session_end', timestamp: T2 }),
    ];
    expect(gradableLogs(rows)).toEqual([]);
    const stats = computeStudentStats(rows);
    expect(stats[0].accuracyPct).toBeNull();
    const csv = buildAggregateCsv(stats);
    const line = csv.split('\n')[1];
    expect(line).toContain('"—"');
    expect(csv).not.toContain('"0 %"');
    // El percentatge és l'última columna abans de la data: ha de ser «—», no un 0.
    const cellsOfS01 = line.split(',');
    expect(cellsOfS01[6]).toBe('"—"');
  });

  it('un alumne amb intents avaluables calcula el percentatge normal', () => {
    const rows = [
      log({ studentId: 'A12', module: 'pos', action: 'payment' }),
      log({ studentId: 'A12', module: 'pos', action: 'trap_case_TC01', timestamp: T2, isError: true }),
    ];
    const stats = computeStudentStats(rows);
    expect(stats[0].accuracyPct).toBe(50);
    expect(buildAggregateCsv(stats).split('\n')[1]).toContain('"50"');
  });
});

describe('parseCsvExport · RFC-4180 (delimitador ; i salts de línia dins cometes)', () => {
  it('respecta el delimitador punt i coma', () => {
    const csv = [
      'timestamp;module;action;details;isError',
      `"${T1}";"pos";"payment";"Pagament amb efectiu — 2 article(s)";"false"`,
    ].join('\n');
    const parsed = parseCsvExport(csv);
    expect(parsed.ok).toBe(true);
    expect(parsed.logs).toHaveLength(1);
    expect(parsed.logs[0].details).toBe('Pagament amb efectiu — 2 article(s)');
    expect(parsed.logs[0].timestamp).toBe(T1);
  });

  it('accepta salts de línia, comes i cometes dins d\'un camp entre cometes', () => {
    const csv = [
      'timestamp,module,action,details,isError',
      `"${T1}","laboratory","pnt_sign","Línia 1\nLínia 2 amb ; i ""cometes""", "false"`,
    ].join('\n');
    const parsed = parseCsvExport(csv);
    expect(parsed.ok).toBe(true);
    expect(parsed.logs).toHaveLength(1);
    expect(parsed.logs[0].details).toBe('Línia 1\nLínia 2 amb ; i "cometes"');
  });

  it('manté el missatge d\'error per fila invàlida', () => {
    const bad = parseCsvExport('timestamp,module,action,details,isError\n"x","pos","a","b","false"');
    expect(bad.ok).toBe(false);
    expect(bad.error).toMatch(/Fila 2/);
  });
});

describe('exportDate determinista i codi d\'alumne validat en importar', () => {
  const logs = [
    log({ studentId: 'A12', module: 'pos', action: 'payment', timestamp: T1 }),
    log({ studentId: 'A12', module: 'pos', action: 'payment', timestamp: T2 }),
  ];

  it('exportDate és el timestamp més recent dels logs', () => {
    const payload = buildExportPayload({ studentId: 'A12', logs });
    expect(payload.meta.exportDate).toBe(T2);
    expect(payload.meta.version).toBe('1.0.4');
    const forced = buildExportPayload({ studentId: 'A12', logs, exportDate: T1 });
    expect(forced.meta.exportDate).toBe(T1);
  });

  it('parseJsonExport rebutja un studentId que no és codi/àlies vàlid', () => {
    const bad = buildExportPayload({ studentId: 'Maria.Garcia', logs });
    const parsed = parseJsonExport(JSON.stringify(bad));
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toMatch(/no és vàlid/);

    const dni = buildExportPayload({ studentId: '12345678Z', logs });
    expect(parseJsonExport(JSON.stringify(dni)).ok).toBe(false);

    const anonim = buildExportPayload({ studentId: 'ANONIM', logs });
    expect(parseJsonExport(JSON.stringify(anonim)).ok).toBe(true);
  });
});

describe('meanDurationMs · només logs amb durationMs', () => {
  it('calcula la mitjana i retorna null sense durades', () => {
    expect(
      meanDurationMs([
        log({ studentId: 'A12', module: 'pos', action: 'payment', durationMs: 1000 }),
        log({ studentId: 'A12', module: 'pos', action: 'payment', durationMs: 3000 }),
        log({ studentId: 'A12', module: 'pos', action: 'payment' }),
      ])
    ).toBe(2000);
    expect(meanDurationMs([log({ studentId: 'A12', module: 'pos', action: 'payment' })])).toBeNull();
  });
});

describe('isSafeHttpUrl · enllaços de referència', () => {
  it('només accepta http i https', () => {
    expect(isSafeHttpUrl('https://cima.aemps.es/cima/dochtml/ft/25670/FT_25670.html')).toBe(true);
    expect(isSafeHttpUrl('http://example.org')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpUrl('//evil.example')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
  });
});

describe('reflectionKey · normalització trim + majúscules', () => {
  it('normalitza la clau i comparteix lectura entre majúscules/minúscules', () => {
    expect(reflectionKey('a12 ')).toBe('farma-sim:reflection:A12');
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => (map.has(k) ? (map.get(k) as string) : null),
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
      clear: () => map.clear(),
      key: () => null,
      get length() {
        return map.size;
      },
    } as Storage;
    const prevWindow = (globalThis as { window?: unknown }).window;
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: storage },
      writable: true,
      configurable: true,
    });
    try {
      writeReflection(' a12', 'He de repassar interaccions.');
      expect(map.get('farma-sim:reflection:A12')).toBe('He de repassar interaccions.');
      expect(readReflection('A12')).toBe('He de repassar interaccions.');
      writeReflection('A12', '   ');
      expect(map.has('farma-sim:reflection:A12')).toBe(false);
    } finally {
      Object.defineProperty(globalThis, 'window', { value: prevWindow, writable: true, configurable: true });
    }
  });
});
