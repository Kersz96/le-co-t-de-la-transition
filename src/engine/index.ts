// SPDX-License-Identifier: GPL-3.0-or-later

import { getRegion } from '../regions/index';
import { computeAlimentation } from './alimentation';
import { computeConsommation } from './consommation';
import { computeLogement } from './logement';
import { computeTransport } from './transport';
import type { SimulationResult, SimulatorInputs } from './types';

export * from './types';
export {
  CLIMATE_BENCHMARKS,
  FOOD_BASELINE_MONTHLY_EUR,
  GOODS_PRICE_EUR,
  SOURCES,
  sourceById,
} from './parameters';

/**
 * Point d'entrée unique du moteur : fonction pure, déterministe, multi-territoires.
 * Aucun appel réseau, aucun aléa, aucune date courante.
 */
export function simulate(inputs: SimulatorInputs): SimulationResult {
  const region = getRegion(inputs.regionId);
  const categories = [
    computeTransport(inputs.transport, region),
    computeLogement(inputs.logement, region),
    computeAlimentation(inputs.alimentation, region),
    computeConsommation(inputs.consommation),
  ];

  return {
    categories,
    totalCurrentCo2Kg: sum(categories.map((c) => c.currentCo2Kg)),
    totalProjectedCo2Kg: sum(categories.map((c) => c.projectedCo2Kg)),
    totalInvestmentEur: sum(categories.map((c) => c.investmentEur)),
    totalAidsEur: sum(categories.map((c) => c.aidsEur)),
    totalAnnualSavingsEur: sum(categories.map((c) => c.annualSavingsEur)),
  };
}

function sum(values: number[]): number {
  return values.reduce((acc, v) => acc + v, 0);
}
