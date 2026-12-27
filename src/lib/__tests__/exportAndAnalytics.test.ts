import { describe, expect, it } from 'vitest';
import { resolveTrapModule } from '../trapModule';
import {
  buildExportPayload,
  parseCsvExport,
  parseImportFile,
  parseJsonExport,
  SCHEMA_VERSION,
  studentIdFromFileName,
} from '../exportSchema';
import {
  buildAggregateCsv,
  buildModuleChartData,
  computeKpis,
  computeModuleStats,
  computeStudentStats,
  dedupeLogs,
  logKey,
  MODULE_ORDER,
} from '../analytics';
import type { ActionLog } from '../../types/models';
import { TRAP_CASES } from '../../modules/gamification/trapCases';

const NOW = '2026-12-26T10:00:00.000Z';

function log(overrides: Partial<ActionLog> & Pick<ActionLog, 'studentId' | 'module' | 'action'>): ActionLog {
  return {
    id: `${overrides.studentId}-${overrides.action}-${overrides.timestamp ?? NOW}`,
    timestamp: NOW,
    details: 'detall',
    isError: false,
    ...overrides,
  };
}

describe('resolveTrapModule', () => {
  it('mapeja els 20 trap cases amb el mòdul real', () => {
    const mapping = TRAP_CASES.map((tc) => ({ code: tc.code, modules: tc.modules, module: resolveTrapModule(tc.modules) }));
    expect(mapping).toHaveLength(20);

    const NON_POS = ['M0103', 'M0104', 'M0020', 'M0105', 'M0100', 'M1708'];
    for (const m of mapping) {
      if (m.modules.some((x) => NON_POS.includes(x))) {
        expect(m.module, `${m.code} ${m.modules.join(',')}`).not.toBe('pos');
      }
      if (m.modules.some((x) => ['M0103', 'M0104'].includes(x))) {
        expect(m.module, m.code).toBe('laboratory');
      }
    }

    const byModule: Record<string, string[]> = { laboratory: [], health: [], backoffice: [], pos: [] };
    for (const m of mapping) byModule[m.module].push(m.code);
    expect(byModule.laboratory).toEqual(['TC13', 'TC14', 'TC15']);
    expect(byModule.backoffice).toEqual(['TC10', 'TC11', 'TC12']);
    expect(byModule.pos).toContain('TC01');
    expect(byModule.health.length).toBeGreaterThanOrEqual(5);
  });

  it('casos límit', () => {
    expect(resolveTrapModule(['M0156', 'M0101'])).toBe('pos');
    expect(resolveTrapModule([])).toBe('pos');
    expect(resolveTrapModule(['M0100', 'M1708'])).toBe('backoffice');
    expect(resolveTrapModule(['M0104'])).toBe('laboratory');
    expect(resolveTrapModule(['M0020'])).toBe('health');
  });
});

describe('contracte v1 d\'exportació/importació (zod)', () => {
  const sampleLogs: ActionLog[] = [
    { id: 'l1', studentId: 'A12', timestamp: NOW, module: 'pos', action: 'payment', details: 'Pagament amb efectiu — 2 article(s)', isError: false, durationMs: 4200 },
    { id: 'l2', studentId: 'A12', timestamp: '2026-12-26T10:05:00.000Z', module: 'laboratory', action: 'pnt_sign', details: 'PNT signat: Solució de Iode 2% — 80/100', isError: false },
    { id: 'l3', studentId: 'A12', timestamp: '2026-12-26T10:06:00.000Z', module: 'laboratory', action: 'tool_check', details: 'Validació d\'utillatge: "balança" incorrecta, 1 mancant', isError: true },
  ];
  const payload = buildExportPayload({
    studentId: 'A12',
    studentName: 'Alumne Dotze',
    course: 'CFGM SA20 2n',
    logs: sampleLogs,
  });

  it('genera un payload v1 amb resum recalculat', () => {
    expect(payload.schemaVersion).toBe(1);
    expect(payload.schemaVersion).toBe(SCHEMA_VERSION);
    expect(payload.meta.studentId).toBe('A12');
    expect(payload.summary.totalActions).toBe(3);
    expect(payload.summary.errors).toBe(1);
    expect(payload.summary.accuracy).toBe('67%');
    expect(payload.logs[0].durationMs).toBe(4200);
    expect('durationMs' in payload.logs[1]).toBe(false);
  });

  it('valida un JSON v1 vàlid', () => {
    const parsed = parseJsonExport(JSON.stringify(payload));
    expect(parsed.ok).toBe(true);
    expect(parsed.format).toBe('json-v1');
    expect(parsed.studentId).toBe('A12');
    expect(parsed.studentName).toBe('Alumne Dotze');
    expect(parsed.course).toBe('CFGM SA20 2n');
    expect(parsed.logs).toHaveLength(3);
    expect(parsed.logs[0].durationMs).toBe(4200);
  });

  it('accepta reflection opcional (fins a 1.000 caràcters) i la rebutja si és més llarga', () => {
    const withReflection = {
      ...payload,
      reflection: 'He detectat que cal revisar la interacció AINE-anticoagulant.',
    };
    const ok = parseJsonExport(JSON.stringify(withReflection));
    expect(ok.ok).toBe(true);
    expect(ok.reflection).toBe('He detectat que cal revisar la interacció AINE-anticoagulant.');

    const tooLong = parseJsonExport(JSON.stringify({ ...payload, reflection: 'x'.repeat(1001) }));
    expect(tooLong.ok).toBe(false);
    expect(tooLong.error).toMatch(/reflection/);

    const empty = parseJsonExport(JSON.stringify({ ...payload, reflection: '' }));
    expect(empty.ok).toBe(true);

    const built = buildExportPayload({
      studentId: 'A12',
      logs: sampleLogs,
      reflection: '  Repassar al·lèrgies per prefix ATC.  ',
    });
    expect(built.reflection).toBe('Repassar al·lèrgies per prefix ATC.');
  });

  it('exportació anonimitzada: meta.studentName omès i payload vàlid', () => {
    const anon = buildExportPayload({ studentId: 'A12', course: 'CFGM SA20 2n', logs: sampleLogs });
    expect('studentName' in anon.meta).toBe(false);
    const parsedAnon = parseJsonExport(JSON.stringify(anon));
    expect(parsedAnon.ok).toBe(true);
    expect(parsedAnon.studentName).toBeUndefined();
    expect(parsedAnon.course).toBe('CFGM SA20 2n');
    expect(parsedAnon.studentId).toBe('A12');
  });

  it('compatibilitat enrere: payload v1 sense reflection', () => {
    expect('reflection' in payload).toBe(false);
    const parsed = parseJsonExport(JSON.stringify(payload));
    expect(parsed.ok).toBe(true);
    expect(parsed.reflection).toBeUndefined();

    const legacy = { meta: payload.meta, summary: payload.summary, logs: payload.logs };
    const parsedLegacy = parseJsonExport(JSON.stringify(legacy));
    expect(parsedLegacy.ok).toBe(true);
    expect(parsedLegacy.reflection).toBeUndefined();
  });

  it('accepta el JSON antic sense schemaVersion', () => {
    const legacy = { meta: payload.meta, summary: payload.summary, logs: payload.logs };
    const parsed = parseJsonExport(JSON.stringify(legacy));
    expect(parsed.ok).toBe(true);
    expect(parsed.format).toBe('json-legacy');
    expect(parsed.logs).toHaveLength(3);
  });

  it('valida un CSV amb BOM, cometes i comes dins del camp', () => {
    const csv =
      '\uFEFF' +
      [
        'timestamp,module,action,details,isError',
        `"${NOW}","pos","payment","Pagament amb efectiu — 2 article(s)","false"`,
        `"2026-12-26T10:05:00.000Z","laboratory","pnt_sign","PNT signat: Solució de Iode 2% — 80/100","false"`,
        `"2026-12-26T10:06:00.000Z","laboratory","tool_check","Validació d'utillatge: ""balança"" incorrecta, 1 mancant","true"`,
      ].join('\n');
    const parsed = parseCsvExport(csv);
    expect(parsed.ok).toBe(true);
    expect(parsed.format).toBe('csv');
    expect(parsed.logs).toHaveLength(3);
    expect(parsed.logs[2].isError).toBe(true);
    expect(parsed.logs[2].details).toBe('Validació d\'utillatge: "balança" incorrecta, 1 mancant');

    const parsedFile = parseImportFile('FARMA-SIM_logs_A12_2026-12-26.csv', csv);
    expect(parsedFile.ok).toBe(true);
    expect(parsedFile.studentId).toBe('A12');
    expect(studentIdFromFileName('FARMA-SIM_logs_B7_2026-12-26.csv')).toBe('B7');
  });

  it('falla amb missatges clars davant d\'un JSON corrupte o esquema invàlid', () => {
    const corrupt = parseJsonExport('{"meta": {"studentId": "A12"}, "logs": [');
    expect(corrupt.ok).toBe(false);
    expect(corrupt.logs).toEqual([]);
    expect(corrupt.error).toMatch(/JSON/);

    const wrongVersion = parseJsonExport(JSON.stringify({ ...payload, schemaVersion: 2 }));
    expect(wrongVersion.ok).toBe(false);
    expect(wrongVersion.error).toMatch(/Versió d'esquema no suportada: 2/);

    const badModule = parseJsonExport(
      JSON.stringify({ ...payload, logs: [{ ...sampleLogs[0], module: 'inventat' }] })
    );
    expect(badModule.ok).toBe(false);
    expect(badModule.error).toMatch(/module/);

    const badCsv = parseCsvExport('timestamp,module,action,details,isError\n"x","pos","a","b","false"');
    expect(badCsv.ok).toBe(false);
    expect(badCsv.error).toMatch(/Fila 2/);

    const badHeader = parseCsvExport('a,b,c\n1,2,3');
    expect(badHeader.ok).toBe(false);
    expect(badHeader.error).toMatch(/Capçalera/);
  });

  it('deduplica registres repetits', () => {
    const withDupes = [sampleLogs[0], sampleLogs[1], sampleLogs[1], sampleLogs[2], sampleLogs[0]];
    const deduped = dedupeLogs(withDupes);
    expect(deduped).toHaveLength(3);
    expect(logKey(sampleLogs[0])).toBe(`A12|${NOW}|pos|payment`);
  });
});

describe('analytics: KPIs, sèrie Recharts i CSV agregat', () => {
  const logs: ActionLog[] = [
    log({ studentId: 'A12', module: 'pos', action: 'payment', timestamp: '2026-12-20T09:00:00.000Z', durationMs: 4000 }),
    log({ studentId: 'A12', module: 'pos', action: 'trap_case_TC01', timestamp: '2026-12-20T09:01:00.000Z', isError: true }),
    log({ studentId: 'A12', module: 'laboratory', action: 'pnt_sign', timestamp: '2026-12-20T09:02:00.000Z', durationMs: 6000 }),
    log({ studentId: 'B7', module: 'backoffice', action: 'order_reception', timestamp: '2026-12-21T10:00:00.000Z' }),
    log({ studentId: 'B7', module: 'health', action: 'svb_sequence', timestamp: '2026-12-21T10:01:00.000Z', isError: true, durationMs: 20000 }),
    log({ studentId: 'B7', module: 'health', action: 'svb_sequence', timestamp: '2026-12-21T10:02:00.000Z' }),
    log({ studentId: 'C3', module: 'gamification', action: 'trap_case_TC13', timestamp: '2026-12-22T11:00:00.000Z' }),
    log({ studentId: 'C3', module: 'gamification', action: 'trap_case_TC13', timestamp: '2026-12-22T11:00:00.000Z' }),
  ];

  it('deduplica el lot de 3 alumnes i calcula els KPIs', () => {
    const uniq = dedupeLogs(logs);
    expect(uniq).toHaveLength(7);
    const kpis = computeKpis(uniq);
    expect(kpis).toEqual({
      activeStudents: 3,
      totalActions: 7,
      correct: 5,
      errors: 2,
      accuracyPct: 71,
      avgDurationMs: 10000,
      logsWithDuration: 3,
    });
  });

  it('calcula estadístiques i sèrie Recharts per mòdul', () => {
    const uniq = dedupeLogs(logs);
    const stats = computeModuleStats(uniq);
    expect(stats).toHaveLength(MODULE_ORDER.length);
    const byModule = Object.fromEntries(stats.map((s) => [s.module, s]));
    expect(byModule.pos.total).toBe(2);
    expect(byModule.pos.accuracyPct).toBe(50);
    expect(byModule.pos.errorPct).toBe(50);
    expect(byModule.health.errors).toBe(1);
    expect(byModule.merchandising.total).toBe(0);

    const chart = buildModuleChartData(stats, (m) => m.toUpperCase());
    expect(chart.map((p) => p.name)).toEqual(['POS', 'BACKOFFICE', 'LABORATORY', 'HEALTH', 'GAMIFICATION']);
    for (const point of chart) {
      expect(point.encert + point.error).toBe(100);
    }
  });

  it('estadístiques per alumne amb durada o null', () => {
    const uniq = dedupeLogs(logs);
    const stats = computeStudentStats(uniq);
    expect(stats.map((s) => s.studentId)).toEqual(['A12', 'B7', 'C3']);
    const a12 = stats.find((s) => s.studentId === 'A12');
    expect(a12).toMatchObject({ total: 3, errors: 1, accuracyPct: 67, avgDurationMs: 5000, lastActivity: '2026-12-20T09:02:00.000Z' });
    const c3 = stats.find((s) => s.studentId === 'C3');
    expect(c3?.avgDurationMs).toBeNull();
  });

  it('genera el CSV agregat per alumne', () => {
    const stats = computeStudentStats(dedupeLogs(logs));
    const lines = buildAggregateCsv(stats).split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain('"studentId"');
    expect(lines[0]).toContain('"% encert"');
    expect(lines[1]).toContain('"A12"');
    expect(lines[1]).toContain('"67"');
  });

  it('estat buit (0 logs): nulls, gràfica i taula buides', () => {
    const kpis = computeKpis([]);
    expect(kpis.activeStudents).toBe(0);
    expect(kpis.totalActions).toBe(0);
    expect(kpis.accuracyPct).toBeNull();
    expect(kpis.avgDurationMs).toBeNull();

    const stats = computeModuleStats([]);
    expect(stats.every((s) => s.total === 0)).toBe(true);
    expect(buildModuleChartData(stats, (m) => m)).toEqual([]);
    expect(computeStudentStats([])).toEqual([]);
    expect(buildAggregateCsv([]).split('\n')).toHaveLength(1);
  });
});
