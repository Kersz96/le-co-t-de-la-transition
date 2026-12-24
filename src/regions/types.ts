// SPDX-License-Identifier: GPL-3.0-or-later

import type { CarEnergy, DpeClass, HeatingEnergy, IncomeProfile } from '../engine/types';

/** Identifiant de profil territorial (extensible à d'autres pays / régions). */
export type RegionId = 'fr' | 'be-wal' | 'be-bru';

/** Langue d'interface (prête pour l'ajout futur du néerlandais, anglais, allemand…). */
export type LocaleCode = 'fr';

export type RenovationAidMode = 'france_mpr' | 'wallonie_renopack' | 'bruxelles_loan';

export interface IncomeBracketColumn {
  label: string;
  colorClass?: string;
}

export interface IncomeBracketTable {
  tabLabel: string;
  columns: IncomeBracketColumn[];
  rows: string[][];
}

export interface CollectiveScaleOption {
  count: number;
  label: string;
  phrase: string;
}

export interface LocalFoodExample {
  title: string;
  description: string;
}

export interface RegionConfig {
  id: RegionId;
  countryCode: string;
  locale: LocaleCode;
  label: string;
  shortLabel: string;
  badgeCode: string;

  /** Paramètres physiques et économiques locaux */
  electricityCo2PerKwh: number;
  electricityCo2SourceId: string;
  heatingPricesPerKwh: Record<HeatingEnergy, number>;
  heatingPriceSourceIds: Record<HeatingEnergy, string[]>;
  carCo2PerKm: Record<CarEnergy, number>;
  carCostPerKm: Record<CarEnergy, number>;
  buildingRatingKwhPerM2: Record<DpeClass, number>;

  /** Aides à la rénovation */
  aidMode: RenovationAidMode;
  /** Montant fixe PAC en France (€) par profil. */
  heatPumpAidByProfileEur: Record<IncomeProfile, number>;
  /** Part non remboursable Rénopack en Wallonie (0 à 1) par profil. */
  renovationNonRepayableRateByProfile: Record<IncomeProfile, number>;
  /** Plafond de dépenses finançables (€) pour le calcul proportionnel (ex. 75 000 € Rénopack). */
  renovationEligibleCapEur: number;
  /** Classes énergie éligibles au dispositif proportionnel (ex. E, F, G en Wallonie). */
  renovationEligibleClasses: DpeClass[];
  defaultInsulationAidPerM2Eur: number;
  defaultTransitPassEurPerMonth: number;
  defaultEvAidHint: string;

  /** Terminologie adaptée au territoire */
  buildingRatingName: string;
  buildingRatingShort: string;
  heatingLabels: Record<HeatingEnergy, string>;
  incomeProfileFieldLabel: string;
  incomeProfileFieldHint: string;
  incomeProfileOptions: Record<IncomeProfile, string>;
  incomeHelpTitle: string;
  incomeHelpTables: IncomeBracketTable[];
  incomeHelpFootnote: string;
  incomeHelpSourceLabel: string;
  incomeHelpSourceUrl: string;
  insulationAidLabel: string;
  insulationAidHint: string;
  heatPumpAidLabel: string;
  heatPumpAidHint: string;
  housingNoticeBanner?: {
    title: string;
    body: string;
  };
  officialAgenciesText: string;
  officialAgenciesLinks: { label: string; url: string }[];
  localFoodExamples: LocalFoodExample[];
  transitPassHint: string;
  aiJurisdictionContext: string;

  /** Repères climatiques nationaux pour la synthèse collective */
  countryName: string;
  countryAnnualEmissionsTonnes: number;
  countryEmissionsCaption: string;
  collectiveScales: CollectiveScaleOption[];
  foodBaselineMonthlyEur: number;
}
