import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAuthStore, useMissionStore } from '../../app/store';
import { db } from '../../database/db';
import ExportDialog from '../../components/shared/ExportDialog';
import {
  GraduationCap,
  Download,
  CheckCircle,
  Clock,
  AlertTriangle,
  Play,
  FileText,
  Target,
  Package,
  FlaskConical,
  ShoppingCart,
  HeartPulse,
  type LucideIcon,
} from 'lucide-react';
import {
  evaluateIntermodularSteps,
  INTERMODULAR_ROUTES,
  type IntermodularStepId,
  type IntermodularStepEvidence,
} from '../../lib/intermodularEvidence';

type StepIconKey = 'package' | 'flask' | 'cart' | 'heart';

/** Les icones es resolen al render des d'aquesta definició estàtica (mai no s'emmagatzemen). */
const STEP_ICONS: Record<StepIconKey, LucideIcon> = {
  package: Package,
  flask: FlaskConical,
  cart: ShoppingCart,
  heart: HeartPulse,
};

interface IntermodularStep {
  id: IntermodularStepId;
  title: string;
  description: string;
  module: 'pos' | 'backoffice' | 'laboratory' | 'health' | 'merchandising';
  icon: StepIconKey;
}

const CASE_STUDY_STEPS: IntermodularStep[] = [
  {
    id: 'step-1',
    title: 'Recepció de comanda urgent amb cadena de fred',
    description:
      'Rep una comanda urgent del proveïdor amb medicaments termolàbils (vacunes). Verifica la comanda, detecta discrepàncies, gestiona la cadena de fred (2-8 ºC) i guarda els estupefaents a la caixa forta (M0100, M1708).',
    module: 'backoffice',
    icon: 'package',
  },
  {
    id: 'step-2',
    title: 'Preparació de fórmula magistral (Solució de Iode 2 %)',
    description:
      'Prepara una fórmula magistral seguint el PNT. Selecciona l\'utillatge correcte, realitza els càlculs de pesos, prepara la fórmula i omple el full d\'elaboració amb signatura (M0103, M0104).',
    module: 'laboratory',
    icon: 'flask',
  },
  {
    id: 'step-3',
    title: 'Dispensació amb recepta problemàtica (en anglès)',
    description:
      'Dispensa una recepta d\'antibiòtic per a un pacient turista amb al·lèrgia coneguda a la penicil·lina. Detecta la interacció, informa el pacient en anglès (M0156) i recomana una alternativa segura.',
    module: 'pos',
    icon: 'cart',
  },
  {
    id: 'step-4',
    title: 'Atenció d\'emergència: Síncope a la farmàcia',
    description:
      'Un pacient pateix un síncope al taulell. Aplica l\'algoritme PAS (Proteger, Avisar, Socórrer), avalua consciència, aplica PLS si cal i truca al 112 (M0020).',
    module: 'health',
    icon: 'heart',
  },
  {
    id: 'step-5',
    title: 'Classificació de residus al Punt SIGRE',
    description:
      'Classifica els residus generats durant la jornada (blísters buits, xarops caducats, agulles) als contenidors SIGRE adequats (blanc, groc, rebuig, especials) seguint els criteris de sostenibilitat (M1708).',
    module: 'backoffice',
    icon: 'package',
  },
];

function formatEvidenceDate(timestamp: string | undefined): string | null {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('ca-ES', { dateStyle: 'short', timeStyle: 'short' });
}

export default function IntermodularProject() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { studentId, studentName, role } = useAuthStore();
  const { completedMissions, completedTrapCases } = useMissionStore();
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  // Llegeix les evidències reals de l'alumne actiu
  const logs = useLiveQuery(
    () => (studentId ? db.actionLogs.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );
  const pntRecords = useLiveQuery(
    () => (studentId ? db.pntRecords.where('studentId').equals(studentId).toArray() : []),
    [studentId]
  );

  // El progrés ve SEMPRE de l'activitat real: no es llegeix cap localStorage de passos.
  // Es neteja la clau antiga del v1.0.2 (progrés manual) perquè no pugui enganyar ningú.
  useEffect(() => {
    try {
      window.localStorage.removeItem('intermodular-progress');
    } catch {
      // localStorage bloquejat: res a fer.
    }
  }, []);

  const evaluation = useMemo(
    () =>
      evaluateIntermodularSteps({
        studentId,
        actionLogs: logs ?? [],
        pntRecords: pntRecords ?? [],
        completedMissions,
        completedTrapCases,
      }),
    [studentId, logs, pntRecords, completedMissions, completedTrapCases]
  );

  const evidenceByStep = useMemo(() => {
    const map = new Map<IntermodularStepId, IntermodularStepEvidence>();
    for (const step of evaluation.steps) map.set(step.stepId, step);
    return map;
  }, [evaluation]);

  const completedStepsCount = evaluation.completedCount;
  const progress = Math.round((completedStepsCount / CASE_STUDY_STEPS.length) * 100);
  const allStepsCompleted = evaluation.allCompleted;

  const goTo = (route: string) => navigate(route);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-farma-green to-green-600 rounded-lg p-6 text-white shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap size={32} />
              <h1 className="text-2xl font-bold">{t('intermodular.title', 'Projecte Intermodular (M1713)')}</h1>
            </div>
            <p className="text-green-100 text-sm max-w-2xl">
              {t(
                'intermodular.description',
                "Cas d'estudi integral que combina tots els mòduls del CFGM Farmàcia i Parafarmàcia. Completa tots els passos per generar el teu informe d'avaluació."
              )}
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs text-green-100">
              <span className="flex items-center gap-1">
                <span className="font-bold text-white">{studentName}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="font-mono">{studentId}</span>
              </span>
            </div>
          </div>
          <button
            onClick={() => setExportDialogOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-farma-green rounded-md hover:bg-green-50 transition-colors font-medium text-sm flex-shrink-0"
            aria-label={t('export.title', 'Exportar informe')}
          >
            <Download size={16} />
            {t('common.export', 'Exportar')}
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium">{t('intermodular.progress', 'Progrés global')}</span>
            <span className="font-bold">
              {completedStepsCount}/{CASE_STUDY_STEPS.length} {t('intermodular.steps', 'passos')}
            </span>
          </div>
          <div className="w-full bg-green-700/50 rounded-full h-3 overflow-hidden">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>

      {/* Informació del projecte */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Target size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-semibold mb-1">{t('intermodular.objective', 'Objectiu del Projecte')}</p>
            <p className="text-xs text-blue-800">
              {t(
                'intermodular.objectiveDesc',
                "Gestiona una farmàcia virtual durant una jornada completa. Rep comandes, prepara fórmules, dispenses receptes, atén emergències i gestiona residus. El simulador registrarà totes les teves accions per generar un informe d'avaluació complet."
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Nota: el progrés es calcula automàticament */}
      <p className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
        {t(
          'intermodular.autoProgressNote',
          "El progrés es calcula automàticament a partir de l'activitat real registrada (logs, PNT, missions i casos trampa). No hi ha cap botó per marcar passos manualment."
        )}
      </p>

      {/* Llista de passos */}
      <section className="space-y-4" aria-labelledby="steps-title">
        <h2 id="steps-title" className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileText size={20} />
          {t('intermodular.stepsTitle', 'Passos del Projecte')}
        </h2>

        <ol className="space-y-3" aria-label="Llista de passos del projecte">
          {CASE_STUDY_STEPS.map((step, index) => {
            const evidence = evidenceByStep.get(step.id);
            const isCompleted = evidence?.status === 'completed';
            const route = evidence?.route ?? INTERMODULAR_ROUTES[step.id];
            const StepIcon = STEP_ICONS[step.icon];
            const summaryDate = formatEvidenceDate(evidence?.evidenceTimestamp);
            const blockedForYear1 = step.id === 'step-2' && role === 'student_year1';

            return (
              <li
                key={step.id}
                className={`
                  rounded-lg border-2 p-4 transition-all
                  ${isCompleted
                    ? 'bg-green-50 border-green-300'
                    : evidence?.hadErrorAttempt
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-gray-50 border-gray-200'}
                `}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {isCompleted ? (
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle size={20} className="text-green-600" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                        <StepIcon size={20} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 flex items-center gap-2 flex-wrap">
                          <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded font-medium">
                            {t('intermodular.step', 'Pas')} {index + 1}
                          </span>
                          {step.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1.5">{step.description}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded font-medium uppercase tracking-wide">
                            Mòdul: {step.module}
                          </span>
                          {isCompleted && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-medium flex items-center gap-1">
                              <CheckCircle size={12} />
                              {t('intermodular.statusCompleted', 'Completat amb evidència real')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Estat: evidència real o requisit pendent */}
                    {isCompleted && evidence ? (
                      <div className="mt-3 rounded-md border border-green-200 bg-white px-3 py-2 text-xs text-green-800">
                        <p className="font-medium">{evidence.evidenceSummary}</p>
                        {summaryDate && (
                          <p className="mt-0.5 text-[11px] text-green-700/80">
                            {t('intermodular.evidenceDate', 'Evidència registrada el {{date}}', { date: summaryDate })}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2">
                        <div className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700">
                          <p className="font-semibold text-gray-800">{t('intermodular.requirementsLabel', 'Requisit pendent:')}</p>
                          <ul className="mt-1 list-disc pl-4 space-y-0.5">
                            {(evidence?.missing ?? []).map((req) => (
                              <li key={req}>{t(`intermodular.req.${req}`)}</li>
                            ))}
                          </ul>
                        </div>
                        {evidence?.hadErrorAttempt && (
                          <p className="flex items-center gap-1.5 rounded-md bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
                            <AlertTriangle size={14} />
                            {t('intermodular.statusRetry', 'Últim intent amb errors — torna-ho a intentar')}
                          </p>
                        )}
                        {blockedForYear1 ? (
                          <p className="flex items-center gap-1.5 rounded-md bg-slate-100 px-3 py-2 text-xs text-slate-700">
                            <Clock size={14} />
                            {t(
                              'intermodular.secondYearOnly',
                              'Aquest pas correspon a un mòdul de 2n curs; canvia de perfil per fer-lo.'
                            )}
                          </p>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => goTo(route)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            >
                              <Play size={12} />
                              {t('intermodular.doActivity', 'Realitzar activitat →')}
                            </button>
                            {evidence?.secondaryRoute && (
                              <button
                                type="button"
                                onClick={() => goTo(evidence.secondaryRoute ?? route)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                              >
                                {t('intermodular.goTrapCase', 'Anar al cas trampa TC20')}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Botó final */}
      {allStepsCompleted && (
        <div className="bg-gradient-to-r from-green-600 to-farma-green rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-start gap-3">
            <GraduationCap size={40} className="flex-shrink-0" />
            <div className="flex-1">
              <h2 className="text-xl font-bold mb-2">
                {t('intermodular.completed', 'Projecte Completat!')}
              </h2>
              <p className="text-green-100 text-sm mb-4">
                {t(
                  'intermodular.completedDesc',
                  "Has completat tots els passos del Projecte Intermodular. Exporta el teu informe d'avaluació per adjuntar-lo a la memòria final."
                )}
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setExportDialogOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-farma-green rounded-md hover:bg-green-50 transition-colors font-medium"
                >
                  <Download size={16} />
                  {t('intermodular.exportFinal', 'Exportar Informe Final')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Dialog */}
      <ExportDialog isOpen={exportDialogOpen} onClose={() => setExportDialogOpen(false)} />
    </div>
  );
}
