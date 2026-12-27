import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../database/db';
import { useSimulationStore, useAuthStore } from '../../app/store';
import { formatPrice, nowMs } from '../../lib/utils';
import {
  checkAllergy,
  checkInteractions,
  clinicalCoverage,
  isPrescriptionExpired,
} from '../../lib/clinicalChecks';
import { logAction } from '../../lib/actionLogger';
import { isPosHistoryPath } from '../../lib/routeHelpers';
import type { Patient, DrugProduct, EPrescription } from '../../types/models';
import type { NomenclatorDrug } from '../../types/nomenclator';
import { Search, UserCircle, ShoppingCart, Trash2, CreditCard, Banknote, PackageCheck, AlertTriangle, XCircle, Database, Receipt, Check, Loader2 } from 'lucide-react';
import BarcodeScannerMock from '../../components/shared/BarcodeScannerMock';
import NomenclatorSearch from '../../components/shared/NomenclatorSearch';

export default function PosModule() {
  const location = useLocation();
  if (isPosHistoryPath(location.pathname)) {
    return <PosHistoryView />;
  }
  return <PosWorkbench />;
}

function PosWorkbench() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{ type: 'allergy' | 'interaction' | 'expired' | 'info'; text: string } | null>(null);
  const [searchMode, setSearchMode] = useState<'local' | 'nomenclator'>('local');
  const [showCashModal, setShowCashModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [cashGiven, setCashGiven] = useState('');
  const [cardStep, setCardStep] = useState<'idle' | 'inserting' | 'processing' | 'approved' | 'signing'>('idle');
  const [paymentDone, setPaymentDone] = useState(false);
  const [receiptLines, setReceiptLines] = useState<string[]>([]);
  const studentId = useAuthStore((s) => s.studentId);

  const { activePatientCip, ticketItems, setActivePatient, addTicketItem, removeTicketItem, clearTicket } = useSimulationStore();

  const patients = useLiveQuery(() => db.patients.toArray());
  const drugs = useLiveQuery(() => db.drugs.toArray());
  const activePatient = useLiveQuery(
    () => (activePatientCip ? db.patients.get(activePatientCip) : undefined),
    [activePatientCip]
  );
  const pendingPrescriptions = useLiveQuery(
    () =>
      activePatientCip
        ? db.eprescriptions
            .where('patientCip')
            .equals(activePatientCip)
            .and((rx) => rx.status === 'PENDING')
            .toArray()
        : [],
    [activePatientCip]
  );

  const filteredDrugs = useMemo(() => {
    if (!drugs || !searchTerm.trim()) return [];
    const q = searchTerm.toLowerCase();
    return drugs
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.cn.includes(q) ||
          d.activePrinciple.toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [drugs, searchTerm]);

  const ticketTotal = ticketItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleBarcodeScan = (barcode: string) => {
    // Try to find the drug by CN (6 digits) or exact match
    const drug = drugs?.find(
      (d) => d.cn === barcode || d.cn === barcode.slice(-6)
    );
    if (drug) {
      handleAddDrug(drug);
    } else {
      setAlertMessage({
        type: 'expired', // reuse expired style for "not found"
        text: `⚠️ Codi ${barcode} no trobat a l'inventari. Verifica el Codi Nacional.`,
      });
    }
  };

  const handleAddDrug = (drug: DrugProduct) => {
    // 1) Al·lèrgies: coincidència exacta o per prefix de grup ATC
    const allergy = checkAllergy(drug.atcCode, activePatient?.allergiesATC);
    if (allergy.matched) {
      setAlertMessage({
        type: 'allergy',
        text:
          allergy.matchType === 'group'
            ? t('pos.alertAllergyGroup', { code: allergy.allergyCode, atc: allergy.drugAtc })
            : t('pos.alertAllergy'),
      });
      return;
    }

    // 2) Interaccions: tiquet actual + receptes actives/pendents del pacient
    const ticketDrugs = ticketItems.map((item) => {
      const d = drugs?.find((x) => x.cn === item.drugCn);
      return { atc: d?.atcCode ?? '', name: d?.name ?? item.drugName };
    });
    const rxDrugs = (pendingPrescriptions ?? []).map((rx) => {
      const d = drugs?.find((x) => x.cn === rx.drugCn);
      return { atc: d?.atcCode ?? '', name: d?.name ?? rx.drugCn };
    });
    const conflicts = checkInteractions({
      drugAtc: drug.atcCode,
      interactionsWith: drug.interactionsWith,
      ticket: ticketDrugs,
      activePrescriptions: rxDrugs,
    });
    if (conflicts.length > 0) {
      const conflict = conflicts[0];
      setAlertMessage({
        type: 'interaction',
        text: t('pos.alertInteractionDetail', {
          trigger: drug.name,
          with: conflict.withDrugName ?? conflict.withAtc,
          source: t(conflict.source === 'ticket' ? 'pos.sourceTicket' : 'pos.sourcePrescription'),
        }),
      });
      return;
    }

    addTicketItem({
      drugCn: drug.cn,
      drugName: drug.name,
      price: drug.price,
      iva: drug.iva,
      quantity: 1,
    });

    // 3) Honestedat: cobertura real de la comprovació clínica
    const coverage = clinicalCoverage(drug.atcCode, drug.interactionsWith);
    if (coverage === 'none') {
      setAlertMessage({ type: 'info', text: t('pos.alertNoAtc', { name: drug.name }) });
    } else if (coverage === 'partial') {
      setAlertMessage({ type: 'info', text: t('pos.alertPartialCoverage', { name: drug.name }) });
    }
    setSearchTerm('');
  };

  /** Afegeix un medicament des d'una recepta pendent, comprovant-ne la caducitat. */
  const handleAddFromPrescription = async (rx: EPrescription, drug: DrugProduct | undefined) => {
    if (isPrescriptionExpired(rx.validUntilDate, new Date(nowMs()))) {
      setAlertMessage({ type: 'expired', text: t('pos.alertExpired') });
      await logAction(
        studentId,
        'pos',
        'prescription_expired_blocked',
        `Recepta caducada bloquejada: CN ${rx.drugCn} — vàlida fins ${rx.validUntilDate}`,
        true
      );
      return;
    }
    if (drug) handleAddDrug(drug);
  };

  /**
   * Converteix un medicament del Nomenclátor a un DrugProduct temporal
   * per poder afegir-lo al tiquet
   */
  const handleNomenclatorSelect = (nomDrug: NomenclatorDrug) => {
    // Convertir NomenclatorDrug a DrugProduct temporal
    const tempDrug: DrugProduct = {
      id: `nom-${nomDrug.codigoNacional}`,
      cn: nomDrug.codigoNacional,
      name: nomDrug.nombreProducto,
      activePrinciple: nomDrug.principioActivo,
      atcCode: nomDrug.atcCode || '',
      category: nomDrug.tipoFarmaco?.includes('Generico') ? 'EFG' : 'RX',
      symbols: [],
      price: nomDrug.precioVentaIVA,
      iva: 4, // IVA reduït per defecte per a medicaments
      stock: 999, // Stock simulat
      expirationDate: '2026-12-31',
      interactionsWith: [],
      sigreBin: 'white',
    };

    handleAddDrug(tempDrug);
  };

  const selectPatient = (p: Patient) => {
    setActivePatient(p.cip);
    setShowPatientModal(false);
  };

  // ── Pagament en EFECTIU ──
  const openCashPay = () => {
    setCashGiven('');
    setShowCashModal(true);
  };

  const handleCashPay = async () => {
    const amount = parseFloat(cashGiven);
    if (isNaN(amount) || amount < ticketTotal) return;
    const change = amount - ticketTotal;
    setReceiptLines([
      `Total: ${formatPrice(ticketTotal)}`,
      `Efectiu: ${formatPrice(amount)}`,
      `Canvi: ${formatPrice(change)}`,
      `Pagat en efectiu · Calaix obert! 💰`,
    ]);
    await finalizePayment('cash');
    setShowCashModal(false);
  };

  // ── Pagament amb TARGETA ──
  const openCardPay = () => {
    setCardStep('inserting');
    setShowCardModal(true);
    // Sequència animada del TPV
    setTimeout(() => setCardStep('processing'), 900);
    setTimeout(() => setCardStep('approved'), 2200);
    setTimeout(() => setCardStep('signing'), 3300);
    setTimeout(async () => {
      setReceiptLines([
        `Total: ${formatPrice(ticketTotal)}`,
        `Targeta: •••• ${Math.floor(1000 + Math.random() * 9000)}`,
        `Autorització: ${String(Math.floor(100000 + Math.random() * 900000))}`,
        `Operació aprovada ✅`,
      ]);
      await finalizePayment('card');
      setShowCardModal(false);
    }, 4500);
  };

  // ── Finalitzar pagament ──
  const finalizePayment = async (method: 'cash' | 'card') => {
    await logAction(studentId, 'pos', 'payment', `Pagament amb ${method === 'cash' ? 'efectiu' : 'targeta'} — Total: ${formatPrice(ticketTotal)} — ${ticketItems.length} article(s)`, false);

    // Marcar receptes com DISPENSADES
    if (activePatientCip) {
      const pending = await db.eprescriptions
        .where('patientCip')
        .equals(activePatientCip)
        .and((rx) => rx.status === 'PENDING')
        .toArray();
      for (const rx of pending) {
        await db.eprescriptions.update(rx.id, { status: 'DISPENSED' });
      }
    }

    setPaymentDone(true);
    clearTicket();
  };

  const closeReceipt = () => {
    setPaymentDone(false);
    setReceiptLines([]);
  };

  return (
    <div className="flex h-full">
      {/* Left Panel: Patient + Alerts */}
      <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
        {/* Patient info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-1">
              <UserCircle size={16} />
              {t('pos.activePatient')}
            </h2>
            <button
              onClick={() => setShowPatientModal(true)}
              className="text-xs text-clinical-blue hover:underline"
            >
              {t('pos.selectPatient')}
            </button>
          </div>
          {activePatient ? (
            <div className="space-y-1">
              <p className="font-semibold text-gray-900">
                {activePatient.fullName}
              </p>
              <p className="font-mono text-xs text-gray-500">
                CIP: {activePatient.cip}
              </p>
              <p className="font-mono text-xs text-gray-500">
                DNI: {activePatient.dni}
              </p>
              {activePatient.allergiesATC.length > 0 && (
                <div className="alert-danger text-xs mt-2 flex items-start gap-1">
                  <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-semibold">{t('pos.allergies')}:</span>{' '}
                    {activePatient.allergiesATC.join(', ')}
                  </div>
                </div>
              )}
              {activePatient.chronicConditions.length > 0 && (
                <div className="text-xs text-gray-600 mt-1">
                  <span className="font-medium">{t('pos.conditions')}:</span>{' '}
                  {activePatient.chronicConditions.join(', ')}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">{t('pos.noPatient')}</p>
          )}
        </div>

        {/* Pending Prescriptions */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
            {t('pos.pendingPrescriptions')}
          </h3>
          {pendingPrescriptions && pendingPrescriptions.length > 0 ? (
            <div className="space-y-2">
              {pendingPrescriptions.map((rx) => {
                const drug = drugs?.find((d) => d.cn === rx.drugCn);
                return (
                  <button
                    key={rx.id}
                    onClick={() => void handleAddFromPrescription(rx, drug)}
                    className="w-full text-left p-2 rounded border border-gray-200 hover:border-farma-green hover:bg-green-50 transition-colors text-xs"
                  >
                    <p className="font-medium text-gray-900">
                      {drug?.name ?? rx.drugCn}
                    </p>
                    <p className="text-gray-500 mt-0.5">
                      {rx.dosageInstructions}
                    </p>
                    <p className="font-mono text-gray-400 mt-0.5">
                      Vàlida fins: {rx.validUntilDate}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">
              {t('pos.noPrescriptions')}
            </p>
          )}
        </div>
      </div>

      {/* Right Panel: Search + Ticket */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {/* Top bar: Search */}
        <div className="p-4 bg-white border-b border-gray-200">
          <h1 className="text-lg font-bold text-gray-900 mb-3">
            🛒 {t('pos.title')}
          </h1>
          <p className="text-xs text-gray-400 mb-3">{t('pos.referenceData')}</p>

          {/* Barcode Scanner */}
          <div className="mb-3">
            <BarcodeScannerMock
              onScan={handleBarcodeScan}
              autoFocus={true}
            />
          </div>

          {/* Search Mode Tabs */}
          <div className="flex gap-1 mb-3 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setSearchMode('local')}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                searchMode === 'local'
                  ? 'bg-white text-farma-green shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShoppingCart size={16} />
              Inventari Local
            </button>
            <button
              onClick={() => setSearchMode('nomenclator')}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                searchMode === 'nomenclator'
                  ? 'bg-white text-farma-green shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Database size={16} />
              Nomenclátor Oficial
            </button>
          </div>

          {/* Conditional Search Interface */}
          {searchMode === 'local' ? (
            <>
              {/* Manual search (fallback) */}
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('pos.searchDrug')}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-farma-green focus:border-farma-green"
                  aria-label={t('pos.searchDrug')}
                />
              </div>
              {/* Search results dropdown */}
              {filteredDrugs.length > 0 && (
                <div className="mt-1 max-h-48 overflow-y-auto border border-gray-200 rounded-md bg-white shadow-lg">
                  {filteredDrugs.map((drug) => (
                    <button
                      key={drug.id}
                      onClick={() => handleAddDrug(drug)}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-0 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-sm font-medium">{drug.name}</span>
                        <span className="text-xs text-gray-500 ml-2 font-mono">
                          CN: {drug.cn}
                        </span>
                        <span
                          className={`ml-2 badge-${drug.category.toLowerCase()}`}
                        >
                          {drug.category}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {formatPrice(drug.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <NomenclatorSearch onSelect={handleNomenclatorSelect} />
          )}
        </div>

        {/* Alert */}
        {alertMessage && (
          <div
            role={alertMessage.type === 'info' ? 'status' : 'alert'}
            aria-live={alertMessage.type === 'info' ? 'polite' : 'assertive'}
            className={`mx-4 mt-3 p-3 rounded-lg flex items-start gap-2 ${
              alertMessage.type === 'allergy'
                ? 'alert-danger'
                : alertMessage.type === 'interaction'
                ? 'alert-warning'
                : 'alert-info'
            }`}
          >
            <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-sm">{alertMessage.text}</div>
            <button
              type="button"
              onClick={() => setAlertMessage(null)}
              aria-label={t('pos.dismissAlert')}
              className="rounded p-0.5"
            >
              <XCircle size={16} />
            </button>
          </div>
        )}

        {/* Ticket */}
        <div className="flex-1 p-4">
          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-1 mb-3">
            <ShoppingCart size={16} />
            {t('pos.ticket')}
          </h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    {t('pos.cn')}
                  </th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-gray-600">
                    {t('pos.product')}
                  </th>
                  <th className="text-right px-4 py-2 text-xs font-semibold text-gray-600">
                    {t('pos.price')}
                  </th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {ticketItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-xs">
                      {t('common.noResults')}
                    </td>
                  </tr>
                ) : (
                  ticketItems.map((item) => (
                    <tr key={item.drugCn} className="border-t border-gray-100">
                      <td className="px-4 py-2 font-mono text-xs text-gray-500">
                        {item.drugCn}
                      </td>
                      <td className="px-4 py-2 text-gray-900">{item.drugName}</td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {formatPrice(item.price)}
                      </td>
                      <td className="px-2 py-2">
                        <button
                          onClick={() => removeTicketItem(item.drugCn)}
                          className="text-gray-400 hover:text-alert-red"
                          aria-label={t('pos.removeItem')}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer: Total + Actions */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold">
              {t('pos.total')}: {formatPrice(ticketTotal)}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clearTicket}
              className="flex items-center gap-1 px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <Trash2 size={14} />
              {t('pos.clearTicket')}
            </button>
            <button onClick={openCashPay} className="flex items-center gap-1 px-4 py-2 text-sm rounded-md bg-yellow-50 border border-yellow-200 text-yellow-800 hover:bg-yellow-100 transition-colors">
              <Banknote size={14} />
              {t('pos.cash')}
            </button>
            <button onClick={openCardPay} className="flex items-center gap-1 px-4 py-2 text-sm rounded-md bg-blue-50 border border-blue-200 text-blue-800 hover:bg-blue-100 transition-colors">
              <CreditCard size={14} />
              {t('pos.card')}
            </button>
            <button
              className="flex items-center gap-1 px-4 py-2 text-sm rounded-md bg-farma-green text-white hover:bg-farma-green-dark transition-colors ml-auto font-medium"
              disabled={ticketItems.length === 0}
            >
              <PackageCheck size={14} />
              {t('pos.dispense')} (F5)
            </button>
          </div>
        </div>
      </div>

      {/* Patient selection modal */}
      {showPatientModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-[500px] max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold">{t('pos.selectPatient')}</h2>
              <button
                type="button"
                onClick={() => setShowPatientModal(false)}
                aria-label={t('common.close')}
              >
                <XCircle size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-2">
              {patients?.map((p) => (
                <button
                  key={p.cip}
                  onClick={() => selectPatient(p)}
                  className="w-full text-left p-3 rounded-md hover:bg-gray-50 border-b border-gray-100"
                >
                  <p className="font-medium text-sm">{p.fullName}</p>
                  <p className="font-mono text-xs text-gray-500">
                    CIP: {p.cip}
                  </p>
                  {p.allergiesATC.length > 0 && (
                    <p className="text-xs text-alert-red mt-0.5">
                      ⚠️ Al·lèrgies: {p.allergiesATC.join(', ')}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          MODAL: Pagament en Efectiu
         ═══════════════════════════════════════ */}
      {showCashModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCashModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-[420px] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                <Banknote size={24} className="text-yellow-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Pagament en Efectiu</h2>
                <p className="text-sm text-gray-500">Obre el calaix i calcula el canvi</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 text-center mb-4">
              <p className="text-xs text-gray-500 mb-1">Total a cobrar</p>
              <p className="text-4xl font-bold text-gray-900">{formatPrice(ticketTotal)}</p>
            </div>

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantitat rebuda del pacient
            </label>
            <div className="relative mb-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">€</span>
              <input
                type="number"
                step="0.01"
                min={ticketTotal}
                value={cashGiven}
                onChange={(e) => setCashGiven(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCashPay()}
                placeholder="0.00"
                autoFocus
                className="w-full pl-8 pr-4 py-3 border-2 border-yellow-200 rounded-xl text-2xl font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-right"
              />
            </div>

            {/* Quick amounts */}
            <div className="flex gap-2 mb-4">
              {[5, 10, 20, 50, 100].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setCashGiven(String(ticketTotal + amt > ticketTotal ? ticketTotal + amt : amt))}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-yellow-50 hover:border-yellow-300 transition-colors"
                >
                  {amt}€
                </button>
              ))}
            </div>

            {/* Change calculation */}
            {cashGiven && !isNaN(parseFloat(cashGiven)) && parseFloat(cashGiven) >= ticketTotal && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 flex items-center justify-between">
                <span className="text-sm text-green-700 font-medium">Canvi a tornar</span>
                <span className="text-2xl font-bold text-green-700">{formatPrice(parseFloat(cashGiven) - ticketTotal)}</span>
              </div>
            )}

            {cashGiven && !isNaN(parseFloat(cashGiven)) && parseFloat(cashGiven) < ticketTotal && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700 text-center">
                Faltan {formatPrice(ticketTotal - parseFloat(cashGiven))}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setShowCashModal(false)} className="flex-1 py-3 text-sm rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors font-medium">
                Cancel·lar
              </button>
              <button
                onClick={handleCashPay}
                disabled={!cashGiven || isNaN(parseFloat(cashGiven)) || parseFloat(cashGiven) < ticketTotal}
                className="flex-1 py-3 text-sm rounded-xl bg-yellow-500 text-white font-bold hover:bg-yellow-600 transition-colors disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Banknote size={16} />
                Cobrar i obrir calaix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          MODAL: Pagament amb Targeta (TPV simulació)
         ═══════════════════════════════════════ */}
      {showCardModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl w-[380px] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* TPV terminal header */}
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-6 text-center text-white">
              <div className="text-[10px] opacity-70 mb-1">📡 TERMINAL TPV · TECBAN</div>
              <div className="text-3xl font-bold tracking-tight">{formatPrice(ticketTotal)}</div>
              <div className="text-xs opacity-70 mt-1">{new Date().toLocaleString('ca-ES')}</div>
            </div>

            {/* Terminal screen */}
            <div className="p-8 flex flex-col items-center min-h-[260px] justify-center">
              {cardStep === 'inserting' && (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-dashed border-blue-300 flex items-center justify-center animate-pulse">
                    <CreditCard size={36} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">Introdueix la targeta</p>
                    <p className="text-sm text-gray-500 mt-1">o apropa-la al lector contactless</p>
                  </div>
                  <div className="flex gap-2 justify-center text-3xl animate-pulse">
                    <span>💳</span>
                    <span className="opacity-50">📱</span>
                  </div>
                </div>
              )}

              {cardStep === 'processing' && (
                <div className="text-center space-y-4">
                  <Loader2 size={48} className="text-blue-600 animate-spin mx-auto" />
                  <div>
                    <p className="font-bold text-gray-900">Processant...</p>
                    <p className="text-sm text-gray-500 mt-1">Comunicant amb el banc</p>
                  </div>
                  <div className="flex gap-1 justify-center">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}

              {cardStep === 'approved' && (
                <div className="text-center space-y-3">
                  <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                    <Check size={40} className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-xl text-green-700">Aprovat! ✅</p>
                    <p className="text-sm text-gray-500 mt-1">Transacció autoritzada</p>
                  </div>
                </div>
              )}

              {cardStep === 'signing' && (
                <div className="text-center space-y-4 w-full">
                  <div className="w-full p-4">
                    <p className="text-xs text-gray-400 mb-2">Signatura digital del client</p>
                    <div className="border-2 border-dashed border-gray-200 rounded-xl h-16 flex items-center justify-center bg-gray-50">
                      <p className="text-sm text-gray-400 italic font-handwriting" style={{ fontFamily: 'cursive' }}>
                        {activePatient?.fullName ?? 'John Smith'} ✍️
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-green-700 font-medium">Esperant tiquet...</p>
                </div>
              )}
            </div>

            {/* Close hint */}
            <div className="p-3 bg-gray-50 border-t text-center">
              <p className="text-[10px] text-gray-400">
                {cardStep === 'inserting' ? 'Insereix o apropa la targeta...' : cardStep === 'processing' ? 'Espera...' : 'El tiquet s\'imprimeix automàticament'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          OVERLAY: Tiquet / Rebut
         ═══════════════════════════════════════ */}
      {paymentDone && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={closeReceipt}>
          <div className="bg-white shadow-2xl w-[340px] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Receipt header */}
            <div className="bg-white p-6 text-center border-b-2 border-dashed border-gray-200">
              <p className="text-lg font-bold text-gray-900">🏥 FARMA·SIM</p>
              <p className="text-[10px] text-gray-400">Simulador d'Oficina de Farmàcia</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{new Date().toLocaleString('ca-ES')}</p>
            </div>

            {/* Receipt body */}
            <div className="p-6 space-y-1 font-mono text-sm">
              <div className="border-b border-dashed border-gray-200 pb-3 mb-3">
                <p className="text-xs text-gray-400 uppercase tracking-wider">Articles</p>
              </div>
              {receiptLines.map((line, i) => (
                <p key={i} className={`${line.startsWith('Total') ? 'font-bold text-base mt-2' : ''} ${line.includes('Canvi') ? 'text-green-700 font-semibold' : ''} ${line.includes('Aprovat') ? 'text-green-700' : ''} ${line.includes('Calaix') ? 'text-yellow-700' : ''}`}>
                  {line}
                </p>
              ))}
              <div className="border-t border-dashed border-gray-200 pt-3 mt-3 text-[10px] text-gray-400 text-center">
                <p>Gràcies per la teva visita!</p>
                <p className="mt-1">Aquest rebut és simulació educativa</p>
              </div>
            </div>

            {/* Close */}
            <button
              onClick={closeReceipt}
              className="w-full py-4 bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
            >
              <Receipt size={16} />
              {t('pos.closeReceipt')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


/** Historial real d'accions del TPV (llegeix db.actionLogs del perfil actiu). */
function PosHistoryView() {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);

  const logs = useLiveQuery(async () => {
    if (!studentId) return [];
    const all = await db.actionLogs.where('studentId').equals(studentId).toArray();
    return all
      .filter((l) => l.module === 'pos')
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [studentId]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('pos.historyTitle')}</h1>
          <p className="mt-1 text-sm text-gray-500">{t('pos.historySubtitle')}</p>
        </div>
        <Link
          to="/pos"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ← {t('pos.backToPos')}
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">{t('pos.historyDate')}</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">{t('pos.historyAction')}</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">{t('pos.historyDetails')}</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">{t('pos.historyResult')}</th>
            </tr>
          </thead>
          <tbody>
            {logs?.map((log) => (
              <tr key={log.id} className="border-t border-gray-100">
                <td className="whitespace-nowrap px-4 py-2 font-mono text-xs text-gray-500">
                  {new Date(log.timestamp).toLocaleString('ca-ES')}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-gray-700">{log.action}</td>
                <td className="px-4 py-2 text-xs text-gray-600">{log.details}</td>
                <td className="px-4 py-2">
                  {log.isError ? (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-alert-red">
                      {t('pos.historyError')}
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-farma-green">
                      {t('pos.historyOk')}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {(!logs || logs.length === 0) && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-400">
                  {t('pos.historyEmpty')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
