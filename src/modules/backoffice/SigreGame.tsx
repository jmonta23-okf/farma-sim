import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Recycle, CheckCircle, XCircle, RotateCcw } from 'lucide-react';

interface WasteItem {
  id: string;
  name: string;
  emoji: string;
  correctBin: 'white' | 'yellow' | 'reject' | 'special';
  description: string;
}

interface BinZone {
  id: 'white' | 'yellow' | 'reject' | 'special';
  label: string;
  description: string;
  color: string;
  borderColor: string;
  emoji: string;
}

const WASTE_ITEMS: WasteItem[] = [
  { id: 'w1', name: 'Blíster buit de Paracetamol', emoji: '💊', correctBin: 'white', description: 'Envàs buit sense restes de medicament' },
  { id: 'w2', name: 'Xarop sobrant (meitat)', emoji: '🧴', correctBin: 'yellow', description: 'Medicament líquid amb restes' },
  { id: 'w3', name: 'Capsa de cartró buida', emoji: '📦', correctBin: 'reject', description: 'Embalatge de cartró sense restes' },
  { id: 'w4', name: 'Xeringa usada', emoji: '💉', correctBin: 'special', description: 'Material punxant — contenidor especial' },
  { id: 'w5', name: 'Termòmetre de mercuri trencat', emoji: '🌡️', correctBin: 'special', description: 'Residu perillós — contenidor especial' },
  { id: 'w6', name: 'Comprimit caducat d\'Ibuprofèn', emoji: '💊', correctBin: 'yellow', description: 'Medicament caducat amb restes' },
  { id: 'w7', name: 'Prospecte de medicament', emoji: '📄', correctBin: 'reject', description: 'Paper — rebuig' },
  { id: 'w8', name: 'Pot de crema buit', emoji: '🧴', correctBin: 'white', description: 'Envàs buit sense restes' },
  { id: 'w9', name: 'Insulina caducada (pluma)', emoji: '💉', correctBin: 'yellow', description: 'Medicament caducat amb restes' },
  { id: 'w10', name: 'Radiografia antiga', emoji: '🩻', correctBin: 'special', description: 'Residu especial — contenidor especial' },
  { id: 'w11', name: 'Guants de làtex usats', emoji: '🧤', correctBin: 'reject', description: 'Residu no farmacèutic — rebuig' },
  { id: 'w12', name: 'Gotetes (col·liri) sobrant', emoji: '👁️', correctBin: 'yellow', description: 'Medicament líquid amb restes' },
  { id: 'w13', name: 'Capsa buida de Vitamina D', emoji: '📦', correctBin: 'white', description: 'Envàs buit sense restes' },
  { id: 'w14', name: 'Pegat de Fentanil usat', emoji: '🩹', correctBin: 'yellow', description: 'Medicament amb restes — estupefaent' },
  { id: 'w15', name: 'Ampolla de vidre buida', emoji: '🍶', correctBin: 'white', description: 'Envàs de vidre buit' },
];

const BINS: BinZone[] = [
  {
    id: 'white',
    label: 'SIGRE Blanc',
    description: 'Envasos BUITS sense restes de medicament',
    color: 'bg-gray-100',
    borderColor: 'border-gray-400',
    emoji: '⬜',
  },
  {
    id: 'yellow',
    label: 'SIGRE Groc',
    description: 'Medicaments CADUCATS o amb RESTES',
    color: 'bg-yellow-100',
    borderColor: 'border-yellow-500',
    emoji: '🟡',
  },
  {
    id: 'reject',
    label: 'Rebuig',
    description: 'Paper, cartró, plàstic NO farmacèutic',
    color: 'bg-blue-50',
    borderColor: 'border-blue-300',
    emoji: '🗑️',
  },
  {
    id: 'special',
    label: 'Contenidor Especial',
    description: 'Punxants, mercuri, radiografies, citostàtics',
    color: 'bg-red-50',
    borderColor: 'border-red-400',
    emoji: '⚠️',
  },
];

function DraggableWaste({ item }: { item: WasteItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: item,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border bg-white cursor-grab active:cursor-grabbing select-none transition-all text-sm ${
        isDragging ? 'opacity-30 shadow-lg' : 'border-gray-200 hover:border-farma-green hover:shadow-sm'
      }`}
      role="button"
      aria-label={`Arrossegar ${item.name}`}
    >
      <span className="text-lg">{item.emoji}</span>
      <span className="flex-1 font-medium text-gray-800 leading-tight">{item.name}</span>
    </div>
  );
}

function BinDropZone({
  bin,
  items,
  results,
}: {
  bin: BinZone;
  items: WasteItem[];
  results: Record<string, boolean>;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: bin.id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl border-2 p-4 transition-all min-h-[140px] ${bin.color} ${bin.borderColor} ${
        isOver ? 'ring-2 ring-farma-green ring-offset-1 scale-[1.02]' : ''
      }`}
      aria-label={`Contenidor ${bin.label}`}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">{bin.emoji}</span>
        <h3 className="font-bold text-gray-800 text-sm">{bin.label}</h3>
        <span className="ml-auto text-xs text-gray-500 bg-white rounded px-1.5 py-0.5 border border-gray-200">
          {items.length}
        </span>
      </div>
      <p className="text-xs text-gray-500 italic mb-3">{bin.description}</p>

      {items.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center text-xs text-gray-400">
          Arrossega residus aquí ↓
        </div>
      ) : (
        <div className="space-y-1">
          {items.map((item) => {
            const isCorrect = results[item.id];
            return (
              <div
                key={item.id}
                className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs ${
                  isCorrect === undefined
                    ? 'bg-white border border-gray-200'
                    : isCorrect
                    ? 'bg-green-100 border border-green-300 text-green-800'
                    : 'bg-red-100 border border-red-300 text-red-800'
                }`}
              >
                <span>{item.emoji}</span>
                <span className="flex-1 font-medium">{item.name}</span>
                {isCorrect === true && <CheckCircle size={14} className="text-green-600" />}
                {isCorrect === false && <XCircle size={14} className="text-red-600" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SigreGame() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [availableItems, setAvailableItems] = useState<WasteItem[]>(WASTE_ITEMS);
  const [binContents, setBinContents] = useState<Record<string, WasteItem[]>>({
    white: [],
    yellow: [],
    reject: [],
    special: [],
  });
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [gameFinished, setGameFinished] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const activeItem = WASTE_ITEMS.find((w) => w.id === activeId);

  const totalClassified = Object.values(binContents).reduce((sum, items) => sum + items.length, 0);
  const correctCount = Object.values(results).filter(Boolean).length;
  const incorrectCount = Object.values(results).filter((v) => v === false).length;
  const score = Math.round((correctCount / WASTE_ITEMS.length) * 100);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const itemId = String(active.id);
    const targetBinId = String(over.id) as 'white' | 'yellow' | 'reject' | 'special';

    if (!['white', 'yellow', 'reject', 'special'].includes(targetBinId)) return;

    const item = WASTE_ITEMS.find((w) => w.id === itemId);
    if (!item) return;

    // Remove from available
    setAvailableItems((prev) => prev.filter((w) => w.id !== itemId));

    // Remove from any bin it might already be in
    setBinContents((prev) => {
      const updated = { ...prev };
      for (const key of Object.keys(updated)) {
        updated[key] = updated[key].filter((w) => w.id !== itemId);
      }
      updated[targetBinId] = [...updated[targetBinId], item];
      return updated;
    });

    // Check correctness
    const isCorrect = item.correctBin === targetBinId;
    setResults((prev) => ({ ...prev, [itemId]: isCorrect }));

    // Check if game is finished
    const newTotal = totalClassified + 1;
    if (newTotal >= WASTE_ITEMS.length) {
      setGameFinished(true);
      const correctAfter = correctCount + (isCorrect ? 1 : 0);
      const scoreAfter = Math.round((correctAfter / WASTE_ITEMS.length) * 100);
      await logAction(
        studentId,
        'backoffice',
        'sigre_game',
        `Classificació SIGRE finalitzada: ${correctAfter}/${WASTE_ITEMS.length} correctes (${scoreAfter}%)`,
        scoreAfter < 70
      );
    }
  }

  function resetGame() {
    setAvailableItems(WASTE_ITEMS);
    setBinContents({ white: [], yellow: [], reject: [], special: [] });
    setResults({});
    setGameFinished(false);
  }

  const { setNodeRef: setPaletteNodeRef, isOver: isPaletteOver } = useDroppable({ id: 'palette' });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          ♻️ {t('backoffice.sigreTitle')}
        </h1>
        {gameFinished && (
          <button
            onClick={resetGame}
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <RotateCcw size={14} />
            Reiniciar
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500 mb-4">
        {t('backoffice.sigreInstructions')} — Classifica els {WASTE_ITEMS.length} residus farmacèutics al contenidor correcte.
      </p>

      {/* Score bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Recycle size={16} className="text-farma-green" />
            Classificació SIGRE
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-farma-green font-semibold">✅ {correctCount} correctes</span>
            <span className="text-alert-red font-semibold">❌ {incorrectCount} errors</span>
            <span className="text-gray-500">{totalClassified}/{WASTE_ITEMS.length}</span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 ${
              score >= 80 ? 'bg-farma-green' : score >= 50 ? 'bg-warning-yellow' : 'bg-alert-red'
            }`}
            style={{ width: `${totalClassified > 0 ? score : 0}%` }}
          />
        </div>

        {gameFinished && (
          <div className={`mt-3 p-3 rounded-lg text-sm font-semibold ${
            score >= 80 ? 'bg-green-50 text-green-800' : score >= 50 ? 'bg-yellow-50 text-yellow-800' : 'bg-red-50 text-red-800'
          }`}>
            {score >= 80
              ? `🏆 Excel·lent! ${score}% — Classificació SIGRE correcta. M1708 superat!`
              : score >= 50
              ? `⚠️ Acceptable (${score}%) però hi ha errors. Revisa la classificació.`
              : `❌ Resultat insuficient (${score}%). Cal repassar la normativa SIGRE.`}
          </div>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Palette */}
          <div
            ref={setPaletteNodeRef}
            className={`rounded-xl border-2 border-dashed p-4 bg-gray-50 ${
              isPaletteOver ? 'border-farma-green bg-green-50' : 'border-gray-300'
            }`}
          >
            <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
              🗑️ Residus per classificar
              <span className="ml-auto text-xs text-gray-400 bg-white border border-gray-200 px-1.5 py-0.5 rounded">
                {availableItems.length} pendents
              </span>
            </h2>
            {availableItems.length === 0 ? (
              <p className="text-xs text-gray-400 italic text-center py-6">Tots els residus classificats!</p>
            ) : (
              <div className="space-y-2">
                {availableItems.map((item) => (
                  <DraggableWaste key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>

          {/* Bins */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BINS.map((bin) => (
              <BinDropZone
                key={bin.id}
                bin={bin}
                items={binContents[bin.id]}
                results={results}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeItem ? (
            <div className="px-3 py-2 rounded-lg border-2 border-farma-green bg-white shadow-xl flex items-center gap-2 text-sm font-medium">
              <span className="text-xl">{activeItem.emoji}</span>
              {activeItem.name}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
