import {
  DPE_KWH_PER_M2,
  HEATING,
  HEAT_PUMP_AID_BY_PROFILE,
  HEAT_PUMP_SCOP,
} from './parameters';
import type { CategoryResult, FormulaTrace, LogementInputs } from './types';

/**
 * Logement / chauffage — formules explicites.
 *
 * Besoin de chauffage : consommation saisie, sinon surface × coefficient DPE.
 * Isolation : réduit le besoin de la part `insulationEffort` (0 à 0,6).
 * Pompe à chaleur : le besoin restant est fourni par une PAC de SCOP 3,5,
 * qui consomme besoin / SCOP en électricité (mix français).
 *
 * Coûts : énergie = kWh × prix du kWh ; investissement = isolation
 * (surface de murs × €/m²) + PAC ; aides = isolation (€/m²) + MaPrimeRénov'
 * PAC selon profil de revenus.
 */
export function computeLogement(input: LogementInputs): CategoryResult {
  const traces: FormulaTrace[] = [];
  const heating = HEATING[input.heatingEnergy];

  const needsKwh =
    input.annualHeatingKwh ?? input.surfaceM2 * DPE_KWH_PER_M2[input.dpeClass];
  traces.push({
    label: 'Besoin de chauffage annuel',
    expression:
      input.annualHeatingKwh != null
        ? `${input.annualHeatingKwh} kWh (consommation saisie)`
        : `${input.surfaceM2} m² × ${DPE_KWH_PER_M2[input.dpeClass]} kWh/m²/an (DPE ${input.dpeClass}) = ${Math.round(needsKwh)} kWh`,
    value: needsKwh,
    unit: 'kWh/an',
    sourceIds: input.annualHeatingKwh != null ? ['hypotheses-modele'] : ['hypotheses-modele'],
  });

  const currentCo2 = needsKwh * heating.co2PerKwh;
  const currentCost = needsKwh * heating.pricePerKwhEur;
  traces.push({
    label: 'Émissions et coût de chauffage actuels',
    expression: `${Math.round(needsKwh)} kWh × ${heating.co2PerKwh} kgCO2e/kWh ; × ${heating.pricePerKwhEur} €/kWh`,
    value: currentCo2,
    unit: 'kgCO2e/an',
    sourceIds: heating.sourceIds,
  });

  const effort = Math.min(0.6, Math.max(0, input.insulationEffort));
  const projectedNeedsKwh = needsKwh * (1 - effort);

  const wallArea = input.wallAreaM2 ?? input.surfaceM2 * 0.8;
  const insulationCost = wallArea * input.insulationCostPerM2Eur * (effort > 0 ? 1 : 0);
  const insulationAid = wallArea * input.insulationAidPerM2Eur * (effort > 0 ? 1 : 0);
  if (effort > 0) {
    traces.push({
      label: 'Isolation : besoin résiduel et coût des travaux',
      expression: `${Math.round(needsKwh)} kWh × (1 − ${effort}) = ${Math.round(projectedNeedsKwh)} kWh ; ${Math.round(wallArea)} m² × ${input.insulationCostPerM2Eur} €/m²`,
      value: insulationCost,
      unit: '€',
      sourceIds: ['ite-prix', 'hypotheses-modele'],
    });
  }

  let investment = insulationCost;
  let aids = insulationAid;

  let projectedCo2: number;
  let projectedCost: number;
  if (input.installHeatPump) {
    const elecKwh = projectedNeedsKwh / HEAT_PUMP_SCOP;
    const elec = HEATING.electricite;
    projectedCo2 = elecKwh * elec.co2PerKwh;
    projectedCost = elecKwh * elec.pricePerKwhEur;
    investment += input.heatPumpCostEur;
    const mprAid =
      input.heatPumpAidEur > 0 ? input.heatPumpAidEur : HEAT_PUMP_AID_BY_PROFILE[input.incomeProfile];
    aids += mprAid;
    traces.push({
      label: 'Pompe à chaleur : électricité consommée (SCOP 3,5)',
      expression: `${Math.round(projectedNeedsKwh)} kWh ÷ ${HEAT_PUMP_SCOP} = ${Math.round(elecKwh)} kWh élec × ${elec.co2PerKwh} kgCO2e/kWh`,
      value: projectedCo2,
      unit: 'kgCO2e/an',
      sourceIds: ['base-carbone-chauffage', 'hypotheses-modele'],
    });
    traces.push({
      label: 'Investissement PAC et aide MaPrimeRénov’ (profil ' + input.incomeProfile + ')',
      expression: `${input.heatPumpCostEur} € − ${mprAid} €`,
      value: input.heatPumpCostEur - mprAid,
      unit: '€',
      sourceIds: ['pac-prix-2026', 'mpr-pac-2025'],
    });
  } else {
    projectedCo2 = projectedNeedsKwh * heating.co2PerKwh;
    projectedCost = projectedNeedsKwh * heating.pricePerKwhEur;
  }

  const annualSavings = currentCost - projectedCost;
  const netInvestment = investment - aids;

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
