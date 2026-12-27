import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  Target,
  Star,
  Lock,
  Download,
  Skull,
  Zap,
  Award,
  GraduationCap,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../database/db';
import { useAuthStore, useMissionStore } from '../../app/store';
import { BADGES, getBadgeStatuses } from '../../lib/badges';
import { exportStudentLogs, exportStudentLogsCSV } from '../../lib/actionLogger';
import { TRAP_CASES, getTrapCaseById, type TrapCaseSeverity } from './trapCases';
import { resolveTrapCaseId } from '../../lib/routeHelpers';
import TrapCaseRunner from './TrapCaseRunner';
import TeacherDashboard from './TeacherDashboard';
import StudentDebrief from './StudentDebrief';

const SEVERITY_STYLES: Record<
  TrapCaseSeverity,
  { icon: React.ReactNode; color: string; bg: string; border: string; label: string }
> = {
  aprenent: {
    icon: <GraduationCap size={14} />,
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    label: 'Aprenent',
  },
  intermedi: {
    icon: <Zap size={14} />,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    label: 'Intermedi',
  },
  expert: {
    icon: <Award size={14} />,
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    label: 'Expert',
  },
  letal: {
    icon: <Skull size={14} />,
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200',
    label: 'Letal',
  },
};

const missions = [
  {
    id: 'morning-shift',
    title: 'Guàrdia de Matí',
    description: 'Rep 3 pacients. Valida receptes, detecta al·lèrgies i dona consell farmacèutic.',
    modules: ['M0101', 'M0102'],
    difficulty: 'Mitjana',
    color: 'border-clinical-blue',
    status: 'available' as const,
    icon: '🌅',
  },
  {
    id: 'sustainable-reception',
    title: 'Recepció Sostenible',
    description: 'Valida un albarà amb un producte trencat i un estupefaent. Classifica residus al SIGRE.',
    modules: ['M0100', 'M1708'],
    difficulty: 'Mitjana',
    color: 'border-farma-green',
    status: 'available' as const,
    icon: '♻️',
  },
  {
    id: 'emergency-formula',
    title: "Formulació d'Emergència",
    description: "Prepara una fórmula magistral urgent. Selecciona l'utillatge i calcula els pesos.",
    modules: ['M0103', 'M0104'],
    difficulty: 'Alta',
    color: 'border-warning-yellow',
    status: 'available' as const,
    icon: '🧪',
  },
  {
    id: 'english-emergency',
    title: 'Interacció en Anglès i Emergència',
    description: "Atén un turista en anglès. De cop pateix un síncope! Activa el protocol SVB.",
    modules: ['M0156', 'M0020'],
    difficulty: 'Alta',
    color: 'border-alert-red',
    status: 'available' as const,
    icon: '🇬🇧',
  },
];

export default function GamificationModule() {
  const role = useAuthStore((s) => s.role);
  const location = useLocation();
  const isTeacherView = location.pathname.includes('teacher');
  const isAchievementsView = location.pathname.includes('achievements');

  if (isTeacherView && role === 'teacher') {
    return <TeacherDashboard />;
  }

  if (isAchievementsView) {
    return <AchievementsView />;
  }

  return <GamificationHub />;
}

/**
 * Hub principal de gamificació amb pestanyes: Missions + Casos Trampa
 */
function GamificationHub() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  // Ruta /gamification/trap-cases/:id → obre directament el cas (accepta TC01, tc01, tc1…)
  const trapIdFromUrl = resolveTrapCaseId(id);
  const trapCaseFromUrl = trapIdFromUrl ? getTrapCaseById(trapIdFromUrl) : undefined;
  const [activeTab, setActiveTab] = useState<'missions' | 'trapCases'>(
    id || location.pathname.includes('trap-cases') ? 'trapCases' : 'missions'
  );

  const tabs = [
    {
      id: 'missions' as const,
      label: t('gamification.missions', { defaultValue: 'Les Meves Missions' }),
      icon: <Target size={16} />,
    },
    {
      id: 'trapCases' as const,
      label: t('gamification.trapCases', { defaultValue: 'Casos Trampa' }),
      icon: <AlertTriangle size={16} />,
      badge: TRAP_CASES.length,
    },
  ];

  if (trapCaseFromUrl) {
    return (
      <TrapCaseRunner
        key={trapCaseFromUrl.id}
        trapCaseId={trapCaseFromUrl.id}
        onComplete={() => {
          // Resultat gestionat internament
        }}
        onBack={() => navigate('/gamification/trap-cases')}
      />
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        🎓 {t('gamification.title', { defaultValue: 'Acadèmia i Avaluació' })}
      </h1>
      {id && !trapCaseFromUrl && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          {t('gamification.trapNotFound', {
            id,
            defaultValue: `El cas trampa «${id}» no existeix. Aquí tens el llistat complet.`,
          })}
        </p>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-farma-green text-farma-green'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.badge && (
              <span className="ml-1 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-semibold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Missions Tab */}
      {activeTab === 'missions' && <MissionsView />}

      {/* Trap Cases Tab */}
      {activeTab === 'trapCases' && (
        <TrapCasesBrowser
          onSelectTrapCase={(caseId) => navigate(`/gamification/trap-cases/${caseId.toUpperCase()}`)}
        />
      )}
    </div>
  );
}

function MissionsView() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Resum de l'alumne amb dades reals */}
      <StudentDebrief />

      {/* Export section */}
      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
          <Download size={16} className="text-clinical-blue" />
          {t('gamification.exportLogs', {
            defaultValue: 'Exportar registre d\'activitats',
          })}
        </h2>
        <p className="text-xs text-gray-500 mb-3">
          {t('gamification.exportDescription', {
            defaultValue:
              'Descarrega el registre de totes les teves activitats per adjuntar al Projecte Intermodular (M1713).',
          })}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => exportStudentLogs(studentId)}
            className="flex items-center gap-1 px-4 py-2 text-sm rounded-md bg-farma-green text-white hover:bg-farma-green-dark transition-colors"
          >
            <Download size={14} />
            {t('gamification.exportJson', { defaultValue: 'Exportar com a JSON' })}
          </button>
          <button
            onClick={() => exportStudentLogsCSV(studentId)}
            className="flex items-center gap-1 px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Download size={14} />
            {t('gamification.exportCsv', { defaultValue: 'Exportar com a CSV' })}
          </button>
        </div>
      </section>

      {/* Missions grid */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Target size={20} className="text-clinical-blue" />
          {t('gamification.missions', { defaultValue: 'Les Meves Missions' })}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {missions.map((mission) => (
            <div
              key={mission.id}
              className={`rounded-xl border-2 bg-white p-5 transition-shadow ${mission.color} hover:shadow-md`}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{mission.icon}</span>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    mission.difficulty === 'Alta'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {mission.difficulty}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{mission.title}</h3>
              <p className="text-sm text-gray-500 mb-3">{mission.description}</p>
              <div className="flex gap-1 mb-4">
                {mission.modules.map((m) => (
                  <span
                    key={m}
                    className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono border border-blue-100"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <button
                onClick={() => {
                  const missionRoutes: Record<string, string> = {
                    'morning-shift': '/gamification/mission/guardia-de-mati',
                    'sustainable-reception': '/gamification/mission/recepcio-sostenible',
                    'emergency-formula': '/gamification/mission/formulacio-emergencia',
                    'english-emergency': '/gamification/mission/english-emergency',
                  };
                  const route = missionRoutes[mission.id];
                  if (route) navigate(route);
                }}
                className="w-full py-2 bg-farma-green text-white text-sm rounded-lg font-semibold hover:bg-farma-green-dark transition-colors"
              >
                {t('gamification.missionStart', {
                  defaultValue: 'Començar missió',
                })}{' '}
                →
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/**
 * Navegador de casos trampa amb filtres per severitat
 */
function TrapCasesBrowser({
  onSelectTrapCase,
}: {
  onSelectTrapCase: (id: string) => void;
}) {
  const { t } = useTranslation();
  const [filterSeverity, setFilterSeverity] = useState<TrapCaseSeverity | 'all'>('all');

  const filteredCases =
    filterSeverity === 'all'
      ? TRAP_CASES
      : TRAP_CASES.filter((tc) => tc.severity === filterSeverity);

  const severityCounts = TRAP_CASES.reduce(
    (acc, tc) => {
      acc[tc.severity] = (acc[tc.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="space-y-6">
      {/* Intro */}
      <section className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-200 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={24} className="text-alert-red flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {t('gamification.trapCasesTitle', {
                defaultValue: 'Casos Trampa — Aprèn dels errors',
              })}
            </h2>
            <p className="text-sm text-gray-600">
              {t('gamification.trapCasesDescription', {
                defaultValue:
                  "Casos dissenyats per detectar errors comuns dels estudiants de Farmàcia. Cada cas simula una situació realista amb conseqüències si es pren la decisió incorrecta. Aprèn dels errors sense posar en risc pacients reals.",
              })}
            </p>
          </div>
        </div>

        {/* Severity filter */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => setFilterSeverity('all')}
            className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
              filterSeverity === 'all'
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Tots ({TRAP_CASES.length})
          </button>
          {(Object.entries(SEVERITY_STYLES) as [TrapCaseSeverity, typeof SEVERITY_STYLES[TrapCaseSeverity]][]).map(
            ([severity, style]) => (
              <button
                key={severity}
                onClick={() => setFilterSeverity(severity)}
                className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                  filterSeverity === severity
                    ? `${style.bg} ${style.color} ${style.border}`
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {style.icon}
                {style.label} ({severityCounts[severity] || 0})
              </button>
            )
          )}
        </div>
      </section>

      {/* Trap cases grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCases.map((trapCase) => {
          const style = SEVERITY_STYLES[trapCase.severity];
          return (
            <div
              key={trapCase.id}
              className={`rounded-xl border-2 bg-white p-5 transition-shadow hover:shadow-md cursor-pointer`}
              onClick={() => onSelectTrapCase(trapCase.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🎯</span>
                  <span className="text-xs font-mono text-gray-400">
                    {trapCase.code}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${style.bg} ${style.color} ${style.border}`}
                >
                  {style.icon}
                  {style.label}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{trapCase.title}</h3>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                {trapCase.description}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {trapCase.modules.map((m) => (
                    <span
                      key={m}
                      className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono border border-blue-100"
                    >
                      {m}
                    </span>
                  ))}
                </div>
                <button className="flex items-center gap-1 text-sm text-farma-green font-semibold hover:underline">
                  <Play size={14} />
                  Jugar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCases.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <AlertTriangle size={32} className="mx-auto mb-2 text-gray-300" />
          <p>No hi ha casos trampa per a aquesta severitat.</p>
        </div>
      )}
    </div>
  );
}

function AchievementsView() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const completedMissions = useMissionStore((s) => s.completedMissions);
  const completedTrapCases = useMissionStore((s) => s.completedTrapCases);

  const logs = useLiveQuery(
    async () => (studentId ? db.actionLogs.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );
  const pntRecords = useLiveQuery(
    async () => (studentId ? db.pntRecords.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );

  const statuses = useMemo(
    () =>
      getBadgeStatuses({
        logs: logs ?? [],
        completedMissions,
        completedTrapCases,
        pntRecords: pntRecords ?? [],
      }),
    [logs, completedMissions, completedTrapCases, pntRecords]
  );
  const unlockedCount = statuses.filter((s) => s.unlocked).length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        🏆 {t('gamification.achievements', { defaultValue: 'Assoliments' })}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {t('badges.progress', { unlocked: unlockedCount, total: BADGES.length })}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {BADGES.map((badge) => {
          const unlocked = statuses.find((s) => s.id === badge.id)?.unlocked ?? false;
          return (
            <div
              key={badge.id}
              className={`rounded-xl border-2 p-5 text-center transition-all ${
                unlocked
                  ? 'bg-yellow-50 border-yellow-300 shadow-sm'
                  : 'bg-gray-50 border-gray-200 grayscale opacity-50'
              }`}
            >
              <div className="text-4xl mb-3">{badge.icon}</div>
              <h3 className="text-sm font-bold text-gray-900">{t(badge.titleKey)}</h3>
              <p className="text-xs text-gray-500 mt-1">{t(badge.descriptionKey)}</p>
              <div className="mt-3">
                {unlocked ? (
                  <div className="flex items-center justify-center gap-1 text-yellow-600">
                    <Star size={14} fill="currentColor" />
                    <span className="text-xs font-medium">{t('badges.unlocked')}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1 text-gray-400">
                    <Lock size={12} />
                    <span className="text-xs">{t('badges.pending')}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
