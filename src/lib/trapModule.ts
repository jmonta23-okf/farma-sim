import type { ActionLog } from '../types/models';

/** Mòduls de laboratori (M0103 Operacions bàsiques, M0104 Formulació magistral). */
const LAB_MODULES = ['M0103', 'M0104'];
/** Mòduls de salut (M0020 Primers auxilis, M0105 Promoció de la salut). */
const HEALTH_MODULES = ['M0020', 'M0105'];
/** Mòduls de back-office (M0100 Oficina de farmàcia, M1708 Sostenibilitat). */
const BACKOFFICE_MODULES = ['M0100', 'M1708'];

/**
 * Resol el mòdul de registre (ActionLog.module) a partir dels mòduls curriculars
 * d'un cas trampa. Ordre de prioritat: laboratori → salut → back-office → TPV.
 */
export function resolveTrapModule(modules: string[]): ActionLog['module'] {
  const has = (set: string[]) => modules.some((m) => set.includes(m));
  if (has(LAB_MODULES)) return 'laboratory';
  if (has(HEALTH_MODULES)) return 'health';
  if (has(BACKOFFICE_MODULES)) return 'backoffice';
  return 'pos';
}
