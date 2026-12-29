// ═══ BOTÓ «PÀNIC RGPD» — ESBORRAT EN 2 PASSOS ═══
// Diàleg accessible (role="dialog", aria-modal, Escape, focus trap) amb
// confirmació en dos passos: primer es mostra què s'esborrarà i després cal
// escriure ESBORRAR.
//
// · variant="student" (per defecte): esborra NOMÉS les dades de l'alumne actiu.
//   No toca les dades d'altres alumnes ni la caché offline de l'aplicació.
// · variant="global": esborrat TOTAL del navegador; només s'ofereix dins del
//   panell docent (protegit pel PIN).

import { useCallback, useEffect, useRef, useState, type FC } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, ShieldAlert, Trash2, X } from 'lucide-react';
import { executePanicRgpd, executeStudentPanic } from '../../lib/panicRgpd';
import { useAuthStore } from '../../app/store';
import { useDialogA11y } from '../../hooks/useDialogA11y';

export const PANIC_CONFIRM_WORD = 'ESBORRAR';

interface PanicRgpdButtonProps {
  label?: string;
  className?: string;
  /** `student` (per defecte) esborra només l'alumne actiu; `global` tot el navegador. */
  variant?: 'student' | 'global';
}

const PanicRgpdButton: FC<PanicRgpdButtonProps> = ({
  label,
  className = '',
  variant = 'student',
}) => {
  const { t } = useTranslation();
  const studentId = useAuthStore((s) => s.studentId);
  const isGlobal = variant === 'global';
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [text, setText] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const buttonLabel = label ?? (isGlobal ? t('panic.buttonGlobal') : t('panic.buttonStudent'));

  const close = useCallback(() => {
    if (working) return;
    setOpen(false);
    setStep(1);
    setText('');
    setError('');
  }, [working]);

  const dialogRef = useDialogA11y<HTMLDivElement>(open, close);

  useEffect(() => {
    if (open && step === 2) inputRef.current?.focus();
  }, [open, step]);

  const confirmationValid = text.trim() === PANIC_CONFIRM_WORD;

  const execute = async () => {
    if (!confirmationValid) return;
    setWorking(true);
    setError('');
    try {
      const report = isGlobal
        ? await executePanicRgpd()
        : await executeStudentPanic(studentId);
      if (report.errors.length > 0) {
        console.warn('Pànic RGPD amb avisos:', report.errors);
      }
      setWorking(false);
      window.location.replace('/');
    } catch (e) {
      setWorking(false);
      setError(t('panic.error', { error: (e as Error).message }));
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <RotateCcw size={12} className="inline mr-1" aria-hidden="true" />
        {buttonLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/70 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="panic-title"
            aria-describedby="panic-desc"
            className="bg-white rounded-xl shadow-2xl max-w-md w-full text-slate-800 overflow-hidden outline-none"
          >
            <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-200 bg-red-50">
              <div className="flex items-center gap-2">
                <ShieldAlert size={18} className="text-red-700 shrink-0" aria-hidden="true" />
                <h3 id="panic-title" className="font-extrabold text-sm text-red-900">
                  {isGlobal ? t('panic.titleGlobal') : t('panic.titleStudent')}
                </h3>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={t('panic.close')}
                className="text-slate-600 hover:text-slate-900 rounded p-1"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {step === 1 && (
              <div className="p-4 space-y-3 text-xs">
                <p id="panic-desc" className="font-semibold text-slate-700">
                  {t('panic.intro')}
                </p>
                {isGlobal ? (
                  <>
                    <ul className="space-y-1.5 text-slate-700 font-medium list-disc pl-5">
                      <li>{t('panic.globalItem1')}</li>
                      <li>{t('panic.globalItem2')}</li>
                      <li>{t('panic.globalItem3')}</li>
                      <li>{t('panic.globalItem4')}</li>
                    </ul>
                    <p className="text-xs font-semibold text-amber-800">{t('panic.sharedGlobalNote')}</p>
                  </>
                ) : (
                  <>
                    <ul className="space-y-1.5 text-slate-700 font-medium list-disc pl-5">
                      <li>{t('panic.studentItem1', { id: studentId || '—' })}</li>
                      <li>{t('panic.studentItem2')}</li>
                    </ul>
                    <p className="rounded-md border border-emerald-200 bg-emerald-50 p-2 text-xs text-emerald-900">
                      {t('panic.studentPreserve')}
                    </p>
                    <p className="text-xs text-slate-600">{t('panic.sharedStudentNote')}</p>
                  </>
                )}
                <p className="text-xs text-slate-600">{t('panic.irreversible')}</p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 font-bold hover:bg-slate-50"
                  >
                    {t('panic.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-800 text-white font-bold flex items-center gap-1.5"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                    {t('panic.continue')}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="p-4 space-y-3 text-xs">
                <p className="text-slate-700 font-semibold">{t('panic.step2', { word: PANIC_CONFIRM_WORD })}</p>
                <label htmlFor="panic-confirm" className="block text-xs font-bold text-slate-600 uppercase">
                  {t('panic.confirmLabel')}
                </label>
                <input
                  ref={inputRef}
                  id="panic-confirm"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={PANIC_CONFIRM_WORD}
                  aria-invalid={text.length > 0 && !confirmationValid}
                  className="w-full font-mono text-sm p-2 border border-slate-300 rounded"
                />

                {error && (
                  <p role="alert" className="text-xs text-red-700 font-semibold">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setText('');
                    }}
                    disabled={working}
                    className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-50"
                  >
                    {t('panic.back')}
                  </button>
                  <button
                    type="button"
                    onClick={execute}
                    disabled={!confirmationValid || working}
                    className="px-3 py-1.5 rounded bg-red-700 hover:bg-red-800 disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold flex items-center gap-1.5"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                    {working ? t('panic.working') : isGlobal ? t('panic.eraseAll') : t('panic.erase')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PanicRgpdButton;
