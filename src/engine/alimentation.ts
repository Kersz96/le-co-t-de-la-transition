import {
  DIET_FACTOR,
  FOOD_BASELINE_KG,
  LOCAL_FOOD_SAVING_KG,
} from './parameters';
import type { AlimentationInputs, CategoryResult, FormulaTrace } from './types';

/**
 * Alimentation — formules explicites.
 *
 * Empreinte de référence : 2 100 kgCO2e/an/personne (Nos Gestes Climat /
 * ADEME). Le régime choisi applique un facteur (Carbone 4 pour le
 * végétarien, hypothèses documentées pour les autres). L'option circuits
 * courts retire 170 kgCO2e/an/personne (Carbone 4, 2019).
 *
 * Volet financier : non modélisé en V1 (les prix des régimes alimentaires
 * dépendent trop des territoires et des habitudes) — affichée comme telle.
 */
export function computeAlimentation(input: AlimentationInputs): CategoryResult {
  const traces: FormulaTrace[] = [];
  const persons = Math.max(1, input.persons);
  const diet = DIET_FACTOR[input.diet];

  const perPersonBeforeLocal = FOOD_BASELINE_KG * diet.factor;
  const localSaving = input.localFood ? LOCAL_FOOD_SAVING_KG : 0;
  const perPersonProjected = Math.max(0, perPersonBeforeLocal - localSaving);

  const currentCo2 = FOOD_BASELINE_KG * persons;
  const projectedCo2 = perPersonProjected * persons;

  traces.push({
    label: 'Empreinte alimentaire actuelle (régime moyen de référence)',
    expression: `${FOOD_BASELINE_KG} kgCO2e/an × ${persons} personne(s)`,
    value: currentCo2,
    unit: 'kgCO2e/an',
    sourceIds: ['ngc-alimentation'],
  });
  traces.push({
    label: `Régime « ${input.diet} » : ${diet.note}`,
    expression: `${FOOD_BASELINE_KG} × ${round3(diet.factor)}${input.localFood ? ` − ${LOCAL_FOOD_SAVING_KG} (circuits courts)` : ''} = ${Math.round(perPersonProjected)} kgCO2e/an/personne`,
    value: projectedCo2,
    unit: 'kgCO2e/an',
    sourceIds: [...diet.sourceIds, ...(input.localFood ? ['carbone4-regimes'] : [])],
  });

  return {
    category: 'Alimentation',
    currentCo2Kg: currentCo2,
    projectedCo2Kg: projectedCo2,
    currentCostEur: 0,
    projectedCostEur: 0,
    investmentEur: 0,
    aidsEur: 0,
    annualSavingsEur: 0,
    paybackYears: null,
    traces,
  };
}

function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}
