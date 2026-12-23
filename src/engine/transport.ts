import {
  CAR_CO2_PER_KM,
  CAR_COST_PER_KM,
  CAR_SIZE_FACTOR,
  TRANSIT_CO2_PER_KM,
} from './parameters';
import type { CategoryResult, FormulaTrace, TransportInputs } from './types';

/**
 * Transport — formules explicites.
 *
 * Situation actuelle : km/an en voiture × facteur d'émission (motorisation ×
 * gabarit). Situation projetée : les parts reportées vers le vélo et les
 * transports en commun sont soustraites des km voiture ; le solde roule avec
 * la motorisation choisie (électrique si `switchToEv`).
 *
 * Hypothèses documentées (source hypotheses-modele) :
 * - les km reportés en transports en commun sont comptabilisés en bus urbain ;
 * - le vélo est compté à 0 en usage (fabrication non comptabilisée) ;
 * - l'achat du VE est compté en investissement, sans revente de l'ancien
 *   véhicule ; les émissions de fabrication sont déjà incluses dans les
 *   facteurs cycle de vie par km.
 */
export function computeTransport(input: TransportInputs): CategoryResult {
  const traces: FormulaTrace[] = [];
  const sizeFactor = CAR_SIZE_FACTOR[input.carSize];

  if (!input.hasCar || input.kmPerYear <= 0) {
    const bikeCost = input.bikeEquipmentEur;
    const transitCost = input.transitPassEurPerMonth * 12;
    traces.push({
      label: 'Pas de voiture : seuls les équipements choisis sont comptés',
      expression: `vélo ${bikeCost} € + abonnement TC ${transitCost} €/an`,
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

  const currentFactor = CAR_CO2_PER_KM[input.carEnergy] * sizeFactor;
  const currentCo2 = input.kmPerYear * currentFactor;
  const currentCost = input.kmPerYear * CAR_COST_PER_KM[input.carEnergy];
  traces.push({
    label: 'Émissions actuelles de la voiture',
    expression: `${input.kmPerYear} km × ${CAR_CO2_PER_KM[input.carEnergy]} kgCO2e/km × ${sizeFactor} (gabarit)`,
    value: currentCo2,
    unit: 'kgCO2e/an',
    sourceIds: ['ademe-voiture-2025'],
  });
  traces.push({
    label: "Coût d'usage actuel de la voiture (carburant/électricité + entretien)",
    expression: `${input.kmPerYear} km × ${CAR_COST_PER_KM[input.carEnergy]} €/km`,
    value: currentCost,
    unit: '€/an',
    sourceIds: ['hypotheses-modele', 'sdes-electricite-2025'],
  });

  const rawBike = clamp01(input.bikeShare);
  const rawTransit = clamp01(input.transitShare);
  // Normalisation : la somme des reports ne peut pas dépasser 100 % des km.
  const rawTotal = rawBike + rawTransit;
  const scale = rawTotal > 1 ? 1 / rawTotal : 1;
  const bikeShare = rawBike * scale;
  const transitShare = rawTransit * scale;
  const totalShift = bikeShare + transitShare;
  const remainingKm = input.kmPerYear * (1 - totalShift);
  const bikeKm = input.kmPerYear * bikeShare;
  const transitKm = input.kmPerYear * transitShare;

  const projectedEnergy = input.switchToEv && input.carEnergy !== 'electrique' ? 'electrique' : input.carEnergy;
  const projectedFactor = CAR_CO2_PER_KM[projectedEnergy] * sizeFactor;
  const carCo2 = remainingKm * projectedFactor;
  const transitCo2 = transitKm * TRANSIT_CO2_PER_KM.bus;
  const projectedCo2 = carCo2 + transitCo2 + bikeKm * TRANSIT_CO2_PER_KM.bike;

  traces.push({
    label: 'Km restant en voiture après reports modaux',
    expression: `${input.kmPerYear} km × (1 − ${round3(totalShift)}) = ${Math.round(remainingKm)} km`,
    value: remainingKm,
    unit: 'km/an',
    sourceIds: ['hypotheses-modele'],
  });
  traces.push({
    label: 'Émissions projetées (voiture + bus + vélo)',
    expression: `${Math.round(remainingKm)} km × ${round3(projectedFactor)} + ${Math.round(transitKm)} km × ${TRANSIT_CO2_PER_KM.bus} + ${Math.round(bikeKm)} km × 0`,
    value: projectedCo2,
    unit: 'kgCO2e/an',
    sourceIds: ['ademe-voiture-2025', 'ademe-bus', 'hypotheses-modele'],
  });

  const projectedCarCost = remainingKm * CAR_COST_PER_KM[projectedEnergy];
  const transitCost = input.transitPassEurPerMonth * 12 * (transitShare > 0 ? 1 : 0);
  const projectedCost = projectedCarCost + transitCost;

  let investment = input.bikeEquipmentEur * (bikeShare > 0 ? 1 : 0);
  let aids = 0;
  if (input.switchToEv && input.carEnergy !== 'electrique') {
    investment += input.evPriceEur;
    aids += input.evAidEur;
    traces.push({
      label: 'Achat du véhicule électrique (aide déduite séparément)',
      expression: `${input.evPriceEur} € − ${input.evAidEur} € d'aides`,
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
