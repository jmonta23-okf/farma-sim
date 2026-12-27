import { useTranslation } from 'react-i18next';
import type { DrugProduct } from '../../types/models';
import { formatPrice } from '../../lib/utils';
import { Snowflake, Car, Sun, AlertTriangle } from 'lucide-react';

interface ProductBoxProps {
  drug: DrugProduct;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showStock?: boolean;
}

const CATEGORY_STYLES: Record<DrugProduct['category'], { badge: string; border: string }> = {
  RX:    { badge: 'badge-rx',    border: 'border-blue-200' },
  EFP:   { badge: 'badge-efp',   border: 'border-green-200' },
  EFG:   { badge: 'badge-efg',   border: 'border-teal-200' },
  PSICO: { badge: 'badge-psico', border: 'border-purple-200' },
  ESTUP: { badge: 'badge-estup', border: 'border-red-300' },
  PARA:  { badge: 'badge-para',  border: 'border-amber-200' },
};

function SymbolIcon({ symbol }: { symbol: string }) {
  const { t } = useTranslation();
  switch (symbol) {
    case 'fred':
      return <span title={t('productBox.cold')}><Snowflake size={12} className="text-blue-500" /></span>;
    case 'conduccio':
      return <span title={t('productBox.driving')}><Car size={12} className="text-orange-500" /></span>;
    case 'fotosensibilitat':
      return <span title={t('productBox.photosensitive')}><Sun size={12} className="text-yellow-500" /></span>;
    default:
      return null;
  }
}

export default function ProductBox({
  drug,
  onClick,
  size = 'md',
  showStock = false,
}: ProductBoxProps) {
  const { t } = useTranslation();
  const style = CATEGORY_STYLES[drug.category];

  const isClickable = !!onClick;

  return (
    <div
      role={isClickable ? 'button' : 'article'}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={t('productBox.aria', { name: drug.name, cn: drug.cn, category: drug.category })}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={`
        rounded-lg border-2 bg-white
        ${style.border}
        ${size === 'sm' ? 'p-2' : size === 'lg' ? 'p-4' : 'p-3'}
        ${isClickable ? 'cursor-pointer hover:shadow-md hover:border-farma-green transition-all' : ''}
        select-none
      `}
    >
      {/* Header: category badge + symbols */}
      <div className="flex items-center justify-between mb-1.5">
        <span className={style.badge}>{drug.category}</span>
        <div className="flex items-center gap-1">
          {drug.symbols.map((sym) => (
            <SymbolIcon key={sym} symbol={sym} />
          ))}
          {drug.category === 'ESTUP' && (
            <span title={t('productBox.narcotic')}><AlertTriangle size={12} className="text-red-500" /></span>
          )}
        </div>
      </div>

      {/* Product name */}
      <p className={`font-semibold text-gray-900 leading-tight ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
        {drug.name}
      </p>

      {/* Active principle */}
      <p className="text-xs text-gray-500 mt-0.5 truncate">{drug.activePrinciple}</p>

      {/* Footer: CN + ATC + price */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
        <div>
          <span className="font-mono text-xs text-gray-400">{t('productBox.cn')} </span>
          <span className="font-mono text-xs font-semibold text-gray-700">{drug.cn}</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-bold text-gray-900">{formatPrice(drug.price)}</span>
          <span className="text-xs text-gray-400 ml-1">IVA {drug.iva}%</span>
        </div>
      </div>

      {showStock && (
        <div className="mt-1 text-xs text-gray-500">
          {t('productBox.stock')} <span className={`font-semibold ${drug.stock <= 10 ? 'text-alert-red' : 'text-farma-green'}`}>{drug.stock}</span>
        </div>
      )}
    </div>
  );
}
