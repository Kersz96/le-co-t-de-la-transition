import {
  GOODS_CO2,
  SECOND_HAND_AVOIDED_SHARE,
} from './parameters';
import type { CategoryResult, ConsommationInputs, FormulaTrace } from './types';

/**
 * Consommation (biens durables) — formules explicites.
 *
 * Chaque bien neuf est annualisé : empreinte de fabrication ÷ durée de
 * conservation. Allonger la durée de vie réduit mécaniquement l'empreinte
 * annualisée. La part de seconde main / reconditionné évite 70 % de la
 * production du neuf (hypothèse documentée).
 *
 * Volet financier : non modélisé en V1 (le seconde main coûte moins cher
 * mais les prix varient trop) — affiché comme tel.
 */
export function computeConsommation(input: ConsommationInputs): CategoryResult {
  const traces: FormulaTrace[] = [];
  const secondHand = Math.min(1, Math.max(0, input.secondHandShare));
  const newShare = 1 - secondHand;

  const smartphoneYears = Math.max(1, input.smartphoneYears);
  const laptopYears = Math.max(1, input.laptopYears);
  const jeansPerYear = Math.max(0, input.jeansPerYear);

  const currentPerYear =
    GOODS_CO2.smartphone / 2 + GOODS_CO2.laptop / 4 + jeansPerYear * GOODS_CO2.jeans;

  const projectedPerYear =
    (GOODS_CO2.smartphone / smartphoneYears) * (newShare + secondHand * (1 - SECOND_HAND_AVOIDED_SHARE)) +
    (GOODS_CO2.laptop / laptopYears) * (newShare + secondHand * (1 - SECOND_HAND_AVOIDED_SHARE)) +
    jeansPerYear * GOODS_CO2.jeans * (newShare + secondHand * (1 - SECOND_HAND_AVOIDED_SHARE));

  traces.push({
    label: 'Empreinte annualisée actuelle (hypothèses : smartphone 2 ans, ordinateur 4 ans)',
    expression: `${GOODS_CO2.smartphone}/2 + ${GOODS_CO2.laptop}/4 + ${jeansPerYear} × ${GOODS_CO2.jeans}`,
    value: currentPerYear,
    unit: 'kgCO2e/an',
    sourceIds: ['impactco2-biens', 'hypotheses-modele'],
  });
  traces.push({
    label: 'Empreinte annualisée projetée (durées de vie allongées, part de seconde main)',
    expression: `(${GOODS_CO2.smartphone}/${smartphoneYears} + ${GOODS_CO2.laptop}/${laptopYears} + ${jeansPerYear}×${GOODS_CO2.jeans}) × (${round3(newShare)} + ${round3(secondHand)}×${1 - SECOND_HAND_AVOIDED_SHARE})`,
    value: projectedPerYear,
    unit: 'kgCO2e/an',
    sourceIds: ['impactco2-biens', 'hypotheses-modele'],
  });

  return {
    category: 'Consommation',
    currentCo2Kg: currentPerYear,
    projectedCo2Kg: projectedPerYear,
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
