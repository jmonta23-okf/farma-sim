import { useTranslation } from 'react-i18next';
import LocalSimulationBadge from '../../components/shared/LocalSimulationBadge';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Snowflake, Lock } from 'lucide-react';

interface OrderItem {
  id: string;
  drugCn: string;
  drugName: string;
  orderedQuantity: number;
  receivedQuantity: number;
  batchNumber: string;
  expirationDate: string;
  hasDiscrepancy: boolean;
  isColdChain: boolean;
  isNarcotic: boolean;
  discrepancyType?: 'quantity' | 'damaged' | 'wrong_product' | 'expired';
  checked: boolean;
}

const MOCK_ORDER: OrderItem[] = [
  {
    id: 'ord1',
    drugCn: '123456',
    drugName: 'Paracetamol 1g 20 comp.',
    orderedQuantity: 10,
    receivedQuantity: 10,
    batchNumber: 'LOT2024A',
    expirationDate: '2026-12-31',
    hasDiscrepancy: false,
    isColdChain: false,
    isNarcotic: false,
    checked: false,
  },
  {
    id: 'ord2',
    drugCn: '234567',
    drugName: 'Ibuprofèn 600mg 40 comp.',
    orderedQuantity: 15,
    receivedQuantity: 13, // Discrepància de quantitat
    batchNumber: 'LOT2024B',
    expirationDate: '2026-08-15',
    hasDiscrepancy: true,
    isColdChain: false,
    isNarcotic: false,
    discrepancyType: 'quantity',
    checked: false,
  },
  {
    id: 'ord3',
    drugCn: '345678',
    drugName: 'Amoxicil·lina 500mg 20 caps.',
    orderedQuantity: 8,
    receivedQuantity: 8,
    batchNumber: 'LOT2024C',
    expirationDate: '2025-02-15', // Caducitat propera
    hasDiscrepancy: true,
    isColdChain: false,
    isNarcotic: false,
    discrepancyType: 'expired',
    checked: false,
  },
  {
    id: 'ord4',
    drugCn: '456789',
    drugName: 'Insulina Glargina 100UI/ml',
    orderedQuantity: 5,
    receivedQuantity: 5,
    batchNumber: 'LOT2024D',
    expirationDate: '2026-03-20',
    hasDiscrepancy: false,
    isColdChain: true, // Cadena de fred
    isNarcotic: false,
    checked: false,
  },
  {
    id: 'ord5',
    drugCn: '567890',
    drugName: 'Metadona 5mg comp.',
    orderedQuantity: 3,
    receivedQuantity: 3,
    batchNumber: 'LOT2024E',
    expirationDate: '2026-06-30',
    hasDiscrepancy: false,
    isColdChain: false,
    isNarcotic: true, // Estupefaent
    checked: false,
  },
];

/** Llindar de caducitat propera (90 dies) calculat una sola vegada en carregar el mòdul. */
const EXPIRY_WARNING_TIMESTAMP = Date.now() + 90 * 24 * 60 * 60 * 1000;

export default function OrderReceptionModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [orderItems, setOrderItems] = useState<OrderItem[]>(MOCK_ORDER);
  const [showFeedback, setShowFeedback] = useState(false);

  const totalOrdered = orderItems.reduce((sum, item) => sum + item.orderedQuantity, 0);
  const totalReceived = orderItems.reduce((sum, item) => sum + item.receivedQuantity, 0);
  const totalDiscrepancies = orderItems.filter((item) => item.hasDiscrepancy).length;
  const checkedItems = orderItems.filter((item) => item.checked).length;

  const handleCheckItem = (itemId: string) => {
    setOrderItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const allChecked = orderItems.every((item) => item.checked);
  const allDiscrepanciesFound = orderItems
    .filter((item) => item.hasDiscrepancy)
    .every((item) => item.checked);

  const handleCompleteOrder = async () => {
    const omitted = orderItems.filter((item) => item.hasDiscrepancy && !item.checked).length;
    await logAction(
      studentId,
      'backoffice',
      'order_reception',
      `Recepció de comanda confirmada: ${orderItems.length} línies, ${totalDiscrepancies} discrepàncies detectades, ${omitted} sense marcar`,
      omitted > 0
    );
    setShowFeedback(true);
  };

  const getDiscrepancyIcon = (type?: string) => {
    switch (type) {
      case 'quantity':
        return <AlertTriangle className="text-warning-yellow" size={16} />;
      case 'expired':
        return <XCircle className="text-alert-red" size={16} />;
      case 'damaged':
        return <XCircle className="text-alert-red" size={16} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        {t('orderReception.title')}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {t('orderReception.subtitle')}
      </p>
      <LocalSimulationBadge />

      {/* Resum de comanda */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('orderReception.unitsOrdered')}</p>
            <p className="text-2xl font-bold text-gray-900">{totalOrdered}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('orderReception.unitsReceived')}</p>
            <p className="text-2xl font-bold text-gray-900">{totalReceived}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('orderReception.discrepancies')}</p>
            <p className="text-2xl font-bold text-alert-red">{totalDiscrepancies}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('orderReception.verified')}</p>
            <p className="text-2xl font-bold text-farma-green">
              {checkedItems} / {orderItems.length}
            </p>
          </div>
        </div>
      </div>

      {/* Llista de productes */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <h2 className="font-semibold text-sm text-gray-700">{t('orderReception.orderProducts')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">✓</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">CN</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colProduct')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colOrdered')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colReceived')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colBatch')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colExpiry')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('orderReception.colSpecial')}</th>
            </tr>
          </thead>
          <tbody>
            {orderItems.map((item) => (
              <tr
                key={item.id}
                className={`border-t border-gray-100 ${
                  item.checked ? 'bg-green-50' : item.hasDiscrepancy ? 'bg-yellow-50' : ''
                }`}
              >
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleCheckItem(item.id)}
                    aria-label={t('orderReception.toggleCheck', { product: item.drugName })}
                    className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                      item.checked
                        ? 'bg-farma-green border-farma-green text-white'
                        : 'border-gray-300 hover:border-farma-green'
                    }`}
                  >
                    {item.checked && <CheckCircle size={14} />}
                  </button>
                </td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{item.drugCn}</td>
                <td className="px-4 py-2 font-medium text-gray-900">{item.drugName}</td>
                <td className="px-4 py-2 text-center">{item.orderedQuantity}</td>
                <td className="px-4 py-2 text-center">
                  <span
                    className={
                      item.receivedQuantity !== item.orderedQuantity
                        ? 'text-alert-red font-semibold'
                        : ''
                    }
                  >
                    {item.receivedQuantity}
                  </span>
                </td>
                <td className="px-4 py-2 font-mono text-xs">{item.batchNumber}</td>
                <td className="px-4 py-2 font-mono text-xs">
                  <span
                    className={
                      new Date(item.expirationDate).getTime() < EXPIRY_WARNING_TIMESTAMP
                        ? 'text-alert-red font-semibold'
                        : ''
                    }
                  >
                    {item.expirationDate}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-1">
                    {item.isColdChain && (
                      <span className="flex items-center gap-1 text-xs text-clinical-blue">
                        <Snowflake size={14} /> {t('orderReception.cold')}
                      </span>
                    )}
                    {item.isNarcotic && (
                      <span className="flex items-center gap-1 text-xs text-alert-red">
                        <Lock size={14} /> {t('orderReception.narcotic')}
                      </span>
                    )}
                    {item.hasDiscrepancy && getDiscrepancyIcon(item.discrepancyType)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Accions */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {allDiscrepanciesFound ? (
            <span className="text-farma-green flex items-center gap-2">
              <CheckCircle size={16} /> {t('orderReception.allFound')}
            </span>
          ) : (
            <span className="text-warning-yellow flex items-center gap-2">
              <AlertTriangle size={16} /> {t('orderReception.pendingFound')}
            </span>
          )}
        </div>
        <button
          onClick={() => void handleCompleteOrder()}
          disabled={!allChecked || !allDiscrepanciesFound}
          className="px-6 py-2 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {t('orderReception.finish')}
        </button>
      </div>

      {/* Feedback modal */}
      {showFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('orderReception.feedbackTitle')}</h2>
            <p className="text-sm text-gray-600 mb-4">
              {t('orderReception.feedbackText', { count: totalDiscrepancies })}
            </p>
            <button
              onClick={() => setShowFeedback(false)}
              className="w-full px-4 py-2 bg-farma-green text-white rounded-lg font-semibold hover:bg-farma-green-dark transition-colors"
            >
              {t('orderReception.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
