import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Avís discret de PWA:
 * - «Sense connexió» quan el navegador perd la xarxa (el SW continua servint la còpia local).
 * - «Nova versió disponible» quan el service worker n'ha instal·lat una de nova.
 */
export default function PwaNotice() {
  const { t } = useTranslation();
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    const trackWorker = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          setWaitingWorker(worker);
        }
      });
    };

    void navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) return;
      if (registration.waiting) setWaitingWorker(registration.waiting);
      registration.addEventListener('updatefound', () => trackWorker(registration.installing));
    });
  }, []);

  const applyUpdate = () => {
    if (!waitingWorker) return;
    let reloaded = false;
    const reload = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  };

  if (!offline && !waitingWorker) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[200] flex -translate-x-1/2 flex-wrap items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs text-gray-700 shadow-lg"
    >
      {offline && <span>📴 {t('pwa.offline')}</span>}
      {waitingWorker && (
        <>
          <span>🔄 {t('pwa.updateAvailable')}</span>
          <button
            type="button"
            onClick={applyUpdate}
            className="rounded-md bg-farma-green px-2.5 py-1 text-xs font-semibold text-white hover:bg-farma-green-dark"
          >
            {t('pwa.updateButton')}
          </button>
        </>
      )}
    </div>
  );
}
