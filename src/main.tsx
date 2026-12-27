import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './app/App';
import { seedDatabase } from './database/seed';

async function bootstrap() {
  await seedDatabase();
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

bootstrap();

// PWA: el service worker propi (dist/sw.js) només s'ha de registrar en producció
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('No s\'ha pogut registrar el service worker:', error);
    });
  });
}
