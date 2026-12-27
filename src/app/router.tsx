import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import RootLayout from '../components/shared/RootLayout';
import RequireRole from '../components/shared/RequireRole';
import DashboardPage from '../modules/dashboard/DashboardPage';
import PosModule from '../modules/pos/PosModule';
import BackofficeModule from '../modules/backoffice/BackofficeModule';
import SigreGame from '../modules/backoffice/SigreGame';
import LaboratoryModule from '../modules/laboratory/LaboratoryModule';
import PntFormModule from '../modules/laboratory/PntFormModule';
import MerchandisingModule from '../modules/merchandising/MerchandisingModule';
import HealthModule from '../modules/health/HealthModule';
import SomatometryModule from '../modules/health/SomatometryModule';
import GamificationModule from '../modules/gamification/GamificationModule';
import MissionGuardiaDeMati from '../modules/gamification/missions/MissionGuardiaDeMati';
import MissionRecepcioSostenible from '../modules/gamification/missions/MissionRecepcioSostenible';
import MissionFormulacioEmergencia from '../modules/gamification/missions/MissionFormulacioEmergencia';
import MissionEnglishEmergency from '../modules/gamification/missions/MissionEnglishEmergency';
import IntermodularProject from '../modules/project/IntermodularProject';

const LAB_ROLES = ['student_year2', 'teacher'] as const;
const TEACHER_ONLY = ['teacher'] as const;

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'pos', element: <PosModule /> },
      { path: 'pos/history', element: <PosModule /> },
      { path: 'backoffice', element: <BackofficeModule /> },
      { path: 'backoffice/narcotics', element: <BackofficeModule /> },
      { path: 'backoffice/sigre', element: <SigreGame /> },
      {
        path: 'laboratory',
        element: (
          <RequireRole allowed={[...LAB_ROLES]} reasonKey="guards.laboratoryReason">
            <LaboratoryModule />
          </RequireRole>
        ),
      },
      {
        path: 'laboratory/pnt',
        element: (
          <RequireRole allowed={[...LAB_ROLES]} reasonKey="guards.laboratoryReason">
            <PntFormModule />
          </RequireRole>
        ),
      },
      { path: 'merchandising', element: <MerchandisingModule /> },
      { path: 'health', element: <HealthModule /> },
      // /health/emergency feia exactament el mateix que /health (HealthModule és el mòdul SVB)
      { path: 'health/emergency', element: <Navigate to="/health" replace /> },
      { path: 'health/vitals', element: <SomatometryModule /> },
      { path: 'gamification', element: <GamificationModule /> },
      { path: 'gamification/achievements', element: <GamificationModule /> },
      {
        path: 'gamification/teacher',
        element: (
          <RequireRole allowed={[...TEACHER_ONLY]} reasonKey="guards.teacherReason">
            <GamificationModule />
          </RequireRole>
        ),
      },
      { path: 'gamification/trap-cases', element: <GamificationModule /> },
      { path: 'gamification/trap-cases/:id', element: <GamificationModule /> },
      { path: 'gamification/mission/guardia-de-mati', element: <MissionGuardiaDeMati /> },
      { path: 'gamification/mission/recepcio-sostenible', element: <MissionRecepcioSostenible /> },
      { path: 'gamification/mission/formulacio-emergencia', element: <MissionFormulacioEmergencia /> },
      { path: 'gamification/mission/english-emergency', element: <MissionEnglishEmergency /> },
      { path: 'project', element: <IntermodularProject /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
