import { useTranslation } from 'react-i18next';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { X, Code, BookOpen, Scale, Users, ShieldCheck } from 'lucide-react';

interface LicenseFooterProps {
  open: boolean;
  onClose: () => void;
}

export default function LicenseFooter({ open, onClose }: LicenseFooterProps) {
  const { t } = useTranslation();
  const dialogRef = useDialogA11y(open, onClose);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-farma-green/10 flex items-center justify-center">
              <Scale size={16} className="text-farma-green" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">{t('license.title')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label={t('license.close')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6 text-sm text-gray-700 leading-relaxed">
          {/* ── Llicència dual ── */}
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-farma-green" />
              {t('license.dualTitle')}
            </h3>
            <p className="mb-3 text-gray-600">
              {t('license.dualIntro')}
            </p>
            <div className="space-y-3">
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Code size={14} className="text-blue-600" />
                  <span className="font-bold text-blue-800">{t('license.gplTitle')}</span>
                </div>
                <p className="text-blue-700/80 text-xs leading-relaxed">
                  {t('license.gplText')}
                </p>
              </div>
              <div className="rounded-lg border border-green-200 bg-green-50/50 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen size={14} className="text-green-700" />
                  <span className="font-bold text-green-800">{t('license.ccTitle')}</span>
                </div>
                <p className="text-green-700/80 text-xs leading-relaxed">
                  {t('license.ccBefore')} <strong>{t('license.ccName')}</strong>{t('license.ccAfter')}
                </p>
              </div>
            </div>
          </section>

          {/* ── Co-creació ── */}
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Users size={16} className="text-clinical-blue" />
              {t('license.cocreationTitle')}
            </h3>
            <p className="mb-3 text-gray-600">
              {t('license.cocreationIntro')}
            </p>
            <div className="space-y-3">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-bold text-gray-900 mb-1">{t('license.humanTitle')}</p>
                <p className="text-gray-600 text-xs leading-relaxed">
                  {t('license.humanText')}
                </p>
              </div>
              <div className="rounded-lg border border-purple-200 bg-purple-50/50 p-4">
                <p className="font-bold text-purple-800 mb-1">{t('license.aiTitle')}</p>
                <p className="text-purple-700/80 text-xs leading-relaxed">
                  {t('license.aiText')}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-500 italic border-t border-gray-100 pt-3">
              {t('license.transparency')}
            </p>
          </section>

          {/* ── Declaració d'ús de la intel·ligència artificial ── */}
          <section>
            <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-farma-green" />
              {t('license.aiDeclarationTitle')}
            </h3>
            <p className="text-gray-600 text-xs leading-relaxed">
              {t('license.aiDeclarationText')}
            </p>
          </section>
        </div>

        {/* Footer del modal */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 px-6 py-3 rounded-b-2xl text-[11px] text-gray-400 flex items-center justify-between">
          <span>FARMA-SIM © {new Date().getFullYear()} — Josep Montañà Piqué</span>
          <a
            href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ca"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-farma-green transition-colors"
          >
            {t('license.readFull')}
          </a>
        </div>
      </div>
    </div>
  );
}
