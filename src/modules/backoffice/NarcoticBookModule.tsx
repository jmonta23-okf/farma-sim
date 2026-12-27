import { useTranslation } from 'react-i18next';
import LocalSimulationBadge from '../../components/shared/LocalSimulationBadge';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { useState } from 'react';
import { Lock, AlertTriangle, CheckCircle, FileText } from 'lucide-react';

interface NarcoticRecord {
  id: string;
  timestamp: string;
  drugName: string;
  drugCn: string;
  quantity: number;
  patientDni: string;
  patientName: string;
  prescriberCode: string;
  dispenserId: string;
}

const MOCK_RECORDS: NarcoticRecord[] = [
  {
    id: 'narc1',
    timestamp: '2025-06-10 09:15',
    drugName: 'Metadona 5mg comp.',
    drugCn: '567890',
    quantity: 1,
    patientDni: '12345678A',
    patientName: 'Joan Pou',
    prescriberCode: 'CAT12345',
    dispenserId: 'FAR001',
  },
  {
    id: 'narc2',
    timestamp: '2025-06-09 16:30',
    drugName: 'Diazepam 10mg comp.',
    drugCn: '111222',
    quantity: 10,
    patientDni: '87654321B',
    patientName: 'Maria García',
    prescriberCode: 'CAT67890',
    dispenserId: 'FAR001',
  },
];

interface NewNarcoticDispense {
  drugCn: string;
  drugName: string;
  quantity: number;
  patientDni: string;
  patientName: string;
  prescriberCode: string;
}

export default function NarcoticBookModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [records, setRecords] = useState<NarcoticRecord[]>(MOCK_RECORDS);
  const [showNewRecord, setShowNewRecord] = useState(false);
  const [newDispense, setNewDispense] = useState<NewNarcoticDispense>({
    drugCn: '',
    drugName: '',
    quantity: 1,
    patientDni: '',
    patientName: '',
    prescriberCode: '',
  });

  const handleSubmitRecord = async () => {
    const newRecord: NarcoticRecord = {
      id: `narc${Date.now()}`,
      timestamp: new Date().toLocaleString('ca-ES'),
      dispenserId: 'FAR001', // ID del dispensador (simulat)
      ...newDispense,
    };
    setRecords((prev) => [newRecord, ...prev]);
    await logAction(
      studentId,
      'backoffice',
      'narcotic_book_entry',
      `Assentament al llibre d'estupefaents: ${newDispense.drugName} (${newDispense.drugCn}) x${newDispense.quantity} — pacient ${newDispense.patientName || 'sense nom'} — prescriptor ${newDispense.prescriberCode}`,
      false
    );
    setNewDispense({
      drugCn: '',
      drugName: '',
      quantity: 1,
      patientDni: '',
      patientName: '',
      prescriberCode: '',
    });
    setShowNewRecord(false);
  };

  const isFormValid =
    newDispense.drugCn &&
    newDispense.drugName &&
    newDispense.patientDni &&
    newDispense.prescriberCode &&
    newDispense.quantity > 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
        <Lock className="text-alert-red" size={24} />
        {t('backoffice.narcoticsBook')}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
{t('narcotic.subtitle')}
      </p>
      <LocalSimulationBadge />

      {/* Alerta normativa */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-alert-red flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-red-900 text-sm mb-1">
              {t('narcotic.legalTitle')}
            </h3>
            <ul className="text-xs text-red-800 space-y-1">
              <li>• {t('narcotic.legal1')}</li>
              <li>• {t('narcotic.legal2')}</li>
              <li>• {t('narcotic.legal3')}</li>
              <li>• {t('narcotic.legal4')}</li>
              <li>• {t('narcotic.legal5')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Accions */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-600">
          <FileText size={16} className="inline mr-1" />
          {t('narcotic.totalRecords')} <span className="font-semibold">{records.length}</span>
        </div>
        <button
          onClick={() => setShowNewRecord(!showNewRecord)}
          className="px-4 py-2 bg-alert-red text-white rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center gap-2"
        >
          <Lock size={16} />
          {t('narcotic.newDispense')}
        </button>
      </div>

      {/* Formulari nova dispensació */}
      {showNewRecord && (
        <div className="bg-white rounded-lg border-2 border-alert-red p-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Lock size={16} className="text-alert-red" />
            {t('narcotic.registerTitle')}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.cnLabel')}
              </label>
              <input
                type="text"
                value={newDispense.drugCn}
                onChange={(e) => setNewDispense({ ...newDispense, drugCn: e.target.value })}
                placeholder={t('narcotic.cnPlaceholder')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.drugLabel')}
              </label>
              <input
                type="text"
                value={newDispense.drugName}
                onChange={(e) => setNewDispense({ ...newDispense, drugName: e.target.value })}
                placeholder={t('narcotic.drugPlaceholder')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.qtyLabel')}
              </label>
              <input
                type="number"
                min="1"
                value={newDispense.quantity}
                onChange={(e) =>
                  setNewDispense({ ...newDispense, quantity: parseInt(e.target.value) || 1 })
                }
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.dniLabel')}
              </label>
              <input
                type="text"
                value={newDispense.patientDni}
                onChange={(e) => setNewDispense({ ...newDispense, patientDni: e.target.value })}
                placeholder={t('narcotic.dniPlaceholder')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.patientLabel')}
              </label>
              <input
                type="text"
                value={newDispense.patientName}
                onChange={(e) => setNewDispense({ ...newDispense, patientName: e.target.value })}
                placeholder={t('narcotic.patientPlaceholder')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                {t('narcotic.prescriberLabel')}
              </label>
              <input
                type="text"
                value={newDispense.prescriberCode}
                onChange={(e) => setNewDispense({ ...newDispense, prescriberCode: e.target.value })}
                placeholder={t('narcotic.prescriberPlaceholder')}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-alert-red focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 mt-4">
            <button
              onClick={() => setShowNewRecord(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              {t('narcotic.cancel')}
            </button>
            <button
              onClick={() => void handleSubmitRecord()}
              disabled={!isFormValid}
              className="px-4 py-2 bg-alert-red text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <CheckCircle size={16} />
              {t('narcotic.register')}
            </button>
          </div>
        </div>
      )}

      {/* Taula de registres */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-red-50 border-b border-red-200 flex items-center gap-2">
          <Lock size={18} className="text-alert-red" />
          <h2 className="font-semibold text-sm text-red-900">{t('narcotic.recordsTitle')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colDateTime')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">CN</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colDrug')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colQty')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colDni')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colPatient')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('narcotic.colPrescriber')}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-2 font-mono text-xs text-gray-600">{record.timestamp}</td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{record.drugCn}</td>
                <td className="px-4 py-2 font-medium text-gray-900">{record.drugName}</td>
                <td className="px-4 py-2 text-center font-semibold text-alert-red">
                  {record.quantity}
                </td>
                <td className="px-4 py-2 font-mono text-xs">{record.patientDni}</td>
                <td className="px-4 py-2 text-gray-700">{record.patientName}</td>
                <td className="px-4 py-2 font-mono text-xs text-clinical-blue">
                  {record.prescriberCode}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
