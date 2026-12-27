import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../app/store';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../database/db';
import { daysUntilExpiry } from '../../lib/utils';
import NomenclatorStatus from '../../components/shared/NomenclatorStatus';
import {
  ShoppingCart,
  Package,
  FlaskConical,
  AlertTriangle,
  Users,
  Pill,
} from 'lucide-react';

export default function DashboardPage() {
  const { t } = useTranslation();
  const role = useAuthStore((s) => s.role);
  const studentName = useAuthStore((s) => s.studentName);

  const drugCount = useLiveQuery(() => db.drugs.count());
  const patientCount = useLiveQuery(() => db.patients.count());
  const pendingRx = useLiveQuery(() =>
    db.eprescriptions.where('status').equals('PENDING').count()
  );
  const expiringDrugs = useLiveQuery(async () => {
    const all = await db.drugs.toArray();
    return all.filter((d) => daysUntilExpiry(d.expirationDate) <= 90).length;
  });

  const stats = [
    {
      label: 'Medicaments registrats',
      value: drugCount ?? '...',
      icon: <Pill className="text-farma-green" size={24} />,
      color: 'bg-green-50 border-green-200',
    },
    {
      label: 'Pacients actius',
      value: patientCount ?? '...',
      icon: <Users className="text-clinical-blue" size={24} />,
      color: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Receptes pendents',
      value: pendingRx ?? '...',
      icon: <ShoppingCart className="text-farma-green" size={24} />,
      color: 'bg-green-50 border-green-200',
    },
    {
      label: 'Productes pròxims a caducar',
      value: expiringDrugs ?? '...',
      icon: <AlertTriangle className="text-warning-yellow" size={24} />,
      color: 'bg-yellow-50 border-yellow-200',
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          🏥 {t('nav.dashboard')}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Benvingut/da, <span className="font-medium">{studentName}</span> —{' '}
          <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
            {role}
          </span>
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-lg border p-4 ${stat.color} flex items-start gap-3`}
          >
            <div className="mt-0.5">{stat.icon}</div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-600">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Nomenclátor Status */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          📋 Nomenclátor de Facturación (Ministeri de Sanitat)
        </h2>
        <NomenclatorStatus />
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Accés ràpid</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickAction
          icon={<ShoppingCart size={20} />}
          title="Dispensació al Taulell"
          description="Atendre pacients, escanejar receptes i dispensar medicaments."
          to="/pos"
          color="bg-farma-green"
        />
        <QuickAction
          icon={<Package size={20} />}
          title="Control de Caducitats"
          description="Revisar l'inventari i detectar productes pròxims a caducar."
          to="/backoffice"
          color="bg-warning-yellow"
        />
        <QuickAction
          icon={<FlaskConical size={20} />}
          title="Laboratori Magistral"
          description="Preparar fórmules magistrals amb l'utillatge adequat."
          to="/laboratory"
          color="bg-clinical-blue"
        />
      </div>
    </div>
  );
}

function QuickAction({
  icon,
  title,
  description,
  to,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  to: string;
  color: string;
}) {
  return (
    <a
      href={to}
      className="block rounded-lg border border-gray-200 bg-white p-4 hover:shadow-md transition-shadow"
    >
      <div
        className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${color} text-white mb-3`}
      >
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    </a>
  );
}
