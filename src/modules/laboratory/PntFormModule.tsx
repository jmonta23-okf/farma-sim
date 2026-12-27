import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../app/store';
import { db } from '../../database/db';
import { generateId } from '../../lib/utils';
import { logAction } from '../../lib/actionLogger';
import {
  canSignPnt,
  computePntScore,
  evaluateIngredientWeight,
} from '../../lib/pntScoring';
import { FlaskConical, CheckCircle, AlertTriangle, Save, RotateCcw, FileText, Beaker } from 'lucide-react';

interface FormulaIngredient {
  name: string;
  targetWeight: number;
  unit: 'g' | 'ml' | 'got';
  tolerance: number;
  critical?: boolean; // Ingredients crítics que requereixen doble verificació
}

interface Formula {
  id: string;
  name: string;
  description: string;
  category: 'solucio' | 'pomada' | 'capsula' | 'suspensio' | 'gel';
  totalWeight: number;
  concentration: string;
  ingredients: FormulaIngredient[];
  requiredTools: string[];
  optionalTools?: string[];
  steps: FormulaStep[];
  criticalWarnings: string[];
  storageConditions: string;
  expirationDays: number;
}

interface FormulaStep {
  stepNumber: number;
  description: string;
  requiredTool?: string;
  estimatedTime?: number;
  critical?: boolean; // Passos crítics que requereixen atenció especial
  verification?: string; // Preguntes de verificació
}

const FORMULAS: Formula[] = [
  {
    id: 'f1',
    name: 'Solució de Iode al 2%',
    description: 'Solució tòpica antisèptica per a ús extern. Utilitzada per a desinfecció de pell abans de procediments quirúrgics menors.',
    category: 'solucio',
    totalWeight: 100,
    concentration: '2%',
    ingredients: [
      { name: 'Iode', targetWeight: 2, unit: 'g', tolerance: 5, critical: true },
      { name: 'Iodur potàssic', targetWeight: 4, unit: 'g', tolerance: 5 },
      { name: 'Aigua purificada', targetWeight: 98, unit: 'ml', tolerance: 2 },
    ],
    requiredTools: ['balance', 'beaker', 'cylinder', 'stirrer'],
    optionalTools: ['amber-bottle', 'dropper'],
    steps: [
      {
        stepNumber: 1,
        description: 'Pesar 2g de Iode a la balança analítica.',
        requiredTool: 'balance',
        critical: true,
        verification: 'Has verificat que la balança estigui calibrada?',
      },
      {
        stepNumber: 2,
        description: 'Pesar 4g de Iodur potàssic.',
        requiredTool: 'balance',
      },
      {
        stepNumber: 3,
        description: "Mesurar 98ml d'aigua purificada amb la proveta.",
        requiredTool: 'cylinder',
      },
      {
        stepNumber: 4,
        description: "Dissoldre el Iodur potàssic en part de l'aigua (aproximadament 50ml).",
        requiredTool: 'beaker',
      },
      {
        stepNumber: 5,
        description: 'Afegir el Iode i agitar fins a dissolució completa.',
        requiredTool: 'stirrer',
        critical: true,
        verification: 'La solució té un color marró uniforme?',
      },
      {
        stepNumber: 6,
        description: "Enrasar amb la resta d'aigua.",
        requiredTool: 'cylinder',
      },
      {
        stepNumber: 7,
        description: 'Envasar en flascó topazi amb comptagotes.',
        critical: true,
        verification: "Has utilitzat un flascó topazi per protegir de la llum?",
      },
    ],
    criticalWarnings: [
      'El iode és fotosensible. Utilitzar sempre flascó topazi.',
      'Evitar contacte amb ulls i mucoses.',
      'Mantenir fora de l\'abast dels nens.',
    ],
    storageConditions: 'Protegit de la llum a temperatura ambient (15-25°C)',
    expirationDays: 180,
  },
  {
    id: 'f2',
    name: "Pomada d'Òxid de Zinc al 10%",
    description: "Pomada per a protecció cutània i dermatitis del bolquer. Proporciona una barrera protectora contra la humitat.",
    category: 'pomada',
    totalWeight: 50,
    concentration: '10%',
    ingredients: [
      { name: 'Òxid de Zinc', targetWeight: 5, unit: 'g', tolerance: 5, critical: true },
      { name: 'Vaselina filant', targetWeight: 45, unit: 'g', tolerance: 3 },
    ],
    requiredTools: ['balance', 'mortar', 'spatula'],
    optionalTools: ['water-bath'],
    steps: [
      {
        stepNumber: 1,
        description: "Pesar 5g d'Òxid de Zinc.",
        requiredTool: 'balance',
        critical: true,
      },
      {
        stepNumber: 2,
        description: 'Pesar 45g de Vaselina filant.',
        requiredTool: 'balance',
      },
      {
        stepNumber: 3,
        description: "Triturar l'Òxid de Zinc al morter fins a obtenir una pols fina i homogènia.",
        requiredTool: 'mortar',
        critical: true,
        verification: "La pols està fina i sense grumolls visibles?",
      },
      {
        stepNumber: 4,
        description: 'Afegir la Vaselina en porcions petites i homogeneïtzar amb l\'espàtula.',
        requiredTool: 'spatula',
        critical: true,
        verification: "La pomada té una textura homogènia sense grumolls?",
      },
      {
        stepNumber: 5,
        description: 'Envasar en pot de pomada de vidre topazi.',
        critical: true,
        verification: "Has utilitzat un envàs adequat i net?",
      },
    ],
    criticalWarnings: [
      "Triturar bé l'òxid de zinc per evitar grumolls a la pomada final.",
      "La vaselina ha d'estar a temperatura ambient per facilitar la mescla.",
      "Evitar contaminació creuada utilitzant material net.",
    ],
    storageConditions: 'Temperatura ambient (15-25°C)',
    expirationDays: 365,
  },
  {
    id: 'f3',
    name: 'Solució de Clorhexidina 0.5%',
    description: "Solució antisèptica per a desinfecció de pell sana abans de procediments.",
    category: 'solucio',
    totalWeight: 200,
    concentration: '0.5%',
    ingredients: [
      { name: 'Clorhexidina digluconat 20%', targetWeight: 5, unit: 'ml', tolerance: 3, critical: true },
      { name: 'Aigua purificada', targetWeight: 195, unit: 'ml', tolerance: 2 },
    ],
    requiredTools: ['cylinder', 'beaker', 'stirrer'],
    optionalTools: ['amber-bottle'],
    steps: [
      {
        stepNumber: 1,
        description: 'Mesurar 5ml de Clorhexidina digluconat 20%.',
        requiredTool: 'cylinder',
        critical: true,
        verification: "Has mesurat exactament 5ml?",
      },
      {
        stepNumber: 2,
        description: "Mesurar 195ml d'aigua purificada.",
        requiredTool: 'cylinder',
      },
      {
        stepNumber: 3,
        description: 'Mesclar en vas de precipitats.',
        requiredTool: 'beaker',
      },
      {
        stepNumber: 4,
        description: 'Agitar suaument fins a homogeneïtzar.',
        requiredTool: 'stirrer',
      },
      {
        stepNumber: 5,
        description: 'Envasar en flascó topazi.',
        critical: true,
        verification: "Has utilitzat un flascó topazi?",
      },
    ],
    criticalWarnings: [
      "La clorhexidina és irritant per als ulls. Evitar contacte.",
      "No utilitzar en mucoses.",
      "Mantenir fora de l'abast dels nens.",
    ],
    storageConditions: 'Protegit de la llum a temperatura ambient (15-25°C)',
    expirationDays: 180,
  },
  {
    id: 'f4',
    name: 'Gel hidroalcohòlic 70%',
    description: "Gel desinfectant de mans amb alcohol al 70%. Efectiu contra bacteris i virus.",
    category: 'gel',
    totalWeight: 100,
    concentration: '70%',
    ingredients: [
      { name: 'Alcohol etílic 96°', targetWeight: 73.7, unit: 'g', tolerance: 2, critical: true },
      { name: 'Aigua purificada', targetWeight: 20, unit: 'ml', tolerance: 2 },
      { name: 'Carbòmer 940', targetWeight: 1, unit: 'g', tolerance: 5 },
      { name: 'Glicerina', targetWeight: 5.3, unit: 'g', tolerance: 3 },
    ],
    requiredTools: ['balance', 'beaker', 'stirrer', 'cylinder'],
    optionalTools: ['ph-meter'],
    steps: [
      {
        stepNumber: 1,
        description: "Pesar 1g de Carbòmer 940.",
        requiredTool: 'balance',
        critical: true,
      },
      {
        stepNumber: 2,
        description: "Dispersar el carbòmer en 20ml d'aigua purificada.",
        requiredTool: 'beaker',
        critical: true,
        verification: "El carbòmer està ben dispersat sense grumolls?",
      },
      {
        stepNumber: 3,
        description: "Deixar hidratar el carbòmer durant 30 minuts.",
        estimatedTime: 30,
        critical: true,
      },
      {
        stepNumber: 4,
        description: "Pesar 73.7g d'alcohol etílic 96°.",
        requiredTool: 'balance',
        critical: true,
      },
      {
        stepNumber: 5,
        description: "Afegir l'alcohol a la dispersió de carbòmer i agitar.",
        requiredTool: 'stirrer',
      },
      {
        stepNumber: 6,
        description: "Pesar 5.3g de glicerina i afegir a la mescla.",
        requiredTool: 'balance',
      },
      {
        stepNumber: 7,
        description: "Agitar suaument fins a obtenir un gel homogeni.",
        requiredTool: 'stirrer',
        critical: true,
        verification: "El gel té una textura homogènia?",
      },
    ],
    criticalWarnings: [
      "L'alcohol és inflamable. Mantenir allunyat de fonts de calor.",
      "El carbòmer necessita temps per hidratar-se correctament.",
      "Evitar contacte amb ulls i mucoses.",
    ],
    storageConditions: 'Temperatura ambient (15-25°C)',
    expirationDays: 365,
  },
];

interface IngredientInput {
  name: string;
  targetWeight: number;
  actualWeight: string;
  unit: string;
  tolerance: number;
  status: 'pending' | 'correct' | 'incorrect';
  critical?: boolean;
  verified?: boolean;
}

export default function PntFormModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);

  const [selectedFormulaId, setSelectedFormulaId] = useState<string | null>(null);
  const [ingredientInputs, setIngredientInputs] = useState<IngredientInput[]>([]);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [verifiedSteps, setVerifiedSteps] = useState<number[]>([]);
  const [isSigned, setIsSigned] = useState(false);
  const [saved, setSaved] = useState(false);

  const selectedFormula = FORMULAS.find((f) => f.id === selectedFormulaId);

  function selectFormula(id: string) {
    const formula = FORMULAS.find((f) => f.id === id);
    if (!formula) return;
    setSelectedFormulaId(id);
    setIngredientInputs(
      formula.ingredients.map((ing) => ({
        name: ing.name,
        targetWeight: ing.targetWeight,
        actualWeight: '',
        unit: ing.unit,
        tolerance: ing.tolerance,
        status: 'pending',
        critical: ing.critical,
        verified: false,
      }))
    );
    setSelectedTools([]);
    setCompletedSteps([]);
    setVerifiedSteps([]);
    setIsSigned(false);
    setSaved(false);
  }

  function updateIngredientWeight(index: number, value: string) {
    setIngredientInputs((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], actualWeight: value };

      const target = updated[index].targetWeight;
      const tol = updated[index].tolerance;
      updated[index].status = evaluateIngredientWeight(target, tol, value);
      return updated;
    });
  }

  function verifyIngredient(index: number) {
    setIngredientInputs((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], verified: true };
      return updated;
    });
  }

  function toggleTool(toolId: string) {
    setSelectedTools((prev) =>
      prev.includes(toolId) ? prev.filter((t) => t !== toolId) : [...prev, toolId]
    );
  }

  function toggleStep(stepIndex: number) {
    setCompletedSteps((prev) =>
      prev.includes(stepIndex) ? prev.filter((s) => s !== stepIndex) : [...prev, stepIndex]
    );
  }

  function verifyStep(stepIndex: number) {
    setVerifiedSteps((prev) =>
      prev.includes(stepIndex) ? prev.filter((s) => s !== stepIndex) : [...prev, stepIndex]
    );
  }

  const allToolsSelected = selectedFormula
    ? selectedFormula.requiredTools.every((t) => selectedTools.includes(t))
    : false;
  const allStepsCompleted = selectedFormula
    ? completedSteps.length === selectedFormula.steps.length
    : false;

  const criticalIngredients = ingredientInputs.filter((i) => i.critical);
  const criticalSteps = selectedFormula ? selectedFormula.steps.filter((s) => s.critical) : [];

  const scoreInput = {
    ingredientStatuses: ingredientInputs.map((i) => i.status),
    selectedTools,
    requiredTools: selectedFormula ? selectedFormula.requiredTools : [],
    completedSteps: completedSteps.length,
    totalSteps: selectedFormula ? selectedFormula.steps.length : 0,
    verifiedSteps: verifiedSteps.length,
    criticalSteps: criticalSteps.length,
  };

  const canSign = selectedFormula
    ? canSignPnt({
        ...scoreInput,
        verifiedCriticalIngredients: criticalIngredients.filter((i) => i.verified).length,
        criticalIngredients: criticalIngredients.length,
        verifiedCriticalSteps: criticalSteps.filter((s) => verifiedSteps.includes(s.stepNumber - 1)).length,
      })
    : false;

  const totalScore = selectedFormula ? computePntScore(scoreInput) : 0;

  async function savePnt() {
    if (!selectedFormula || !canSign) return;
    const outsideTolerance = ingredientInputs.filter((i) => i.status !== 'correct').length;
    await db.pntRecords.add({
      id: generateId(),
      formulaName: selectedFormula.name,
      studentId,
      selectedTools,
      ingredients: ingredientInputs.map((i) => ({
        name: i.name,
        weightAdded: parseFloat(i.actualWeight) || 0,
      })),
      isSigned: true,
      validationScore: totalScore,
    });
    await logAction(
      studentId,
      'laboratory',
      'pnt_sign',
      `PNT signat: ${selectedFormula.name} — puntuació ${totalScore}/100 — ${outsideTolerance} ingredient(s) fora de tolerància`,
      totalScore < 60
    );
    setSaved(true);
  }

  const ALL_TOOLS = [
    { id: 'balance', name: 'Balança analítica', icon: '⚖️' },
    { id: 'flask-250', name: 'Matràs aforat 250ml', icon: '🧪' },
    { id: 'flask-100', name: 'Matràs aforat 100ml', icon: '🧪' },
    { id: 'mortar', name: 'Morter i mà', icon: '🥣' },
    { id: 'spatula', name: 'Espàtula', icon: '🥄' },
    { id: 'beaker', name: 'Vas de precipitats', icon: '🧫' },
    { id: 'stirrer', name: 'Agitador magnètic', icon: '🔄' },
    { id: 'cylinder', name: 'Proveta graduada', icon: '🧪' },
    { id: 'pipette', name: 'Pipeta', icon: '💉' },
    { id: 'amber-bottle', name: 'Flascó topazi', icon: '🍶' },
    { id: 'dropper', name: 'Comptagotes', icon: '💧' },
    { id: 'water-bath', name: "Bany maria", icon: '🔥' },
    { id: 'ph-meter', name: 'Mesurador de pH', icon: '📊' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <FileText className="text-clinical-blue" size={28} />
        {t('laboratory.pntForm')} — Procediment Normalitzat de Treball
      </h1>

      {!selectedFormulaId ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {FORMULAS.map((f) => (
            <button
              key={f.id}
              onClick={() => selectFormula(f.id)}
              className="text-left bg-white rounded-xl border border-gray-200 p-5 hover:border-farma-green hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-2 mb-2">
                <FlaskConical size={20} className="text-farma-green" />
                <span className="text-xs font-semibold text-gray-500 uppercase">{f.category}</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{f.name}</h3>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{f.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>⚖️ {f.totalWeight}{f.category === 'solucio' ? 'ml' : 'g'}</span>
                <span>·</span>
                <span>🧰 {f.requiredTools.length} instr.</span>
                <span>·</span>
                <span>📋 {f.steps.length} passos</span>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs text-warning-yellow">
                <AlertTriangle size={12} />
                <span>{f.steps.filter((s) => s.critical).length} passos crítics</span>
              </div>
            </button>
          ))}
        </div>
      ) : selectedFormula ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 p-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{selectedFormula.name}</h2>
              <p className="text-sm text-gray-500">{selectedFormula.description}</p>
              <div className="mt-2 flex items-center gap-3 text-sm">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                  {selectedFormula.concentration}
                </span>
                <span className="text-gray-600">
                  {selectedFormula.totalWeight} {selectedFormula.category === 'solucio' ? 'ml' : 'g'}
                </span>
                <span className="text-gray-400">·</span>
                <span className="text-gray-600">
                  Caducitat: {selectedFormula.expirationDays} dies
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`text-2xl font-bold ${totalScore >= 80 ? 'text-farma-green' : totalScore >= 50 ? 'text-warning-yellow' : 'text-alert-red'}`}>
                {totalScore}%
              </div>
              <button
                onClick={() => setSelectedFormulaId(null)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
              >
                <RotateCcw size={14} />
                Canviar fórmula
              </button>
            </div>
          </div>

          {/* Advertències crítiques */}
          {selectedFormula.criticalWarnings.length > 0 && (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4">
              <h3 className="text-sm font-bold text-red-900 mb-2 flex items-center gap-2">
                <AlertTriangle size={16} />
                ADVERTÈNCIES CRÍTIQUES
              </h3>
              <ul className="space-y-1">
                {selectedFormula.criticalWarnings.map((warning, idx) => (
                  <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                    <span className="text-red-600 mt-0.5">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ─── INGREDIENTS ─── */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Beaker size={16} />
                Ingredients i Pesos
              </h3>
              <div className="space-y-3">
                {ingredientInputs.map((ing, idx) => (
                  <div
                    key={idx}
                    className={`border rounded-lg p-3 ${
                      ing.critical ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800">{ing.name}</span>
                        {ing.critical && (
                          <span className="px-1.5 py-0.5 bg-orange-200 text-orange-800 rounded text-xs font-semibold">
                            CRÍTIC
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        Objectiu: {ing.targetWeight} {ing.unit} (±{ing.tolerance}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step={0.01}
                        value={ing.actualWeight}
                        onChange={(e) => updateIngredientWeight(idx, e.target.value)}
                        placeholder="0.00"
                        className={`flex-1 border rounded-md px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-farma-green ${
                          ing.status === 'correct'
                            ? 'border-green-400 bg-green-50'
                            : ing.status === 'incorrect'
                            ? 'border-red-400 bg-red-50'
                            : 'border-gray-300'
                        }`}
                      />
                      <span className="text-xs text-gray-500 w-6">{ing.unit}</span>
                      {ing.status === 'correct' && <CheckCircle size={16} className="text-farma-green" />}
                      {ing.status === 'incorrect' && <AlertTriangle size={16} className="text-alert-red" />}
                    </div>
                    {ing.critical && ing.status === 'correct' && !ing.verified && (
                      <button
                        onClick={() => verifyIngredient(idx)}
                        className="mt-2 w-full px-3 py-1.5 bg-orange-200 text-orange-800 rounded text-xs font-semibold hover:bg-orange-300"
                      >
                        ✓ Verificar ingredient crític
                      </button>
                    )}
                    {ing.verified && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-farma-green">
                        <CheckCircle size={12} />
                        Ingredient verificat
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ─── TOOLS ─── */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                🧰 Instruments Necessaris
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                Selecciona els instruments que necessites per a aquesta fórmula:
              </p>
              <div className="space-y-2">
                {ALL_TOOLS.map((tool) => {
                  const isRequired = selectedFormula.requiredTools.includes(tool.id);
                  const isOptional = selectedFormula.optionalTools?.includes(tool.id);
                  const isSelected = selectedTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      onClick={() => toggleTool(tool.id)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                        isSelected
                          ? isRequired
                            ? 'border-farma-green bg-green-50 text-gray-800'
                            : isOptional
                            ? 'border-blue-300 bg-blue-50 text-gray-800'
                            : 'border-orange-300 bg-orange-50 text-gray-800'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <span className="text-lg">{tool.icon}</span>
                      <span className="flex-1 text-left font-medium">{tool.name}</span>
                      {isRequired && !isSelected && (
                        <span className="text-xs text-orange-600 font-semibold">Requerit</span>
                      )}
                      {isOptional && !isSelected && (
                        <span className="text-xs text-blue-600 font-semibold">Opcional</span>
                      )}
                      {isSelected && (
                        <CheckCircle
                          size={14}
                          className={isRequired ? 'text-farma-green' : isOptional ? 'text-blue-500' : 'text-orange-500'}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {allToolsSelected && (
                <p className="mt-2 text-xs text-farma-green font-medium">✅ Tots els instruments correctes</p>
              )}
            </div>

            {/* ─── STEPS ─── */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                📋 Passos del Procediment
              </h3>
              <div className="space-y-2">
                {selectedFormula.steps.map((step, idx) => {
                  const isDone = completedSteps.includes(idx);
                  const isVerified = verifiedSteps.includes(idx);
                  return (
                    <div
                      key={idx}
                      className={`border rounded-lg p-3 ${
                        step.critical ? 'border-orange-300 bg-orange-50' : 'border-gray-200'
                      } ${isDone ? 'bg-green-50' : ''}`}
                    >
                      <button
                        onClick={() => toggleStep(idx)}
                        className="w-full text-left flex items-start gap-2"
                      >
                        <span
                          className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold mt-0.5 ${
                            isDone ? 'border-farma-green bg-farma-green text-white' : 'border-gray-300'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 leading-snug">{step.description}</p>
                          {step.critical && !isDone && (
                            <span className="inline-block mt-1 px-1.5 py-0.5 bg-orange-200 text-orange-800 rounded text-xs font-semibold">
                              PAS CRÍTIC
                            </span>
                          )}
                          {step.estimatedTime && (
                            <span className="inline-block mt-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-semibold ml-1">
                              ⏱️ {step.estimatedTime} min
                            </span>
                          )}
                        </div>
                      </button>
                      {step.critical && step.verification && isDone && !isVerified && (
                        <div className="mt-2 ml-7">
                          <button
                            onClick={() => verifyStep(idx)}
                            className="w-full px-3 py-1.5 bg-orange-200 text-orange-800 rounded text-xs font-semibold hover:bg-orange-300"
                          >
                            ✓ {step.verification}
                          </button>
                        </div>
                      )}
                      {isVerified && (
                        <div className="mt-2 ml-7 flex items-center gap-1 text-xs text-farma-green">
                          <CheckCircle size={12} />
                          Pas verificat
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {allStepsCompleted && (
                <p className="mt-2 text-xs text-farma-green font-medium">✅ Tots els passos completats</p>
              )}
            </div>
          </div>

          {/* ─── SIGN & SAVE ─── */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-700">Signatura i Registre del PNT</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {canSign
                    ? 'Tots els requisits completats. Pots signar i registrar.'
                    : 'Completa tots els ingredients, instruments, passos i verificacions per poder signar.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {saved ? (
                  <div className="flex items-center gap-2 text-farma-green font-semibold">
                    <CheckCircle size={18} />
                    PNT registrat correctament!
                  </div>
                ) : (
                  <>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSigned}
                        onChange={(e) => setIsSigned(e.target.checked)}
                        disabled={!canSign}
                        className="w-4 h-4 rounded border-gray-300 text-farma-green focus:ring-farma-green"
                      />
                      <span className="text-sm text-gray-700">Signo digitalment</span>
                    </label>
                    <button
                      onClick={savePnt}
                      disabled={!canSign || !isSigned}
                      className="flex items-center gap-1 px-4 py-2 rounded-md bg-farma-green text-white text-sm font-semibold hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <Save size={14} />
                      Registrar PNT
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
