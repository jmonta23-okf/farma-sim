import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Target, AlertTriangle, CheckCircle } from 'lucide-react';
import { db } from '../../database/db';
import { useAuthStore, useMissionStore } from '../../app/store';
import { exportStudentLogs, exportStudentLogsCSV } from '../../lib/actionLogger';
import { readReflection, writeReflection, REFLECTION_MAX_LENGTH } from '../../lib/reflection';
import { courseLabelForRole } from '../../lib/courseLabel';
import { computeKpis, computeModuleStats } from '../../lib/analytics';
import { TRAP_CASES } from './trapCases';
import { BADGES, getBadgeStatuses } from '../../lib/badges';
import PanicRgpdButton from '../../components/shared/PanicRgpdButton';

/** Missions implementades actualment (vegeu GamificationModule). */
const TOTAL_MISSIONS = 4;

/** Bloc compacte de resum de l'alumne amb dades reals (db.actionLogs + progrés desat). */
export default function StudentDebrief() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const studentName = useAuthStore((s) => s.studentName);
  const role = useAuthStore((s) => s.role);
  const course = courseLabelForRole(role);
  const completedMissions = useMissionStore((s) => s.completedMissions);
  const completedTrapCases = useMissionStore((s) => s.completedTrapCases);
  const [anonymized, setAnonymized] = useState(true);

  const logs = useLiveQuery(
    async () => (studentId ? db.actionLogs.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );
  const pntRecords = useLiveQuery(
    async () => (studentId ? db.pntRecords.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );

  const kpis = useMemo(() => computeKpis(logs ?? []), [logs]);
  const errorModules = useMemo(
    () => computeModuleStats(logs ?? []).filter((s) => s.errors > 0),
    [logs]
  );
  const passedTrapCases = completedTrapCases.filter((r) => r.passed).length;
  const unlockedBadges = useMemo(
    () =>
      getBadgeStatuses({
        logs: logs ?? [],
        completedMissions,
        completedTrapCases,
        pntRecords: pntRecords ?? [],
      }).filter((b) => b.unlocked),
    [logs, completedMissions, completedTrapCases, pntRecords]
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="mb-3 text-sm font-semibold text-gray-700">{t('debrief.title')}</h2>

      {kpis.totalActions === 0 && completedMissions.length === 0 && completedTrapCases.length === 0 ? (
        <p className="text-xs text-gray-600">{t('debrief.empty')}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs uppercase tracking-wide text-gray-600">{t('debrief.missions')}</p>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {Math.min(completedMissions.length, TOTAL_MISSIONS)} / {TOTAL_MISSIONS}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs uppercase tracking-wide text-gray-600">{t('debrief.trapCases')}</p>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {passedTrapCases} / {TRAP_CASES.length}
              </p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs uppercase tracking-wide text-gray-600">{t('debrief.actions')}</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{kpis.totalActions}</p>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs uppercase tracking-wide text-gray-600">{t('debrief.accuracy')}</p>
              <p className="mt-1 text-lg font-bold text-farma-green">
                {kpis.accuracyPct === null ? '—' : `${kpis.accuracyPct}%`}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-1 text-xs font-semibold text-gray-600">{t('debrief.errorsByModule')}</p>
            {errorModules.length === 0 ? (
              <p className="text-xs text-farma-green flex items-center gap-1">
                <CheckCircle size={14} /> {t('debrief.noErrors')}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {errorModules.map((m) => (
                  <li
                    key={m.module}
                    className="inline-flex items-center gap-1 rounded-full border border-red-100 bg-red-50 px-2 py-0.5 text-xs text-alert-red"
                  >
                    <AlertTriangle size={12} />
                    {t(`modules.${m.module}`)}: {m.errors}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4">
            <p className="mb-1 text-xs font-semibold text-gray-600">{t('debrief.badges')}</p>
            <p className="text-xs text-gray-600">
              {unlockedBadges.length} / {BADGES.length}
            </p>
            {unlockedBadges.length > 0 && (
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {unlockedBadges.map((b) => {
                  const def = BADGES.find((x) => x.id === b.id);
                  return (
                    <li
                      key={b.id}
                      title={def ? t(def.descriptionKey) : b.id}
                      className="inline-flex items-center gap-1 rounded-full border border-yellow-200 bg-yellow-50 px-2 py-0.5 text-xs text-yellow-800"
                    >
                      <span>{def?.icon}</span>
                      {def ? t(def.titleKey) : b.id}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}

      <div className="mt-4">
        <label htmlFor="debrief-reflection" className="block text-xs font-semibold text-gray-700">
          {t('debrief.reflectionLabel')}
        </label>
        <textarea
          id="debrief-reflection"
          key={studentId}
          defaultValue={readReflection(studentId)}
          onChange={(e) => writeReflection(studentId, e.target.value)}
          maxLength={REFLECTION_MAX_LENGTH}
          rows={3}
          placeholder={t('debrief.reflectionPlaceholder')}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-farma-green focus:outline-none"
        />
        <p className="mt-1 text-xs text-gray-600">{t('debrief.reflectionPrivacy')}</p>
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-gray-700">
        <input
          type="checkbox"
          checked={anonymized}
          onChange={(e) => setAnonymized(e.target.checked)}
          className="h-3.5 w-3.5 accent-farma-green"
        />
        {t('debrief.anonymizedLabel')}
      </label>
      <p className="mt-1 text-xs text-gray-600">{t('debrief.anonymizedHint')}</p>

      <p className="mt-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
        {t('debrief.aiDataWarning')}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            void exportStudentLogs(studentId, anonymized ? undefined : studentName, course, {
              anonymized,
              reflection: readReflection(studentId),
            })
          }
          className="inline-flex items-center gap-1 rounded-md bg-farma-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-farma-green-dark"
        >
          <Download size={14} />
          {t('debrief.exportJson')}
        </button>
        <button
          type="button"
          onClick={() => void exportStudentLogsCSV(studentId)}
          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          <Target size={14} />
          {t('debrief.exportCsv')}
        </button>
        <PanicRgpdButton
          variant="student"
          className="inline-flex items-center gap-1 rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
        />
      </div>
    </section>
  );
}
