import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Avís discret de PWA:
 * - «Sense connexió» quan el navegador perd la xarxa (el SW continua servint la còpia local).
 * - «Nova versió disponible» quan el service worker n'ha instal·lat una de nova.
 *
 * La primera visita NO recarrega la pàgina: `controllerchange` només provoca
 * recàrrega si ja hi havia un controlador previ substituït o si l'usuari ha
 * clicat «Actualitza» (`hadController` + `reloadRequested`).
 */
export default function PwaNotice() {
  const { t } = useTranslation();
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  /** Cert només si l'usuari ha demanat explícitament actualitzar. */
  const reloadRequested = useRef(false);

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
    if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    let cancelled = false;
    // Primera visita: encara no hi havia cap controlador. En aquest cas NO
    // s'ha de recarregar la pàgina quan el Service Worker acabi d'activar-se.
    const hadController = Boolean(sw.controller);

    const markWaiting = (worker: ServiceWorker | null) => {
      if (worker) setWaitingWorker(worker);
    };

    void sw
      .getRegistration()
      .then((registration) => {
        if (!registration || cancelled) return;
        markWaiting(registration.waiting);
        registration.addEventListener('updatefound', () => {
          const fresh = registration.installing;
          if (!fresh) return;
          fresh.addEventListener('statechange', () => {
            if (fresh.state === 'installed' && sw.controller) markWaiting(fresh);
          });
        });
      })
      .catch(() => {
        /* sense Service Worker (dev o navegador antic) */
      });

    const onControllerChange = () => {
      // Només recarrega si ja hi havia un controlador previ substituït o si
      // l'usuari ha clicat «Actualitza».
      if (!hadController && !reloadRequested.current) return;
      window.location.reload();
    };
    sw.addEventListener('controllerchange', onControllerChange);

    return () => {
      cancelled = true;
      sw.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const applyUpdate = () => {
    reloadRequested.current = true;
    if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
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
