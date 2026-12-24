// SPDX-License-Identifier: GPL-3.0-or-later

import type { RegionId } from '../regions/types';

/**
 * Types du moteur déterministe « Le coût de la transition ».
 *
 * Principe : une fonction pure (inputs -> results), sans effet de bord,
 * sans aléa, sans appel réseau. À mêmes entrées, résultats strictement
 * identiques, auditables ligne par ligne via `FormulaTrace`.
 */

export type Reliability = 'sourced' | 'indicative';

export type SourceTheme =
  | 'climat'
  | 'transport'
  | 'logement'
  | 'alimentation'
  | 'consommation'
  | 'methode';

export interface Source {
  id: string;
  label: string;
  url: string;
  reliability: Reliability;
  theme?: SourceTheme;
  note?: string;
}

export interface FormulaTrace {
  label: string;
  /** Expression littérale, ex. "12000 km × 0,218 kgCO2e/km × 1,12". */
  expression: string;
  value: number;
  unit: string;
  sourceIds: string[];
}

export interface CategoryResult {
  category: string;
  currentCo2Kg: number;
  projectedCo2Kg: number;
  currentCostEur: number;
  projectedCostEur: number;
  /** Dépense initiale (travaux, achat du véhicule, équipement). */
  investmentEur: number;
  /** Aides mobilisables déduites de l'investissement. */
  aidsEur: number;
  /** Économie annuelle récurrente (charges en moins). */
  annualSavingsEur: number;
  /** Temps de retour sur investissement net d'aides, null si jamais. */
  paybackYears: number | null;
  traces: FormulaTrace[];
}

export interface SimulationResult {
  categories: CategoryResult[];
  totalCurrentCo2Kg: number;
  totalProjectedCo2Kg: number;
  totalInvestmentEur: number;
  totalAidsEur: number;
  totalAnnualSavingsEur: number;
}

export type CarEnergy = 'essence' | 'diesel' | 'hybride' | 'electrique';
export type CarSize = 'citadine' | 'berline' | 'suv';
export type HeatingEnergy = 'gaz' | 'fioul' | 'electricite' | 'bois';
export type DpeClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type IncomeProfile = 'tres_modeste' | 'modeste' | 'intermediaire' | 'superieur';
export type Diet = 'tres_carne' | 'carne_moyen' | 'flexitarien' | 'vegetarien' | 'vegetalien';

export interface TransportInputs {
  hasCar: boolean;
  carEnergy: CarEnergy;
  carSize: CarSize;
  kmPerYear: number;
  /** Part des km reportée vers le vélo/marche (0 à 1). */
  bikeShare: number;
  /** Part des km reportée vers les transports en commun (0 à 1). */
  transitShare: number;
  /** Remplacer le véhicule thermique par un véhicule électrique. */
  switchToEv: boolean;
  evPriceEur: number;
  evAidEur: number;
  transitPassEurPerMonth: number;
  bikeEquipmentEur: number;
}

export interface LogementInputs {
  surfaceM2: number;
  heatingEnergy: HeatingEnergy;
  /** Consommation de chauffage connue ; si null, estimée via surface × coefficient DPE. */
  annualHeatingKwh: number | null;
  dpeClass: DpeClass;
  /** Réduction des besoins de chauffage visée par l'isolation (0 à 0,6). */
  insulationEffort: number;
  /** Surface de murs à isoler ; si null, estimée à 0,8 × surface habitable. */
  wallAreaM2: number | null;
  insulationCostPerM2Eur: number;
  insulationAidPerM2Eur: number;
  installHeatPump: boolean;
  heatPumpCostEur: number;
  heatPumpAidEur: number;
  incomeProfile: IncomeProfile;
}

export interface AlimentationInputs {
  /** Régime actuel de référence (par défaut 'carne_moyen'). */
  currentDiet?: Diet;
  diet: Diet;
  localFood: boolean;
  persons: number;
  /** Budget alimentaire mensuel actuel par personne en € (par défaut 310 €, INSEE 2025). */
  monthlyBudgetEurPerPerson?: number;
}

export interface ConsommationInputs {
  smartphoneYears: number;
  laptopYears: number;
  jeansPerYear: number;
  /** Part d'achats de seconde main / reconditionné (0 à 1). */
  secondHandShare: number;
  /** Prix neuf moyen d'un smartphone en € (par défaut 500 €). */
  smartphonePriceEur?: number;
  /** Prix neuf moyen d'un ordinateur portable en € (par défaut 800 €). */
  laptopPriceEur?: number;
  /** Prix neuf moyen d'un jean en € (par défaut 70 €). */
  jeansPriceEur?: number;
}

export interface SimulatorInputs {
  /** Territoire actif (par défaut 'fr'). */
  regionId?: RegionId;
  transport: TransportInputs;
  logement: LogementInputs;
  alimentation: AlimentationInputs;
  consommation: ConsommationInputs;
}
