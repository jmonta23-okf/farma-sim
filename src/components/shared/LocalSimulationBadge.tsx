import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';

/**
 * Etiqueta discreta per als mòduls que encara treballen amb dades mock i
 * no desen cap registre (pendent de connectar persistència al Sprint 2).
 */
export default function LocalSimulationBadge() {
  const { t } = useTranslation();
  return (
    <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
      <Info size={14} />
      {t('common.localSimulation')}
    </p>
  );
}
