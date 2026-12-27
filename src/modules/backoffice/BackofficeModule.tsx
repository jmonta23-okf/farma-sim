import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../database/db';
import { daysUntilExpiry, formatDate, formatPrice } from '../../lib/utils';
import { AlertTriangle, CheckCircle, Clock, Package, Snowflake, Lock } from 'lucide-react';
import OrderReceptionModule from './OrderReceptionModule';
import NarcoticBookModule from './NarcoticBookModule';
import ColdChainModule from './ColdChainModule';
import { backofficeTabFromPath, type BackofficeTab } from '../../lib/routeHelpers';

export default function BackofficeModule() {
  const { t } = useTranslation();
  const location = useLocation();
  // La pestanya inicial depèn de la ruta: /backoffice/narcotics obre el Llibre d'Estupefaents
  const [activeTab, setActiveTab] = useState<BackofficeTab>(() =>
    backofficeTabFromPath(location.pathname)
  );

  const expiringDrugs = useLiveQuery(async () => {
    const all = await db.drugs.toArray();
    return all
      .map((d) => ({ ...d, daysLeft: daysUntilExpiry(d.expirationDate) }))
      .filter((d) => d.daysLeft <= 90)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  });

  const tabs = [
    { id: 'expiry' as BackofficeTab, label: 'Caducitats', icon: Clock, color: 'warning-yellow' },
    { id: 'orders' as BackofficeTab, label: 'Recepció comandes', icon: Package, color: 'clinical-blue' },
    { id: 'narcotics' as BackofficeTab, label: 'Estupefaents', icon: Lock, color: 'alert-red' },
    { id: 'coldchain' as BackofficeTab, label: 'Cadena de fred', icon: Snowflake, color: 'clinical-blue' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        📦 {t('backoffice.title')}
      </h1>

      {/* Pestanyes */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? `border-${tab.color} text-${tab.color}`
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <Icon size={16} className="inline mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contingut de la pestanya activa */}
      {activeTab === 'expiry' && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200 flex items-center gap-2">
          <AlertTriangle size={18} className="text-warning-yellow" />
          <h2 className="font-semibold text-sm text-yellow-800">
            {t('backoffice.expiryControl')} — {t('backoffice.expiringProducts')}
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">CN</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Producte</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Caducitat</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Dies restants</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Estoc</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Preu</th>
              <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">Acció</th>
            </tr>
          </thead>
          <tbody>
            {expiringDrugs?.map((drug) => (
              <tr
                key={drug.id}
                className={`border-t border-gray-100 ${
                  drug.daysLeft <= 0
                    ? 'bg-red-50'
                    : drug.daysLeft <= 30
                    ? 'bg-yellow-50'
                    : ''
                }`}
              >
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{drug.cn}</td>
                <td className="px-4 py-2 font-medium text-gray-900">{drug.name}</td>
                <td className="px-4 py-2 font-mono text-xs">{formatDate(drug.expirationDate)}</td>
                <td className="px-4 py-2">
                  {drug.daysLeft <= 0 ? (
                    <span className="badge-estup">CADUCAT</span>
                  ) : drug.daysLeft <= 30 ? (
                    <span className="text-alert-red font-semibold text-xs flex items-center gap-1">
                      <Clock size={12} /> {drug.daysLeft}d
                    </span>
                  ) : (
                    <span className="text-warning-yellow text-xs font-medium">{drug.daysLeft}d</span>
                  )}
                </td>
                <td className="px-4 py-2 text-xs">{drug.stock}</td>
                <td className="px-4 py-2 text-xs font-semibold">{formatPrice(drug.price)}</td>
                <td className="px-4 py-2">
                  <button className="text-xs px-2 py-1 rounded bg-alert-red text-white hover:bg-alert-red-light transition-colors">
                    {t('backoffice.markReturn')}
                  </button>
                </td>
              </tr>
            ))}
            {(!expiringDrugs || expiringDrugs.length === 0) && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">
                  <CheckCircle size={20} className="inline mr-1 text-farma-green" />
                  Tots els productes tenen caducitats correctes.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}

      {activeTab === 'orders' && <OrderReceptionModule />}
      {activeTab === 'narcotics' && <NarcoticBookModule />}
      {activeTab === 'coldchain' && <ColdChainModule />}
    </div>
  );
}
