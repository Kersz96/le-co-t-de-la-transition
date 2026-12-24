// SPDX-License-Identifier: GPL-3.0-or-later

import { getRegion, type RegionConfig } from '../regions/index';
import {
  DIET_FACTOR,
  FOOD_BASELINE_KG,
  LOCAL_FOOD_COST_FACTOR,
  LOCAL_FOOD_SAVING_KG,
} from './parameters';
import type { AlimentationInputs, CategoryResult, FormulaTrace } from './types';

/**
 * Alimentation — formules explicites (émissions et budget).
 */
export function computeAlimentation(
  input: AlimentationInputs,
  region: RegionConfig = getRegion('fr')
): CategoryResult {
  const traces: FormulaTrace[] = [];
  const persons = Math.max(1, input.persons);
  const currentDietKey = input.currentDiet ?? 'carne_moyen';
  const currentDiet = DIET_FACTOR[currentDietKey];
  const targetDiet = DIET_FACTOR[input.diet];

  const perPersonCurrent = FOOD_BASELINE_KG * currentDiet.factor;
  const perPersonBeforeLocal = FOOD_BASELINE_KG * targetDiet.factor;
  const localSaving = input.localFood ? LOCAL_FOOD_SAVING_KG : 0;
  const perPersonProjected = Math.max(0, perPersonBeforeLocal - localSaving);

  const currentCo2 = perPersonCurrent * persons;
  const projectedCo2 = perPersonProjected * persons;

  const monthlyBudget = Math.max(0, input.monthlyBudgetEurPerPerson ?? region.foodBaselineMonthlyEur);
  const currentCostEur = monthlyBudget * 12 * persons;
  const relativeCostRatio = targetDiet.costFactor / currentDiet.costFactor;
  const localCostMultiplier = input.localFood ? LOCAL_FOOD_COST_FACTOR : 1;
  const projectedCostEur = currentCostEur * relativeCostRatio * localCostMultiplier;
  const annualSavingsEur = currentCostEur - projectedCostEur;

  traces.push({
    label: `Empreinte alimentaire actuelle (régime « ${currentDietKey} »)`,
    expression: `${FOOD_BASELINE_KG} kg de CO₂/an × ${round3(currentDiet.factor)} × ${persons} personne(s)`,
    value: currentCo2,
    unit: 'kg de CO₂/an',
    sourceIds: currentDiet.sourceIds,
  });
  traces.push({
    label: `Régime projeté « ${input.diet} » : ${targetDiet.note}`,
    expression: `(${FOOD_BASELINE_KG} × ${round3(targetDiet.factor)}${input.localFood ? ` − ${LOCAL_FOOD_SAVING_KG} circuits courts` : ''}) × ${persons} = ${Math.round(projectedCo2)} kg de CO₂/an`,
    value: projectedCo2,
    unit: 'kg de CO₂/an',
    sourceIds: [...targetDiet.sourceIds, ...(input.localFood ? ['carbone4-regimes'] : [])],
  });
  traces.push({
    label: 'Budget alimentaire annuel actuel',
    expression: `${monthlyBudget} €/mois × 12 × ${persons} personne(s)`,
    value: currentCostEur,
    unit: '€/an',
    sourceIds: ['insee-alimentation-2025'],
  });
  traces.push({
    label: `Budget alimentaire projeté : ${targetDiet.costNote}`,
    expression: `${Math.round(currentCostEur)} € × (${targetDiet.costFactor}/${currentDiet.costFactor})${input.localFood ? ` × ${LOCAL_FOOD_COST_FACTOR} (circuits courts)` : ''}`,
    value: projectedCostEur,
    unit: '€/an',
    sourceIds: [...targetDiet.costSourceIds, ...(input.localFood ? ['hypotheses-modele'] : [])],
  });

  return {
    category: 'Alimentation',
    currentCo2Kg: currentCo2,
    projectedCo2Kg: projectedCo2,
    currentCostEur,
    projectedCostEur,
    investmentEur: 0,
    aidsEur: 0,
    annualSavingsEur,
    paybackYears: null,
    traces,
  };
}

function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}
