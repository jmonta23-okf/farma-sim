import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../app/store';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FlaskConical,
  Store,
  HeartPulse,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  Globe,
  Scale,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import LicenseFooter from './LicenseFooter';
import PanicRgpdButton from './PanicRgpdButton';

interface NavSection {
  labelKey: string;
  icon: React.ReactNode;
  children: { to: string; labelKey: string }[];
}

const navSections: NavSection[] = [
  {
    labelKey: 'nav.pos',
    icon: <ShoppingCart size={18} />,
    children: [
      { to: '/pos', labelKey: 'nav.dispensing' },
      { to: '/pos/history', labelKey: 'nav.history' },
    ],
  },
  {
    labelKey: 'nav.backoffice',
    icon: <Package size={18} />,
    children: [
      { to: '/backoffice', labelKey: 'nav.expiry' },
      { to: '/backoffice/narcotics', labelKey: 'nav.narcotics' },
      { to: '/backoffice/sigre', labelKey: 'nav.sigre' },
    ],
  },
  {
    labelKey: 'nav.laboratory',
    icon: <FlaskConical size={18} />,
    children: [
      { to: '/laboratory', labelKey: 'nav.labWork' },
      { to: '/laboratory/pnt', labelKey: 'nav.pnt' },
    ],
  },
  {
    labelKey: 'nav.merchandising',
    icon: <Store size={18} />,
    children: [{ to: '/merchandising', labelKey: 'nav.planogram' }],
  },
  {
    labelKey: 'nav.health',
    icon: <HeartPulse size={18} />,
    children: [
      // /health és el mòdul d'emergències (SVB); la somatometria viu a /health/vitals
      { to: '/health', labelKey: 'nav.emergency' },
      { to: '/health/vitals', labelKey: 'nav.vitals' },
    ],
  },
  {
    labelKey: 'nav.academy',
    icon: <GraduationCap size={18} />,
    children: [
      { to: '/gamification', labelKey: 'nav.missions' },
      { to: '/gamification/achievements', labelKey: 'nav.achievements' },
      { to: '/project', labelKey: 'nav.intermodularProject' },
      { to: '/gamification/teacher', labelKey: 'nav.teacherPanel' },
    ],
  },
];

export default function Sidebar() {
  const { t, i18n } = useTranslation();
  const role = useAuthStore((s) => s.role);
  const studentId = useAuthStore((s) => s.studentId);
  const studentName = useAuthStore((s) => s.studentName);
  const switchProfile = useAuthStore((s) => s.switchProfile);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(
    Object.fromEntries(navSections.map((s) => [s.labelKey, true]))
  );
  const [isLicenseOpen, setLicenseOpen] = useState(false);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const cycleLang = () => {
    const langs = ['ca', 'es', 'en'] as const;
    const currentIdx = langs.indexOf(i18n.language as typeof langs[number]);
    const nextLang = langs[(currentIdx + 1) % langs.length];
    i18n.changeLanguage(nextLang);
  };

  // Filtre de navegació segons el rol (presentacional: les rutes tenen la seva pròpia guarda)
  const filteredSections = navSections.flatMap((section) => {
    if (role === 'student_year1' && section.labelKey === 'nav.laboratory') return [];
    const children =
      role === 'teacher'
        ? section.children
        : section.children.filter((c) => c.labelKey !== 'nav.teacherPanel');
    return [{ ...section, children }];
  });

  return (
    <aside
      className="w-64 min-h-screen bg-sidebar-bg text-gray-300 flex flex-col border-r border-gray-700"
      aria-label="Navegació principal"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="text-2xl">🏥</span>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              FARMA‑SIM
            </h1>
            <p className="text-xs text-gray-400">{t('app.subtitle')}</p>
          </div>
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {/* Dashboard link */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded-md text-sm mb-1 transition-colors ${
              isActive
                ? 'bg-sidebar-active text-white font-medium'
                : 'hover:bg-sidebar-hover text-gray-300'
            }`
          }
        >
          <LayoutDashboard size={18} />
          <span>{t('nav.dashboard')}</span>
        </NavLink>

        {/* Sections */}
        {filteredSections.map((section) => {
          const isOpen = openSections[section.labelKey];

          return (
            <div key={section.labelKey} className="mb-1">
              <button
                onClick={() => toggleSection(section.labelKey)}
                className="flex items-center justify-between w-full px-3 py-2 text-sm rounded-md hover:bg-sidebar-hover transition-colors"
                aria-expanded={isOpen}
              >
                <span className="flex items-center gap-2">
                  {section.icon}
                  <span>{t(section.labelKey)}</span>
                </span>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {isOpen && (
                <div className="ml-6 mt-0.5 space-y-0.5">
                  {section.children.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      className={({ isActive }) =>
                        `block px-3 py-1.5 text-xs rounded transition-colors ${
                          isActive
                            ? 'bg-sidebar-active text-white font-medium'
                            : 'hover:bg-sidebar-hover text-gray-400'
                        }`
                      }
                    >
                      {t(child.labelKey)}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-gray-700 space-y-2">
        {/* Perfil actiu + botó per canviar d'alumne / rol */}
        <button
          onClick={switchProfile}
          className="flex items-center gap-2 w-full px-3 py-2 text-xs rounded-md border border-gray-600 hover:bg-sidebar-hover transition-colors text-left"
          aria-label={t('profile.switch')}
          title={t('profile.switch')}
        >
          <Users size={14} className="flex-shrink-0" />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-gray-200">
              {studentName || t('profile.noProfile')}
            </span>
            <span className="block truncate text-xs text-gray-400">
              {studentId || '—'} · {t(`roles.${role}`)}
            </span>
            <span className="block text-xs text-farma-green-light">{t('profile.switch')}</span>
          </span>
        </button>
        {/* Pànic RGPD de l'alumne actiu (no afecta altres alumnes ni la caché offline) */}
        {role !== 'teacher' && (
          <PanicRgpdButton
            variant="student"
            className="flex items-center justify-center gap-1 w-full px-3 py-2 text-xs font-medium rounded-md border border-red-300 text-red-700 hover:bg-red-50 transition-colors"
          />
        )}
        {/* Idioma */}
        <button
          onClick={cycleLang}
          className="flex items-center gap-2 w-full px-3 py-2 text-xs rounded-md hover:bg-sidebar-hover transition-colors"
          aria-label={t('common.changeLanguage')}
title={t('common.changeLanguage')}
        >
          <Globe size={14} />
          <span>{i18n.language.toUpperCase()}</span>
        </button>
        {/* Llicència */}
        <button
          onClick={() => setLicenseOpen(true)}
          className="flex items-center gap-2 w-full px-3 py-2 text-xs rounded-md hover:bg-sidebar-hover transition-colors"
          aria-label={t('sidebar.licenseInfo')}
title={t('sidebar.licenseInfo')}
        >
          <Scale size={14} className="text-farma-green" />
          <span>CC BY-SA 4.0 · GPL-3.0</span>
        </button>
        <div className="text-xs text-gray-600 px-3">
          © 2026 J. Montañà
        </div>
      </div>

      {/* Modal llicència (renderitzat al root) */}
      <LicenseFooter open={isLicenseOpen} onClose={() => setLicenseOpen(false)} />
    </aside>
  );
}
