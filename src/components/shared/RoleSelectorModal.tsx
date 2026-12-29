import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, UserRound, Presentation, X } from 'lucide-react';
import { useAuthStore } from '../../app/store';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { validateStudentCode } from '../../lib/studentCode';
import { getTeacherPin, teacherPinUsesFallback } from '../../lib/teacherSession';

/**
 * ⚠️ El PIN docent és un BLOQUEIG PEDAGÒGIC / D'UX en el client, NO una mesura
 * de seguretat: el valor viatja dins del bundle JavaScript i qualsevol el pot
 * llegir. Serveix perquè l'alumnat no entri al panell docent per accident.
 * Es pot canviar per entorn amb la variable `VITE_TEACHER_PIN`.
 */
const TEACHER_PIN = getTeacherPin();
/** Cert si el PIN és el d'exemple ('1234', VITE_TEACHER_PIN no definit). */
const PIN_IS_FALLBACK = teacherPinUsesFallback();

type Choice = 'student_year1' | 'student_year2' | 'teacher';

const OPTIONS: { id: Choice; icon: React.ReactNode; labelKey: string; hintKey: string }[] = [
  { id: 'student_year1', icon: <GraduationCap size={20} />, labelKey: 'profile.student1', hintKey: 'profile.student1Hint' },
  { id: 'student_year2', icon: <UserRound size={20} />, labelKey: 'profile.student2', hintKey: 'profile.student2Hint' },
  { id: 'teacher', icon: <Presentation size={20} />, labelKey: 'profile.teacher', hintKey: 'profile.teacherHint' },
];

export default function RoleSelectorModal() {
  const { t } = useTranslation();
  const hasSelectedProfile = useAuthStore((s) => s.hasSelectedProfile);
  const isProfileModalOpen = useAuthStore((s) => s.isProfileModalOpen);
  const selectProfile = useAuthStore((s) => s.selectProfile);
  const closeProfileModal = useAuthStore((s) => s.closeProfileModal);

  const [choice, setChoice] = useState<Choice | null>(null);
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const visible = !hasSelectedProfile || isProfileModalOpen;
  const canClose = hasSelectedProfile;
  const dialogRef = useDialogA11y(visible, closeProfileModal);

  // El component es remunta des de RootLayout amb una `key` quan el modal s'obre o es tanca,
  // per tant no cal cap useEffect per netejar els camps.
  if (!visible) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!choice) {
      setError(t('profile.errorChooseRole'));
      return;
    }
    if (choice === 'teacher') {
      if (pin.trim() !== TEACHER_PIN) {
        setError(t('profile.pinError'));
        return;
      }
      selectProfile({ role: 'teacher', studentId: 'docent', studentName: t('profile.teacherName') });
      return;
    }
    const code = studentId.trim();
    const codeError = validateStudentCode(code);
    if (codeError) {
      setError(t(`profile.codeError.${codeError}`));
      return;
    }
    selectProfile({ role: choice, studentId: code, studentName: studentName.trim() || code });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-selector-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 p-5">
          <div>
            <h2 id="role-selector-title" className="text-lg font-bold text-gray-900">
              {hasSelectedProfile ? t('profile.titleSwitch') : t('profile.title')}
            </h2>
            <p className="mt-1 text-xs text-gray-600">{t('profile.subtitle')}</p>
          </div>
          {canClose && (
            <button
              type="button"
              onClick={closeProfileModal}
              className="rounded-md p-1 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              aria-label={t('common.close')}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {OPTIONS.map((opt) => {
              const active = choice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setChoice(opt.id);
                    setError(null);
                  }}
                  aria-pressed={active}
                  className={`rounded-lg border-2 p-3 text-left transition-colors ${
                    active
                      ? 'border-farma-green bg-green-50'
                      : 'border-gray-200 hover:border-farma-green/50 hover:bg-gray-50'
                  }`}
                >
                  <span className={`flex items-center gap-2 text-sm font-semibold ${active ? 'text-farma-green-dark' : 'text-gray-800'}`}>
                    {opt.icon}
                    {t(opt.labelKey)}
                  </span>
                  <span className="mt-1 block text-xs text-gray-600">{t(opt.hintKey)}</span>
                </button>
              );
            })}
          </div>

          {(choice === 'student_year1' || choice === 'student_year2') && (
            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div>
                <label htmlFor="profile-code" className="block text-xs font-semibold text-gray-700">
                  {t('profile.codeLabel')}
                </label>
                <input
                  id="profile-code"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder={t('profile.codePlaceholder')}
                  autoComplete="off"
                  maxLength={12}
                  aria-describedby="profile-code-hint"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-farma-green focus:outline-none"
                />
                <p id="profile-code-hint" className="mt-1 text-xs text-gray-600">
                  {t('profile.codeHint')}
                </p>
              </div>
              <div>
                <label htmlFor="profile-name" className="block text-xs font-semibold text-gray-700">
                  {t('profile.nameLabel')}
                </label>
                <input
                  id="profile-name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder={t('profile.namePlaceholder')}
                  autoComplete="off"
                  maxLength={40}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-farma-green focus:outline-none"
                />
              </div>
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {t('profile.privacyWarning')}
              </p>
            </div>
          )}

          {choice === 'teacher' && (
            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div>
                <label htmlFor="profile-pin" className="block text-xs font-semibold text-gray-700">
                  {t('profile.pinLabel')}
                </label>
                <input
                  id="profile-pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder={t('profile.pinPlaceholder')}
                  autoComplete="off"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-farma-green focus:outline-none"
                />
              </div>
              {PIN_IS_FALLBACK && (
                <p className="rounded-md border border-amber-300 bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
                  {t('profile.pinFallbackWarning')}
                </p>
              )}
              <p className="text-xs text-gray-600">{t('profile.teacherPinNote')}</p>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-alert-red">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-xs text-gray-600">{t('profile.localNote')}</p>
            <button
              type="submit"
              className="rounded-md bg-farma-green px-4 py-2 text-sm font-semibold text-white hover:bg-farma-green-dark"
            >
              {hasSelectedProfile ? t('profile.submitSwitch') : t('profile.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
