/**
 * Lògica pura de toleràncies i puntuació del PNT (laboratori magistral).
 * Pesos de la puntuació: ingredients 30 + utillatge 25 + passos 25 + verificacions crítiques 20.
 */

export type IngredientStatus = 'pending' | 'correct' | 'incorrect';

export const PNT_WEIGHTS = {
  ingredients: 30,
  tools: 25,
  steps: 25,
  verifications: 20,
} as const;

/**
 * Estat d'un ingredient segons el pes introduït i la tolerància percentual.
 * Sense valor numèric vàlid → 'pending'.
 */
export function evaluateIngredientWeight(
  targetWeight: number,
  tolerancePct: number,
  actualWeight: string | number | null | undefined
): IngredientStatus {
  const actual = typeof actualWeight === 'number' ? actualWeight : parseFloat(actualWeight ?? '');
  if (Number.isNaN(actual)) return 'pending';
  const lower = targetWeight * (1 - tolerancePct / 100);
  const upper = targetWeight * (1 + tolerancePct / 100);
  return actual >= lower && actual <= upper ? 'correct' : 'incorrect';
}

export interface PntScoreInput {
  /** Estat de cada ingredient (llargada = nombre d'ingredients de la fórmula). */
  ingredientStatuses: IngredientStatus[];
  selectedTools: string[];
  requiredTools: string[];
  completedSteps: number;
  totalSteps: number;
  verifiedSteps: number;
  criticalSteps: number;
}

/** Puntuació total 0-100 (arrodonida): 30 + 25 + 25 + 20. */
export function computePntScore(input: PntScoreInput): number {
  const ingredients =
    (input.ingredientStatuses.filter((s) => s === 'correct').length /
      Math.max(input.ingredientStatuses.length, 1)) *
    PNT_WEIGHTS.ingredients;
  const tools =
    (input.requiredTools.filter((t) => input.selectedTools.includes(t)).length /
      Math.max(input.requiredTools.length, 1)) *
    PNT_WEIGHTS.tools;
  const steps = (input.completedSteps / Math.max(input.totalSteps, 1)) * PNT_WEIGHTS.steps;
  const verifications =
    (input.verifiedSteps / Math.max(input.criticalSteps, 1)) * PNT_WEIGHTS.verifications;
  return Math.round(ingredients + tools + steps + verifications);
}

export interface PntSignInput extends PntScoreInput {
  /** Nombre d'ingredients crítics verificats (doble verificació). */
  verifiedCriticalIngredients: number;
  criticalIngredients: number;
  /** Nombre de passos crítics verificats. */
  verifiedCriticalSteps: number;
}

/** Només es pot signar si tot està correcte, amb l'utillatge complet i els crítics verificats. */
export function canSignPnt(input: PntSignInput): boolean {
  const allIngredientsCorrect =
    input.ingredientStatuses.length > 0 && input.ingredientStatuses.every((s) => s === 'correct');
  const allCriticalIngredientsVerified =
    input.verifiedCriticalIngredients >= input.criticalIngredients;
  const allToolsSelected = input.requiredTools.every((t) => input.selectedTools.includes(t));
  const allStepsCompleted =
    input.totalSteps > 0 && input.completedSteps === input.totalSteps;
  const allCriticalStepsVerified = input.verifiedCriticalSteps >= input.criticalSteps;
  return (
    allIngredientsCorrect &&
    allCriticalIngredientsVerified &&
    allToolsSelected &&
    allStepsCompleted &&
    allCriticalStepsVerified
  );
}
