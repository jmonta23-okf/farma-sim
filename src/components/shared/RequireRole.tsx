import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import { useAuthStore } from '../../app/store';
import type { Role } from '../../types/models';

interface RequireRoleProps {
  /** Rols que poden veure el contingut. */
  allowed: Role[];
  /** Claus i18n amb el motiu que es mostra a l'alumnat. */
  reasonKey: string;
  children: ReactNode;
}

/**
 * Guarda de ruta real: si el rol actiu no és a `allowed`, mostra una targeta
 * explicativa amb dos botons (tornar a l'inici o canviar de rol).
 */
export default function RequireRole({ allowed, reasonKey, children }: RequireRoleProps) {
  const { t } = useTranslation();
  const role = useAuthStore((s) => s.role);
  const openProfileModal = useAuthStore((s) => s.openProfileModal);

  if (allowed.includes(role)) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-warning-yellow">
          <Lock size={22} />
        </span>
        <h1 className="mt-4 text-lg font-bold text-gray-900">{t('guards.title')}</h1>
        <p className="mt-2 text-sm text-gray-600">{t(reasonKey)}</p>
        <p className="mt-1 text-xs text-gray-400">
          {t('guards.currentRole', { role: t(`roles.${role}`) })}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            to="/"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {t('guards.goHome')}
          </Link>
          <button
            type="button"
            onClick={openProfileModal}
            className="flex-1 rounded-md bg-farma-green px-3 py-2 text-sm font-semibold text-white hover:bg-farma-green-dark"
          >
            {t('guards.changeRole')}
          </button>
        </div>
      </div>
    </div>
  );
}
