// SPDX-License-Identifier: GPL-3.0-or-later

import { getRegion, type RegionConfig } from '../regions/index';
import { CAR_SIZE_FACTOR, TRANSIT_CO2_PER_KM } from './parameters';
import type { CategoryResult, FormulaTrace, TransportInputs } from './types';

/**
 * Transport — formules explicites, adaptées au territoire (mix électrique et coûts).
 */
export function computeTransport(
  input: TransportInputs,
  region: RegionConfig = getRegion('fr')
): CategoryResult {
  const traces: FormulaTrace[] = [];
  const sizeFactor = CAR_SIZE_FACTOR[input.carSize];
  const carCo2 = region.carCo2PerKm;
  const carCost = region.carCostPerKm;
  const elecSource = region.electricityCo2SourceId;

  if (!input.hasCar || input.kmPerYear <= 0) {
    const bikeCost = input.bikeEquipmentEur;
    const transitCost = input.transitPassEurPerMonth * 12;
    traces.push({
      label: 'Sans voiture : seuls les équipements et abonnements choisis sont comptés',
      expression: `vélo ${bikeCost} € + abonnement transports en commun ${transitCost} €/an`,
      value: bikeCost + transitCost,
      unit: '€',
      sourceIds: ['hypotheses-modele'],
    });
    return {
      category: 'Transport',
      currentCo2Kg: 0,
      projectedCo2Kg: 0,
      currentCostEur: 0,
      projectedCostEur: transitCost,
      investmentEur: bikeCost,
      aidsEur: 0,
      annualSavingsEur: 0,
      paybackYears: null,
      traces,
    };
  }

  const currentFactor = carCo2[input.carEnergy] * sizeFactor;
  const currentCo2 = input.kmPerYear * currentFactor;
  const currentCost = input.kmPerYear * carCost[input.carEnergy];
  traces.push({
    label: 'Émissions actuelles de la voiture (cycle de vie complet)',
    expression: `${input.kmPerYear} km × ${carCo2[input.carEnergy]} kg de CO₂/km × ${sizeFactor} (gabarit)`,
    value: currentCo2,
    unit: 'kg de CO₂/an',
    sourceIds: input.carEnergy === 'electrique' ? ['ademe-voiture-2025', elecSource] : ['ademe-voiture-2025'],
  });
  traces.push({
    label: 'Coût d’usage actuel de la voiture (carburant ou électricité + entretien)',
    expression: `${input.kmPerYear} km × ${carCost[input.carEnergy]} €/km (${region.label})`,
    value: currentCost,
    unit: '€/an',
    sourceIds: ['hypotheses-modele', region.id === 'fr' ? 'sdes-electricite-2025' : 'creg-belgique-2026'],
  });

  const rawBike = clamp01(input.bikeShare);
  const rawTransit = clamp01(input.transitShare);
  const rawTotal = rawBike + rawTransit;
  const scale = rawTotal > 1 ? 1 / rawTotal : 1;
  const bikeShare = rawBike * scale;
  const transitShare = rawTransit * scale;
  const totalShift = bikeShare + transitShare;
  const remainingKm = input.kmPerYear * (1 - totalShift);
  const bikeKm = input.kmPerYear * bikeShare;
  const transitKm = input.kmPerYear * transitShare;

  const projectedEnergy = input.switchToEv && input.carEnergy !== 'electrique' ? 'electrique' : input.carEnergy;
  const projectedFactor = carCo2[projectedEnergy] * sizeFactor;
  const carCo2Total = remainingKm * projectedFactor;
  const transitCo2 = transitKm * TRANSIT_CO2_PER_KM.bus;
  const projectedCo2 = carCo2Total + transitCo2 + bikeKm * TRANSIT_CO2_PER_KM.bike;

  traces.push({
    label: 'Kilomètres restants en voiture après report vers vélo et transports en commun',
    expression: `${input.kmPerYear} km × (1 − ${round3(totalShift)}) = ${Math.round(remainingKm)} km`,
    value: remainingKm,
    unit: 'km/an',
    sourceIds: ['hypotheses-modele'],
  });
  traces.push({
    label: 'Émissions projetées (voiture + bus urbain + vélo)',
    expression: `${Math.round(remainingKm)} km × ${round3(projectedFactor)} + ${Math.round(transitKm)} km × ${TRANSIT_CO2_PER_KM.bus} + ${Math.round(bikeKm)} km × 0`,
    value: projectedCo2,
    unit: 'kg de CO₂/an',
    sourceIds: ['ademe-voiture-2025', 'ademe-bus', ...(projectedEnergy === 'electrique' ? [elecSource] : ['hypotheses-modele'])],
  });

  const projectedCarCost = remainingKm * carCost[projectedEnergy];
  const transitCost = input.transitPassEurPerMonth * 12 * (transitShare > 0 ? 1 : 0);
  const projectedCost = projectedCarCost + transitCost;

  let investment = input.bikeEquipmentEur * (bikeShare > 0 ? 1 : 0);
  let aids = 0;
  if (input.switchToEv && input.carEnergy !== 'electrique') {
    investment += input.evPriceEur;
    aids += input.evAidEur;
    traces.push({
      label: 'Achat de la voiture électrique (aides déduites séparément)',
      expression: `${input.evPriceEur} € − ${input.evAidEur} € d’aides`,
      value: input.evPriceEur - input.evAidEur,
      unit: '€',
      sourceIds: ['hypotheses-modele'],
    });
  }

  const annualSavings = currentCost - projectedCost;
  const netInvestment = investment - aids;

  return {
    category: 'Transport',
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

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}
