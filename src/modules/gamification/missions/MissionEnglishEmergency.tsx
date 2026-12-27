import { useTranslation } from 'react-i18next';
import { useReducer, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Languages,
  Heart,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronRight,
  ArrowRight,
  User,
} from 'lucide-react';
import { useAuthStore, useMissionStore } from '../../../app/store';
import { logAction } from '../../../lib/actionLogger';
import MissionReferences from '../MissionReferences';
import type { TrapCaseReference } from '../trapCases';

// ── Types ──
type Step = 'greeting' | 'interview' | 'svb' | 'recovery' | 'success' | 'failure';

interface ScoreBreakdown {
  greetedInEnglish: boolean;
  askedHealthInfo: boolean;
  svbCorrectOrder: boolean;
  recoveryCorrect: boolean;
}

interface State {
  step: Step;
  feedback: string | null;
  feedbackType: 'success' | 'error' | null;
  isFailed: boolean;
  score: ScoreBreakdown;
  selectedSvStep: number | null;
}

type Action =
  | { type: 'GO_TO'; step: Step }
  | { type: 'SHOW_FEEDBACK'; msg: string; isError?: boolean }
  | { type: 'SET_SCORE'; key: keyof ScoreBreakdown }
  | { type: 'SELECT_SV_STEP'; idx: number }
  | { type: 'FAIL'; msg: string }
  | { type: 'RESET' };

const initialState: State = {
  step: 'greeting',
  feedback: null,
  feedbackType: null,
  isFailed: false,
  score: {
    greetedInEnglish: false,
    askedHealthInfo: false,
    svbCorrectOrder: false,
    recoveryCorrect: false,
  },
  selectedSvStep: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'GO_TO':
      return { ...state, step: action.step, feedback: null, feedbackType: null };
    case 'SHOW_FEEDBACK':
      return { ...state, feedback: action.msg, feedbackType: action.isError ? 'error' : 'success' };
    case 'SET_SCORE':
      return { ...state, score: { ...state.score, [action.key]: true } };
    case 'SELECT_SV_STEP':
      return { ...state, selectedSvStep: action.idx };
    case 'FAIL':
      return { ...state, isFailed: true, step: 'failure', feedback: action.msg, feedbackType: 'error' };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

// ── SVB Steps (from HealthModule) ──
const SVB_STEPS = [
  'Avaluar consciència (sacsejades suaus + cridar "Are you OK?")',
  'Demanar ajuda: Trucar al 112 amb mans lliures i demanar un DEA (desfibril·lador extern automàtic)',
  'Obrir via aèria (maniobra front-mentó)',
  'Comprovar respiració (mirar, escoltar, sentir — 10 segons)',
  'Iniciar RCP (30 compressions + 2 ventilacions) o PLS si respira',
];

// ── Dialogues (in English) ──
const DIALOGUES = [
  {
    id: 'greeting' as Step,
    npcText: 'Hello! I\'m on holiday and I have a terrible headache since this morning. Do you have anything for it? I\'m staying at the hotel nearby.',
    options: [
      {
        text: 'Hello! I can help you. Let me ask you a few questions first. Do you take any medication regularly?',
        isCorrect: true,
        feedback: 'Excellent! Always ask about current medication before recommending anything, even in English. Professional communication builds trust.',
        isCriticalFail: false,
        scoreKey: 'greetedInEnglish' as keyof ScoreBreakdown,
      },
      {
        text: 'Yes, take this Paracetamol 1g. It\'s very good for headaches.',
        isCorrect: false,
        feedback: 'ERROR: You cannot dispense without asking about allergies, medication, and medical history first. Even with a simple headache!',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Sorry, I don\'t speak English. Go to a doctor.',
        isCorrect: false,
        feedback: 'ERROR: In a tourist area, pharmacy staff must be able to handle basic English consultations. It\'s part of professional competence.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
  {
    id: 'interview' as Step,
    npcText: 'Yes, I take medication for high blood pressure... Lisinopril, I think. Sometimes my heart beats very fast. No allergies that I know of.',
    options: [
      {
        text: 'Lisinopril is compatible with Paracetamol. I recommend Paracetamol 1g, one tablet every 8 hours if needed. Do not exceed 3g per day. If the pain persists more than 3 days, see a doctor.',
        isCorrect: true,
        feedback: 'Excellent! Paracetamol is safe with Lisinopril. You checked compatibility, gave clear dosing instructions, and set a safety limit.',
        isCriticalFail: false,
        scoreKey: 'askedHealthInfo' as keyof ScoreBreakdown,
      },
      {
        text: 'Take Ibuprofen 600mg, it\'s stronger and will work better.',
        isCorrect: false,
        feedback: 'ERROR: Ibuprofen (NSAID) can interact with Lisinopril (ACE inhibitor), reducing its antihypertensive effect and increasing renal risk. You must check interactions!',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Here, take this Aspirin. It\'s great for headaches and it helps your heart too.',
        isCorrect: false,
        feedback: 'ERROR: Aspirin + Lisinopril (ACE inhibitor) can reduce the antihypertensive effect and increase renal risk. Palpitations in a hypertensive patient need medical assessment — no self-medication.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
  {
    id: 'svb' as Step,
    npcText: '*The patient suddenly grabs his chest, his face turns pale, and he collapses on the floor.* He is unconscious! What do you do?',
    options: [
      {
        text: 'Start chest compressions immediately! Every second counts!',
        isCorrect: false,
        feedback: 'ERROR CRÍTIC: You must not start compressions without checking consciousness and breathing first. ABC: Airway → Breathing → Circulation. Always assess before acting!',
        isCriticalFail: true,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'First: assess consciousness (shake + shout). If no response: call 112, open airway, check breathing. THEN decide: CPR or recovery position.',
        isCorrect: true,
        feedback: 'Perfect! ERC 2025 sequence: Safety → Check responsiveness → Call 112 (speakerphone) + ask for AED → Open airway → Check breathing (10 s) → CPR 30:2 or recovery position. You know the basic life support sequence!',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Run to the back of the pharmacy to get help. Someone else can handle it.',
        isCorrect: false,
        feedback: 'ERROR CRÍTIC: Never abandon a collapsed patient! Call 112 on speakerphone and start assistance while staying with the patient.',
        isCriticalFail: true,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
];

// ── Recovery options ──
const RECOVERY_OPTIONS = [
  {
    text: 'El pacient respira però està inconscient. El poso en Posició Lateral de Seguretat (PLS) i espero l\'ambulància mentre vigilo la respiració.',
    isCorrect: true,
    feedback: 'Correcte! Si el pacient respira però està inconscient, la PLS protegeix la via aèria i evita l\'aspiració. Cal monitoritzar la respiració fins que arribi l\'ambulància.',
  },
  {
    text: 'El pacient respira. Continuo amb les compressions per precaució.',
    isCorrect: false,
    feedback: 'ERROR CRÍTIC! Un pacient que respira NO necessita RCP. Fer compressions a un cor que batega pot causar lesions greus. Si respira, posar en PLS i esperar.',
  },
  {
    text: 'Ja respira. Me\'n torno al taulell, ja es despertarà sol.',
    isCorrect: false,
    feedback: 'ERROR CRÍTIC: Un pacient inconscient mai es queda sol. Pot vomitar, aspirar o empitjorar. Cal estar vigilant fins que arribi l\'ambulància.',
  },
];

const MISSION_REFERENCES: TrapCaseReference[] = [
  {
    label: 'ERC Guidelines 2025: Adult Basic Life Support',
    organism: 'ERC',
    citation:
      'European Resuscitation Council. European Resuscitation Council Guidelines 2025: Adult Basic Life Support. Smyth MA et al. Resuscitation 2025;215(Suppl 1):110771. Secuencia: seguridad, comprobar respuesta, llamar al 112 (altavoz) y pedir un DEA, abrir la vía aérea, comprobar la respiración (10 s), RCP 30:2 o posición lateral de seguridad.',
    url: 'https://doi.org/10.1016/j.resuscitation.2025.110771',
  },
  {
    label: 'FT Lisinopril (interaccions amb AINE i AAS)',
    organism: 'AEMPS/CIMA',
    citation:
      'AEMPS-CIMA. Fichas técnicas de lisinopril: los antiinflamatorios no esteroideos y el ácido acetilsalicílico pueden reducir el efecto antihipertensivo y aumentar el riesgo renal.',
  },
];

export default function MissionEnglishEmergency() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const studentId = useAuthStore((s) => s.studentId);
  const { completeMission } = useMissionStore();

  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Dialogue choice ──
  const handleDialogueChoice = useCallback(
    async (opt: { text: string; isCorrect: boolean; feedback: string; isCriticalFail: boolean; scoreKey: keyof ScoreBreakdown | null }) => {
      if (opt.isCriticalFail) {
        dispatch({ type: 'FAIL', msg: opt.feedback });
        await logAction(studentId, 'gamification', 'mission_english_emergency', `DIÀLEG: "${opt.text}" — ERROR CRÍTIC`, true);
        return;
      }
      if (opt.scoreKey) dispatch({ type: 'SET_SCORE', key: opt.scoreKey });
      dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback, isError: !opt.isCorrect });
      await logAction(studentId, 'gamification', 'mission_english_emergency', `DIÀLEG: "${opt.text}" — ${opt.isCorrect ? 'CORRECTE' : 'ERROR'}`, !opt.isCorrect);
    },
    [studentId]
  );

  const handleAdvanceStep = useCallback((step: Step) => {
    dispatch({ type: 'GO_TO', step });
  }, []);

  // ── SVB step selection ──
  const handleSelectSvStep = useCallback(
    async (idx: number) => {
      const expectedStep = state.selectedSvStep === null ? 0 : state.selectedSvStep + 1;
      const isCorrect = idx === expectedStep;

      if (isCorrect) {
        dispatch({ type: 'SELECT_SV_STEP', idx });
        await logAction(studentId, 'gamification', 'mission_english_emergency', `SVB PAS ${idx + 1}: "${SVB_STEPS[idx]}" — CORRECTE`, false);

        if (idx === SVB_STEPS.length - 1) {
          dispatch({ type: 'SET_SCORE', key: 'svbCorrectOrder' });
          dispatch({ type: 'SHOW_FEEDBACK', msg: 'Excel·lent! Has completat el protocol SVB correctament. Ara cal decidir què fer amb el pacient.', isError: false });
        }
      } else {
        dispatch({ type: 'FAIL', msg: `Error en l'ordre SVB! Has seleccionat "${SVB_STEPS[idx]}" però el següent pas correcte era "${SVB_STEPS[expectedStep]}". L'ordre del protocol de Suport Vital Bàsic és crític per a la supervivència del pacient.` });
        await logAction(studentId, 'gamification', 'mission_english_emergency', `SVB: ERROR — seleccionat pas ${idx + 1} en lloc de ${expectedStep + 1}`, true);
      }
    },
    [studentId, state.selectedSvStep]
  );

  // ── Recovery choice ──
  const handleRecoveryChoice = useCallback(
    async (opt: { text: string; isCorrect: boolean; feedback: string }) => {
      if (opt.isCorrect) {
        dispatch({ type: 'SET_SCORE', key: 'recoveryCorrect' });
        dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback });
      } else {
        dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback, isError: true });
      }
      await logAction(studentId, 'gamification', 'mission_english_emergency', `RECUPERACIÓ: "${opt.text}" — ${opt.isCorrect ? 'CORRECTE' : 'ERROR'}`, !opt.isCorrect);
    },
    [studentId]
  );

  // ── Finish ──
  const handleFinishMission = useCallback(() => {
    completeMission('english-emergency');
    dispatch({ type: 'GO_TO', step: 'success' });
  }, [completeMission]);

  const handleRetry = () => {
    dispatch({ type: 'RESET' });
  };

  const handleBack = () => navigate('/gamification');

  // ── Computed ──
  const totalScore =
    (state.score.greetedInEnglish ? 20 : 0) +
    (state.score.askedHealthInfo ? 20 : 0) +
    (state.score.svbCorrectOrder ? 30 : 0) +
    (state.score.recoveryCorrect ? 30 : 0);

  const currentDialogue = DIALOGUES.find((d) => d.id === state.step);
  const isSvComplete = state.selectedSvStep === SVB_STEPS.length - 1;

  // ═══ SUCCESS ═══
  if (state.step === 'success') {
    const grade = totalScore >= 80 ? t('gamificationExtra.gradeExcellent') : totalScore >= 60 ? t('gamificationExtra.gradeGood') : totalScore >= 40 ? t('gamificationExtra.gradeFair') : t('gamificationExtra.gradePoor');
    return (
      <div className="p-6 max-w-lg mx-auto mt-4">
        <div className="bg-white rounded-xl border-2 border-green-300 p-8 text-center space-y-4">
          <Heart size={64} className="text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold text-green-700">{t('gamification.missionComplete')}</h2>
          <div className="text-center">
            <span className="text-5xl font-bold text-farma-green">{totalScore}</span>
            <span className="text-xl text-gray-500">/100</span>
            <p className="text-sm text-gray-500 mt-1">{grade}</p>
          </div>
          <div className="text-left space-y-2 text-sm mx-auto max-w-xs">
            <div className="flex items-center gap-2">{state.score.greetedInEnglish ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionEnglish.scoreEnglish')}</span></div>
            <div className="flex items-center gap-2">{state.score.askedHealthInfo ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionEnglish.scoreMedication')}</span></div>
            <div className="flex items-center gap-2">{state.score.svbCorrectOrder ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionEnglish.scoreSvb')}</span></div>
            <div className="flex items-center gap-2">{state.score.recoveryCorrect ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionEnglish.scoreRecovery')}</span></div>
          </div>
          <p className="text-xs text-gray-400 mt-2">{t('missionEnglish.successMessage')}</p>
          <MissionReferences references={MISSION_REFERENCES} />
          <button onClick={handleBack} className="px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark">{t('gamificationExtra.backToPanel')}</button>
        </div>
      </div>
    );
  }

  // ═══ FAILURE ═══
  if (state.step === 'failure') {
    return (
      <div className="p-6 max-w-2xl mx-auto mt-4 space-y-4">
        <div className="bg-white rounded-xl border-2 border-red-300 p-6">
          <div className="flex items-start gap-4 mb-4">
            <XCircle size={28} className="text-alert-red flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{t('gamification.missionFailed')}</h3>
              <p className="text-sm text-gray-700">{state.feedback}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handleRetry} className="flex items-center gap-2 px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"><RotateCcw size={14} /> {t('gamificationExtra.retry')}</button>
          <button onClick={handleBack} className="flex items-center gap-2 px-4 py-2 text-sm rounded-md bg-farma-green text-white hover:bg-farma-green-dark transition-colors">{t('gamificationExtra.backToMissions')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🇬🇧</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('missionEnglish.title')}</h1>
            <p className="text-sm text-gray-500">
              {state.step === 'greeting' || state.step === 'interview' ? t('missionEnglish.phaseEnglish')
                : state.step === 'svb' ? t('missionEnglish.phaseSvb')
                : state.step === 'recovery' ? t('missionEnglish.phaseRecovery') : t('missionEnglish.phaseResult')}
            </p>
          </div>
        </div>
        <button onClick={handleBack} className="text-sm px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors">{t('gamificationExtra.abandon')}</button>
      </div>

      {/* ── Score bar ── */}
      <div className="mb-6 bg-white rounded-xl border border-gray-200 p-3 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1"><Languages size={14} className="text-blue-500" /> {t('missionEnglish.skillTag')}</span>
        <span className="font-bold">{totalScore}/100</span>
      </div>

      {/* ═══════════════════════════════════════
          DIALOGUE: greeting / interview / svb
         ═══════════════════════════════════════ */}
      {currentDialogue && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 mb-6 overflow-hidden border-l-red-500">
          <div className="flex items-center gap-4 p-5 border-b border-gray-100 bg-gray-50">
            <div className="p-3 bg-red-100 rounded-full">
              <User size={24} className="text-red-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{t('missionEnglish.patientName')}</h3>
              <p className="text-xs text-gray-500">
                {currentDialogue.id === 'greeting' ? t('missionEnglish.subtitleComplaint')
                  : currentDialogue.id === 'interview' ? t('missionEnglish.subtitleHistory')
                  : t('missionEnglish.subtitleCollapse')}
              </p>
            </div>
          </div>
          <div className="p-5">
            <div className="bg-slate-100 p-4 rounded-lg rounded-tl-none mb-4 max-w-2xl">
              <p className="text-gray-800">{currentDialogue.npcText}</p>
            </div>

            {/* Feedback + Continue */}
            {state.feedback && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border text-sm ${state.feedbackType === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                  <div className="flex items-start gap-2">
                    {state.feedbackType === 'error' ? <XCircle size={18} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />}
                    <span>{state.feedback}</span>
                  </div>
                </div>
                <button onClick={() => {
                  const nextMap: Record<Step, Step> = {
                    greeting: 'interview',
                    interview: 'svb',
                    svb: 'recovery',
                    recovery: 'success',
                    success: 'success',
                    failure: 'failure',
                  };
                  handleAdvanceStep(nextMap[state.step]);
                }}
                  className="flex items-center gap-2 px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                  {t('gamificationExtra.continue')} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* Options */}
            {!state.feedback && (
              <div className="space-y-3">
                {currentDialogue.options.map((opt, i) => (
                  <button key={i} onClick={() => {
                    handleDialogueChoice(opt);
                  }}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-red-400 hover:bg-red-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-red-400 flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-red-500" />
                      </span>
                      <span className="text-sm text-gray-800">{opt.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          SVB SEQUENCE (after svb dialogue answered correctly)
         ═══════════════════════════════════════ */}
      {state.step === 'svb' && state.feedback && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 border-red-300 p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Heart size={20} className="text-red-500" />
            <h2 className="font-semibold text-gray-900">{t('missionEnglish.svbOrder')}</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            {t('missionEnglish.svbInstruction')}
            {state.selectedSvStep !== null && !isSvComplete && (
              <span className="ml-2 font-medium">
                {t('missionEnglish.currentStep')} <span className="text-red-600">#{state.selectedSvStep + 2}</span> {t('missionEnglish.ofTotal', { total: SVB_STEPS.length })}
              </span>
            )}
          </p>

          {state.feedback && isSvComplete && (
            <div className="space-y-4 mb-4">
              <div className="p-4 rounded-lg border text-sm bg-green-50 border-green-200 text-green-700">
                <div className="flex items-start gap-2">
                  <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>{state.feedback}</span>
                </div>
              </div>
              <button onClick={() => handleAdvanceStep('recovery')}
                className="flex items-center gap-2 px-8 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                {t('missionEnglish.continueReanimation')} <ArrowRight size={16} />
              </button>
            </div>
          )}

          {!isSvComplete && (
            <div className="space-y-2">
              {SVB_STEPS.filter((_, i) => {
                return state.selectedSvStep === null ? true : i > state.selectedSvStep;
              }).map((step) => {
                const actualIdx = SVB_STEPS.indexOf(step);
                return (
                  <button
                    key={actualIdx}
                    onClick={() => handleSelectSvStep(actualIdx)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-red-400 hover:bg-red-50 transition-colors group"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-red-400 flex-shrink-0 flex items-center justify-center">
                        <span className="text-xs text-gray-400">{actualIdx + 1}?</span>
                      </span>
                      <span className="text-sm text-gray-800">{step}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Progress */}
          {!isSvComplete && (
            <div className="mt-4">
              <div className="flex gap-1">
                {SVB_STEPS.map((_, i) => (
                  <div key={i} className={`h-2 flex-1 rounded-full ${state.selectedSvStep !== null && i <= state.selectedSvStep ? 'bg-red-500' : 'bg-gray-200'}`} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════
          RECOVERY
         ═══════════════════════════════════════ */}
      {state.step === 'recovery' && !state.isFailed && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-white rounded-xl border-2 border-blue-300 p-6">
            <div className="flex items-start gap-3 mb-4">
              <Heart size={24} className="text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{t('missionEnglish.recoveryTitle')}</h3>
                <p className="text-sm text-gray-600">
                  {t('missionEnglish.recoveryText')}
                </p>
              </div>
            </div>

            {state.feedback && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border text-sm ${state.feedbackType === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                  <div className="flex items-start gap-2">
                    {state.feedbackType === 'error' ? <XCircle size={18} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />}
                    <span>{state.feedback}</span>
                  </div>
                </div>
                {state.feedbackType !== 'error' && (
                  <button onClick={handleFinishMission}
                    className="flex items-center gap-2 px-8 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                    {t('gamificationExtra.finishMission')} <ArrowRight size={16} />
                  </button>
                )}
                {state.feedbackType === 'error' && (
                  <button onClick={handleRetry}
                    className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors">
                    <RotateCcw size={14} /> {t('gamificationExtra.retry')}
                  </button>
                )}
              </div>
            )}

            {!state.feedback && (
              <div className="space-y-3">
                {RECOVERY_OPTIONS.map((opt, i) => (
                  <button key={i} onClick={() => handleRecoveryChoice(opt)}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-blue-400 flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-blue-500" />
                      </span>
                      <span className="text-sm text-gray-800">{opt.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}