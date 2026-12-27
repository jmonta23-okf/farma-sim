import { useTranslation } from 'react-i18next';
import LocalSimulationBadge from '../../components/shared/LocalSimulationBadge';
import { useAuthStore } from '../../app/store';
import { logAction } from '../../lib/actionLogger';
import { useState } from 'react';
import { Snowflake, AlertTriangle, CheckCircle, Thermometer } from 'lucide-react';

interface ColdChainDrug {
  id: string;
  drugCn: string;
  drugName: string;
  currentTemp: number; // Temperatura actual
  requiredMinTemp: number;
  requiredMaxTemp: number;
  lastTempCheck: string;
  isInFridge: boolean;
  timeOutOfFridge?: number; // minuts fora de la nevera
}

const MOCK_COLD_CHAIN_DRUGS: ColdChainDrug[] = [
  {
    id: 'cold1',
    drugCn: '456789',
    drugName: 'Insulina Glargina 100UI/ml',
    currentTemp: 4.2,
    requiredMinTemp: 2,
    requiredMaxTemp: 8,
    lastTempCheck: '2025-06-10 09:00',
    isInFridge: true,
  },
  {
    id: 'cold2',
    drugCn: '111222',
    drugName: 'Vacuna gripal tetravalent',
    currentTemp: 5.1,
    requiredMinTemp: 2,
    requiredMaxTemp: 8,
    lastTempCheck: '2025-06-10 09:00',
    isInFridge: true,
  },
  {
    id: 'cold3',
    drugCn: '333444',
    drugName: 'Insulina ràpida 100UI/ml',
    currentTemp: 9.5, // Fora de rang!
    requiredMinTemp: 2,
    requiredMaxTemp: 8,
    lastTempCheck: '2025-06-10 08:30',
    isInFridge: true,
    timeOutOfFridge: 15,
  },
  {
    id: 'cold4',
    drugCn: '555666',
    drugName: 'Vacuna MMR',
    currentTemp: 12.3, // Crític!
    requiredMinTemp: 2,
    requiredMaxTemp: 8,
    lastTempCheck: '2025-06-10 07:00',
    isInFridge: false,
    timeOutOfFridge: 120, // 2 hores fora!
  },
];

export default function ColdChainModule() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const [coldDrugs, setColdDrugs] = useState<ColdChainDrug[]>(MOCK_COLD_CHAIN_DRUGS);

  const drugsInFridge = coldDrugs.filter((d) => d.isInFridge).length;
  const drugsOutOfTemp = coldDrugs.filter(
    (d) => d.currentTemp < d.requiredMinTemp || d.currentTemp > d.requiredMaxTemp
  ).length;

  const getTempColor = (drug: ColdChainDrug) => {
    if (drug.currentTemp < drug.requiredMinTemp) return 'text-clinical-blue';
    if (drug.currentTemp > drug.requiredMaxTemp) return 'text-alert-red';
    return 'text-farma-green';
  };

  const getStatusIcon = (drug: ColdChainDrug) => {
    if (!drug.isInFridge) {
      return <AlertTriangle className="text-alert-red" size={16} />;
    }
    if (drug.currentTemp < drug.requiredMinTemp || drug.currentTemp > drug.requiredMaxTemp) {
      return <AlertTriangle className="text-warning-yellow" size={16} />;
    }
    return <CheckCircle className="text-farma-green" size={16} />;
  };

  const handleMoveToFridge = async (drugId: string) => {
    const drug = coldDrugs.find((d) => d.id === drugId);
    setColdDrugs((prev) =>
      prev.map((d) =>
        d.id === drugId
          ? { ...d, isInFridge: true, currentTemp: 5.0, timeOutOfFridge: 0 }
          : d
      )
    );
    if (drug) {
      await logAction(
        studentId,
        'backoffice',
        'cold_chain_decision',
        `Decisió de cadena de fred: ${drug.drugName} (${drug.drugCn}) retornada a la nevera — estat previ: ${drug.isInFridge ? 'a la nevera' : 'fora'} · ${drug.currentTemp}°C`,
        false
      );
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
        <Snowflake className="text-clinical-blue" size={24} />
        {t('coldChain.title')}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {t('coldChain.subtitle')}
      </p>
      <LocalSimulationBadge />

      {/* Resum */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('coldChain.total')}</p>
            <p className="text-2xl font-bold text-gray-900">{coldDrugs.length}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('coldChain.inFridge')}</p>
            <p className="text-2xl font-bold text-farma-green">{drugsInFridge}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('coldChain.outOfRange')}</p>
            <p className="text-2xl font-bold text-alert-red">{drugsOutOfTemp}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">{t('coldChain.outFridge')}</p>
            <p className="text-2xl font-bold text-alert-red">
              {coldDrugs.filter((d) => !d.isInFridge).length}
            </p>
          </div>
        </div>
      </div>

      {/* Alerta normativa */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <Snowflake className="text-clinical-blue flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-blue-900 text-sm mb-1">
              {t('coldChain.rulesTitle')}
            </h3>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• {t('coldChain.rule1')}</li>
              <li>• {t('coldChain.rule2')}</li>
              <li>• {t('coldChain.rule3')}</li>
              <li>• {t('coldChain.rule4')}</li>
              <li>• {t('coldChain.rule5')}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Llista de medicaments termolàbils */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
        <div className="px-4 py-3 bg-blue-50 border-b border-blue-200 flex items-center gap-2">
          <Thermometer size={18} className="text-clinical-blue" />
          <h2 className="font-semibold text-sm text-blue-900">{t('coldChain.drugsTitle')}</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colStatus')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">CN</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colDrug')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colTemp')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colRange')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colLastCheck')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colFridge')}</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">{t('coldChain.colAction')}</th>
            </tr>
          </thead>
          <tbody>
            {coldDrugs.map((drug) => (
              <tr
                key={drug.id}
                className={`border-t border-gray-100 ${
                  !drug.isInFridge
                    ? 'bg-red-50'
                    : drug.currentTemp < drug.requiredMinTemp || drug.currentTemp > drug.requiredMaxTemp
                    ? 'bg-yellow-50'
                    : ''
                }`}
              >
                <td className="px-4 py-2">{getStatusIcon(drug)}</td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{drug.drugCn}</td>
                <td className="px-4 py-2 font-medium text-gray-900">{drug.drugName}</td>
                <td className="px-4 py-2">
                  <span className={`font-bold ${getTempColor(drug)}`}>
                    {drug.currentTemp.toFixed(1)}°C
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-gray-600">
                  {drug.requiredMinTemp}°C - {drug.requiredMaxTemp}°C
                </td>
                <td className="px-4 py-2 font-mono text-xs text-gray-600">
                  {drug.lastTempCheck}
                </td>
                <td className="px-4 py-2">
                  {drug.isInFridge ? (
                    <span className="flex items-center gap-1 text-xs text-farma-green">
                      <Snowflake size={14} /> {t('coldChain.inFridge')}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-alert-red font-semibold">
                      <AlertTriangle size={14} /> {t('coldChain.outFridgeMinutes', { minutes: drug.timeOutOfFridge })}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {!drug.isInFridge ? (
                    <button
                      onClick={() => void handleMoveToFridge(drug.id)}
                      className="text-xs px-2 py-1 rounded bg-clinical-blue text-white hover:bg-blue-700 transition-colors flex items-center gap-1"
                    >
                      <Snowflake size={12} /> {t('coldChain.putInFridge')}
                    </button>
                  ) : (
                    <span className="text-xs text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Llegenda */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
        <h3 className="text-xs font-semibold text-gray-700 mb-2">{t('coldChain.legendTitle')}</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="text-farma-green" size={14} />
            <span>{t('coldChain.legendOk')}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-warning-yellow" size={14} />
            <span>{t('coldChain.legendWarn')}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-alert-red" size={14} />
            <span>{t('coldChain.legendCritical')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Snowflake className="text-clinical-blue" size={14} />
            <span>{t('coldChain.legendTooLow')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
