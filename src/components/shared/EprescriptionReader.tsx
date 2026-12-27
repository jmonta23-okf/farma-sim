import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../database/db';
import { formatDate } from '../../lib/utils';
import { FileText, Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import type { DrugProduct } from '../../types/models';

interface EprescriptionReaderProps {
  patientCip: string;
  onSelectPrescription?: (drugCn: string, rxId: string) => void;
}

const STATUS_CONFIG = {
  PENDING:   { labelKey: 'eprescription.statusPending', icon: <Clock size={14} />, cls: 'text-clinical-blue bg-blue-50 border-blue-200' },
  DISPENSED: { labelKey: 'eprescription.statusDispensed', icon: <CheckCircle size={14} />, cls: 'text-farma-green bg-green-50 border-green-200' },
  EXPIRED:   { labelKey: 'eprescription.statusExpired', icon: <XCircle size={14} />, cls: 'text-alert-red bg-red-50 border-red-200' },
} as const;

export default function EprescriptionReader({
  patientCip,
  onSelectPrescription,
}: EprescriptionReaderProps) {
  const { t } = useTranslation();
  const prescriptions = useLiveQuery(
    () => db.eprescriptions.where('patientCip').equals(patientCip).toArray(),
    [patientCip]
  );
  const drugs = useLiveQuery(() => db.drugs.toArray());

  const getDrug = (cn: string): DrugProduct | undefined =>
    drugs?.find((d) => d.cn === cn);

  if (!prescriptions || !drugs) {
    return (
      <div className="text-xs text-gray-400 py-4 text-center animate-pulse">
        {t('eprescription.loading')}
      </div>
    );
  }

  if (prescriptions.length === 0) {
    return (
      <div className="text-xs text-gray-400 py-4 text-center italic">
        {t('eprescription.empty')}
      </div>
    );
  }

  return (
    <div className="space-y-2" role="list" aria-label={t('eprescription.listLabel')}>
      {/* CatSalut-style header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-clinical-blue rounded-md text-white text-xs font-semibold mb-3">
        <FileText size={14} />
        <span>{t('eprescription.header')}</span>
      </div>

      {prescriptions.map((rx) => {
        const drug = getDrug(rx.drugCn);
        const config = STATUS_CONFIG[rx.status];

        return (
          <div
            key={rx.id}
            role="listitem"
            className={`
              rounded-md border p-3
              ${rx.status === 'PENDING' && onSelectPrescription
                ? 'cursor-pointer hover:border-farma-green hover:bg-green-50 transition-colors'
                : ''}
              ${rx.status === 'EXPIRED' ? 'opacity-60' : ''}
              bg-white border-gray-200
            `}
            onClick={() => {
              if (rx.status === 'PENDING' && onSelectPrescription) {
                onSelectPrescription(rx.drugCn, rx.id);
              }
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">
                  {drug?.name ?? <span className="font-mono text-gray-500">CN: {rx.drugCn}</span>}
                </p>
                {drug && (
                  <p className="text-xs text-gray-500 truncate">{drug.activePrinciple}</p>
                )}
              </div>
              <span className={`flex items-center gap-1 text-xs font-medium border rounded px-1.5 py-0.5 flex-shrink-0 ${config.cls}`}>
                {config.icon}
                {t(config.labelKey)}
              </span>
            </div>

            <p className="text-xs text-gray-600 mt-1.5 italic">
              "{rx.dosageInstructions}"
            </p>

            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
              <span>{t('eprescription.prescribed', { date: formatDate(rx.prescribedDate) })}</span>
              <span>•</span>
              <span>{t('eprescription.validUntil', { date: formatDate(rx.validUntilDate) })}</span>
            </div>

            {rx.status === 'EXPIRED' && (
              <div className="flex items-center gap-1 mt-1.5 text-xs text-alert-red font-medium">
                <AlertTriangle size={12} />
                {t('eprescription.expiredNote')}
              </div>
            )}

            {rx.status === 'PENDING' && onSelectPrescription && (
              <div className="mt-2 text-xs text-farma-green font-medium">
                {t('eprescription.clickToAdd')}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
