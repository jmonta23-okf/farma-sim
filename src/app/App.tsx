import AppRouter from './router';
import { useNomenclator } from '../hooks/useNomenclator';
import PwaNotice from '../components/shared/PwaNotice';
import './i18n';

/**
 * Component wrapper per carregar el Nomenclátor de Facturación
 * S'executa un cop al inici de l'aplicació
 */
function NomenclatorLoader() {
  useNomenclator();
  return null;
}

export default function App() {
  return (
    <>
      <NomenclatorLoader />
      <AppRouter />
      <PwaNotice />
    </>
  );
}
