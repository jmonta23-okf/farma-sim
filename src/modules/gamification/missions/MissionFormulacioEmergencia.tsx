import { useTranslation } from 'react-i18next';
import { useReducer, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronRight,
  Star,
  ArrowRight,
  ClipboardList,
} from 'lucide-react';
import { useAuthStore, useMissionStore } from '../../../app/store';
import { logAction } from '../../../lib/actionLogger';
import MissionReferences from '../MissionReferences';
import type { TrapCaseReference } from '../trapCases';

// ── Types ──
type Step = 'greeting' | 'formula-prep' | 'calculate' | 'validate' | 'success' | 'failure';

interface ScoreBreakdown {
  selectedIngredients: boolean;
  calculatedCorrectly: boolean;
  validatedPNT: boolean;
}

interface State {
  step: Step;
  feedback: string | null;
  feedbackType: 'success' | 'error' | null;
  isFailed: boolean;
  score: ScoreBreakdown;
  selectedStep: number | null;
}

type Action =
  | { type: 'GO_TO'; step: Step }
  | { type: 'SHOW_FEEDBACK'; msg: string; isError?: boolean }
  | { type: 'SET_SCORE'; key: keyof ScoreBreakdown }
  | { type: 'SELECT_STEP'; idx: number }
  | { type: 'FAIL'; msg: string }
  | { type: 'RESET' };

const initialState: State = {
  step: 'greeting',
  feedback: null,
  feedbackType: null,
  isFailed: false,
  score: {
    selectedIngredients: false,
    calculatedCorrectly: false,
    validatedPNT: false,
  },
  selectedStep: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'GO_TO':
      return { ...state, step: action.step, feedback: null, feedbackType: null };
    case 'SHOW_FEEDBACK':
      return { ...state, feedback: action.msg, feedbackType: action.isError ? 'error' : 'success' };
    case 'SET_SCORE':
      return { ...state, score: { ...state.score, [action.key]: true } };
    case 'SELECT_STEP':
      return { ...state, selectedStep: action.idx };
    case 'FAIL':
      return { ...state, isFailed: true, step: 'failure', feedback: action.msg, feedbackType: 'error' };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

// ── Dialogues ──
const DIALOGUES = [
  {
    id: 'greeting' as Step,
    npcText: 'Bon dia! Sóc el Dr. Martínez de l\'ambulatori. Tinc un pacient amb una dermatitis aguda que necessita una pomada magistral d\'àcid azelaic al 15% + àcid salicílic al 5% en base cremosa. La pots preparar urgent? El pacient l\'espera.',
    options: [
      {
        text: 'Sí, ara mateix la preparo. Busco els ingredients i preparo el material.',
        isCorrect: true,
        feedback: 'Correcte! Abans de començar, cal revisar la fórmula, verificar els ingredients disponibles i preparar l\'àrea de treball seguint el PNT.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Ho sento, ara no tinc temps. Digui-li al pacient que torni demà.',
        isCorrect: false,
        feedback: 'ERROR: La farmàcia elabora fórmules magistrals si disposa dels mitjans necessaris (art. 42.2 del RDL 1/2015); altrament, pot encarregar-les excepcionalment a una farmàcia elaboradora autoritzada.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
  {
    id: 'formula-prep' as Step,
    npcText: 'Perfecte! La recepta diu: "Àcid azelaic 15 % + àcid salicílic 5 % en crema base de Beeler csp 100 g" — recorda que csp vol dir «quantitat suficient per a». Quins ingredients necessites?',
    options: [
      {
        text: 'Àcid azelaic + Àcid salicílic + Crema base de Beeler (FN/2003/EX/002) + Espàtula + Morter.',
        isCorrect: true,
        feedback: 'Correcte! Els ingredients actius són àcid azelaic i àcid salicílic, el vehicle és la crema base de Beeler (base O/A no iònica equivalent del Formulario Nacional, FN/2003/EX/002) i l\'utillatge inclou morter i espàtula per homogeneïtzar. csp = «quantitat suficient per a».',
        isCriticalFail: false,
        scoreKey: 'selectedIngredients' as keyof ScoreBreakdown,
      },
      {
        text: 'Només àcid azelaic i base cremosa. L\'àcid salicílic no cal.',
        isCorrect: false,
        feedback: 'ERROR: La recepta indica DOS principis actius: àcid azelaic (15%) i àcid salicílic (5%). Ometre\'n un altera l\'eficàcia del tractament.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Àcid azelaic + Àcid salicílic + Aigua destil·lada. Ells mateixos es barregen.',
        isCorrect: false,
        feedback: 'ERROR: Cal una base cremosa (vehicle) per incorporar els principis actius. Aigua destil·lada no és un vehicle adequat per a una pomada dèrmica.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
  {
    id: 'calculate' as Step,
    npcText: 'Quant de cada ingredient necessites per a 100 g de pomada al 15 % d\'àcid azelaic i 5 % d\'àcid salicílic?',
    options: [
      {
        text: 'Àcid azelaic 15 g + Àcid salicílic 5 g + Crema base de Beeler csp 100 g (80 g de base)',
        isCorrect: true,
        feedback: 'Correcte! 15 g + 5 g = 20 g de principis actius, per tant 100 g - 20 g = 80 g de crema base de Beeler. La fórmula quadra.',
        isCriticalFail: false,
        scoreKey: 'calculatedCorrectly' as keyof ScoreBreakdown,
      },
      {
        text: 'Àcid azelaic 15 g + Àcid salicílic 5 g + Crema base de Beeler 100 g (total 120 g)',
        isCorrect: false,
        feedback: 'ERROR: Si poses 100 g de base + 20 g de principis actius, el total seria 120 g. La fórmula diu "csp 100 g" (quantitat suficient per a): la base és la quantitat suficient per arribar a 100 g, no 100 g extra.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Àcid azelaic 15 g + Àcid salicílic 10 g + Crema base de Beeler 75 g',
        isCorrect: false,
        feedback: 'ERROR: L\'àcid salicílic és al 5 %, no al 10 %. Per a 100 g necessites 5 g d\'àcid salicílic, no 10 g.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
];

// ── PNT validation ──
const PNT_STEPS = [
  { id: 1, label: 'Verificar la recepta, rentar-se les mans i posar-se EPI (bata i guants); netejar i desinfectar l\'àrea de treball', order: 1 },
  { id: 2, label: 'Pesar els ingredients amb la balança de precisió (doble verificació de la pesada)', order: 2 },
  { id: 3, label: 'Incorporar els principis actius al vehicle progressivament', order: 3 },
  { id: 4, label: 'Homogeneïtzar la mescla al morter fins a obtenir textura uniforme', order: 4 },
  { id: 5, label: 'Envasar, etiquetar, registrar la preparació (data, lot, caducitat) i signar com a farmacèutic responsable; conservar la documentació ≥ 1 any després de la caducitat (RD 175/2001)', order: 5 },
];

const MISSION_REFERENCES: TrapCaseReference[] = [
  {
    label: 'RD 175/2001 (fórmules magistrals i preparats oficinals)',
    organism: 'BOE',
    citation:
      'Real Decreto 175/2001, de 23 de febrero, por el que se aprueban las normas de correcta elaboración y control de calidad de fórmulas magistrales y preparados oficinales (BOE-A-2001-5185): conservación de la documentación durante al menos un año después de la caducidad.',
    url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2001-5185',
  },
  {
    label: 'RDL 1/2015, art. 42.2 (elaboració de fórmules magistrals)',
    organism: 'BOE',
    citation:
      'Real Decreto Legislativo 1/2015, de 24 de julio (BOE-A-2015-8343), art. 42.2: la farmacia elabora fórmulas magistrales si dispone de los medios necesarios; en caso contrario puede encargarlas excepcionalmente a otra farmacia autorizada.',
    url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2015-8343',
  },
  {
    label: 'Formulario Nacional: crema base de Beeler (FN/2003/EX/002)',
    organism: 'AEMPS/CIMA',
    citation:
      'Agencia Española de Medicamentos y Productos Sanitarios. Formulario Nacional: crema base de Beeler (FN/2003/EX/002), base O/A no iónica utilizada como vehículo en preparados semisólidos.',
  },
];

export default function MissionFormulacioEmergencia() {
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
        await logAction(studentId, 'gamification', 'mission_formulacio_emergencia', `DIÀLEG: "${opt.text}" — ERROR CRÍTIC`, true);
        return;
      }
      if (opt.scoreKey) dispatch({ type: 'SET_SCORE', key: opt.scoreKey });
      dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback, isError: !opt.isCorrect });
      await logAction(studentId, 'gamification', 'mission_formulacio_emergencia', `DIÀLEG: "${opt.text}" — ${opt.isCorrect ? 'CORRECTE' : 'ERROR'}`, !opt.isCorrect);
    },
    [studentId]
  );

  const handleAdvanceStep = useCallback((step: Step) => {
    dispatch({ type: 'GO_TO', step });
  }, []);

  // ── PNT step validation ──
  const handleSelectStep = useCallback(
    async (idx: number) => {
      const expectedStep = state.selectedStep === null ? 0 : state.selectedStep + 1;
      const isCorrect = idx === expectedStep;

      if (isCorrect) {
        dispatch({ type: 'SELECT_STEP', idx });
        await logAction(studentId, 'gamification', 'mission_formulacio_emergencia', `PNT PAS ${idx + 1}: "${PNT_STEPS[idx].label}" — CORRECTE`, false);

        if (idx === PNT_STEPS.length - 1) {
          dispatch({ type: 'SET_SCORE', key: 'validatedPNT' });
          dispatch({ type: 'SHOW_FEEDBACK', msg: 'Excel·lent! Tots els passos del PNT en l\'ordre correcte. La fórmula magistral està llesta per dispensar.', isError: false });
        }
      } else {
        dispatch({ type: 'FAIL', msg: `Error en l'ordre del PNT! Has seleccionat "${PNT_STEPS[idx].label}" però tocava "${PNT_STEPS[expectedStep].label}". Els passos del PNT tenen un ordre lògic que no es pot alterar.` });
        await logAction(studentId, 'gamification', 'mission_formulacio_emergencia', `PNT PAS: ERROR — seleccionat pas ${idx + 1} en lloc de ${expectedStep + 1}`, true);
      }
    },
    [studentId, state.selectedStep]
  );

  // ── Finish ──
  const handleFinishMission = useCallback(() => {
    completeMission('emergency-formula');
    dispatch({ type: 'GO_TO', step: 'success' });
  }, [completeMission]);

  const handleRetry = () => {
    dispatch({ type: 'RESET' });
  };

  const handleBack = () => navigate('/gamification');

  // ── Computed ──
  const totalScore =
    (state.score.selectedIngredients ? 25 : 0) +
    (state.score.calculatedCorrectly ? 25 : 0) +
    (state.score.validatedPNT ? 50 : 0);

  const currentDialogue = DIALOGUES.find((d) => d.id === state.step);
  const isPntComplete = state.selectedStep === PNT_STEPS.length - 1;

  // ═══ SUCCESS ═══
  if (state.step === 'success') {
    const grade = totalScore >= 80 ? t('gamificationExtra.gradeExcellent') : totalScore >= 60 ? t('gamificationExtra.gradeGood') : totalScore >= 40 ? t('gamificationExtra.gradeFair') : t('gamificationExtra.gradePoor');
    return (
      <div className="p-6 max-w-lg mx-auto mt-4">
        <div className="bg-white rounded-xl border-2 border-green-300 p-8 text-center space-y-4">
          <CheckCircle size={64} className="text-farma-green mx-auto" />
          <h2 className="text-2xl font-bold text-green-700">{t('gamification.missionComplete')}</h2>
          <div className="text-center">
            <span className="text-5xl font-bold text-farma-green">{totalScore}</span>
            <span className="text-xl text-gray-500">/100</span>
            <p className="text-sm text-gray-500 mt-1">{grade}</p>
          </div>
          <div className="text-left space-y-2 text-sm mx-auto max-w-xs">
            <div className="flex items-center gap-2">{state.score.selectedIngredients ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionFormulacio.scoreIngredients')}</span></div>
            <div className="flex items-center gap-2">{state.score.calculatedCorrectly ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionFormulacio.scoreWeights')}</span></div>
            <div className="flex items-center gap-2">{state.score.validatedPNT ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionFormulacio.scoreValidation')}</span></div>
          </div>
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
          <span className="text-2xl">🧪</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('missionFormulacio.title')}</h1>
            <p className="text-sm text-gray-500">
              {state.step === 'greeting' || state.step === 'formula-prep' ? t('missionFormulacio.phasePrep')
                : state.step === 'calculate' ? t('missionFormulacio.phaseCalc')
                : state.step === 'validate' ? t('missionFormulacio.phaseValidate') : t('missionFormulacio.phaseResult')}
            </p>
          </div>
        </div>
        <button onClick={handleBack} className="text-sm px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors">{t('gamificationExtra.abandon')}</button>
      </div>

      {/* ── Score bar ── */}
      <div className="mb-6 bg-white rounded-xl border border-gray-200 p-3 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1"><Star size={14} className="text-yellow-500" /> {t('gamification.score')}</span>
        <span className="font-bold">{totalScore}/100</span>
      </div>

      {/* ═══════════════════════════════════════
          DIALOGUE: greeting / formula-prep / calculate
         ═══════════════════════════════════════ */}
      {currentDialogue && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 mb-6 overflow-hidden border-l-purple-500">
          <div className="flex items-center gap-4 p-5 border-b border-gray-100 bg-gray-50">
            <div className="p-3 bg-purple-100 rounded-full">
              <FlaskConical size={24} className="text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{t('missionFormulacio.doctorLabel')}</h3>
              <p className="text-xs text-gray-500">{t('missionFormulacio.doctorSubtitle')}</p>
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
                  const nextMap: Record<Step, Step> = { greeting: 'formula-prep', 'formula-prep': 'calculate', calculate: 'validate', validate: 'success', success: 'success', failure: 'failure' };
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
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-purple-400 flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-purple-500" />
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
          PNT VALIDATION: validate
         ═══════════════════════════════════════ */}
      {state.step === 'validate' && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 border-purple-300 p-5">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList size={20} className="text-purple-600" />
            <h2 className="font-semibold text-gray-900">{t('missionFormulacio.validationOrder')}</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            {t('missionFormulacio.pntInstruction')}
            {state.selectedStep !== null && !isPntComplete && (
              <span className="ml-2 font-medium">
                {t('missionEnglish.currentStep')} <span className="text-purple-600">#{state.selectedStep + 2}</span> {t('missionEnglish.ofTotal', { total: PNT_STEPS.length })}
              </span>
            )}
          </p>

          {state.feedback && isPntComplete && (
            <div className="space-y-4 mb-4">
              <div className="p-4 rounded-lg border text-sm bg-green-50 border-green-200 text-green-700">
                <div className="flex items-start gap-2">
                  <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>{state.feedback}</span>
                </div>
              </div>
              <button onClick={handleFinishMission}
                className="flex items-center gap-2 px-8 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                {t('gamificationExtra.finishMission')} <ArrowRight size={16} />
              </button>
            </div>
          )}

          {!isPntComplete && (
            <div className="space-y-2">
              {PNT_STEPS.filter((step) => {
                // Show only unselected steps
                return state.selectedStep === null ? true : step.order > state.selectedStep + 1;
              }).map((step) => (
                <button
                  key={step.id}
                  onClick={() => handleSelectStep(step.order - 1)}
                  className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-purple-400 flex-shrink-0 flex items-center justify-center">
                      {state.selectedStep !== null && <span className="text-xs text-gray-400">?</span>}
                    </span>
                    <span className="text-sm text-gray-800">{step.label}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Progress indicator */}
          {!isPntComplete && (
            <div className="mt-4">
              <div className="flex gap-1">
                {PNT_STEPS.map((_, i) => (
                  <div key={i} className={`h-2 flex-1 rounded-full ${state.selectedStep !== null && i <= state.selectedStep ? 'bg-purple-500' : 'bg-gray-200'}`} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}