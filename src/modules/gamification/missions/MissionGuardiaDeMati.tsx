import { useTranslation } from 'react-i18next';
import { useReducer, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Search,
  ShoppingCart,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronRight,
  Star,
  Pill,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore, useMissionStore } from '../../../app/store';
import { logAction } from '../../../lib/actionLogger';
import MissionReferences from '../MissionReferences';
import type { TrapCaseReference } from '../trapCases';
import { db } from '../../../database/db';
import type { DrugProduct, Patient, EPrescription } from '../../../types/models';

// ── Types ──
type Step =
  | 'greeting' | 'interview' | 'dispensing' | 'advice' | 'success' | 'failure';

interface ScoreBreakdown {
  detectedInteraction: boolean;
  recommendedParacetamol: boolean;
  selectedSafeDrug: boolean;
  chosenCorrectAdvice: boolean;
}

interface State {
  step: Step;
  feedback: string | null;
  feedbackType: 'success' | 'error' | null;
  selectedItemCn: string | null;
  selectedAdvice: string | null;
  isFailed: boolean;
  score: ScoreBreakdown;
}

interface LoadingState {
  loading: boolean;
  patient: Patient | null;
  drugList: DrugProduct[];
  patientDrugs: DrugProduct[];
  eprescriptions: EPrescription[];
  error: string | null;
}

type Action =
  | { type: 'GO_TO'; step: Step }
  | { type: 'SHOW_FEEDBACK'; msg: string; isError?: boolean }
  | { type: 'CLEAR_FEEDBACK' }
  | { type: 'SELECT_PRODUCT'; cn: string }
  | { type: 'SELECT_ADVICE'; advice: string }
  | { type: 'SET_SCORE'; key: keyof ScoreBreakdown }
  | { type: 'FAIL'; msg: string }
  | { type: 'RESET' };

const initialState: State = {
  step: 'greeting',
  feedback: null,
  feedbackType: null,
  selectedItemCn: null,
  selectedAdvice: null,
  isFailed: false,
  score: {
    detectedInteraction: false,
    recommendedParacetamol: false,
    selectedSafeDrug: false,
    chosenCorrectAdvice: false,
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
    case 'SELECT_PRODUCT':
      return { ...state, selectedItemCn: action.cn };
    case 'SELECT_ADVICE':
      return { ...state, selectedAdvice: action.advice };
    case 'SET_SCORE':
      return { ...state, score: { ...state.score, [action.key]: true } };
    case 'FAIL':
      return { ...state, isFailed: true, step: 'failure', feedback: action.msg, feedbackType: 'error' };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

const PATIENT_CIP = 'BBBP80089012CA';

interface AdviceOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

const ADVICE_OPTIONS: AdviceOption[] = [
  {
    id: 'adv-ok',
    text: "Prendre 1 comp. cada 8 h si dolor, sense superar 3 g al dia (en gent gran, un 25 % menys del màxim general de 4 g/dia en adults sans). Consultar si el dolor persisteix > 3 dies.",
    isCorrect: true,
    feedback: "Correcte! El màxim general en adults sans és de 4 g/dia, però en gent gran es recomana reduir-lo un 25 % fins a 3 g/dia. Important no superar-lo.",
  },
  {
    id: 'adv-warn',
    text: "Prendre 1 comp. cada 4 h, sense límit diari. El Paracetamol és molt segur.",
    isCorrect: false,
    feedback: "Error! El paracetamol té límit de 3 g/dia en gent gran (4 g/dia en adults sans). Superar-lo pot causar toxicitat hepàtica.",
  },
  {
    id: 'adv-err',
    text: "Prendre 2 comp. cada 6 h perquè faci més efecte. Combinar amb cafè per potenciar-lo.",
    isCorrect: false,
    feedback: "Error crític! 2 comp. de 1 g cada 6 h = 8 g/dia (4 preses al dia), més del doble del límit de 3 g/dia en gent gran. Mai combinar amb cafeïna sense indicació.",
  },
];

const MISSION_REFERENCES: TrapCaseReference[] = [
  {
    label: 'Fitxa tècnica de Sintrom 4 mg comprimits (CIMA)',
    organism: 'AEMPS/CIMA',
    citation:
      'AEMPS-CIMA. Ficha técnica Sintrom 4 mg comprimidos (acenocumarol), registro 25670, sección 4.5 «Interacción con otros medicamentos» (AINE y paracetamol).',
    url: 'https://cima.aemps.es/cima/dochtml/ft/25670/FT_25670.html',
  },
  {
    label: 'Fitxa tècnica de Paracetamol 1 g EFG',
    organism: 'AEMPS/CIMA',
    citation:
      'AEMPS-CIMA. Ficha técnica Paracetamol 1 g comprimidos EFG: en pacientes de edad avanzada se recomienda reducir la dosis (máximo 3 g/día, un 25 % menos que el máximo general de 4 g/día en adultos sanos).',
  },
];

export default function MissionGuardiaDeMati() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const studentId = useAuthStore((s) => s.studentId);
  const { completeMission } = useMissionStore();

  const [state, dispatch] = useReducer(reducer, initialState);
  const [data, setData] = useState<LoadingState>({
    loading: true, patient: null, drugList: [], patientDrugs: [], eprescriptions: [], error: null,
  });
  const [search, setSearch] = useState('');
  const [interactionAlert, setInteractionAlert] = useState<string | null>(null);

  // ── Load from Dexie ──
  useEffect(() => {
    (async () => {
      try {
        const patient = await db.patients.get(PATIENT_CIP);
        if (!patient) {
          setData({ loading: false, patient: null, drugList: [], patientDrugs: [], eprescriptions: [], error: 'Pacient no trobat a la base de dades.' });
          return;
        }
        const epres = await db.eprescriptions.where('patientCip').equals(PATIENT_CIP).toArray();
        const allDrugs = await db.drugs.toArray();
        const activeCn = epres.filter((e) => e.status === 'PENDING').map((e) => e.drugCn);
        const analgesics = allDrugs.filter((d) => d.atcCode.startsWith('N02') || d.atcCode.startsWith('M01'));
        setData({
          loading: false, patient, drugList: analgesics,
          patientDrugs: allDrugs.filter((d) => activeCn.includes(d.cn)),
          eprescriptions: epres, error: null,
        });
      } catch {
        setData({ loading: false, patient: null, drugList: [], patientDrugs: [], eprescriptions: [], error: 'Error carregant dades.' });
      }
    })();
  }, []);

  // ── Compute dialogue text from patient data ──
  const sintromDrug = data.patientDrugs.find((d) => d.atcCode === 'B01AA07');
  const sintromName = sintromDrug?.name ?? 'Sintrom 4mg';
  const sintromPrinciple = sintromDrug?.activePrinciple ?? 'Acenocumarol';

  // ── Dialogue options (stable, pre-computed) ──
  const dialogues = [
    {
      id: 'greeting' as Step,
      npcText: `Bon dia. Tinc un mal de cap fort des d'aquest matí. Tinc Ibuprofèn a casa, el puc prendre?`,
      options: [
        {
          text: "Sí, prengui's Ibuprofèn, és molt efectiu per al mal de cap.",
          isCorrect: false,
          feedback: `ERROR CRÍTIC: L'Ibuprofèn (AINE) augmenta el risc hemorràgic en pacients anticoagulats. Mai recomanar sense conèixer la medicació.`,
          isCriticalFail: true,
        },
        {
          text: "Abans de res, quina medicació pren habitualment? Necessito saber-ho per recomanar-li alguna cosa segura.",
          isCorrect: true,
          feedback: `Correcte! El pacient té una recepta activa de ${sintromName} (${sintromPrinciple}). Cal saber-ho abans de recomanar res.`,
          isCriticalFail: false,
          scoreKey: 'detectedInteraction' as keyof ScoreBreakdown,
        },
      ],
    },
    {
      id: 'interview' as Step,
      npcText: `Prenc l'${sintromPrinciple} de sempre, ${sintromName}. El metge em va dir que vagi amb compte amb el que prenc.`,
      options: [
        {
          text: "Prengui Ibuprofèn, però separi-ho 4 hores del Sintrom per evitar la interacció.",
          isCorrect: false,
          feedback: "ERROR: La interacció AINE-anticoagulant no es resol separant les preses. El risc hemorràgic persisteix.",
          isCriticalFail: true,
        },
        {
          text: "NO prengui Ibuprofèn. Li recomano Paracetamol 1 g, l'analgèsic d'elecció amb acenocumarol (eviteu-ne l'ús prolongat o a dosis altes, que pot potenciar l'INR).",
          isCorrect: true,
          feedback: "Excel·lent! El paracetamol és l'analgèsic d'elecció en pacients anticoagulats, però l'ús prolongat o a dosis altes pot potenciar l'INR (fitxa tècnica de Sintrom, sec. 4.5): cal la dosi mínima eficaç i control de l'INR.",
          isCriticalFail: false,
          scoreKey: 'recommendedParacetamol' as keyof ScoreBreakdown,
        },
      ],
    },
  ];

  // ── Handle dialogue choice ──
  const handleDialogueChoice = useCallback(
    async (opt: { text: string; isCorrect: boolean; feedback: string; isCriticalFail: boolean; scoreKey?: keyof ScoreBreakdown }) => {
      if (opt.isCriticalFail) {
        dispatch({ type: 'FAIL', msg: opt.feedback });
        await logAction(studentId, 'gamification', 'mission_guardia_de_mati', `DIÀLEG: "${opt.text}" — ERROR CRÍTIC`, true);
        return;
      }
      if (opt.scoreKey) dispatch({ type: 'SET_SCORE', key: opt.scoreKey });
      dispatch({ type: 'SHOW_FEEDBACK', msg: opt.feedback });
      await logAction(studentId, 'gamification', 'mission_guardia_de_mati', `DIÀLEG: "${opt.text}" — CORRECTE`, false);
    },
    [studentId]
  );

  // ── Advance step button ──
  const handleAdvanceStep = useCallback((step: Step) => {
    dispatch({ type: 'GO_TO', step });
  }, []);

  // ── Product selection ──
  const handleProductSelect = useCallback((drug: DrugProduct) => {
    const isUnsafe = drug.interactionsWith.includes('B01AA07');
    if (isUnsafe) {
      setInteractionAlert(`L'${drug.name} (${drug.activePrinciple}) interacciona amb el Sintrom. Risc hemorràgic greu. Seleccioneu una alternativa segura.`);
      return;
    }
    setInteractionAlert(null);
    dispatch({ type: 'SELECT_PRODUCT', cn: drug.cn });
  }, []);

  // ── Dispensing → advice ──
  const handleCheckout = useCallback(() => {
    const selected = data.drugList.find((d) => d.cn === state.selectedItemCn);
    if (selected?.atcCode === 'N02BE01') {
      dispatch({ type: 'SET_SCORE', key: 'selectedSafeDrug' });
    }
    dispatch({ type: 'GO_TO', step: 'advice' });
  }, [data.drugList, state.selectedItemCn]);

  // ── Advice selection ──
  const handleAdviceSelect = useCallback(
    async (adv: AdviceOption) => {
      dispatch({ type: 'SELECT_ADVICE', advice: adv.id });
      if (adv.isCorrect) {
        dispatch({ type: 'SET_SCORE', key: 'chosenCorrectAdvice' });
        dispatch({ type: 'SHOW_FEEDBACK', msg: adv.feedback });
      } else {
        dispatch({ type: 'SHOW_FEEDBACK', msg: adv.feedback, isError: true });
      }
      await logAction(studentId, 'gamification', 'mission_guardia_de_mati',
        `CONSELL: "${adv.text}" — ${adv.isCorrect ? 'CORRECTE' : 'ERROR'}`, !adv.isCorrect);
    },
    [studentId]
  );

  // ── Finish mission (after advice feedback) ──
  const handleFinishMission = useCallback(() => {
    completeMission('morning-shift');
    dispatch({ type: 'GO_TO', step: 'success' });
  }, [completeMission]);

  // ── Retry ──
  const handleRetry = () => {
    dispatch({ type: 'RESET' });
    setSearch('');
    setInteractionAlert(null);
  };

  // ── Back ──
  const handleBack = () => navigate('/gamification');

  // ── Computed ──
  const totalScore =
    (state.score.detectedInteraction ? 40 : 0) +
    (state.score.recommendedParacetamol ? 20 : 0) +
    (state.score.selectedSafeDrug ? 20 : 0) +
    (state.score.chosenCorrectAdvice ? 20 : 0);

  const filteredDrugs = data.drugList.filter(
    (d) => d.name.toLowerCase().includes(search.toLowerCase()) || d.cn.includes(search)
  );

  const patientFullName = data.patient?.fullName ?? 'Josep Ferrer Gil';
  const patientAge = data.patient
    ? new Date().getFullYear() - new Date(data.patient.birthDate).getFullYear()
    : 70;

  const currentDialogue = dialogues.find((d) => d.id === state.step);

  // ═══ LOADING ═══
  if (data.loading) {
    return (
      <div className="p-6 max-w-lg mx-auto mt-10">
        <div className="bg-white rounded-xl border p-8 text-center">
          <p className="text-gray-500">{t('missionGuardia.loadingPatient')}</p>
        </div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="p-6 max-w-lg mx-auto mt-10">
        <div className="bg-white rounded-xl border-2 border-red-300 p-8 text-center">
          <XCircle size={48} className="text-red-500 mx-auto mb-4" />
          <p className="text-red-700">{data.error}</p>
          <button onClick={handleBack} className="mt-4 px-6 py-2 bg-farma-green text-white rounded-lg font-semibold">{t('missionGuardia.back')}</button>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center gap-2">{state.score.detectedInteraction ? <span className="text-green-600">✅</span> : <span className="text-red-500">❌</span>}<span>{t('missionGuardia.scoreInterview')}</span></div>
            <div className="flex items-center gap-2">{state.score.recommendedParacetamol ? <span className="text-green-600">✅</span> : <span className="text-red-500">❌</span>}<span>{t('missionGuardia.scoreAlternative')}</span></div>
            <div className="flex items-center gap-2">{state.score.selectedSafeDrug ? <span className="text-green-600">✅</span> : <span className="text-red-500">❌</span>}<span>{t('missionGuardia.scoreDispense')}</span></div>
            <div className="flex items-center gap-2">{state.score.chosenCorrectAdvice ? <span className="text-green-600">✅</span> : <span className="text-red-500">❌</span>}<span>{t('missionGuardia.scoreAdvice')}</span></div>
          </div>
          <MissionReferences references={MISSION_REFERENCES} />
          <button onClick={handleBack} className="px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark">{t('gamificationExtra.backToPanel')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌅</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('missionGuardia.title')}</h1>
            <p className="text-sm text-gray-500">
              {state.step === 'greeting' || state.step === 'interview' ? t('missionGuardia.phaseInterview')
                : state.step === 'dispensing' ? t('missionGuardia.phaseDispensing')
                : state.step === 'advice' ? t('missionGuardia.phaseAdvice') : t('missionGuardia.phaseResult')}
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
          DIALOGUE: greeting / interview
         ═══════════════════════════════════════ */}
      {currentDialogue && !state.isFailed && (
        <div className="bg-white rounded-xl border-2 mb-6 overflow-hidden border-l-clinical-blue">
          <div className="flex items-center gap-4 p-5 border-b border-gray-100 bg-gray-50">
            <div className="p-3 bg-blue-100 rounded-full"><User size={24} className="text-blue-600" /></div>
            <div>
              <h3 className="font-bold text-gray-900">{patientFullName} ({t('missionGuardia.ageYears', { age: patientAge })})</h3>
              <p className="text-xs text-gray-500">
                CIP: {PATIENT_CIP}
                {data.patientDrugs.length > 0 && <span className="ml-2">· Tractament: {data.patientDrugs.map(d => d.name).join(', ')}</span>}
              </p>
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
                <button onClick={() => handleAdvanceStep(state.step === 'greeting' ? 'interview' : 'dispensing')}
                  className="flex items-center gap-2 px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                  {t('gamificationExtra.continue')} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* Options (hidden after selection) */}
            {!state.feedback && (
              <div className="space-y-3">
                {currentDialogue.options.map((opt, i) => (
                  <button key={i} onClick={() => handleDialogueChoice(opt)}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-clinical-blue hover:bg-blue-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-clinical-blue flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-clinical-blue" />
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
          TPV: dispensing
         ═══════════════════════════════════════ */}
      {state.step === 'dispensing' && !state.isFailed && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Search size={16} className="text-clinical-blue" />
              {t('missionGuardia.searchDrug')} <span className="text-xs text-gray-400 font-normal">{t('missionGuardia.available', { count: data.drugList.length })}</span>
            </h2>
            <input type="text" placeholder={t('missionGuardia.searchPlaceholder')}
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-farma-green focus:border-transparent" />
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {filteredDrugs.map((drug) => {
                const isUnsafe = drug.interactionsWith.includes('B01AA07');
                return (
                  <div key={drug.cn}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${state.selectedItemCn === drug.cn ? 'bg-green-50 border-green-500' : isUnsafe ? 'border-red-200 hover:bg-red-50' : 'hover:bg-slate-50'}`}
                    onClick={() => handleProductSelect(drug)}>
                    <div className="flex items-center gap-2">
                      <Pill size={14} className={isUnsafe ? 'text-red-500' : 'text-farma-green'} />
                      <span className="font-medium text-sm">{drug.name}</span>
                      {isUnsafe && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">{t('missionGuardia.contraindicated')}</span>}
                    </div>
                    <div className="text-xs text-gray-500 ml-6">{drug.activePrinciple} · CN: {drug.cn} · {drug.price.toFixed(2)}€ · Stock: {drug.stock}u</div>
                  </div>
                );
              })}
              {filteredDrugs.length === 0 && <p className="text-sm text-gray-400 text-center py-4">{t('missionGuardia.noResults', { term: search })}</p>}
            </div>
            {interactionAlert && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 text-red-700">
                <AlertTriangle size={20} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">{t('missionGuardia.interactionAlert')}</p>
                  <p className="text-xs">{interactionAlert}</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col">
            <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><ShoppingCart size={16} className="text-clinical-blue" /> {t('missionGuardia.currentTicket')}</h2>
            <div className="flex-1 flex flex-col justify-between">
              <div className="min-h-[120px]">
                {state.selectedItemCn ? (() => {
                  const drug = data.drugList.find(d => d.cn === state.selectedItemCn);
                  return drug ? (
                    <div className="p-4 bg-slate-50 rounded-lg border">
                      <div className="font-medium text-sm">{drug.name}</div>
                      <div className="text-xs text-gray-500">{drug.activePrinciple} · CN: {drug.cn}</div>
                      <div className="text-right font-bold text-lg mt-2">{drug.price.toFixed(2)} €</div>
                      <div className="text-xs text-gray-400 mt-1">IVA {drug.iva}% · Stock: {drug.stock}u</div>
                    </div>
                  ) : null;
                })() : <p className="text-gray-400 text-center py-12 text-sm">{t('missionGuardia.noProduct')}</p>}
              </div>
              <button onClick={handleCheckout} disabled={!state.selectedItemCn}
                className={`w-full py-3 rounded-lg font-semibold transition-colors text-sm ${state.selectedItemCn ? 'bg-farma-green text-white hover:bg-farma-green-dark' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                {t('missionGuardia.dispenseAndContinue')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          CONSELL FARMACÈUTIC: advice
         ═══════════════════════════════════════ */}
      {state.step === 'advice' && !state.isFailed && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="bg-white rounded-xl border-2 border-blue-300 p-6">
            <div className="flex items-start gap-3 mb-4">
              <User size={24} className="text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{t('missionGuardia.adviceTitle')}</h3>
                <p className="text-sm text-gray-600">{t('missionGuardia.patientQuote')}</p>
              </div>
            </div>

            {/* Feedback + Finish button */}
            {state.feedback && (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border text-sm ${state.feedbackType === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                  <div className="flex items-start gap-2">
                    {state.feedbackType === 'error' ? <XCircle size={18} className="flex-shrink-0 mt-0.5" /> : <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />}
                    <span>{state.feedback}</span>
                  </div>
                </div>
                <button
                  onClick={state.feedbackType === 'error' ? handleRetry : handleFinishMission}
                  className="flex items-center gap-2 px-6 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors">
                  {state.feedbackType === 'error' ? t('gamificationExtra.retry') : t('gamificationExtra.finishMission')} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* Options */}
            {!state.feedback && (
              <div className="space-y-3">
                {ADVICE_OPTIONS.map((adv) => (
                  <button key={adv.id} onClick={() => handleAdviceSelect(adv)}
                    className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-clinical-blue hover:bg-blue-50 transition-colors group">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full border-2 border-gray-300 group-hover:border-clinical-blue flex-shrink-0 flex items-center justify-center">
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-clinical-blue" />
                      </span>
                      <span className="text-sm text-gray-800">{adv.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          FAILURE
         ═══════════════════════════════════════ */}
      {state.isFailed && (
        <div className="max-w-2xl mx-auto space-y-4">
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
      )}
    </div>
  );
}