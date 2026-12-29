import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Upload, Trash2, Download, Users, Activity, Target } from 'lucide-react';
import { db } from '../../database/db';
import { useAuthStore } from '../../app/store';
import { meanDurationMs, parseImportFile } from '../../lib/exportSchema';
import PanicRgpdButton from '../../components/shared/PanicRgpdButton';
import {
  clearImportedBatches,
  readImportedBatches,
  writeImportedBatches,
} from '../../lib/teacherSessions';
import { teacherPinUsesFallback } from '../../lib/teacherSession';
import {
  buildAggregateCsv,
  buildModuleChartData,
  computeKpis,
  computeModuleStats,
  computeStudentStats,
  dedupeLogs,
  gradableLogs,
  logKey,
  MODULE_ORDER,
  type ModuleKey,
  type StudentLog,
} from '../../lib/analytics';

interface ImportBatch {
  fileName: string;
  studentId: string;
  count: number;
  logs: StudentLog[];
  reflection?: string;
}

interface ImportReport {
  fileName: string;
  status: 'ok' | 'error';
  message: string;
}

/** Format de durada: '—' si no hi ha dades; segons si < 60 s; mm:ss si més. */
function formatDuration(ms: number | null): string {
  if (ms === null) return '—';
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, '0')} min`;
}

export default function TeacherDashboard() {
  const { t } = useTranslation();
  const currentStudentId = useAuthStore((s) => s.studentId);
  const currentStudentName = useAuthStore((s) => s.studentName);

  // Les sessions importades es desen a sessionStorage: sobreviuen a F5 i
  // s'esborren en tancar la pestanya o al botó «Netejar dades importades».
  const [batches, setBatches] = useState<ImportBatch[]>(() => readImportedBatches());
  const [reports, setReports] = useState<ImportReport[]>([]);
  const [filterModule, setFilterModule] = useState<ModuleKey | 'all'>('all');
  const [filterStudent, setFilterStudent] = useState<string>('all');

  const localLogsRaw = useLiveQuery(() => db.actionLogs.toArray(), []);
  const localLogs = useMemo<StudentLog[]>(
    () =>
      (localLogsRaw ?? []).map((log) => ({
        ...log,
        studentName: log.studentId === currentStudentId ? currentStudentName : undefined,
        source: 'local' as const,
      })),
    [localLogsRaw, currentStudentId, currentStudentName]
  );

  const allLogs = useMemo(
    () => dedupeLogs<StudentLog>([...localLogs, ...batches.flatMap((b) => b.logs)]),
    [localLogs, batches]
  );

  const moduleFiltered = useMemo(
    () => allLogs.filter((l) => filterModule === 'all' || l.module === filterModule),
    [allLogs, filterModule]
  );
  const filteredLogs = useMemo(
    () => moduleFiltered.filter((l) => filterStudent === 'all' || l.studentId === filterStudent),
    [moduleFiltered, filterStudent]
  );

  useEffect(() => {
    if (batches.length === 0) clearImportedBatches();
    else writeImportedBatches(batches);
  }, [batches]);

  const kpis = useMemo(() => computeKpis(filteredLogs), [filteredLogs]);
  // Temps mitjà només sobre intents avaluables (gradableLogs).
  const gradedLogs = useMemo(() => gradableLogs(filteredLogs), [filteredLogs]);
  const kpiDurationMs = useMemo(() => meanDurationMs(gradedLogs), [gradedLogs]);
  const kpiDurationCount = useMemo(
    () => gradedLogs.filter((l) => typeof l.durationMs === 'number').length,
    [gradedLogs]
  );
  const moduleStats = useMemo(() => computeModuleStats(filteredLogs), [filteredLogs]);
  const chartData = useMemo(
    () => buildModuleChartData(moduleStats, (m) => t(`modules.${m}`)),
    [moduleStats, t]
  );
  const studentStats = useMemo(() => computeStudentStats(moduleFiltered), [moduleFiltered]);
  const studentOptions = useMemo(
    () => computeStudentStats(allLogs).map((s) => ({ id: s.studentId, label: s.studentName || s.studentId })),
    [allLogs]
  );
  const reflectionsByStudent = useMemo(() => {
    const map: Record<string, string> = {};
    for (const batch of batches) {
      if (batch.reflection && batch.reflection.trim().length > 0) {
        map[batch.studentId] = batch.reflection;
      }
    }
    return map;
  }, [batches]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const existingKeys = new Set(allLogs.map((l) => logKey(l)));
    const freshBatches: ImportBatch[] = [];
    const newReports: ImportReport[] = [];

    for (const file of Array.from(files)) {
      const text = await file.text();
      const parsed = parseImportFile(file.name, text);
      if (!parsed.ok) {
        newReports.push({
          fileName: file.name,
          status: 'error',
          message: t('teacher.reportError', { file: file.name, error: parsed.error ?? '' }),
        });
        continue;
      }
      const studentId = parsed.studentId || `fitxer:${file.name}`;
      const logs: StudentLog[] = parsed.logs.map((l, index) => ({
        ...l,
        id: l.id ?? `imp-${file.name}-${index}`,
        studentId,
        studentName: parsed.studentName,
        course: parsed.course,
        source: 'imported' as const,
      }));
      const fresh: StudentLog[] = [];
      let duplicates = 0;
      for (const log of logs) {
        const key = logKey(log);
        if (existingKeys.has(key)) {
          duplicates++;
          continue;
        }
        existingKeys.add(key);
        fresh.push(log);
      }
      if (fresh.length > 0) {
        freshBatches.push({ fileName: file.name, studentId, count: fresh.length, logs: fresh, reflection: parsed.reflection });
        // Només s'informa quan s'han afegit registres nous (si tot eren duplicats, res a avisar).
        newReports.push({
          fileName: file.name,
          status: 'ok',
          message: t('teacher.reportOk', { file: file.name, added: fresh.length, duplicates }),
        });
      }
    }

    if (freshBatches.length > 0) setBatches((prev) => [...prev, ...freshBatches]);
    if (newReports.length > 0) setReports((prev) => [...newReports, ...prev]);
  };

  const clearImported = () => {
    clearImportedBatches();
    setBatches([]);
    setReports([]);
  };

  const exportAggregate = () => {
    const csv = buildAggregateCsv(studentStats);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FARMA-SIM_resum_alumnes_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importedCount = batches.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">📊 {t('teacher.title')}</h1>
      <p className="text-sm text-gray-600 mb-4">{t('teacher.subtitle')}</p>

      {teacherPinUsesFallback() && (
        <p role="alert" className="mb-4 rounded-md border border-amber-300 bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
          {t('teacher.pinFallbackWarning')}
        </p>
      )}

      <div className="mb-6 flex justify-end">
        <PanicRgpdButton
          variant="global"
          className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
        />
      </div>

      {/* Importació de fitxers */}
      <section className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
          <Upload size={16} className="text-clinical-blue" />
          {t('teacher.importTitle')}
        </h2>
        <p className="text-xs text-gray-600 mb-3">{t('teacher.importHelp')}</p>
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">{t('teacher.aiDataWarning')}</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-farma-green px-3 py-2 text-sm font-semibold text-white hover:bg-farma-green-dark">
            <Upload size={14} />
            {t('teacher.importButton')}
            <input
              type="file"
              multiple
              accept=".json,.csv"
              className="hidden"
              onChange={(e) => {
                void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={clearImported}
            disabled={batches.length === 0 && reports.length === 0}
            className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={14} />
            {t('teacher.clearImported')}
          </button>
          <span className="text-xs text-gray-600">
            {t('teacher.importedSummary', { files: batches.length, records: importedCount })}
          </span>
        </div>
        {reports.length > 0 && (
          <ul className="mt-3 space-y-1">
            {reports.map((r, index) => (
              <li
                key={`${r.fileName}-${index}`}
                className={`text-xs ${r.status === 'error' ? 'text-alert-red' : 'text-gray-600'}`}
              >
                {r.message}
              </li>
            ))}
          </ul>
        )}
      </section>

      {allLogs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
          <Users size={28} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm text-gray-600">{t('teacher.empty')}</p>
        </div>
      ) : (
        <>
          {/* Filtres */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-gray-600">
              {t('teacher.filterModule')}
              <select
                value={filterModule}
                onChange={(e) => setFilterModule(e.target.value as ModuleKey | 'all')}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs"
              >
                <option value="all">{t('teacher.all')}</option>
                {MODULE_ORDER.map((m) => (
                  <option key={m} value={m}>
                    {t(`modules.${m}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-gray-600">
              {t('teacher.filterStudent')}
              <select
                value={filterStudent}
                onChange={(e) => setFilterStudent(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs"
              >
                <option value="all">{t('teacher.all')}</option>
                {studentOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* KPIs reals */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-gray-600">{t('teacher.kpiStudents')}</p>
              <p className="mt-1 text-3xl font-bold text-gray-900">{kpis.activeStudents}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-gray-600">{t('teacher.kpiActions')}</p>
              <p className="mt-1 text-3xl font-bold text-gray-900">{kpis.totalActions}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-gray-600">{t('teacher.kpiAccuracy')}</p>
              <p className="mt-1 text-3xl font-bold text-farma-green">
                {kpis.accuracyPct === null ? '—' : `${kpis.accuracyPct}%`}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-gray-600">{t('teacher.kpiDuration')}</p>
              <p className="mt-1 text-3xl font-bold text-clinical-blue">{formatDuration(kpiDurationMs)}</p>
              <p className="mt-1 text-xs text-gray-600">
                {t('teacher.kpiDurationHint', { count: kpiDurationCount })}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-gray-600">{t('teacher.kpiErrors')}</p>
              <p className="mt-1 text-3xl font-bold text-alert-red">{kpis.errors}</p>
            </div>
          </div>

          {/* Gràfica real d'encert/error per mòdul */}
          <section className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Activity size={16} className="text-clinical-blue" />
              {t('teacher.chartTitle')}
            </h2>
            {chartData.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-600">{t('teacher.empty')}</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                  <Bar dataKey="encert" name={t('teacher.chartAccuracy')} fill="#00994C" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="error" name={t('teacher.chartError')} fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </section>

          {/* Taula per alumne */}
          <section className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Target size={16} className="text-farma-green" />
                {t('teacher.tableTitle')}
              </h2>
              <button
                type="button"
                onClick={exportAggregate}
                className="inline-flex items-center gap-2 rounded-md bg-farma-green px-3 py-2 text-xs font-semibold text-white hover:bg-farma-green-dark"
              >
                <Download size={14} />
                {t('teacher.exportSummary')}
              </button>
            </div>
            {studentStats.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-600">{t('teacher.empty')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-gray-600">{t('teacher.colStudent')}</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-gray-600">{t('teacher.colCourse')}</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-gray-600">{t('teacher.colActions')}</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-gray-600">{t('teacher.colCorrect')}</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-gray-600">{t('teacher.colErrors')}</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-gray-600">{t('teacher.colAccuracy')}</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-gray-600">{t('teacher.colLast')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentStats.map((s) => (
                      <tr key={s.studentId} className="border-t border-gray-100">
                        <td className="px-3 py-2">
                          <span className="font-mono text-xs text-gray-700">{s.studentId}</span>
                          {s.studentName && s.studentName !== s.studentId && (
                            <span className="ml-2 text-xs text-gray-600">{s.studentName}</span>
                          )}
                          {reflectionsByStudent[s.studentId] && (
                            <details className="mt-1 max-w-md">
                              <summary className="cursor-pointer text-xs font-medium text-clinical-blue">
                                {t('teacher.reflectionSummary')}
                              </summary>
                              <p className="mt-1 text-xs text-gray-600">{t('teacher.reflectionNote')}</p>
                              <p className="mt-1 whitespace-pre-wrap rounded border border-slate-200 bg-slate-50 p-2 text-xs text-gray-700">
                                {reflectionsByStudent[s.studentId]}
                              </p>
                            </details>
                          )}
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-600">{s.course || '—'}</td>
                        <td className="px-3 py-2 text-right font-mono text-xs">{s.total}</td>
                        <td className="px-3 py-2 text-right font-mono text-xs text-farma-green">{s.correct}</td>
                        <td className="px-3 py-2 text-right font-mono text-xs text-alert-red">{s.errors}</td>
                        <td className="px-3 py-2 text-right text-xs font-semibold">
                          {s.accuracyPct === null ? '—' : `${s.accuracyPct} %`}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-xs text-gray-600">
                          {s.lastActivity ? new Date(s.lastActivity).toLocaleString('ca-ES') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
