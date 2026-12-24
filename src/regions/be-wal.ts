// SPDX-License-Identifier: GPL-3.0-or-later

import type { RegionConfig } from './types';

export const REGION_BE_WAL: RegionConfig = {
  id: 'be-wal',
  countryCode: 'BE',
  locale: 'fr',
  label: 'Belgique · Wallonie',
  shortLabel: 'Wallonie',
  badgeCode: 'BE-WAL',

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
    // Fabrication + 15 kWh/100 km sur mix électrique belge (~140 g/kWh)
    electrique: 0.118,
  },
  carCostPerKm: {
    essence: 0.172,
    diesel: 0.15,
    hybride: 0.136,
    // 15 kWh/100 km × 0,33 €/kWh + entretien ~0,03 €/km
    electrique: 0.08,
  },
  // Milieux de tranches du Certificat PEB en Wallonie (SPW)
  buildingRatingKwhPerM2: {
    A: 65,
    B: 130,
    C: 215,
    D: 300,
    E: 380,
    F: 470,
    G: 560,
  },

  aidMode: 'wallonie_renopack',
  heatPumpAidByProfileEur: {
    tres_modeste: 0,
    modeste: 0,
    intermediaire: 0,
    superieur: 0,
  },
  // Régime Rénopack en vigueur depuis le 1er octobre 2026 (part du prêt 0 % non remboursable)
  renovationNonRepayableRateByProfile: {
    tres_modeste: 0.45, // Catégorie C1 (50 % avec écomatériaux)
    modeste: 0.35, // Catégorie C2 (40 % avec écomatériaux)
    intermediaire: 0.1, // Catégorie C3 (15 % avec écomatériaux)
    superieur: 0, // Catégorie C4 (Rénoprêt) ou hors plafond
  },
  renovationEligibleCapEur: 75_000,
  renovationEligibleClasses: ['E', 'F', 'G'],
  defaultInsulationAidPerM2Eur: 0,
  defaultTransitPassEurPerMonth: 55,
  defaultEvAidHint: 'Pas de prime fédérale à l’achat ; indiquez une éventuelle aide communale ou avantage employeur',

  buildingRatingName: 'certificat énergie (PEB Wallonie)',
  buildingRatingShort: 'PEB',
  heatingLabels: {
    gaz: 'Gaz naturel',
    fioul: 'Mazout',
    electricite: 'Électricité (radiateurs)',
    bois: 'Bois / pellets',
  },
  incomeProfileFieldLabel: 'Catégorie de revenus Rénopack / Rénoprêt (Wallonie)',
  incomeProfileFieldHint:
    'Cliquez sur « ? » pour consulter les plafonds 2026 indexés (revenu imposable globalement, −5 000 € par personne à charge).',
  incomeProfileOptions: {
    tres_modeste: 'Catégorie C1 (≤ 28 900 € — Rénopack 0 %, 45 % non remboursé)',
    modeste: 'Catégorie C2 (28 901 – 41 100 € — Rénopack 0 %, 35 % non remboursé)',
    intermediaire: 'Catégorie C3 (41 101 – 67 100 € — Rénopack 0 %, 10 % non remboursé)',
    superieur: 'Catégorie C4 / > 67 100 € (Rénoprêt sans part offerte ou fonds propres)',
  },
  incomeHelpTitle: 'Barème Wallonie — Rénopack & Rénoprêt (régime depuis oct. 2026)',
  incomeHelpTables: [
    {
      tabLabel: 'Catégories C1 à C4 (2026)',
      columns: [
        { label: 'Catégorie' },
        { label: 'Revenu de référence' },
        { label: 'Formule' },
        { label: 'Part non remboursée' },
      ],
      rows: [
        ['C1', '≤ 28 900 €', 'Rénopack 0 %', '45 % (50 % écomat.)'],
        ['C2', '28 901 – 41 100 €', 'Rénopack 0 %', '35 % (40 % écomat.)'],
        ['C3', '41 101 – 67 100 €', 'Rénopack 0 %', '10 % (15 % écomat.)'],
        ['C4', '67 101 – 122 800 €', 'Rénoprêt', '0 % (taux préférentiel)'],
        ['Hors barème', '> 122 800 €', 'Fonds propres', 'TVA 6 % (sous cond.)'],
      ],
    },
  ],
  incomeHelpFootnote:
    'Déduisez 5 000 € par enfant ou personne à charge. Applicable aux logements de plus de 15 ans en certificat PEB E, F ou G avec audit logement et saut de label (vers D ou C), plafonné à 75 000 € (maison). TVA réduite à 6 % sur la rénovation (hors chaudières gaz/mazout à 21 %).',
  incomeHelpSourceLabel: 'Logement en Wallonie (SPW)',
  incomeHelpSourceUrl: 'https://logement.wallonie.be/fr/page/je-renove',

  insulationAidLabel: 'Aide complémentaire isolation (optionnel)',
  insulationAidHint: 'Primes communales éventuelles ; la part non remboursée du Rénopack est calculée automatiquement sur le projet global',
  heatPumpAidLabel: 'Aide personnalisée supplémentaire (optionnel)',
  heatPumpAidHint: 'Laissez 0 pour appliquer automatiquement le taux Rénopack (45 %, 35 % ou 10 % sur PEB E, F, G)',
  housingNoticeBanner: {
    title: 'Réforme des aides en Wallonie (en vigueur depuis le 1er octobre 2026)',
    body: 'Les anciennes Primes Habitation ont pris fin le 30 septembre 2026 et ont été remplacées par le Rénopack (prêt à 0 % jusqu’à 75 000 € avec 10 % à 45 % de capital non remboursé pour les logements PEB E, F ou G réalisant un saut de label, sur base d’un audit logement) et le Rénoprêt. La TVA reste à 6 % sur l’isolation et les pompes à chaleur pour les logements de plus de 10 ans.',
  },

  officialAgenciesText:
    'Avant de signer un devis ou de verser un acompte, prenez contact avec un Guichet Énergie Wallonie (1718) et un auditeur logement agréé.',
  officialAgenciesLinks: [
    { label: 'logement.wallonie.be', url: 'https://logement.wallonie.be/fr/page/je-renove' },
    { label: 'swcs.be (Rénopack)', url: 'https://www.swcs.be' },
  ],
  localFoodExamples: [
    {
      title: 'Groupements d’Achats Communs (GAC)',
      description: 'commandes collectives de légumes, fruits, pain et fromages locaux directement aux fermes wallonnes.',
    },
    {
      title: 'Vente directe à la ferme et marchés de producteurs',
      description: 'achat direct chez le maraîcher ou l’éleveur voisin, sans chaîne logistique superflue.',
    },
    {
      title: 'Coopératives citoyennes et magasins de producteurs',
      description: 'réseaux wallons de producteurs locaux (ex. Paysans-Artisans, magasins à la ferme, La Ruche qui dit Oui).',
    },
    {
      title: 'Cueillette à la ferme et produits bruts de saison',
      description: 'légumes et fruits de pleine terre de saison, sans serres chauffées ni fret aérien.',
    },
  ],
  transitPassHint: 'Abonnement TEC, SNCB ou combiné multimodal',
  aiJurisdictionContext:
    'Belgique francophone — Wallonie (certificat PEB Wallonie, réforme Rénopack / Rénoprêt octobre 2026 remplaçant les Primes Habitation, mix électrique belge Elia, prix énergie CREG).',

  countryName: 'Belgique',
  countryAnnualEmissionsTonnes: 98_000_000,
  countryEmissionsCaption: 'des émissions annuelles de la Belgique (98 millions de tonnes, Climat.be 2026)',
  collectiveScales: [
    { count: 100_000, label: '100 000 personnes', phrase: '100 000 personnes faisaient' },
    { count: 1_000_000, label: '1 million', phrase: '1 million de personnes faisaient' },
    { count: 4_900_000, label: 'Wallonie et Bruxelles (4,9 millions)', phrase: 'toute la Belgique francophone (4,9 millions) faisait' },
    { count: 11_800_000, label: 'Toute la Belgique (11,8 millions)', phrase: 'toute la Belgique (11,8 millions) faisait' },
    { count: 45_000_000, label: '10 % de l’Europe (45 millions)', phrase: '10 % de l’Union européenne (45 millions) faisaient' },
  ],
  foodBaselineMonthlyEur: 325,
};
