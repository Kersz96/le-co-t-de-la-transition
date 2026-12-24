// SPDX-License-Identifier: GPL-3.0-or-later

import { getRegion, type RegionConfig } from '../regions/index';
import { HEATING, HEAT_PUMP_SCOP } from './parameters';
import type { CategoryResult, FormulaTrace, LogementInputs } from './types';

/**
 * Logement et chauffage — formules explicites adaptées au territoire :
 * - France : DPE + MaPrimeRénov' (isolation €/m² + forfait pompe à chaleur) ;
 * - Belgique Wallonie : Certificat PEB + Rénopack (part non remboursable 45 % / 35 % / 10 %
 *   sur projets PEB E–G plafonnés à 75 000 €) ;
 * - Belgique Bruxelles : Certificat PEB + prêts ECORENO / RENO-BOOST (primes régionales
 *   RENOLUTION suspendues fin 2026 ; éventuelles primes communales saisissables).
 */
export function computeLogement(
  input: LogementInputs,
  region: RegionConfig = getRegion('fr')
): CategoryResult {
  const traces: FormulaTrace[] = [];

  const co2PerKwh =
    input.heatingEnergy === 'electricite'
      ? region.electricityCo2PerKwh
      : HEATING[input.heatingEnergy].co2PerKwh;
  const pricePerKwh = region.heatingPricesPerKwh[input.heatingEnergy];
  const heatingSources = region.heatingPriceSourceIds[input.heatingEnergy];

  const ratingKwh = region.buildingRatingKwhPerM2[input.dpeClass];
  const needsKwh = input.annualHeatingKwh ?? input.surfaceM2 * ratingKwh;
  traces.push({
    label: 'Besoin de chauffage annuel estimé',
    expression:
      input.annualHeatingKwh != null
        ? `${input.annualHeatingKwh} kWh (consommation réelle saisie)`
        : `${input.surfaceM2} m² × ${ratingKwh} kWh/m²/an (${region.buildingRatingShort} ${input.dpeClass}) = ${Math.round(needsKwh)} kWh`,
    value: needsKwh,
    unit: 'kWh/an',
    sourceIds: [
      region.id === 'be-wal'
        ? 'spw-renopack-2026'
        : region.id === 'be-bru'
          ? 'bruxelles-renoboost-2026'
          : 'hypotheses-modele',
    ],
  });

  const currentCo2 = needsKwh * co2PerKwh;
  const currentCost = needsKwh * pricePerKwh;
  traces.push({
    label: `Émissions et facture de chauffage actuelles (${region.heatingLabels[input.heatingEnergy]})`,
    expression: `${Math.round(needsKwh)} kWh × ${co2PerKwh} kg de CO₂/kWh ; × ${pricePerKwh} €/kWh`,
    value: currentCo2,
    unit: 'kg de CO₂/an',
    sourceIds: heatingSources,
  });

  const effort = Math.min(0.6, Math.max(0, input.insulationEffort));
  const projectedNeedsKwh = needsKwh * (1 - effort);

  const wallArea = input.wallAreaM2 ?? input.surfaceM2 * 0.8;
  const insulationCost = wallArea * input.insulationCostPerM2Eur * (effort > 0 ? 1 : 0);
  const insulationAidCustom = wallArea * input.insulationAidPerM2Eur * (effort > 0 ? 1 : 0);
  if (effort > 0) {
    traces.push({
      label: 'Travaux d’isolation : besoin restant et budget travaux',
      expression: `${Math.round(needsKwh)} kWh × (1 − ${effort}) = ${Math.round(projectedNeedsKwh)} kWh ; ${Math.round(wallArea)} m² × ${input.insulationCostPerM2Eur} €/m²`,
      value: insulationCost,
      unit: '€',
      sourceIds: ['ite-prix', 'hypotheses-modele'],
    });
  }

  let investment = insulationCost;
  let projectedCo2: number;
  let projectedCost: number;

  if (input.installHeatPump) {
    const elecKwh = projectedNeedsKwh / HEAT_PUMP_SCOP;
    const elecCo2 = region.electricityCo2PerKwh;
    const elecPrice = region.heatingPricesPerKwh.electricite;
    projectedCo2 = elecKwh * elecCo2;
    projectedCost = elecKwh * elecPrice;
    investment += input.heatPumpCostEur;
    traces.push({
      label: 'Pompe à chaleur : électricité consommée (rendement moyen ×3,5)',
      expression: `${Math.round(projectedNeedsKwh)} kWh ÷ ${HEAT_PUMP_SCOP} = ${Math.round(elecKwh)} kWh électriques × ${elecCo2} kg de CO₂/kWh`,
      value: projectedCo2,
      unit: 'kg de CO₂/an',
      sourceIds: [region.electricityCo2SourceId, 'iea-heat-pumps'],
    });
  } else {
    projectedCo2 = projectedNeedsKwh * co2PerKwh;
    projectedCost = projectedNeedsKwh * pricePerKwh;
  }

  // Calcul des aides mobilisables selon le dispositif du territoire
  let aids = 0;
  if (region.aidMode === 'france_mpr') {
    aids = insulationAidCustom;
    if (input.installHeatPump) {
      const mprAid =
        input.heatPumpAidEur > 0
          ? input.heatPumpAidEur
          : region.heatPumpAidByProfileEur[input.incomeProfile];
      aids += mprAid;
      traces.push({
        label: `Investissement pompe à chaleur et aide MaPrimeRénov’ (${input.incomeProfile})`,
        expression: `${input.heatPumpCostEur} € − ${mprAid} €`,
        value: input.heatPumpCostEur - mprAid,
        unit: '€',
        sourceIds: ['pac-prix-2026', 'mpr-pac-2025'],
      });
    }
  } else if (region.aidMode === 'wallonie_renopack') {
    const rate = region.renovationNonRepayableRateByProfile[input.incomeProfile];
    const eligibleClass = region.renovationEligibleClasses.includes(input.dpeClass);
    const eligibleBudget = Math.min(investment, region.renovationEligibleCapEur);
    const renopackReduction = investment > 0 && eligibleClass ? eligibleBudget * rate : 0;
    const extraCustom = insulationAidCustom + (input.installHeatPump ? input.heatPumpAidEur : 0);
    aids = Math.min(investment, renopackReduction + extraCustom);

    if (investment > 0) {
      traces.push({
        label: eligibleClass
          ? `Rénopack Wallonie : part non remboursable (${Math.round(rate * 100)} % sur projet plafonné à 75 000 €)`
          : 'Rénopack Wallonie : logement déjà classé PEB A à D (0 % non remboursé hors dérogation)',
        expression: eligibleClass
          ? `${Math.round(eligibleBudget)} € × ${Math.round(rate * 100)} %${extraCustom > 0 ? ` + ${Math.round(extraCustom)} € d’aides complémentaires` : ''}`
          : `0 € Rénopack${extraCustom > 0 ? ` + ${Math.round(extraCustom)} € d’aides saisies` : ''}`,
        value: aids,
        unit: '€',
        sourceIds: ['spw-renopack-2026'],
      });
    }
  } else {
    // bruxelles_loan : primes régionales RENOLUTION suspendues fin 2026 ; aides saisies manuellement (ex. communales)
    const extraCustom = insulationAidCustom + (input.installHeatPump ? input.heatPumpAidEur : 0);
    aids = Math.min(investment, extraCustom);
    if (investment > 0) {
      traces.push({
        label: 'Bruxelles : primes régionales RENOLUTION suspendues (financement possible par prêt RENO-BOOST / ECORENO)',
        expression: extraCustom > 0 ? `${Math.round(extraCustom)} € d’aides communales/personnalisées saisies` : '0 € de subvention directe régionale (prêt 0 % ou 2,5 % remboursable)',
        value: aids,
        unit: '€',
        sourceIds: ['bruxelles-renoboost-2026'],
      });
    }
  }

  const annualSavings = currentCost - projectedCost;
  const netInvestment = Math.max(0, investment - aids);

  return {
    category: 'Logement',
    currentCo2Kg: currentCo2,
    projectedCo2Kg: projectedCo2,
    currentCostEur: currentCost,
    projectedCostEur: projectedCost,
    investmentEur: investment,
    aidsEur: aids,
    annualSavingsEur: annualSavings,
    paybackYears: netInvestment > 0 && annualSavings > 0 ? netInvestment / annualSavings : null,
    traces,
  };
}
