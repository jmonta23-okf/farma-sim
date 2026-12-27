import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DndContext,
  closestCenter,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { FlaskConical, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import LiquidSimulation from './LiquidSimulation';
import ReactionSimulator from './ReactionSimulator';
import LabLabelGenerator from './LabLabelGenerator';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';

type LabTab = 'tools' | 'liquid' | 'reaction' | 'label';

interface LabTool {
  id: string;
  name: string;
  icon: string;
  category: 'measuring' | 'mixing' | 'weighing';
}

interface Formula {
  id: string;
  name: string;
  type: 'solution' | 'ointment' | 'capsule';
  requiredTools: string[];
  incorrectTools: string[];
  ingredients: { name: string; weight: number; tolerance: number }[];
  concentration: string;
  totalVolume: number;
  unit: 'g' | 'ml';
  targetLiquid?: string;
  targetLiquidColor?: string;
  reactionId?: string;
}

const FORMULAS: Formula[] = [
  {
    id: 'f1',
    name: 'Solució hidroalcohòlica 70%',
    type: 'solution',
    requiredTools: ['beaker', 'cylinder', 'stirrer'],
    incorrectTools: ['mortar', 'flask-250', 'flask-100'],
    ingredients: [
      { name: 'Alcohol etílic 96°', weight: 73.7, tolerance: 2 },
      { name: 'Aigua purificada', weight: 26.3, tolerance: 2 },
    ],
    concentration: '70%',
    totalVolume: 100,
    unit: 'ml',
    targetLiquid: 'Alcohol etílic 96°',
    targetLiquidColor: '#60a5fa',
  },
  {
    id: 'f2',
    name: "Pomada d'òxid de zinc 10%",
    type: 'ointment',
    requiredTools: ['mortar', 'spatula', 'balance'],
    incorrectTools: ['flask-250', 'flask-100', 'cylinder'],
    ingredients: [
      { name: 'Òxid de zinc', weight: 5.0, tolerance: 5 },
      { name: 'Vaselina', weight: 45.0, tolerance: 5 },
    ],
    concentration: '10%',
    totalVolume: 50,
    unit: 'g',
  },
  {
    id: 'f3',
    name: 'Solució de Clorhexidina 0.5%',
    type: 'solution',
    requiredTools: ['cylinder', 'beaker', 'stirrer'],
    incorrectTools: ['mortar', 'flask-250'],
    ingredients: [
      { name: 'Clorhexidina digluconat 20%', weight: 5, tolerance: 3 },
      { name: 'Aigua purificada', weight: 195, tolerance: 2 },
    ],
    concentration: '0.5%',
    totalVolume: 200,
    unit: 'ml',
    targetLiquid: 'Clorhexidina digluconat 20%',
    targetLiquidColor: '#fbbf24',
    reactionId: 'r1',
  },
];

const availableTools: LabTool[] = [
  { id: 'balance', name: 'Balança analítica', icon: '⚖️', category: 'weighing' },
  { id: 'flask-250', name: 'Matràs aforat 250ml', icon: '🧪', category: 'measuring' },
  { id: 'flask-100', name: 'Matràs aforat 100ml', icon: '🧪', category: 'measuring' },
  { id: 'mortar', name: 'Morter i mà', icon: '🥣', category: 'mixing' },
  { id: 'spatula', name: 'Espàtula', icon: '🥄', category: 'mixing' },
  { id: 'beaker', name: 'Vas de precipitats', icon: '🧫', category: 'measuring' },
  { id: 'stirrer', name: 'Agitador magnètic', icon: '🔄', category: 'mixing' },
  { id: 'cylinder', name: 'Proveta graduada', icon: '🧪', category: 'measuring' },
  { id: 'pipette', name: 'Pipeta', icon: '💉', category: 'measuring' },
];

// Dades per a simulacions de líquids
const availableLiquids = [
  { id: 'l1', name: 'Alcohol etílic 96°', color: '#60a5fa', volume: 500, icon: '🧪' },
  { id: 'l2', name: 'Aigua purificada', color: '#e0f2fe', volume: 1000, icon: '💧' },
  { id: 'l3', name: 'Clorhexidina digluconat 20%', color: '#fbbf24', volume: 200, icon: '🧴' },
  { id: 'l4', name: 'Glicerina', color: '#fde047', volume: 300, icon: '🧴' },
];

// Dades per a simulacions de reaccions
const availableReactants = [
  { id: 'r1', name: 'Iode', color: '#92400e', icon: '🧪' },
  { id: 'r2', name: 'Iodur potàssic', color: '#fef3c7', icon: '🧂' },
  { id: 'r3', name: 'Aigua purificada', color: '#e0f2fe', icon: '💧' },
  { id: 'r4', name: 'Bicarbonat sòdic', color: '#f3f4f6', icon: '🧂' },
  { id: 'r5', name: 'Àcid clorhídric', color: '#fef3c7', icon: '⚗️' },
];

const reactions = [
  {
    id: 'r1',
    name: 'Solució de Iode al 2%',
    description: 'El iodur potàssic ajuda a dissoldre el iode en aigua, formant una solució marró característica.',
    reactants: ['r1', 'r2', 'r3'],
    resultColor: '#92400e',
    resultName: 'Solució de Iode al 2%',
    effect: 'color_change' as const,
  },
  {
    id: 'r2',
    name: 'Reacció efervescent',
    description: 'El bicarbonat reacciona amb l\'àcid clorhídric produint CO₂ (efervescència).',
    reactants: ['r4', 'r5'],
    resultColor: '#f3f4f6',
    resultName: 'Clorur sòdic + CO₂',
    effect: 'effervescence' as const,
  },
];

function DraggableTool({ tool }: { tool: LabTool }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: tool.id,
    data: tool,
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className={`flex items-center gap-2 p-3 bg-white border border-gray-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-clinical-blue transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
      role="button"
      aria-label={`Arrossegar ${tool.name}`}
    >
      <span className="text-xl">{tool.icon}</span>
      <span className="text-sm font-medium text-gray-700">{tool.name}</span>
    </div>
  );
}

function WorkbenchDropZone({ tools }: { tools: LabTool[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'workbench' });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[400px] rounded-lg border-2 border-dashed p-4 transition-colors ${
        isOver
          ? 'border-farma-green bg-green-50'
          : 'border-gray-300 bg-gray-50'
      }`}
    >
      {tools.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <FlaskConical size={48} className="mb-2 opacity-50" />
          <p className="text-sm">Deixa anar l'equip aquí</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="flex items-center gap-2 p-3 bg-white border border-farma-green rounded-lg shadow-sm"
            >
              <span className="text-xl">{tool.icon}</span>
              <span className="text-sm font-medium text-gray-700">
                {tool.name}
              </span>
              <span className="text-xs text-farma-green ml-auto">✓</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LaboratoryModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  
  const [selectedFormula, setSelectedFormula] = useState<Formula>(FORMULAS[0]);
  const [workbenchTools, setWorkbenchTools] = useState<LabTool[]>([]);
  const [ingredientWeights, setIngredientWeights] = useState<Record<string, number>>({});
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LabTab>('tools');
  const [toolsChecked, setToolsChecked] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const remainingTools = availableTools.filter(
    (tool) => !workbenchTools.find((wt) => wt.id === tool.id)
  );

  const toolValidation = useMemo(() => {
    const correctTools = workbenchTools.filter((t) => 
      selectedFormula.requiredTools.includes(t.id)
    );
    const incorrectTools = workbenchTools.filter((t) => 
      selectedFormula.incorrectTools.includes(t.id)
    );
    const missingTools = selectedFormula.requiredTools.filter(
      (reqId) => !workbenchTools.find((t) => t.id === reqId)
    );
    
    return {
      correctTools,
      incorrectTools,
      missingTools,
      isValid: incorrectTools.length === 0 && missingTools.length === 0,
    };
  }, [workbenchTools, selectedFormula]);

  const ingredientValidation = useMemo(() => {
    return selectedFormula.ingredients.map((ing) => {
      const weight = ingredientWeights[ing.name] || 0;
      const minWeight = ing.weight * (1 - ing.tolerance / 100);
      const maxWeight = ing.weight * (1 + ing.tolerance / 100);
      const isValid = weight >= minWeight && weight <= maxWeight;
      return {
        name: ing.name,
        targetWeight: ing.weight,
        actualWeight: weight,
        tolerance: ing.tolerance,
        isValid,
      };
    });
  }, [ingredientWeights, selectedFormula]);

  const allIngredientsValid = ingredientValidation.every((v) => v.isValid);
  const allToolsCorrect = toolValidation.isValid;
  const formulaComplete = allToolsCorrect && allIngredientsValid;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (over?.id === 'workbench') {
      const tool = availableTools.find((t) => t.id === active.id);
      if (tool && !workbenchTools.find((wt) => wt.id === tool.id)) {
        setWorkbenchTools((prev) => [...prev, tool]);
      }
    }
  };

  const handleValidateTools = async () => {
    setToolsChecked(true);
    const expected = selectedFormula.requiredTools.length;
    await logAction(
      studentId,
      'laboratory',
      'tool_check',
      `Validació d'utillatge (${selectedFormula.name}): ${toolValidation.correctTools.length}/${expected} correctes, ${toolValidation.incorrectTools.length} incorrectes, ${toolValidation.missingTools.length} mancants`,
      !toolValidation.isValid
    );
  };

  const activeTool = activeDragId
    ? availableTools.find((t) => t.id === activeDragId)
    : null;

  const tabs: { id: LabTab; label: string; icon: typeof FlaskConical }[] = [
    { id: 'tools' as LabTab, label: '🧰 Utillatge i Pesos', icon: FlaskConical },
    ...(selectedFormula.targetLiquid
      ? [{ id: 'liquid' as LabTab, label: '💧 Abocament de Líquids', icon: FlaskConical }]
      : []),
    ...(selectedFormula.reactionId
      ? [{ id: 'reaction' as LabTab, label: '⚗️ Reaccions Químiques', icon: FlaskConical }]
      : []),
    { id: 'label' as LabTab, label: '🏷️ Etiqueta', icon: FlaskConical },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        🧪 {t('laboratory.title')}
      </h1>

      {/* Selector de fórmula */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">📋 Selecciona la fórmula a preparar</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {FORMULAS.map((formula) => (
            <button
              key={formula.id}
              onClick={() => {
                setSelectedFormula(formula);
                setWorkbenchTools([]);
                setIngredientWeights({});
                setActiveTab('tools');
              }}
              className={`p-4 rounded-lg border-2 text-left transition-all ${
                selectedFormula.id === formula.id
                  ? 'border-farma-green bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <h3 className="font-semibold text-gray-900">{formula.name}</h3>
              <p className="text-xs text-gray-500 mt-1">
                Tipus: {formula.type === 'solution' ? 'Solució' : formula.type === 'ointment' ? 'Pomada' : 'Càpsules'}
              </p>
              <p className="text-xs text-gray-500">
                {formula.totalVolume} {formula.unit} · {formula.concentration}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs de navegació */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              activeTab === tab.id
                ? 'bg-clinical-blue text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contingut de la pestanya activa */}
      {activeTab === 'tools' && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-12 gap-6">
            {/* Toolbox */}
            <div className="col-span-3">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1">
                  🧰 {t('laboratory.toolbox')}
                </h2>
                <div className="space-y-2">
                  {remainingTools.map((tool) => (
                    <DraggableTool key={tool.id} tool={tool} />
                  ))}
                  {remainingTools.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-4">
                      Tots els instruments estan a la taula
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Workbench */}
            <div className="col-span-6">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1">
                  🔬 {t('laboratory.workbench')}
                </h2>
                
                {/* Validació d'utillatge */}
                {workbenchTools.length > 0 && (
                  <div className="mb-4 p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <h3 className="text-xs font-semibold text-gray-700 mb-2">Validació d'utillatge:</h3>
                    {toolValidation.correctTools.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-farma-green mb-1">
                        <CheckCircle size={14} />
                        <span>Correcte: {toolValidation.correctTools.map((t) => t.name).join(', ')}</span>
                      </div>
                    )}
                    {toolValidation.incorrectTools.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-alert-red mb-1">
                        <XCircle size={14} />
                        <span>Incorrecte: {toolValidation.incorrectTools.map((t) => t.name).join(', ')}</span>
                      </div>
                    )}
                    {toolValidation.missingTools.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-warning-yellow">
                        <AlertTriangle size={14} />
                        <span>Falta: {toolValidation.missingTools.map((id) => availableTools.find((t) => t.id === id)?.name).join(', ')}</span>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleValidateTools()}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-clinical-blue text-white hover:bg-clinical-blue-light"
                  >
                    Comprovar utillatge
                  </button>
                  {toolsChecked && (
                    <span
                      className={`text-xs font-medium ${
                        toolValidation.isValid ? 'text-farma-green' : 'text-alert-red'
                      }`}
                    >
                      {toolValidation.isValid
                        ? 'Utillatge correcte'
                        : 'Utillatge incomplet o incorrecte'}
                    </span>
                  )}
                </div>

                <WorkbenchDropZone tools={workbenchTools} />
              </div>
            </div>

            {/* Càlculs i PNT */}
            <div className="col-span-3">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h2 className="text-sm font-semibold text-gray-700 mb-3">⚖️ Càlculs de pes</h2>
                <div className="space-y-3">
                  {selectedFormula.ingredients.map((ing) => (
                    <div key={ing.name} className="space-y-1">
                      <label className="text-xs font-medium text-gray-700">
                        {ing.name}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Pes (g)"
                          value={ingredientWeights[ing.name] || ''}
                          onChange={(e) =>
                            setIngredientWeights((prev) => ({
                              ...prev,
                              [ing.name]: parseFloat(e.target.value) || 0,
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-farma-green focus:border-transparent"
                        />
                        <span className="text-xs text-gray-500">/ {ing.weight}g ±{ing.tolerance}%</span>
                      </div>
                      {ingredientWeights[ing.name] && (
                        <div className="flex items-center gap-1 text-xs">
                          {ingredientValidation.find((v) => v.name === ing.name)?.isValid ? (
                            <span className="text-farma-green flex items-center gap-1">
                              <CheckCircle size={12} /> Vàlid
                            </span>
                          ) : (
                            <span className="text-alert-red flex items-center gap-1">
                              <XCircle size={12} /> Fora de tolerància
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {formulaComplete && (
                  <div className="mt-4 p-3 bg-farma-green bg-opacity-10 border border-farma-green rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-farma-green font-semibold">
                      <CheckCircle size={16} />
                      Fórmula completa!
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Tots els càlculs i utillatge són correctes.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DragOverlay>
            {activeTool && (
              <div className="flex items-center gap-2 p-3 bg-white border-2 border-clinical-blue rounded-lg shadow-lg">
                <span className="text-xl">{activeTool.icon}</span>
                <span className="text-sm font-medium text-gray-700">
                  {activeTool.name}
                </span>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {activeTab === 'liquid' && selectedFormula.targetLiquid && (
        <LiquidSimulation
          targetVolume={selectedFormula.totalVolume}
          targetLiquid={selectedFormula.targetLiquid}
          targetColor={selectedFormula.targetLiquidColor || '#60a5fa'}
          availableLiquids={availableLiquids}
          onComplete={() => {}}
        />
      )}

      {activeTab === 'reaction' && selectedFormula.reactionId && (
        <ReactionSimulator
          availableReactants={availableReactants}
          reactions={reactions}
          onComplete={() => {}}
        />
      )}

      {activeTab === 'label' && (
        <LabLabelGenerator
          formulaName={selectedFormula.name}
          concentration={selectedFormula.concentration}
          totalVolume={selectedFormula.totalVolume}
          unit={selectedFormula.unit}
          studentId={studentId}
          onComplete={(label) => {
            console.log('Etiqueta generada:', label);
          }}
        />
      )}
    </div>
  );
}
