import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Download, Printer, CheckCircle } from 'lucide-react';

interface LabLabel {
  formulaName: string;
  concentration: string;
  totalVolume: number;
  unit: 'g' | 'ml';
  batchNumber: string;
  preparationDate: string;
  expirationDate: string;
  storageConditions: string;
  preparedBy: string;
  warnings?: string[];
}

interface LabLabelGeneratorProps {
  formulaName: string;
  concentration: string;
  totalVolume: number;
  unit: 'g' | 'ml';
  studentId: string;
  onComplete: (label: LabLabel) => void;
}

export default function LabLabelGenerator({
  formulaName,
  concentration,
  totalVolume,
  unit,
  studentId,
  onComplete,
}: LabLabelGeneratorProps) {
  const { t } = useTranslation();
  const [batchNumber, setBatchNumber] = useState('');
  const [preparationDate, setPreparationDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [expirationDate, setExpirationDate] = useState('');
  const [storageConditions, setStorageConditions] = useState('ambient');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [isGenerated, setIsGenerated] = useState(false);

  const generateBatchNumber = () => {
    const date = new Date();
    const batch = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(
      date.getDate()
    ).padStart(2, '0')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    setBatchNumber(batch);
  };

  const calculateExpirationDate = () => {
    const prepDate = new Date(preparationDate);
    const expirationDate = new Date(prepDate);

    // Segons el tipus de preparació
    if (formulaName.toLowerCase().includes('solució')) {
      expirationDate.setMonth(prepDate.getMonth() + 6); // 6 mesos per solucions
    } else if (formulaName.toLowerCase().includes('pomada')) {
      expirationDate.setMonth(prepDate.getMonth() + 12); // 12 mesos per pomades
    } else {
      expirationDate.setMonth(prepDate.getMonth() + 6); // Per defecte 6 mesos
    }

    setExpirationDate(expirationDate.toISOString().split('T')[0]);
  };

  const toggleWarning = (warning: string) => {
    setWarnings((prev) =>
      prev.includes(warning) ? prev.filter((w) => w !== warning) : [...prev, warning]
    );
  };

  const generateLabel = (): LabLabel => {
    const label: LabLabel = {
      formulaName,
      concentration,
      totalVolume,
      unit,
      batchNumber,
      preparationDate,
      expirationDate,
      storageConditions,
      preparedBy: studentId,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
    return label;
  };

  const handleGenerate = () => {
    const label = generateLabel();
    setIsGenerated(true);
    onComplete(label);
  };

  const availableWarnings = [
    'Mantenir fora de l\'abast dels nens',
    'Ús extern',
    'Agitar abans d\'usar',
    'Conservar en nevera (2-8°C)',
    'Protegir de la llum',
    'No utilitzar si l\'envàs està danyat',
  ];

  const storageOptions = [
    { value: 'ambient', label: 'Temperatura ambient (15-25°C)' },
    { value: 'refrigerated', label: 'Refrigerat (2-8°C)' },
    { value: 'cold', label: 'Fred (8-15°C)' },
    { value: 'dark', label: 'Protegit de la llum' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        <Tag className="text-clinical-blue" size={24} />
        {t('laboratory.labelGenerator', 'Generador d\'Etiquetes de Laboratori')}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulari */}
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Fórmula: {formulaName} ({concentration})
            </p>
            <p className="text-sm text-gray-600">
              Volum total: {totalVolume} {unit}
            </p>
          </div>

          {/* Número de lot */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Número de Lot:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                placeholder="YYYYMMDD-XXX"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-clinical-blue focus:border-transparent font-mono"
              />
              <button
                onClick={generateBatchNumber}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold text-sm"
              >
                Generar
              </button>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Data de preparació:
              </label>
              <input
                type="date"
                value={preparationDate}
                onChange={(e) => setPreparationDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-clinical-blue focus:border-transparent"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Data de caducitat:
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={expirationDate}
                  onChange={(e) => setExpirationDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-clinical-blue focus:border-transparent"
                />
                <button
                  onClick={calculateExpirationDate}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold text-sm"
                  title="Calcular automàticament"
                >
                  Auto
                </button>
              </div>
            </div>
          </div>

          {/* Condicions de conservació */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Condicions de conservació:
            </label>
            <select
              value={storageConditions}
              onChange={(e) => setStorageConditions(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-clinical-blue focus:border-transparent"
            >
              {storageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Advertències */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Advertències (opcional):
            </label>
            <div className="space-y-1">
              {availableWarnings.map((warning) => (
                <label
                  key={warning}
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={warnings.includes(warning)}
                    onChange={() => toggleWarning(warning)}
                    className="rounded border-gray-300 text-clinical-blue focus:ring-clinical-blue"
                  />
                  <span className="text-sm text-gray-700">{warning}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Botó de generació */}
          <button
            onClick={handleGenerate}
            disabled={!batchNumber || !expirationDate}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-farma-green text-white rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Tag size={20} />
            Generar Etiqueta
          </button>
        </div>

        {/* Preview de l'etiqueta */}
        <div className="space-y-4">
          <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-6">
            <div className="bg-white border-4 border-gray-800 rounded-lg p-6 space-y-3 font-mono text-sm">
              {/* Capçalera */}
              <div className="text-center border-b-2 border-gray-800 pb-3">
                <h4 className="text-xl font-bold text-gray-900">{formulaName}</h4>
                <p className="text-lg font-semibold text-gray-700">{concentration}</p>
              </div>

              {/* Informació principal */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold">Volum:</span>
                  <span>{totalVolume} {unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Lot:</span>
                  <span>{batchNumber || '---'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Prep.:</span>
                  <span>{preparationDate || '---'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Cad.:</span>
                  <span>{expirationDate || '---'}</span>
                </div>
              </div>

              {/* Condicions de conservació */}
              <div className="bg-blue-50 border border-blue-300 rounded p-2">
                <p className="text-xs font-semibold text-blue-900 mb-1">
                  CONSERVACIÓ:
                </p>
                <p className="text-xs text-blue-800">
                  {storageOptions.find((o) => o.value === storageConditions)?.label}
                </p>
              </div>

              {/* Advertències */}
              {warnings.length > 0 && (
                <div className="bg-red-50 border-2 border-red-400 rounded p-2">
                  <p className="text-xs font-bold text-red-900 mb-1">⚠️ ATENCIÓ:</p>
                  <ul className="space-y-0.5">
                    {warnings.map((warning) => (
                      <li key={warning} className="text-xs text-red-800">
                        • {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Preparador */}
              <div className="border-t-2 border-gray-400 pt-2">
                <p className="text-xs text-gray-600">
                  Preparat per: <span className="font-semibold">{studentId}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Accions */}
          {isGenerated && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-farma-green font-semibold">
                <CheckCircle size={20} />
                Etiqueta generada correctament!
              </div>
              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-clinical-blue text-white rounded-lg font-semibold hover:bg-blue-600">
                  <Printer size={16} />
                  Imprimir
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300">
                  <Download size={16} />
                  Descarregar PDF
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
