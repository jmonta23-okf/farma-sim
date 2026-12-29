import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TrapCaseReference } from './trapCases';
import { isSafeHttpUrl } from '../../lib/urlSafety';

interface MissionReferencesProps {
  references: TrapCaseReference[];
  className?: string;
}

export default function MissionReferences({ references, className = '' }: MissionReferencesProps) {
  const { t } = useTranslation();
  if (references.length === 0) return null;
  return (
    <div className={`mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200 text-left ${className}`}>
      <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
        <BookOpen size={14} />
        {t('gamification.references')}
      </h4>
      <ul className="space-y-1.5">
        {references.map((ref, index) => (
          <li key={`${ref.label}-${index}`} className="text-xs text-slate-700">
            <span className="font-semibold">{ref.label}</span>
            <span className="ml-1.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-600">
              {ref.organism}
            </span>
            <span className="block text-slate-600">{ref.citation}</span>
            {ref.url && isSafeHttpUrl(ref.url) && (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-clinical-blue underline"
              >
                {ref.url}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
