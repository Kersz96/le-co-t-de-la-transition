// SPDX-License-Identifier: GPL-3.0-or-later

import type { RegionConfig } from './types';

export const REGION_BE_BRU: RegionConfig = {
  id: 'be-bru',
  countryCode: 'BE',
  locale: 'fr',
  label: 'Belgique · Bruxelles',
  shortLabel: 'Bruxelles',
  badgeCode: 'BE-BRU',

  // Mix électrique belge (~140 g de CO₂/kWh, Elia / AEE 2024-2025) et prix CREG 2026
  electricityCo2PerKwh: 0.14,
  electricityCo2SourceId: 'elia-mix-belgique',
  heatingPricesPerKwh: {
    gaz: 0.1,
    fioul: 0.1,
    electricite: 0.33,
    bois: 0.08,
  },
  heatingPriceSourceIds: {
    gaz: ['base-carbone-chauffage', 'creg-belgique-2026'],
    fioul: ['base-carbone-chauffage', 'creg-belgique-2026'],
    electricite: ['elia-mix-belgique', 'creg-belgique-2026'],
    bois: ['base-carbone-chauffage'],
  },
  carCo2PerKm: {
    essence: 0.218,
    diesel: 0.205,
    hybride: 0.148,
    electrique: 0.118,
  },
  carCostPerKm: {
    essence: 0.172,
    diesel: 0.15,
    hybride: 0.136,
    electrique: 0.08,
  },
  // Milieux de tranches du Certificat PEB à Bruxelles (Bruxelles Environnement)
  buildingRatingKwhPerM2: {
    A: 35,
    B: 70,
    C: 125,
    D: 180,
    E: 245,
    F: 310,
    G: 420,
  },

  aidMode: 'bruxelles_loan',
  heatPumpAidByProfileEur: {
    tres_modeste: 0,
    modeste: 0,
    intermediaire: 0,
    superieur: 0,
  },
  renovationNonRepayableRateByProfile: {
    tres_modeste: 0,
    modeste: 0,
    intermediaire: 0,
    superieur: 0,
  },
  renovationEligibleCapEur: 60_000,
  renovationEligibleClasses: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  defaultInsulationAidPerM2Eur: 0,
  defaultTransitPassEurPerMonth: 52,
  defaultEvAidHint: 'Pas de prime régionale à l’achat ; indiquez une éventuelle prime communale ou avantage employeur',

  buildingRatingName: 'certificat énergie (PEB Bruxelles)',
  buildingRatingShort: 'PEB',
  heatingLabels: {
    gaz: 'Gaz naturel',
    fioul: 'Mazout',
    electricite: 'Électricité (radiateurs)',
    bois: 'Bois / pellets',
  },
  incomeProfileFieldLabel: 'Tranche de revenus RENO-BOOST / ECORENO (Bruxelles)',
  incomeProfileFieldHint:
    'Cliquez sur « ? » pour consulter les plafonds de prêt à 0 % / 2,5 % annoncés par la Région bruxelloise.',
  incomeProfileOptions: {
    tres_modeste: 'Revenus faibles (≤ 47 100 € isolé / 62 100 € couple — prêt 0 %)',
    modeste: 'Revenus modestes (≤ 47 100 € isolé / 62 100 € couple — prêt 0 %)',
    intermediaire: 'Revenus moyens (≤ 76 407 € isolé / 97 245 € couple — prêt 2,5 %)',
    superieur: 'Revenus supérieurs (hors prêt aidé — TVA 6 % et primes communales)',
  },
  incomeHelpTitle: 'Barème Bruxelles — Prêt RENO-BOOST / ECORENO (statut fin 2026)',
  incomeHelpTables: [
    {
      tabLabel: 'Personne isolée',
      columns: [
        { label: 'Ménage' },
        { label: 'Prêt à 0 %' },
        { label: 'Prêt à 2,5 %' },
      ],
      rows: [
        ['Isolé (0 à charge)', '≤ 47 100 €', '≤ 76 407 €'],
        ['Isolé (+1 à charge)', '≤ 52 100 €', '≤ 81 407 €'],
        ['Isolé (+2 à charge)', '≤ 57 100 €', '≤ 86 407 €'],
        ['Isolé (+3 à charge)', '≤ 62 100 €', '≤ 91 407 €'],
      ],
    },
    {
      tabLabel: 'Couple / autre ménage',
      columns: [
        { label: 'Ménage' },
        { label: 'Prêt à 0 %' },
        { label: 'Prêt à 2,5 %' },
      ],
      rows: [
        ['Couple (0 à charge)', '≤ 62 100 €', '≤ 97 245 €'],
        ['Couple (+1 à charge)', '≤ 67 100 €', '≤ 102 245 €'],
        ['Couple (+2 à charge)', '≤ 72 100 €', '≤ 107 245 €'],
        ['Couple (+3 à charge)', '≤ 77 100 €', '≤ 112 245 €'],
      ],
    },
  ],
  incomeHelpFootnote:
    'Les Primes RENOLUTION régionales sont suspendues pour les factures 2025-2026. Le crédit ECORENO évolue vers le prêt RENO-BOOST (jusqu’à 60 000 € à 0 % ou 2,5 %, annoncé pour 2027) : il s’agit d’un prêt remboursable, sans subvention déduite du capital. La TVA à 6 % reste applicable aux logements de plus de 10 ans (hors chaudières gaz/mazout à 21 %).',
  incomeHelpSourceLabel: 'Bruxelles Environnement / Renolution',
  incomeHelpSourceUrl: 'https://environnement.brussels/citoyen/services-et-demandes/primes-et-aides-financieres/le-credit-ecoreno',

  insulationAidLabel: 'Prime communale isolation (optionnel)',
  insulationAidHint: 'Les primes régionales RENOLUTION étant suspendues, saisissez ici une éventuelle prime communale',
  heatPumpAidLabel: 'Prime communale ou aide personnalisée (optionnel)',
  heatPumpAidHint: '0 € par défaut en l’absence de prime régionale directe active ; le prêt RENO-BOOST/ECORENO finance sans apport',
  housingNoticeBanner: {
    title: 'Statut des aides à Bruxelles (décembre 2026)',
    body: 'Les Primes RENOLUTION régionales sont suspendues pour les factures 2025-2026. Le soutien régional passe par le crédit ECORENO (qui devient le prêt RENO-BOOST jusqu’à 60 000 € à 0 % ou 2,5 %, annoncé pour début 2027), complété par la TVA à 6 % (hors chaudières fossiles) et d’éventuelles primes communales.',
  },

  officialAgenciesText:
    'Pour un accompagnement gratuit et neutre à Bruxelles, consultez Homegrade et le Fonds du Logement avant toute signature.',
  officialAgenciesLinks: [
    { label: 'homegrade.brussels', url: 'https://homegrade.brussels' },
    { label: 'renolution.brussels', url: 'https://renolution.brussels/fr' },
  ],
  localFoodExamples: [
    {
      title: 'Groupements d’Achats Communs (GAC) bruxellois',
      description: 'paniers hebdomadaires de légumes et fruits de saison provenant de fermes de la ceinture alimentaire.',
    },
    {
      title: 'Marchés de producteurs et fermes urbaines',
      description: 'achat direct de produits frais et locaux sur les marchés de quartier.',
    },
    {
      title: 'Coopératives alimentaires citoyennes',
      description: 'supermarchés coopératifs (ex. BEES coop, Bloum, La Ruche qui dit Oui) privilégiant le local et le vrac.',
    },
    {
      title: 'Produits bruts de saison',
      description: 'céréales, légumineuses et légumes de pleine terre, en évitant serres chauffées et fret aérien.',
    },
  ],
  transitPassHint: 'Abonnement STIB, Brupass ou SNCB',
  aiJurisdictionContext:
    'Belgique francophone — Région de Bruxelles-Capitale (certificat PEB Bruxelles, Primes RENOLUTION suspendues en 2025-2026, crédit ECORENO / prêt RENO-BOOST 0 % annoncé pour 2027, mix électrique belge Elia, prix énergie CREG).',

  countryName: 'Belgique',
  countryAnnualEmissionsTonnes: 98_000_000,
  countryEmissionsCaption: 'des émissions annuelles de la Belgique (98 millions de tonnes, Climat.be 2026)',
  collectiveScales: [
    { count: 100_000, label: '100 000 personnes', phrase: '100 000 personnes faisaient' },
    { count: 1_250_000, label: 'Région bruxelloise (1,25 million)', phrase: 'toute la Région bruxelloise (1,25 million) faisait' },
    { count: 4_900_000, label: 'Wallonie et Bruxelles (4,9 millions)', phrase: 'toute la Belgique francophone (4,9 millions) faisait' },
    { count: 11_800_000, label: 'Toute la Belgique (11,8 millions)', phrase: 'toute la Belgique (11,8 millions) faisait' },
    { count: 45_000_000, label: '10 % de l’Europe (45 millions)', phrase: '10 % de l’Union européenne (45 millions) faisaient' },
  ],
  foodBaselineMonthlyEur: 325,
};
