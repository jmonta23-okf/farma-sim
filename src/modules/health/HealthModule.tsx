import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Clock, CheckCircle, XCircle, Play } from 'lucide-react';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { nowMs } from '../../lib/utils';

interface EmergencyStep {
  id: number;
  label: string;
  correct: boolean;
}

const SVB_STEPS = [
  'Avaluar consciència (sacsejades suaus + cridar)',
  'Demanar ajuda / Trucar al 112',
  'Obrir via aèria (maniobra front-mentó)',
  'Comprovar respiració (mirar, escoltar, sentir — 10s)',
  'Iniciar RCP / Posició Lateral de Seguretat',
];

export default function HealthModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const startedAtRef = useRef<number>(0);
  const loggedRef = useRef(false);
  const wrongStepRef = useRef(false);
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState<EmergencyStep[]>([]);
  const [result, setResult] = useState<'passed' | 'failed' | null>(null);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setIsRunning(false);
          setResult('failed');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  // Temps esgotat: es registra quan el resultat passa a 'failed' sense un pas incorrecte previ
  useEffect(() => {
    if (result !== 'failed' || wrongStepRef.current || loggedRef.current) return;
    loggedRef.current = true;
    const durationMs = Math.max(0, nowMs() - startedAtRef.current);
    void logAction(
      studentId,
      'health',
      'svb_sequence',
      `Seqüència SVB fallida (temps esgotat) — ${completed.length} pas(s) de ${SVB_STEPS.length}`,
      true,
      durationMs
    );
  }, [result, studentId, completed.length]);

  const startEmergency = () => {
    loggedRef.current = false;
    wrongStepRef.current = false;
    startedAtRef.current = nowMs();
    setIsRunning(true);
    setTimeLeft(30);
    setCurrentStep(0);
    setCompleted([]);
    setResult(null);
  };

  const handleStepClick = (stepIndex: number) => {
    if (!isRunning || result) return;

    const isCorrect = stepIndex === currentStep;
    setCompleted((prev) => [
      ...prev,
      { id: stepIndex, label: SVB_STEPS[stepIndex], correct: isCorrect },
    ]);

    if (!isCorrect) {
      wrongStepRef.current = true;
      loggedRef.current = true;
      const durationMs = Math.max(0, nowMs() - startedAtRef.current);
      void logAction(
        studentId,
        'health',
        'svb_sequence',
        `Seqüència SVB fallida (pas incorrecte) — ${completed.length + 1} pas(s) de ${SVB_STEPS.length}`,
        true,
        durationMs
      );
      setIsRunning(false);
      setResult('failed');
      return;
    }

    if (currentStep === SVB_STEPS.length - 1) {
      loggedRef.current = true;
      const durationMs = Math.max(0, nowMs() - startedAtRef.current);
      void logAction(
        studentId,
        'health',
        'svb_sequence',
        `Seqüència SVB completada — ${SVB_STEPS.length} pas(s) de ${SVB_STEPS.length}`,
        false,
        durationMs
      );
      setIsRunning(false);
      setResult('passed');
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  // Shuffle order for display
  const shuffledIndices = [0, 1, 2, 3, 4];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        🩺 {t('health.title')}
      </h1>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <AlertTriangle className="text-alert-red" size={20} />
          {t('health.emergency')}: Simulador SVB
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Escenari: Un pacient cau inconscient davant del taulell de la
          farmàcia. Seleccioneu les accions en l'ordre correcte de l'algoritme
          de Suport Vital Bàsic (SVB).
        </p>

        {!isRunning && !result && (
          <button
            onClick={startEmergency}
            className="flex items-center gap-2 px-6 py-3 bg-alert-red text-white rounded-lg font-semibold hover:bg-alert-red-light transition-colors"
          >
            <Play size={18} />
            {t('health.startEmergency')}
          </button>
        )}

        {isRunning && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-alert-red" />
              <span
                className={`text-2xl font-mono font-bold ${
                  timeLeft <= 10 ? 'text-alert-red animate-pulse' : 'text-gray-800'
                }`}
              >
                {timeLeft}s
              </span>
              <span className="text-sm text-gray-500 ml-2">
                {t('health.step')} {currentStep + 1} / {SVB_STEPS.length}
              </span>
            </div>

            <div className="space-y-2">
              {shuffledIndices.map((idx) => {
                const done = completed.find((c) => c.id === idx);
                return (
                  <button
                    key={idx}
                    onClick={() => handleStepClick(idx)}
                    disabled={!!done}
                    className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                      done
                        ? done.correct
                          ? 'bg-green-50 border-green-300 text-green-800'
                          : 'bg-red-50 border-red-300 text-red-800'
                        : 'border-gray-200 hover:border-clinical-blue hover:bg-blue-50 cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {done ? (
                        done.correct ? (
                          <CheckCircle size={16} className="text-farma-green" />
                        ) : (
                          <XCircle size={16} className="text-alert-red" />
                        )
                      ) : (
                        <span className="w-4 h-4 rounded-full border-2 border-gray-300 inline-block" />
                      )}
                      {SVB_STEPS[idx]}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {result && (
          <div
            className={`mt-4 p-4 rounded-lg ${
              result === 'passed' ? 'alert-success' : 'alert-danger'
            }`}
          >
            <p className="font-semibold">
              {result === 'passed' ? '✅ ' + t('health.passed') : '❌ ' + t('health.failed')}
            </p>
            <button
              onClick={startEmergency}
              className="mt-2 text-sm underline"
            >
              Tornar a intentar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
