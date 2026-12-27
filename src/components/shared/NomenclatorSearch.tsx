import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useNomenclatorSearch } from '../../hooks/useNomenclator';
import { Search, Pill, AlertTriangle, Info } from 'lucide-react';
import type { NomenclatorDrug } from '../../types/nomenclator';
import { formatPrice } from '../../lib/utils';

interface NomenclatorSearchProps {
  onSelect?: (drug: NomenclatorDrug) => void;
  placeholder?: string;
}

/**
 * Component de cerca avançada per al Nomenclátor de Facturación
 * Permet cercar per Codi Nacional, nom comercial, principi actiu o laboratori
 */
export default function NomenclatorSearch({ 
  onSelect, 
  placeholder,
}: NomenclatorSearchProps) {
  const { t } = useTranslation();
  const { searchTerm, setSearchTerm, results, isSearching } = useNomenclatorSearch();
  const effectivePlaceholder = placeholder ?? t('nomenclatorSearch.placeholder');
  const [selectedDrug, setSelectedDrug] = useState<NomenclatorDrug | null>(null);

  const handleSelect = (drug: NomenclatorDrug) => {
    setSelectedDrug(drug);
    onSelect?.(drug);
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'ALTA':
        return <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.stateActive')}</span>;
      case 'BAJA GENERAL':
        return <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.stateLowered')}</span>;
      case 'BAJA POR NO COMERCIALIZAR':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.stateNotMarketed')}</span>;
      case 'SUSPENSION TEMPORAL':
        return <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.stateSuspended')}</span>;
      default:
        return null;
    }
  };

  const getTipoBadge = (tipo: string) => {
    if (!tipo) return null;
    const tipoLower = tipo.toLowerCase();
    if (tipoLower.includes('generico')) {
      return <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.generic')}</span>;
    }
    if (tipoLower.includes('etica')) {
      return <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">{t('nomenclatorSearch.ethical')}</span>;
    }
    return <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">{tipo}</span>;
  };

  return (
    <div className="w-full">
      {/* Barra de cerca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={effectivePlaceholder}
          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-farma-green focus:border-farma-green transition-all"
          aria-label={t('nomenclatorSearch.ariaSearch')}
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-farma-green"></div>
          </div>
        )}
      </div>

      {/* Resultats de cerca */}
      {results.length > 0 && (
        <div className="mt-2 max-h-96 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-lg">
          {results.map((drug) => (
            <button
              key={drug.codigoNacional}
              onClick={() => handleSelect(drug)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors ${
                selectedDrug?.codigoNacional === drug.codigoNacional ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Pill size={14} className="text-farma-green flex-shrink-0" />
                    <span className="font-semibold text-sm text-gray-900 truncate">
                      {drug.nombreProducto}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                    <span className="font-mono">CN: {drug.codigoNacional}</span>
                    {getTipoBadge(drug.tipoFarmaco)}
                    {getEstadoBadge(drug.estado)}
                  </div>
                  {drug.principioActivo && (
                    <div className="text-xs text-gray-500 mt-1">
                      <span className="font-medium">{t('nomenclatorSearch.activePrinciple')}</span> {drug.principioActivo}
                    </div>
                  )}
                  {drug.nombreLaboratorio && (
                    <div className="text-xs text-gray-500">
                      <span className="font-medium">{t('nomenclatorSearch.lab')}</span> {drug.nombreLaboratorio}
                    </div>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  {drug.precioVentaIVA > 0 && (
                    <div className="text-sm font-bold text-gray-900">
                      {formatPrice(drug.precioVentaIVA)}
                    </div>
                  )}
                  {drug.aportacionBeneficiario && (
                    <div className="text-xs text-gray-500 mt-1">
                      {drug.aportacionBeneficiario}
                    </div>
                  )}
                </div>
              </div>

              {/* Alertes especials */}
              {(drug.especialControlMedico || drug.medicamentoHuerfano || drug.diagnosticoHospitalario || drug.estupefaent || drug.psicotrop || drug.afectaConduccio) && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {drug.estupefaent && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-800 text-[10px] rounded font-bold border border-red-200">
                      {t('nomenclatorSearch.narcotic')}
                    </span>
                  )}
                  {drug.psicotrop && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-100 text-violet-800 text-[10px] rounded font-bold border border-violet-200">
                      {t('nomenclatorSearch.psychotropic')}
                    </span>
                  )}
                  {drug.afectaConduccio && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-[10px] rounded font-bold border border-yellow-200">
                      {t('nomenclatorSearch.driving')}
                    </span>
                  )}
                  {drug.especialControlMedico && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-700 text-xs rounded">
                      <AlertTriangle size={12} />
                      {t('nomenclatorSearch.specialControl')}
                    </span>
                  )}
                  {drug.medicamentoHuerfano && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded">
                      <Info size={12} />
                      {t('nomenclatorSearch.orphan')}
                    </span>
                  )}
                  {drug.diagnosticoHospitalario && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded">
                      <Info size={12} />
                      {t('nomenclatorSearch.hospitalUse')}
                    </span>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Missatge quan no hi ha resultats */}
      {searchTerm.length >= 2 && results.length === 0 && !isSearching && (
        <div className="mt-2 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-sm text-gray-500">
          {t('nomenclatorSearch.noResults', { term: searchTerm })}
        </div>
      )}

      {/* Detall del medicament seleccionat */}
      {selectedDrug && (
        <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-bold text-gray-900">{selectedDrug.nombreProducto}</h3>
              <p className="text-sm text-gray-600 font-mono">CN: {selectedDrug.codigoNacional}</p>
            </div>
            <div className="text-right">
              {selectedDrug.precioVentaIVA > 0 && (
                <div className="text-lg font-bold text-farma-green">
                  {formatPrice(selectedDrug.precioVentaIVA)}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 text-sm">
            {selectedDrug.principioActivo && (
              <div>
                <span className="font-medium text-gray-700">Principi actiu:</span>{' '}
                <span className="text-gray-900">{selectedDrug.principioActivo}</span>
              </div>
            )}
            {selectedDrug.nombreLaboratorio && (
              <div>
                <span className="font-medium text-gray-700">Laboratori:</span>{' '}
                <span className="text-gray-900">{selectedDrug.nombreLaboratorio}</span>
              </div>
            )}
            {selectedDrug.codigoAgrupacionHomogenea && (
              <div>
                <span className="font-medium text-gray-700">{t('nomenclatorSearch.homogeneousGroup')}</span>{' '}
                <span className="text-gray-900 font-mono text-xs">{selectedDrug.codigoAgrupacionHomogenea}</span>
              </div>
            )}
            {selectedDrug.fechaAlta && (
              <div>
                <span className="font-medium text-gray-700">{t('nomenclatorSearch.altDate')}</span>{' '}
                <span className="text-gray-900">{selectedDrug.fechaAlta}</span>
              </div>
            )}
            {selectedDrug.atcCode && (
              <div>
                <span className="font-medium text-gray-700">{t('nomenclatorSearch.atcCode')}</span>{' '}
                <span className="text-gray-900 font-mono text-xs">{selectedDrug.atcCode}</span>
              </div>
            )}
            {selectedDrug.viasAdministracio && selectedDrug.viasAdministracio.length > 0 && (
              <div>
                <span className="font-medium text-gray-700">{t('nomenclatorSearch.adminRoutes')}</span>{' '}
                <span className="text-gray-900">{selectedDrug.viasAdministracio.join(', ')}</span>
              </div>
            )}
            {selectedDrug.nomComercial && (
              <div>
                <span className="font-medium text-gray-700">{t('nomenclatorSearch.tradeName')}</span>{' '}
                <span className="text-gray-900">{selectedDrug.nomComercial}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
