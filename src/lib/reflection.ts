/** Límit de caràcters de la reflexió metacognitiva opcional de l'alumne. */
export const REFLECTION_MAX_LENGTH = 1000;

const KEY_PREFIX = 'farma-sim:reflection:';

/** Clau de localStorage per a la reflexió d'un alumne (normalitzada: trim + majúscules). */
export function reflectionKey(studentId: string): string {
  return `${KEY_PREFIX}${studentId.trim().toUpperCase()}`;
}

function storageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/** Llegeix la reflexió desada localment per a un alumne (cadena buida si no n'hi ha). */
export function readReflection(studentId: string): string {
  if (!studentId.trim() || !storageAvailable()) return '';
  try {
    return (window.localStorage.getItem(reflectionKey(studentId)) ?? '').slice(0, REFLECTION_MAX_LENGTH);
  } catch {
    return '';
  }
}

/** Desa (o esborra, si queda buida) la reflexió local d'un alumne. */
export function writeReflection(studentId: string, text: string): void {
  if (!studentId.trim() || !storageAvailable()) return;
  try {
    const clean = text.slice(0, REFLECTION_MAX_LENGTH);
    if (clean.trim().length === 0) {
      window.localStorage.removeItem(reflectionKey(studentId));
    } else {
      window.localStorage.setItem(reflectionKey(studentId), clean);
    }
  } catch {
    // Quota exhaurida o mode privat: la reflexió és opcional i no ha de trencar res.
  }
}
