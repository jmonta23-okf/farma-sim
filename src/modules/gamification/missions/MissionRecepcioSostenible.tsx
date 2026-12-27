import { useTranslation } from 'react-i18next';
import { useReducer, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronRight,
  Star,
  ArrowRight,
  Recycle,
} from 'lucide-react';
import { useAuthStore, useMissionStore } from '../../../app/store';
import { logAction } from '../../../lib/actionLogger';
import MissionReferences from '../MissionReferences';
import type { TrapCaseReference } from '../trapCases';

// ── Types ──
type Step = 'greeting' | 'receiving' | 'damage' | 'sigre' | 'success' | 'failure';

interface ScoreBreakdown {
  checkedInvoice: boolean;
  rejectedBroken: boolean;
  registeredNarcotic: boolean;
  classifiedSigre: boolean;
}

interface State {
  step: Step;
  feedback: string | null;
  feedbackType: 'success' | 'error' | null;
  sigreAnswers: boolean[];
  complete: boolean;
  isFailed: boolean;
  score: ScoreBreakdown;
}

interface DialogueOption {
  text: string;
  isCorrect: boolean;
  feedback: string;
  isCriticalFail: boolean;
  scoreKey: keyof ScoreBreakdown | null;
}

type Action =
  | { type: 'GO_TO'; step: Step }
  | { type: 'SHOW_FEEDBACK'; msg: string; isError?: boolean }
  | { type: 'CLEAR_FEEDBACK' }
  | { type: 'SET_SCORE'; key: keyof ScoreBreakdown }
  | { type: 'SET_SIGRE_ANSWER'; idx: number; correct: boolean }
  | { type: 'FAIL'; msg: string }
  | { type: 'RESET' };

const initialState: State = {
  step: 'greeting',
  feedback: null,
  feedbackType: null,
  sigreAnswers: [],
  complete: false,
  isFailed: false,
  score: {
    checkedInvoice: false,
    rejectedBroken: false,
    registeredNarcotic: false,
    classifiedSigre: false,
  },
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'GO_TO':
      return { ...state, step: action.step, feedback: null, feedbackType: null };
    case 'SHOW_FEEDBACK':
      return { ...state, feedback: action.msg, feedbackType: action.isError ? 'error' : 'success' };
    case 'CLEAR_FEEDBACK':
      return { ...state, feedback: null, feedbackType: null };
    case 'SET_SCORE':
      return { ...state, score: { ...state.score, [action.key]: true } };
    case 'SET_SIGRE_ANSWER': {
      const answers = [...state.sigreAnswers];
      answers[action.idx] = action.correct;
      return { ...state, sigreAnswers: answers };
    }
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
    npcText: 'Bon dia! Sóc el transportista de la distribuïdora. Porto la comanda de medicaments i material. Aquí té l\'albarà.',
    options: [
      {
        text: 'Perfecte, deixi-ho tot al magatzem, ja ho revisaré després.',
        isCorrect: false,
        feedback: 'ERROR: Mai acceptar una comanda sense revisar l\'albarà primer. Cal verificar quantitats, caducitats i integritat dels envasos.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'Gràcies! Primer revisaré l\'albarà i comprovaré la comanda abans de signar. Em pot deixar la documentació?',
        isCorrect: true,
        feedback: 'Correcte! Sempre s\'ha de verificar l\'albarà i la mercaderia abans d\'acceptar la comanda.',
        isCriticalFail: false,
        scoreKey: 'checkedInvoice' as keyof ScoreBreakdown,
      },
    ],
  },
  {
    id: 'receiving' as Step,
    npcText: 'Aquí té la comanda: 3 capses de Paracetamol 1 g, 2 pots de crema dermatològica, 1 ampolla de Xarop per a la tos i 1 estoig de Morfina 10 mg (estupefaent).',
    options: [
      {
        text: 'Agafo l\'ampolla de xarop i veig que l\'envàs està trencat i ha perdut part del contingut. Signo l\'albarà i ho llenço al SIGRE.',
        isCorrect: false,
        feedback: 'ERROR: Si l\'envàs està trencat, cal rebutjar la peça i fer constar la incidència a l\'albarà. No es pot signar conforme tot és correcte.',
        isCriticalFail: false,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'L\'ampolla de xarop ha arribat amb l\'envàs trencat. La rebutjo i faig constar la incidència a l\'albarà. La resta ho accepto.',
        isCorrect: true,
        feedback: 'Correcte! Cal rebutjar el producte danyat, fer constar-ho a l\'albarà i demanar-ne un de reposició al proveïdor.',
        isCriticalFail: false,
        scoreKey: 'rejectedBroken' as keyof ScoreBreakdown,
      },
      {
        text: 'L\'envàs està una mica trencat però el contingut sembla intacte. L\'accepto igual, total és per a ús intern de la farmàcia.',
        isCorrect: false,
        feedback: 'ERROR CRÍTIC: Un envàs trencat pot contaminar el contingut. No es pot acceptar mai un producte danyat, encara que sembli intacte.',
        isCriticalFail: true,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
  {
    id: 'damage' as Step,
    npcText: 'A la comanda hi ha Morfina 10 mg, que és un estupefaent. Què faig?',
    options: [
      {
        text: 'El poso directament al magatzem amb la resta de medicaments.',
        isCorrect: false,
        feedback: 'ERROR CRÍTIC: Els estupefaents no es poden barrejar amb la resta de medicaments. Cal registrar-los al Llibre Oficial d\'Estupefaents i guardar-los en un armari de seguretat o caixa forta tancats amb clau, sota responsabilitat del farmacèutic.',
        isCriticalFail: true,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
      {
        text: 'El registre al Llibre d\'Estupefaents (data, lot, quantitat, proveïdor) i el guardo en un armari de seguretat o caixa forta tancats amb clau, sota responsabilitat del farmacèutic, separat de la resta.',
        isCorrect: true,
        feedback: 'Correcte! Els estupefaents requereixen registre al llibre oficial, custòdia separada en un armari de seguretat o caixa forta tancats amb clau, sota responsabilitat del farmacèutic, i control d\'inventari periòdic.',
        isCriticalFail: false,
        scoreKey: 'registeredNarcotic' as keyof ScoreBreakdown,
      },
      {
        text: 'Deixo la Morfina al taulell per tenir-la a mà per si ve una recepta urgent.',
        isCorrect: false,
        feedback: 'ERROR: Un estupefaent no pot quedar desatès al taulell. Cal registrar-lo i guardar-lo immediatament en un armari de seguretat o caixa forta tancats amb clau, sota responsabilitat del farmacèutic.',
        isCriticalFail: true,
        scoreKey: null as keyof ScoreBreakdown | null,
      },
    ],
  },
];

// ── SIGRE classification questions ──
interface SigreQuestion {
  question: string;
  options: { text: string; isCorrect: boolean; feedback: string }[];
}

const SIGRE_QUESTIONS: SigreQuestion[] = [
  {
    question: 'Un blíster buit de Paracetamol sense restes de medicament, a quin contenidor va?',
    options: [
      { text: 'SIGRE Blanc (envasos buits sense restes)', isCorrect: true, feedback: 'Correcte! Els envasos buits de plàstic o vidre van al SIGRE Blanc.' },
      { text: 'SIGRE Groc (restes de medicament)', isCorrect: false, feedback: 'Incorrecte. Un blíster buit no té restes de medicament, va al blanc.' },
      { text: 'Rebuig (paper/cartró)', isCorrect: false, feedback: 'Incorrecte. És un envàs farmacèutic, no paper/cartró.' },
    ],
  },
  {
    question: 'Una xeringa o agulla solta usada (no una ploma ni una xeringa precarregada d\'insulina), on es llença?',
    options: [
      { text: 'SIGRE Blanc (envasos buits)', isCorrect: false, feedback: 'Incorrecte. Material punxant no va al SIGRE blanc.' },
      { text: 'Contenidor Especial (punxants, residus perillosos)', isCorrect: true, feedback: 'Correcte! Les xeringues i agulles soltes usades van al contenidor especial per a residus punxants. Excepció: les plomes o xeringues precarregades d\'insulina amb agulla inseparable i protector es poden dipositar al Punt SIGRE.' },
      { text: 'SIGRE Groc (medicaments caducats)', isCorrect: false, feedback: 'Incorrecte. Una xeringa no és un medicament.' },
    ],
  },
  {
    question: 'Un pegat de Fentanil usat (estupefaent), quina és la gestió correcta?',
    options: [
      { text: 'A la paperera normal, ja està usat.', isCorrect: false, feedback: 'ERROR CRÍTIC: Un pegat de Fentanil usat encara conté principi actiu. No es pot llençar a la paperera normal.' },
      { text: 'SIGRE Groc (medicament amb restes)', isCorrect: true, feedback: 'Correcte! Tot medicament amb restes, inclòs els pegats de fentanil usats, va al Punt SIGRE. Seguiu la instrucció oficial (CIMA): doblegueu el pegat fermament per la meitat enganxant les cares adhesives, introduïu-lo al sobre original fora de l\'abast d\'infants i dipositeu-lo al Punt SIGRE.' },
      { text: 'SIGRE Blanc (envasos buits)', isCorrect: false, feedback: 'Incorrecte. El pegat conté restes de fentanil, no va al blanc.' },
    ],
  },
];

const MISSION_REFERENCES: TrapCaseReference[] = [
  {
    label: 'Punt SIGRE — recollida d\'envasos i restes de medicaments',
    organism: 'SIGRE',
    citation:
      'SIGRE Medicamento y Medio Ambiente. Punto SIGRE: todos los envases de medicamentos y las restas se depositan en el mismo punto, nunca en la basura doméstica.',
    url: 'https://www.sigre.es/',
  },
  {
    label: 'Fentanilo Matrix 25 µg/h pegats transdèrmics (CIMA)',
    organism: 'AEMPS/CIMA',
    citation:
      'AEMPS-CIMA. Ficha técnica Fentanilo Matrix 25 µg/h parches transdérmicos: eliminación de los parches usados (doblar firmemente por la mitad adhiriendo las caras adhesivas, introducir en el sobre original fuera del alcance de los niños y depositar en el punto SIGRE).',
  },
  {
    label: 'RD 1675/2012 (recepta oficial d\'estupefaents)',
    organism: 'BOE',
    citation:
      'Real Decreto 1675/2012, de 14 de diciembre, por el que se regulan las recetas oficiales y los requisitos especiales de prescripción y dispensación de estupefacientes (BOE-A-2012-15711).',
    url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2012-15711',
  },
  {
    label: 'Buenas Prácticas en Farmacia Comunitaria (CGCOF)',
    organism: 'CGCOF',
    citation:
      'Consejo General de Colegios Oficiales de Farmacéuticos. Buenas Prácticas en Farmacia Comunitaria en España: custodia de estupefacientes en armario de seguridad o caja fuerte cerrados con llave, bajo responsabilidad del farmacéutico.',
  },
];

export default function MissionRecepcioSostenible() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const studentId = useAuthStore((s) => s.studentId);
  const { completeMission } = useMissionStore();

  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Dialogue choice handler ──
  const handleDialogueChoice = useCallback(
    async (opt: DialogueOption) => {
      if (opt.isCriticalFail) {
        dispatch({ type: 'FAIL', msg: opt.feedback });
        await logAction(studentId, 'gamification', 'mission_recepcio_sostenible', `DIÀLEG: "${opt.text}" — ERROR CRÍTIC`, true);
        return;
      }
      if (opt.scoreKey) dispatch({ type: 'SET_SCORE', key: opt.scoreKey });
      dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback });
      await logAction(studentId, 'gamification', 'mission_recepcio_sostenible', `DIÀLEG: "${opt.text}" — ${opt.isCorrect ? 'CORRECTE' : 'ERROR'}`, !opt.isCorrect);
    },
    [studentId]
  );

  const handleAdvanceStep = useCallback((step: Step) => {
    dispatch({ type: 'GO_TO', step });
  }, []);

  // ── SIGRE answer handler ──
  const handleSigreAnswer = useCallback(
    async (qIdx: number, opt: { text: string; isCorrect: boolean; feedback: string }) => {
      dispatch({ type: 'SET_SIGRE_ANSWER', idx: qIdx, correct: opt.isCorrect });
      dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback, isError: !opt.isCorrect });
      await logAction(studentId, 'gamification', 'mission_recepcio_sostenible', `SIGRE #${qIdx + 1}: "${opt.text}" — ${opt.isCorrect ? 'CORRECTE' : 'ERROR'}`, !opt.isCorrect);
    },
    [studentId]
  );

  // ── Check SIGRE completion ──
  const handleFinishSigre = useCallback(() => {
    const correctCount = state.sigreAnswers.filter(Boolean).length;
    if (correctCount >= 2) {
      dispatch({ type: 'SET_SCORE', key: 'classifiedSigre' });
    }
    completeMission('sustainable-reception');
    dispatch({ type: 'GO_TO', step: 'success' });
  }, [completeMission, state.sigreAnswers]);

  // ── Retry ──
  const handleRetry = () => {
    dispatch({ type: 'RESET' });
  };

  const handleBack = () => navigate('/gamification');

  // ── Computed ──
  const totalScore =
    (state.score.checkedInvoice ? 25 : 0) +
    (state.score.rejectedBroken ? 25 : 0) +
    (state.score.registeredNarcotic ? 25 : 0) +
    (state.score.classifiedSigre ? 25 : 0);

  const sigreCompletedCount = state.sigreAnswers.length;

  const currentDialogue = DIALOGUES.find((d) => d.id === state.step);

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
            <div className="flex items-center gap-2">{state.score.checkedInvoice ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionRecepcio.scoreInvoice')}</span></div>
            <div className="flex items-center gap-2">{state.score.rejectedBroken ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionRecepcio.scoreBroken')}</span></div>
            <div className="flex items-center gap-2">{state.score.registeredNarcotic ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionRecepcio.scoreNarcotic')}</span></div>
            <div className="flex items-center gap-2">{state.score.classifiedSigre ? <CheckCircle size={16} className="text-green-600" /> : <XCircle size={16} className="text-red-500" />}<span>{t('missionRecepcio.scoreSigre')}</span></div>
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
          <span className="text-2xl">♻️</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('missionRecepcio.title')}</h1>
            <p className="text-sm text-gray-500">
              {state.step === 'greeting' || state.step === 'receiving' ? t('missionRecepcio.phaseOrder')
                : state.step === 'damage' ? t('missionRecepcio.phaseNarcotic')
                : state.step === 'sigre' ? t('missionRecepcio.phaseSigre') : t('missionRecepcio.phaseResult')}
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
          DIALOGUE: greeting / receiving / damage
         ═══════════════════════════════════════ */}
      {currentDialogue && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 mb-6 overflow-hidden border-l-farma-green">
          <div className="flex items-center gap-4 p-5 border-b border-gray-100 bg-gray-50">
            <div className="p-3 bg-green-100 rounded-full">
              <Package size={24} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{t('missionRecepcio.carrierLabel')}</h3>
              <p className="text-xs text-gray-500">{t('missionRecepcio.weeklyOrder')}{currentDialogue.id === 'greeting' ? t('missionRecepcio.statusPending') : currentDialogue.id === 'receiving' ? t('missionRecepcio.statusReview') : t('missionRecepcio.statusNarcotic')}</p>
            </div>
          </div>
          <div className="p-5">
            <div className="bg-slate-100 p-4 rounded-lg rounded-tl-none mb-4 max-w-2xl">
              <p className="text-gray-800">{currentDialogue.npcText}</p>
            </div>

            {/* Feedback + Continue button */}
            {state.feedback && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border text-sm ${state.feedbackType === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                  <div className="flex items-start gap-2">
                    {state.feedbackType === 'error' ? <XCircle size={18} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />}
                    <span>{state.feedback}</span>
                  </div>
                </div>
                <button onClick={() => {
                  const nextMap: Record<Step, Step> = { greeting: 'receiving', receiving: 'damage', damage: 'sigre', sigre: 'success', success: 'success', failure: 'failure' };
                  handleAdvanceStep(nextMap[state.step]);
                }}
                  className="flex items-center gap-2 px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                  {t('gamificationExtra.continue')} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* Options (hidden after selection) */}
            {!state.feedback && (
              <div className="space-y-3">
                {currentDialogue.options.map((opt, i) => (
                  <button key={i} onClick={() => {
                    handleDialogueChoice(opt);
                  }}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-farma-green hover:bg-green-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-farma-green flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-farma-green" />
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
          SIGRE CLASSIFICATION
         ═══════════════════════════════════════ */}
      {state.step === 'sigre' && !state.isFailed && (
        <div className="space-y-6">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
            {t('missionRecepcio.sigreNote')}
          </div>
          {SIGRE_QUESTIONS.map((q, qIdx) => (
            <div key={qIdx} className="bg-white rounded-xl border-2 border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <Recycle size={18} className="text-farma-green" />
                <h3 className="font-semibold text-gray-900">
                  {t('missionRecepcio.questionOf', { n: qIdx + 1, total: SIGRE_QUESTIONS.length })}
                </h3>
                {state.sigreAnswers[qIdx] !== undefined && (
                  <span className={`ml-auto text-sm ${state.sigreAnswers[qIdx] ? 'text-green-600' : 'text-red-600'}`}>
                    {state.sigreAnswers[qIdx] ? '✅' : '❌'}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-700 mb-4">{q.question}</p>

              {state.feedback && sigreCompletedCount === qIdx + 1 && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg border text-sm ${state.feedbackType === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                    <div className="flex items-start gap-2">
                      {state.feedbackType === 'error' ? <XCircle size={18} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />}
                      <span>{state.feedback}</span>
                    </div>
                  </div>
                </div>
              )}

              {state.sigreAnswers[qIdx] === undefined && (
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      onClick={() => handleSigreAnswer(qIdx, opt)}
                      className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-farma-green hover:bg-green-50 transition-colors group"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-farma-green flex-shrink-0 flex items-center justify-center mt-0.5">
                          <ChevronRight size={12} className="text-gray-400 group-hover:text-farma-green" />
                        </span>
                        <span className="text-sm text-gray-800">{opt.text}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Finish SIGRE button */}
          {sigreCompletedCount === SIGRE_QUESTIONS.length && (
            <div className="text-center">
              <button onClick={handleFinishSigre}
                className="flex items-center gap-2 px-8 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors mx-auto">
                {t('gamificationExtra.finishMission')} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
