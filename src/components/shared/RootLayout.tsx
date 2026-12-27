import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../../app/store';
import Sidebar from './Sidebar';
import RoleSelectorModal from './RoleSelectorModal';

export default function RootLayout() {
  // Canvia quan s'obre o es tanca el selector → el modal es remunta net.
  const modalKey = useAuthStore((s) => `${s.hasSelectedProfile}-${s.isProfileModalOpen}`);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <Outlet />
      </main>
      {/* Selector de perfil: es mostra sol si no hi ha perfil triat i quan s'obre des del Sidebar o des d'una guarda */}
      <RoleSelectorModal key={modalKey} />
    </div>
  );
}
