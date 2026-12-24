import {
  DIET_FACTOR,
  FOOD_BASELINE_KG,
  FOOD_BASELINE_MONTHLY_EUR,
  LOCAL_FOOD_COST_FACTOR,
  LOCAL_FOOD_SAVING_KG,
} from './parameters';
import type { AlimentationInputs, CategoryResult, FormulaTrace } from './types';

/**
 * Alimentation — formules explicites (CO₂ et budget).
 *
 * Empreinte de référence : 2 100 kgCO2e/an/personne (Nos Gestes Climat /
 * ADEME). Le régime choisi applique un facteur cohérent avec la littérature
 * scientifique (Carbone 4 pour le végétarien, Scarborough et al. Nature Food
 * 2023 pour le végétalien et les régimes carnés). L'option circuits courts
 * retire 170 kgCO2e/an/personne (Carbone 4, 2019).
 *
 * Volet financier : basé sur le budget mensuel saisi (défaut 310 €/mois/pers.,
 * INSEE 2025) modulé selon le régime (Springmann et al., The Lancet Planetary
 * Health 2021 ; WWF France) et un surcoût indicatif de +5 % pour les circuits
 * courts (vente directe / rémunération producteur).
 */
export function computeAlimentation(input: AlimentationInputs): CategoryResult {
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

  const monthlyBudget = Math.max(0, input.monthlyBudgetEurPerPerson ?? FOOD_BASELINE_MONTHLY_EUR);
  const currentCostEur = monthlyBudget * 12 * persons;
  const relativeCostRatio = targetDiet.costFactor / currentDiet.costFactor;
  const localCostMultiplier = input.localFood ? LOCAL_FOOD_COST_FACTOR : 1;
  const projectedCostEur = currentCostEur * relativeCostRatio * localCostMultiplier;
  const annualSavingsEur = currentCostEur - projectedCostEur;

  traces.push({
    label: `Empreinte alimentaire actuelle (régime « ${currentDietKey} »)`,
    expression: `${FOOD_BASELINE_KG} kgCO2e/an × ${round3(currentDiet.factor)} × ${persons} personne(s)`,
    value: currentCo2,
    unit: 'kgCO2e/an',
    sourceIds: currentDiet.sourceIds,
  });
  traces.push({
    label: `Régime projeté « ${input.diet} » : ${targetDiet.note}`,
    expression: `(${FOOD_BASELINE_KG} × ${round3(targetDiet.factor)}${input.localFood ? ` − ${LOCAL_FOOD_SAVING_KG} circuits courts` : ''}) × ${persons} = ${Math.round(projectedCo2)} kgCO2e/an`,
    value: projectedCo2,
    unit: 'kgCO2e/an',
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
