import {
  GOODS_CO2,
  GOODS_PRICE_EUR,
  SECOND_HAND_AVOIDED_SHARE,
  SECOND_HAND_PRICE_DISCOUNT,
} from './parameters';
import type { CategoryResult, ConsommationInputs, FormulaTrace } from './types';

/**
 * Consommation (biens durables) — formules explicites (CO₂ et budget).
 *
 * Chaque bien neuf est annualisé : empreinte de fabrication ÷ durée de
 * conservation, et prix neuf ÷ durée de conservation. Allonger la durée
 * de vie réduit mécaniquement l'empreinte ET la dépense annualisée.
 * La part de seconde main / reconditionné évite 70 % de l'empreinte de
 * production du neuf (ADEME 2022/2025) et réduit le prix d'achat d'environ
 * 40 % en moyenne (hypothèse indicative).
 */
export function computeConsommation(input: ConsommationInputs): CategoryResult {
  const traces: FormulaTrace[] = [];
  const secondHand = Math.min(1, Math.max(0, input.secondHandShare));
  const newShare = 1 - secondHand;

  const smartphoneYears = Math.max(1, input.smartphoneYears);
  const laptopYears = Math.max(1, input.laptopYears);
  const jeansPerYear = Math.max(0, input.jeansPerYear);

  const smartphonePrice = Math.max(0, input.smartphonePriceEur ?? GOODS_PRICE_EUR.smartphone);
  const laptopPrice = Math.max(0, input.laptopPriceEur ?? GOODS_PRICE_EUR.laptop);
  const jeansPrice = Math.max(0, input.jeansPriceEur ?? GOODS_PRICE_EUR.jeans);

  const co2SecondHandFactor = newShare + secondHand * (1 - SECOND_HAND_AVOIDED_SHARE);
  const priceSecondHandFactor = newShare + secondHand * (1 - SECOND_HAND_PRICE_DISCOUNT);

  const currentPerYear =
    GOODS_CO2.smartphone / 2 + GOODS_CO2.laptop / 4 + jeansPerYear * GOODS_CO2.jeans;

  const projectedPerYear =
    (GOODS_CO2.smartphone / smartphoneYears +
      GOODS_CO2.laptop / laptopYears +
      jeansPerYear * GOODS_CO2.jeans) *
    co2SecondHandFactor;

  const currentCostEur =
    smartphonePrice / 2 + laptopPrice / 4 + jeansPerYear * jeansPrice;

  const projectedCostEur =
    (smartphonePrice / smartphoneYears +
      laptopPrice / laptopYears +
      jeansPerYear * jeansPrice) *
    priceSecondHandFactor;

  const annualSavingsEur = currentCostEur - projectedCostEur;

  traces.push({
    label: 'Empreinte annualisée actuelle (smartphone 2 ans, ordinateur 4 ans)',
    expression: `${GOODS_CO2.smartphone}/2 + ${GOODS_CO2.laptop}/4 + ${jeansPerYear} × ${GOODS_CO2.jeans}`,
    value: currentPerYear,
    unit: 'kgCO2e/an',
    sourceIds: ['impactco2-biens', 'ademe-arcep-2025'],
  });
  traces.push({
    label: 'Empreinte annualisée projetée (durées de vie allongées, part de seconde main)',
    expression: `(${GOODS_CO2.smartphone}/${smartphoneYears} + ${GOODS_CO2.laptop}/${laptopYears} + ${jeansPerYear}×${GOODS_CO2.jeans}) × (${round3(newShare)} + ${round3(secondHand)}×${round3(1 - SECOND_HAND_AVOIDED_SHARE)})`,
    value: projectedPerYear,
    unit: 'kgCO2e/an',
    sourceIds: ['impactco2-biens', 'ademe-reconditionne'],
  });
  traces.push({
    label: 'Budget annuel actuel (renouvellement neuf : smartphone 2 ans, ordinateur 4 ans)',
    expression: `${smartphonePrice}/2 + ${laptopPrice}/4 + ${jeansPerYear} × ${jeansPrice}`,
    value: currentCostEur,
    unit: '€/an',
    sourceIds: ['hypotheses-modele'],
  });
  traces.push({
    label: 'Budget annuel projeté (durées allongées + décote seconde main/reconditionné −40 %)',
    expression: `(${smartphonePrice}/${smartphoneYears} + ${laptopPrice}/${laptopYears} + ${jeansPerYear}×${jeansPrice}) × (${round3(newShare)} + ${round3(secondHand)}×${round3(1 - SECOND_HAND_PRICE_DISCOUNT)})`,
    value: projectedCostEur,
    unit: '€/an',
    sourceIds: ['ademe-reconditionne', 'hypotheses-modele'],
  });

  return {
    category: 'Consommation',
    currentCo2Kg: currentPerYear,
    projectedCo2Kg: projectedPerYear,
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
