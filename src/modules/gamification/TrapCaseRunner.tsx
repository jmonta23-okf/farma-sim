import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Play,
  RotateCcw,
  ChevronRight,
  BookOpen,
  Skull,
  GraduationCap,
  Award,
  Zap,
} from 'lucide-react';
import { useAuthStore, useMissionStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { resolveTrapModule } from '../../lib/trapModule';
import { nowMs } from '../../lib/utils';
import {
  getTrapCaseById,
  getTrapCaseBySeverity,
  type TrapCase,
  type TrapCaseSeverity,
  type TrapCaseOption,
} from './trapCases';
import { isSafeHttpUrl } from '../../lib/urlSafety';

type Phase = 'intro' | 'scenario' | 'choosing' | 'result';

const SEVERITY_CONFIG: Record<
  TrapCaseSeverity,
  { icon: React.ReactNode; color: string; bg: string; label: string }
> = {
  aprenent: {
    icon: <GraduationCap size={16} />,
    color: 'text-blue-700',
    bg: 'bg-blue-50 border-blue-200',
    label: 'Aprenent',
  },
  intermedi: {
    icon: <Zap size={16} />,
    color: 'text-yellow-700',
    bg: 'bg-yellow-50 border-yellow-200',
    label: 'Intermedi',
  },
  expert: {
    icon: <Award size={16} />,
    color: 'text-purple-700',
    bg: 'bg-purple-50 border-purple-200',
    label: 'Expert',
  },
  letal: {
    icon: <Skull size={16} />,
    color: 'text-red-700',
    bg: 'bg-red-50 border-red-200',
    label: 'Letal',
  },
};

interface TrapCaseRunnerProps {
  trapCaseId?: string;
  onComplete?: (result: { passed: boolean; trapCaseId: string; score: number }) => void;
  onBack?: () => void;
  autoSelect?: TrapCaseSeverity;
}

export default function TrapCaseRunner({
  trapCaseId,
  onComplete,
  onBack,
  autoSelect,
}: TrapCaseRunnerProps) {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const completeTrapCase = useMissionStore((s) => s.completeTrapCase);
  const openedAtRef = useRef<number>(0);

  // Instant d'obertura del cas (per mesurar durationMs)
  useEffect(() => {
    openedAtRef.current = nowMs();
  }, []);

  const [phase, setPhase] = useState<Phase>('intro');
  // El cas es resol de manera síncrona a partir de l'id (o de la severitat si és aleatori).
  // Així la ruta /gamification/trap-cases/:id mostra el cas al primer render i no cal cap efecte.
  const [trapCase] = useState<TrapCase | null>(() => {
    if (trapCaseId) return getTrapCaseById(trapCaseId) ?? null;
    if (autoSelect) return getTrapCaseBySeverity(autoSelect) ?? null;
    return null;
  });
  const [selectedOption, setSelectedOption] = useState<TrapCaseOption | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState<TrapCaseOption[]>([]);

  // Timer logic
  useEffect(() => {
    if (!isTimerRunning || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimerRunning, timeLeft]);

  const shuffleArray = useCallback((arr: TrapCaseOption[]) => {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  const startScenario = () => {
    if (!trapCase) return;
    setPhase('scenario');
    setShuffledOptions(shuffleArray(trapCase.options));
    setSelectedOption(null);
    setTimeLeft(trapCase.severity === 'letal' ? 45 : trapCase.severity === 'expert' ? 60 : 90);
    setIsTimerRunning(true);
  };

  const handleOptionSelect = async (option: TrapCaseOption) => {
    if (selectedOption || !trapCase) return;
    setSelectedOption(option);
    setIsTimerRunning(false);
    setPhase('result');

    // Mòdul real del cas (laboratory / health / backoffice / pos) i durada de la resposta
    const durationMs = Math.max(0, nowMs() - (openedAtRef.current || nowMs()));
    await logAction(
      studentId,
      resolveTrapModule(trapCase.modules),
      `trap_case_${trapCase.code}`,
      `Opció seleccionada: ${option.label} — ${option.isCorrect ? 'CORRECTE' : 'ERROR'}`,
      !option.isCorrect,
      durationMs
    );

    // Els casos trampa es desen a part de les missions (no es barregen)
    completeTrapCase({
      trapCaseId: trapCase.id,
      passed: option.isCorrect,
      score: option.isCorrect ? 100 : 0,
      timestamp: new Date().toISOString(),
    });

    if (onComplete) {
      onComplete({
        passed: option.isCorrect,
        trapCaseId: trapCase.id,
        score: option.isCorrect ? 100 : 0,
      });
    }
  };

  const handleRetry = () => {
    if (!trapCase) return;
    openedAtRef.current = nowMs();
    setPhase('intro');
    setSelectedOption(null);
    setShuffledOptions(shuffleArray(trapCase.options));
  };

  const handleBack = () => {
    if (onBack) onBack();
  };

  if (!trapCase) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-600">Carregant cas trampa...</p>
      </div>
    );
  }

  const severityCfg = SEVERITY_CONFIG[trapCase.severity];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎯</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Cas Trampa {trapCase.code}
            </h1>
            <p className="text-sm text-gray-600">{trapCase.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${severityCfg.bg} ${severityCfg.color}`}
          >
            {severityCfg.icon}
            {severityCfg.label}
          </span>
          {isTimerRunning && (
            <div className="flex items-center gap-1 text-sm font-mono font-bold text-alert-red">
              <Clock size={14} />
              {timeLeft}s
            </div>
          )}
        </div>
      </div>

      {/* Phase: INTRO */}
      {phase === 'intro' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-2 flex items-center gap-2">
              <BookOpen size={16} className="text-clinical-blue" />
              {t('trapCases.description', { defaultValue: 'Descripció del cas' })}
            </h2>
            <p className="text-gray-700">{trapCase.description}</p>
          </div>

          <div className="p-6 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning-yellow" />
              {t('trapCases.trap', { defaultValue: 'El parany' })}
            </h3>
            <p className="text-sm text-gray-600 mb-4">{trapCase.trap}</p>

            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-gray-600">Mòduls:</span>
              {trapCase.modules.map((m) => (
                <span
                  key={m}
                  className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-mono border border-blue-100"
                >
                  {m}
                </span>
              ))}
            </div>

            <button
              onClick={startScenario}
              className="flex items-center gap-2 px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors"
            >
              <Play size={18} />
              {t('trapCases.startScenario', {
                defaultValue: 'Iniciar escenari',
              })}
            </button>
          </div>
        </div>
      )}

      {/* Phase: SCENARIO + CHOOSING */}
      {(phase === 'scenario' || phase === 'choosing') && !selectedOption && (
        <div className="space-y-4">
          {/* Scenario card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-alert-red" />
              {t('trapCases.scenario', { defaultValue: 'Escenari' })}
            </h2>
            <p className="text-gray-800 leading-relaxed whitespace-pre-line">
              {trapCase.scenario}
            </p>
          </div>

          {/* Options */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">
              {t('trapCases.chooseAction', {
                defaultValue: 'Quina acció prens?',
              })}
            </h3>
            <div className="space-y-3">
              {shuffledOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => handleOptionSelect(option)}
                  className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-clinical-blue hover:bg-blue-50 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-clinical-blue flex-shrink-0 flex items-center justify-center">
                      <ChevronRight size={14} className="text-gray-600 group-hover:text-clinical-blue" />
                    </span>
                    <span className="text-sm text-gray-800">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Phase: RESULT */}
      {phase === 'result' && selectedOption && (
        <div className="space-y-4">
          {/* Scenario reminder */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
              {t('trapCases.scenario', { defaultValue: 'Escenari' })}
            </h3>
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {trapCase.scenario}
            </p>
          </div>

          {/* Selected option result */}
          <div
            className={`rounded-xl border-2 p-6 ${
              selectedOption.isCorrect
                ? 'border-green-300 bg-green-50'
                : 'border-red-300 bg-red-50'
            }`}
          >
            <div className="flex items-start gap-3 mb-4">
              {selectedOption.isCorrect ? (
                <CheckCircle size={24} className="text-farma-green flex-shrink-0" />
              ) : (
                <XCircle size={24} className="text-alert-red flex-shrink-0" />
              )}
              <div>
                <h3 className="font-bold text-gray-900 mb-1">
                  {selectedOption.isCorrect
                    ? t('trapCases.correct', { defaultValue: '✅ Correcte!' })
                    : t('trapCases.incorrect', { defaultValue: '❌ Incorrecte' })}
                </h3>
                <p className="text-sm text-gray-700">{selectedOption.feedback}</p>
              </div>
            </div>

            {/* Consequence */}
            {!selectedOption.isCorrect && (
              <div className="mt-4 p-4 bg-white rounded-lg border border-red-200">
                <h4 className="text-xs font-semibold text-red-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Skull size={14} />
                  {t('trapCases.consequence', { defaultValue: 'Conseqüència' })}
                </h4>
                <p className="text-sm text-red-800">{trapCase.consequence}</p>
              </div>
            )}

            {/* Correct action */}
            {!selectedOption.isCorrect && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <CheckCircle size={14} />
                  {t('trapCases.correctAction', {
                    defaultValue: 'Acció correcta',
                  })}
                </h4>
                <p className="text-sm text-green-800">{trapCase.correctAction}</p>
              </div>
            )}

            {/* Referències oficials (opcional) */}
            {trapCase.references && trapCase.references.length > 0 && (
              <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <BookOpen size={14} />
                  {t('trapCases.references')}
                </h4>
                <ul className="space-y-1.5">
                  {trapCase.references.map((ref, index) => (
                    <li key={`${ref.label}-${index}`} className="text-xs text-slate-700">
                      <span className="font-semibold">{ref.label}</span>
                      <span className="ml-1.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-600">
                        {ref.organism}
                      </span>
                      <span className="block text-slate-600">{ref.citation}</span>
                      {ref.url && isSafeHttpUrl(ref.url) && (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all text-clinical-blue underline"
                        >
                          {ref.url}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <RotateCcw size={14} />
              {t('trapCases.retry', { defaultValue: 'Tornar a intentar' })}
            </button>
            {onBack && (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-farma-green text-white hover:bg-farma-green-dark transition-colors"
              >
                {t('trapCases.backToMissions', {
                  defaultValue: 'Tornar a missions',
                })}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
