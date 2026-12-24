// SPDX-License-Identifier: GPL-3.0-or-later

import type { RegionConfig } from './types';

export const REGION_FR: RegionConfig = {
  id: 'fr',
  countryCode: 'FR',
  locale: 'fr',
  label: 'France',
  shortLabel: 'France',
  badgeCode: 'FR',

  electricityCo2PerKwh: 0.056,
  electricityCo2SourceId: 'base-carbone-chauffage',
  heatingPricesPerKwh: {
    gaz: 0.118,
    fioul: 0.13,
    electricite: 0.26,
    bois: 0.08,
  },
  heatingPriceSourceIds: {
    gaz: ['base-carbone-chauffage', 'cre-gaz-2025'],
    fioul: ['base-carbone-chauffage'],
    electricite: ['base-carbone-chauffage', 'sdes-electricite-2025'],
    bois: ['base-carbone-chauffage'],
  },
  carCo2PerKm: {
    essence: 0.218,
    diesel: 0.205,
    hybride: 0.148,
    electrique: 0.103,
  },
  carCostPerKm: {
    essence: 0.177,
    diesel: 0.154,
    hybride: 0.14,
    electrique: 0.069,
  },
  buildingRatingKwhPerM2: {
    A: 50,
    B: 90,
    C: 150,
    D: 250,
    E: 330,
    F: 450,
    G: 550,
  },

  aidMode: 'france_mpr',
  heatPumpAidByProfileEur: {
    tres_modeste: 5000,
    modeste: 4000,
    intermediaire: 3000,
    superieur: 0,
  },
  renovationNonRepayableRateByProfile: {
    tres_modeste: 0,
    modeste: 0,
    intermediaire: 0,
    superieur: 0,
  },
  renovationEligibleCapEur: 0,
  renovationEligibleClasses: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  defaultInsulationAidPerM2Eur: 40,
  defaultTransitPassEurPerMonth: 75,
  defaultEvAidHint: 'Bonus écologique, prime à la conversion ou aides locales (voir service-public.fr)',

  buildingRatingName: 'étiquette énergie (DPE)',
  buildingRatingShort: 'DPE',
  heatingLabels: {
    gaz: 'Gaz naturel',
    fioul: 'Fioul',
    electricite: 'Électricité (radiateurs)',
    bois: 'Bois / granulés',
  },
  incomeProfileFieldLabel: 'Profil de revenus MaPrimeRénov’',
  incomeProfileFieldHint:
    'Cliquez sur « ? » pour consulter les plafonds officiels 2026 de revenu fiscal de référence.',
  incomeProfileOptions: {
    tres_modeste: 'Revenus très modestes (profil bleu)',
    modeste: 'Revenus modestes (profil jaune)',
    intermediaire: 'Revenus intermédiaires (profil violet)',
    superieur: 'Revenus supérieurs (profil rose)',
  },
  incomeHelpTitle: 'Plafonds de revenu fiscal de référence — MaPrimeRénov’ 2026',
  incomeHelpTables: [
    {
      tabLabel: 'Hors Île-de-France',
      columns: [
        { label: 'Foyer' },
        { label: 'Bleu', colorClass: 'dot-bleu' },
        { label: 'Jaune', colorClass: 'dot-jaune' },
        { label: 'Violet', colorClass: 'dot-violet' },
        { label: 'Rose', colorClass: 'dot-rose' },
      ],
      rows: [
        ['1 pers.', '≤ 17 363 €', '≤ 22 259 €', '≤ 31 185 €', '> 31 185 €'],
        ['2 pers.', '≤ 25 393 €', '≤ 32 553 €', '≤ 45 842 €', '> 45 842 €'],
        ['3 pers.', '≤ 30 540 €', '≤ 39 148 €', '≤ 55 196 €', '> 55 196 €'],
        ['4 pers.', '≤ 35 676 €', '≤ 45 735 €', '≤ 64 550 €', '> 64 550 €'],
        ['5 pers.', '≤ 40 835 €', '≤ 52 348 €', '≤ 73 907 €', '> 73 907 €'],
        ['+1 pers.', '+5 151 €', '+6 598 €', '+9 357 €', '+9 357 €'],
      ],
    },
    {
      tabLabel: 'Île-de-France',
      columns: [
        { label: 'Foyer' },
        { label: 'Bleu', colorClass: 'dot-bleu' },
        { label: 'Jaune', colorClass: 'dot-jaune' },
        { label: 'Violet', colorClass: 'dot-violet' },
        { label: 'Rose', colorClass: 'dot-rose' },
      ],
      rows: [
        ['1 pers.', '≤ 24 031 €', '≤ 29 253 €', '≤ 40 851 €', '> 40 851 €'],
        ['2 pers.', '≤ 35 270 €', '≤ 42 933 €', '≤ 60 051 €', '> 60 051 €'],
        ['3 pers.', '≤ 42 357 €', '≤ 51 564 €', '≤ 71 846 €', '> 71 846 €'],
        ['4 pers.', '≤ 49 455 €', '≤ 60 208 €', '≤ 84 562 €', '> 84 562 €'],
        ['5 pers.', '≤ 56 580 €', '≤ 68 877 €', '≤ 96 817 €', '> 96 817 €'],
        ['+1 pers.', '+7 116 €', '+8 663 €', '+12 257 €', '+12 257 €'],
      ],
    },
  ],
  incomeHelpFootnote:
    'Bleu = très modestes · Jaune = modestes · Violet = intermédiaires · Rose = supérieurs. Barème officiel en vigueur au 1er janvier 2026.',
  incomeHelpSourceLabel: 'France Rénov’ / Anah',
  incomeHelpSourceUrl: 'https://france-renov.gouv.fr/bareme',

  insulationAidLabel: 'Aide à l’isolation par m²',
  insulationAidHint: 'MaPrimeRénov’ et primes énergie des fournisseurs, selon votre profil',
  heatPumpAidLabel: 'Aide pompe à chaleur personnalisée',
  heatPumpAidHint: 'Laissez 0 pour appliquer automatiquement le barème MaPrimeRénov’ selon votre profil',

  officialAgenciesText:
    'Les barèmes évoluent régulièrement : vérifiez votre éligibilité auprès d’un conseiller public gratuit avant tout devis signé.',
  officialAgenciesLinks: [
    { label: 'france-renov.gouv.fr', url: 'https://france-renov.gouv.fr' },
    { label: 'service-public.fr', url: 'https://www.service-public.fr' },
  ],
  localFoodExamples: [
    {
      title: 'Associations pour le maintien de l’agriculture paysanne (AMAP)',
      description: 'panier hebdomadaire de légumes, fruits ou œufs directement auprès d’un maraîcher voisin.',
    },
    {
      title: 'Marchés de producteurs et vente directe à la ferme',
      description: 'achat sans intermédiaire logistique ni transport longue distance.',
    },
    {
      title: 'Magasins de producteurs et coopératives locales',
      description: 'épiceries paysannes, groupements citoyens type La Ruche qui dit Oui ou Cagette.',
    },
    {
      title: 'Cueillette à la ferme et produits bruts de saison',
      description: 'légumineuses, céréales et fruits de saison, hors serres chauffées et fret aérien.',
    },
  ],
  transitPassHint: 'Abonnement bus, métro, tram ou train régional (Navigo, TER, réseau urbain)',
  aiJurisdictionContext: 'France (barèmes MaPrimeRénov’ 2026, étiquette DPE, mix électrique français RTE).',

  countryName: 'France',
  countryAnnualEmissionsTonnes: 359_000_000,
  countryEmissionsCaption: 'des émissions annuelles de la France (359 millions de tonnes, Citepa 2026)',
  collectiveScales: [
    { count: 100_000, label: '100 000 personnes', phrase: '100 000 personnes faisaient' },
    { count: 1_000_000, label: '1 million', phrase: '1 million de personnes faisaient' },
    { count: 10_000_000, label: '10 millions', phrase: '10 millions de personnes faisaient' },
    { count: 34_000_000, label: 'Moitié de la France (34 millions)', phrase: 'la moitié de la France (34 millions) faisait' },
    { count: 45_000_000, label: '10 % de l’Europe (45 millions)', phrase: '10 % de l’Union européenne (45 millions) faisaient' },
  ],
  foodBaselineMonthlyEur: 310,
};
