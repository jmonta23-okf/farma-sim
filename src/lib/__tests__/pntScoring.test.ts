import { describe, expect, it } from 'vitest';
import {
  canSignPnt,
  computePntScore,
  evaluateIngredientWeight,
  PNT_WEIGHTS,
} from '../pntScoring';
import type { PntScoreInput } from '../pntScoring';

function perfectInput(): PntScoreInput {
  return {
    ingredientStatuses: ['correct', 'correct', 'correct'],
    selectedTools: ['balance', 'beaker', 'cylinder', 'stirrer'],
    requiredTools: ['balance', 'beaker', 'cylinder', 'stirrer'],
    completedSteps: 5,
    totalSteps: 5,
    verifiedSteps: 2,
    criticalSteps: 2,
  };
}

describe('evaluateIngredientWeight', () => {
  it('accepta pesos dins de la tolerància', () => {
    expect(evaluateIngredientWeight(2, 5, '2')).toBe('correct');
    expect(evaluateIngredientWeight(2, 5, '2.1')).toBe('correct');
    expect(evaluateIngredientWeight(2, 5, '1.9')).toBe('correct');
    expect(evaluateIngredientWeight(45, 3, '46.35')).toBe('correct');
  });

  it('marca fora de tolerància els pesos que es desvien', () => {
    expect(evaluateIngredientWeight(2, 5, '2.11')).toBe('incorrect');
    expect(evaluateIngredientWeight(2, 5, '1.89')).toBe('incorrect');
    expect(evaluateIngredientWeight(45, 3, '46.4')).toBe('incorrect');
    expect(evaluateIngredientWeight(98, 2, '0')).toBe('incorrect');
  });

  it('sense valor numèric vàlid l\'estat és pendent', () => {
    expect(evaluateIngredientWeight(2, 5, '')).toBe('pending');
    expect(evaluateIngredientWeight(2, 5, 'abc')).toBe('pending');
    expect(evaluateIngredientWeight(2, 5, null)).toBe('pending');
    expect(evaluateIngredientWeight(2, 5, undefined)).toBe('pending');
  });

  it('accepta valors numèrics directes', () => {
    expect(evaluateIngredientWeight(2, 5, 2.05)).toBe('correct');
    expect(evaluateIngredientWeight(2, 5, 0)).toBe('incorrect');
  });
});

describe('computePntScore (30 + 25 + 25 + 20)', () => {
  it('els pesos sumen 100', () => {
    expect(PNT_WEIGHTS.ingredients + PNT_WEIGHTS.tools + PNT_WEIGHTS.steps + PNT_WEIGHTS.verifications).toBe(100);
  });

  it('puntuació perfecta = 100', () => {
    expect(computePntScore(perfectInput())).toBe(100);
  });

  it('un ingredient fora de tolerància baixa 10 punts (30 → 20)', () => {
    const input = { ...perfectInput(), ingredientStatuses: ['correct', 'correct', 'incorrect'] as const };
    expect(computePntScore({ ...input, ingredientStatuses: [...input.ingredientStatuses] })).toBe(90);
  });

  it('un ingredient pendent compta com a no correcte', () => {
    const input = perfectInput();
    input.ingredientStatuses = ['correct', 'pending', 'correct'];
    expect(computePntScore(input)).toBe(90);
  });

  it('utillatge incomplet (2 de 4 eines) deixa la meitat dels 25 punts', () => {
    const input = { ...perfectInput(), selectedTools: ['balance', 'beaker'] };
    expect(computePntScore(input)).toBe(Math.round(30 + 12.5 + 25 + 20));
  });

  it('passos incomplets (3 de 5) baixen la part de passos', () => {
    const input = { ...perfectInput(), completedSteps: 3, verifiedSteps: 0 };
    expect(computePntScore(input)).toBe(Math.round(30 + 25 + 15 + 0));
  });

  it('crítics sense verificar treuen els 20 punts de verificacions', () => {
    const input = { ...perfectInput(), verifiedSteps: 0 };
    expect(computePntScore(input)).toBe(80);
  });

  it('tot a zero dona 0', () => {
    const input: PntScoreInput = {
      ingredientStatuses: [],
      selectedTools: [],
      requiredTools: [],
      completedSteps: 0,
      totalSteps: 0,
      verifiedSteps: 0,
      criticalSteps: 0,
    };
    expect(computePntScore(input)).toBe(0);
  });
});

describe('canSignPnt', () => {
  const perfectSign = {
    ...perfectInput(),
    verifiedCriticalIngredients: 1,
    criticalIngredients: 1,
    verifiedCriticalSteps: 2,
  };

  it('es pot signar amb tot correcte i crítics verificats', () => {
    expect(canSignPnt(perfectSign)).toBe(true);
  });

  it('no es pot signar amb un ingredient incorrecte o pendent', () => {
    expect(canSignPnt({ ...perfectSign, ingredientStatuses: ['correct', 'correct', 'incorrect'] })).toBe(false);
    expect(canSignPnt({ ...perfectSign, ingredientStatuses: ['correct', 'pending', 'correct'] })).toBe(false);
    expect(canSignPnt({ ...perfectSign, ingredientStatuses: [] })).toBe(false);
  });

  it('no es pot signar sense verificar els ingredients crítics', () => {
    expect(canSignPnt({ ...perfectSign, verifiedCriticalIngredients: 0 })).toBe(false);
  });

  it('no es pot signar sense tot l\'utillatge o sense tots els passos', () => {
    expect(canSignPnt({ ...perfectSign, selectedTools: ['balance'] })).toBe(false);
    expect(canSignPnt({ ...perfectSign, completedSteps: 4 })).toBe(false);
    expect(canSignPnt({ ...perfectSign, verifiedCriticalSteps: 1 })).toBe(false);
  });
});
