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
import { Eye, Hand, Footprints, TrendingUp, Info } from 'lucide-react';

interface ShelfProduct {
  id: string;
  name: string;
  category: 'OTC' | 'PARA' | 'NUTRI';
  margin: 'high' | 'mid' | 'low';
  emoji: string;
}

interface ShelfZone {
  id: 'eye' | 'hand' | 'foot';
  labelKey: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  products: string[];
}

const INITIAL_PRODUCTS: ShelfProduct[] = [
  { id: 'p1', name: 'Omeprazol EFG 20mg', category: 'OTC', margin: 'low', emoji: '💊' },
  { id: 'p2', name: 'Crema hidratant atòpica', category: 'PARA', margin: 'high', emoji: '🧴' },
  { id: 'p3', name: 'Protector solar SPF50', category: 'PARA', margin: 'high', emoji: '☀️' },
  { id: 'p4', name: 'Vitamina D3 gotes', category: 'NUTRI', margin: 'mid', emoji: '🌞' },
  { id: 'p5', name: 'Melatonina 1.9mg', category: 'NUTRI', margin: 'high', emoji: '🌙' },
  { id: 'p6', name: 'Probiòtics 10 soques', category: 'NUTRI', margin: 'high', emoji: '🦠' },
  { id: 'p7', name: 'Paracetamol 1g comp.', category: 'OTC', margin: 'low', emoji: '💊' },
  { id: 'p8', name: 'Ibuprofèn EFG 400mg', category: 'OTC', margin: 'low', emoji: '💊' },
  { id: 'p9', name: 'Col·lagen + Magnesi', category: 'NUTRI', margin: 'high', emoji: '💪' },
  { id: 'p10', name: 'Pasta de dents anticàries', category: 'PARA', margin: 'mid', emoji: '🦷' },
  { id: 'p11', name: 'Gel desinfectant 500ml', category: 'PARA', margin: 'mid', emoji: '🧼' },
  { id: 'p12', name: 'Sals de rehidratació', category: 'OTC', margin: 'low', emoji: '💧' },
];

const INITIAL_ZONES: ShelfZone[] = [
  {
    id: 'eye',
    labelKey: 'merchandising.eyeLevel',
    description: 'Zona calenta — màxima visibilitat. Col·loca productes d\'alt marge.',
    icon: <Eye size={18} />,
    color: 'border-red-300 bg-red-50',
    products: [],
  },
  {
    id: 'hand',
    labelKey: 'merchandising.handLevel',
    description: 'Zona de fàcil accés — bona visibilitat. Productes de compra habitual.',
    icon: <Hand size={18} />,
    color: 'border-yellow-300 bg-yellow-50',
    products: [],
  },
  {
    id: 'foot',
    labelKey: 'merchandising.footLevel',
    description: 'Zona freda — menys visible. Productes de demanda forçada o grans volums.',
    icon: <Footprints size={18} />,
    color: 'border-blue-200 bg-blue-50',
    products: [],
  },
];

function DraggableProduct({ product, inShelf = false }: { product: ShelfProduct; inShelf?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: product.id });

  const marginColor =
    product.margin === 'high' ? 'bg-green-100 text-green-700' :
    product.margin === 'mid'  ? 'bg-yellow-100 text-yellow-700' :
                                'bg-gray-100 text-gray-500';

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg border bg-white
        cursor-grab active:cursor-grabbing select-none
        ${isDragging ? 'opacity-30 border-farma-green shadow-lg' : 'border-gray-200 hover:border-farma-green hover:shadow-sm'}
        transition-all text-sm
        ${inShelf ? 'text-xs py-1.5' : ''}
      `}
    >
      <span className="text-lg">{product.emoji}</span>
      <span className="flex-1 font-medium text-gray-800 leading-tight">{product.name}</span>
      <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${marginColor}`}>
        {product.margin === 'high' ? '↑ marge' : product.margin === 'mid' ? '→ marge' : '↓ marge'}
      </span>
    </div>
  );
}

function ShelfDropZone({
  zone,
  products,
}: {
  zone: ShelfZone;
  products: ShelfProduct[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: zone.id });
  const { t } = useTranslation();

  return (
    <div
      ref={setNodeRef}
      className={`
        rounded-xl border-2 p-4 transition-all min-h-[120px]
        ${zone.color}
        ${isOver ? 'ring-2 ring-farma-green ring-offset-1 border-farma-green' : ''}
      `}
      aria-label={`Zona ${t(zone.labelKey)}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-gray-600">{zone.icon}</span>
        <h3 className="font-bold text-gray-800 text-sm">{t(zone.labelKey)}</h3>
        <span className="ml-auto text-xs text-gray-400 bg-white rounded px-1.5 py-0.5 border border-gray-200">
          {products.length} productes
        </span>
      </div>
      <p className="text-xs text-gray-500 italic mb-3">{zone.description}</p>

      {products.length === 0 ? (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-xs text-gray-400">
          Arrossega productes aquí ↓
        </div>
      ) : (
        <div className="space-y-1">
          {products.map((p) => (
            <DraggableProduct key={p.id} product={p} inShelf />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MerchandisingModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [checkedMessage, setCheckedMessage] = useState<string | null>(null);
  const [products, setProducts] = useState<ShelfProduct[]>(INITIAL_PRODUCTS);
  const [zones, setZones] = useState<ShelfZone[]>(INITIAL_ZONES);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const activeProduct = INITIAL_PRODUCTS.find((p) => p.id === activeId);

  // Score calculation
  const score = zones.reduce((total, zone) => {
    const zoneProducts = zone.products.map((id) => INITIAL_PRODUCTS.find((p) => p.id === id)!).filter(Boolean);
    let zoneScore = 0;
    zoneProducts.forEach((p) => {
      if (zone.id === 'eye' && p.margin === 'high') zoneScore += 10;
      else if (zone.id === 'eye' && p.margin === 'mid') zoneScore += 5;
      else if (zone.id === 'eye' && p.margin === 'low') zoneScore += 0;
      else if (zone.id === 'hand' && p.margin === 'mid') zoneScore += 10;
      else if (zone.id === 'hand') zoneScore += 3;
      else if (zone.id === 'foot' && p.margin === 'low') zoneScore += 10;
      else if (zone.id === 'foot') zoneScore += 2;
    });
    return total + zoneScore;
  }, 0);

  const maxScore = INITIAL_PRODUCTS.length * 10;
  const pct = Math.round((score / maxScore) * 100);

  const handleCheckScore = async () => {
    const placed = zones.reduce((sum, z) => sum + z.products.length, 0);
    await logAction(
      studentId,
      'merchandising',
      'planogram_check',
      `Comprovació del planograma: ${score}/${maxScore} pts (${pct}%) — ${placed} producte(s) ubicat(s)`,
      pct < 50
    );
    setCheckedMessage(`Puntuació registrada: ${score}/${maxScore} pts (${pct}%)`);
  };

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const productId = String(active.id);
    const targetZoneId = String(over.id) as 'eye' | 'hand' | 'foot';

    // Remove from everywhere
    setZones((prev) =>
      prev.map((z) => ({
        ...z,
        products: z.products.filter((id) => id !== productId),
      }))
    );

    if (targetZoneId === 'eye' || targetZoneId === 'hand' || targetZoneId === 'foot') {
      setZones((prev) =>
        prev.map((z) =>
          z.id === targetZoneId ? { ...z, products: [...z.products, productId] } : z
        )
      );
      // Remove from palette
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } else {
      // Dropped back to palette
      setProducts((prev) => {
        if (prev.find((p) => p.id === productId)) return prev;
        return [...prev, INITIAL_PRODUCTS.find((p) => p.id === productId)!];
      });
    }
  }

  const { setNodeRef: setPaletteNodeRef, isOver: isPaletteOver } = useDroppable({ id: 'palette' });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        🏪 {t('merchandising.title')}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Organitza el lineal de la farmàcia seguint les regles del planograma. Els productes d'alt marge han d'estar al nivell dels ulls.
      </p>

      {/* Score bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <TrendingUp size={16} className="text-farma-green" />
            Puntuació del planograma
          </div>
          <span className={`text-lg font-bold ${pct >= 70 ? 'text-farma-green' : pct >= 40 ? 'text-warning-yellow' : 'text-alert-red'}`}>
            {score} / {maxScore} pts ({pct}%)
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 ${pct >= 70 ? 'bg-farma-green' : pct >= 40 ? 'bg-warning-yellow' : 'bg-alert-red'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {pct >= 70 && (
          <p className="text-xs text-farma-green font-medium mt-1">✅ Excel·lent! Planograma optimitzat per a màximes vendes.</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleCheckScore()}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-farma-green text-white hover:bg-farma-green-dark"
          >
            Comprovar puntuació
          </button>
          {checkedMessage && <span className="text-xs text-gray-600">{checkedMessage}</span>}
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product palette */}
          <div
            ref={setPaletteNodeRef}
            className={`rounded-xl border-2 border-dashed p-4 bg-gray-50 ${isPaletteOver ? 'border-farma-green bg-green-50' : 'border-gray-300'}`}
          >
            <h2 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
              📦 {t('merchandising.products')}
              <span className="ml-auto text-xs text-gray-400 bg-white border border-gray-200 px-1.5 py-0.5 rounded">
                {products.length} disponibles
              </span>
            </h2>
            {products.length === 0 ? (
              <p className="text-xs text-gray-400 italic text-center py-6">Tots els productes estan al lineal!</p>
            ) : (
              <div className="space-y-2">
                {products.map((p) => (
                  <DraggableProduct key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>

          {/* Shelf zones */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-xs text-gray-400 bg-white border border-gray-100 rounded-lg px-3 py-2">
              <Info size={13} />
              Arrossega productes als nivells del lineal. El sistema puntua cada coŀlocació.
            </div>
            {zones.map((zone) => (
              <ShelfDropZone
                key={zone.id}
                zone={zone}
                products={zone.products
                  .map((id) => INITIAL_PRODUCTS.find((p) => p.id === id)!)
                  .filter(Boolean)}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeProduct ? (
            <div className="px-3 py-2 rounded-lg border-2 border-farma-green bg-white shadow-xl flex items-center gap-2 text-sm font-medium">
              <span className="text-xl">{activeProduct.emoji}</span>
              {activeProduct.name}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
