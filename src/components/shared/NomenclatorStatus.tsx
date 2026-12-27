import { useTranslation } from 'react-i18next';
import { useNomenclator } from '../../hooks/useNomenclator';
import { Database, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

/**
 * Component per mostrar l'estat de càrrega del Nomenclátor de Facturación
 */
export default function NomenclatorStatus() {
  const { t } = useTranslation();
  const { isLoading, error, stats, reload } = useNomenclator();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
        <Loader2 className="animate-spin" size={16} />
        <span>{t('nomenclatorStatus.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
        <AlertCircle size={16} />
        <span>{t('nomenclatorStatus.error', { error })}</span>
        <button
          onClick={reload}
          className="ml-auto px-2 py-1 bg-red-100 hover:bg-red-200 rounded text-xs font-medium"
        >
          {t('nomenclatorStatus.retry')}
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Database className="text-farma-green" size={20} />
          <h3 className="font-semibold text-gray-900">{t('nomenclatorStatus.title')}</h3>
        </div>
        <div className="flex items-center gap-1 text-xs text-green-600">
          <CheckCircle2 size={14} />
          <span>{t('nomenclatorStatus.loaded')}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
        <div className="bg-gray-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.total')}</div>
          <div className="font-semibold text-gray-900">{stats.total.toLocaleString()}</div>
        </div>
        <div className="bg-green-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.active')}</div>
          <div className="font-semibold text-green-700">{stats.activos.toLocaleString()}</div>
        </div>
        <div className="bg-blue-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.generics')}</div>
          <div className="font-semibold text-blue-700">{stats.generico.toLocaleString()}</div>
        </div>
        <div className="bg-purple-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.ethical')}</div>
          <div className="font-semibold text-purple-700">{stats.etico.toLocaleString()}</div>
        </div>
        <div className="bg-red-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.specialControl')}</div>
          <div className="font-semibold text-red-700">{stats.controlEspecial.toLocaleString()}</div>
        </div>
        <div className="bg-amber-50 rounded p-2">
          <div className="text-xs text-gray-500">{t('nomenclatorStatus.orphans')}</div>
          <div className="font-semibold text-amber-700">{stats.huerfanos.toLocaleString()}</div>
        </div>
      </div>

      {/* ═══ Camps enriquits AEMPS ═══ */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <h4 className="text-[11px] font-bold text-gray-500 uppercase mb-2">{t('nomenclatorStatus.aempsTitle')}</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="bg-orange-50 rounded p-1.5">
            <div className="text-[10px] text-gray-500">{t('nomenclatorStatus.narcotics')}</div>
            <div className="font-semibold text-orange-700">{stats.estupefaents.toLocaleString()}</div>
          </div>
          <div className="bg-violet-50 rounded p-1.5">
            <div className="text-[10px] text-gray-500">{t('nomenclatorStatus.psychotropics')}</div>
            <div className="font-semibold text-violet-700">{stats.psicotrops.toLocaleString()}</div>
          </div>
          <div className="bg-yellow-50 rounded p-1.5">
            <div className="text-[10px] text-gray-500">{t('nomenclatorStatus.driving')}</div>
            <div className="font-semibold text-yellow-700">{stats.afectenConduccio.toLocaleString()}</div>
          </div>
          <div className="bg-slate-100 rounded p-1.5">
            <div className="text-[10px] text-gray-500">{t('nomenclatorStatus.filteredHospital')}</div>
            <div className="font-semibold text-slate-600">{stats.hospitalaris.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-500 mb-2">
          {t('nomenclatorStatus.sourceLine', {
            narcotics: stats.estupefaents,
            psychotropics: stats.psicotrops,
            driving: stats.afectenConduccio,
          })}
        </p>
        <button
          onClick={async () => {
            if (confirm(t('nomenclatorStatus.reloadConfirm'))) {
              await reload();
            }
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors"
        >
          <Database size={16} />
          {t('nomenclatorStatus.reloadButton')}
        </button>
        <p className="text-xs text-gray-400 mt-1 text-center">
          {t('nomenclatorStatus.reloadHelp')}
        </p>
      </div>
    </div>
  );
}
