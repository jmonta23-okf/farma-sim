/**
 * urlSafety.ts — filtre d'URLs externes per als enllaços de referència.
 * Només s'admeten `http:` i `https:`; es bloquegen `javascript:`, `data:`, etc.
 */

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
