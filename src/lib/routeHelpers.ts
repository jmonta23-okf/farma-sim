/**
 * Ajudants purs de rutes (sense React ni estat) per poder-los comprovar
 * amb un script de verificació senzill.
 */

export type BackofficeTab = 'expiry' | 'orders' | 'narcotics' | 'coldchain';

/**
 * Normalitza l'identificador d'un cas trampa que arriba per URL.
 * Accepta 'tc01', 'TC01', 'TC1' o 'tc-01' → 'tc01'.
 * Retorna una cadena buida si no sembla un identificador de cas trampa.
 */
export function resolveTrapCaseId(raw: string | undefined | null): string {
  if (!raw) return '';
  const clean = decodeURIComponent(raw).trim().toLowerCase();
  const m = /^tc-?0*(\d{1,2})$/.exec(clean);
  if (m) return `tc${m[1].padStart(2, '0')}`;
  return clean.replace(/[^a-z0-9_-]/g, '');
}

/**
 * Retorna la pestanya inicial del back-office segons el path.
 * '/backoffice/narcotics' → 'narcotics' (i no pas 'expiry').
 */
export function backofficeTabFromPath(pathname: string): BackofficeTab {
  if (pathname.includes('/narcotics')) return 'narcotics';
  return 'expiry';
}

/** Cert si el path correspon a l'historial del TPV. */
export function isPosHistoryPath(pathname: string): boolean {
  return /\/pos\/history\/?$/.test(pathname);
}
