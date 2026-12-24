// SPDX-License-Identifier: GPL-3.0-or-later

import type { CarEnergy, CarSize, Diet, DpeClass, HeatingEnergy, IncomeProfile, Source } from './types';

/**
 * Paramètres du moteur. CHAQUE valeur porte sa source et son niveau de
 * fiabilité :
 * - 'sourced'    : valeur publiée, référence vérifiable (URL).
 * - 'indicative' : ordre de grandeur à consolider (hypothèse de modélisation
 *                  assumée, à faire valider par une source primaire).
 */

export const SOURCES: Source[] = [
  // ---------- Climat & Trajectoires ----------
  {
    id: 'ipcc-ar6-syr-2023',
    label: 'GIEC (IPCC, 2023) — Rapport de synthèse du 6e cycle d’évaluation',
    url: 'https://www.ipcc.ch/assessment-report/ar6/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Chaque dixième de degré évité réduit concrètement les aléas extrêmes ; repère d’environ 2 tonnes d’équivalent CO₂ par personne et par an à horizon 2050.',
  },
  {
    id: 'gcb-2025',
    label: 'Friedlingstein et al. (2025) — Global Carbon Budget 2025 (Global Carbon Project)',
    url: 'https://globalcarbonbudget.org/gcb-2025/',
    reliability: 'sourced',
    theme: 'climat',
    note: '38,1 milliards de tonnes de CO₂ fossile émises en 2025 dans le monde ; 35 pays réduisent déjà durablement leurs émissions tout en maintenant leur activité.',
  },
  {
    id: 'citepa-secten-2026',
    label: 'Citepa (2026) — Rapport Secten édition 2026 & Haut Conseil pour le climat (France)',
    url: 'https://www.citepa.org/le-rapport-secten-edition-2026-est-en-ligne/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Émissions territoriales françaises de gaz à effet de serre : 359 millions de tonnes d’équivalent CO₂ en 2025 (hors puits de carbone).',
  },
  {
    id: 'climat-be-2026',
    label: 'Climat.be (2026) — Inventaire des émissions de gaz à effet de serre en Belgique',
    url: 'https://climat.be/en-belgique/climat-et-emissions/emissions-des-gaz-a-effet-de-serre/historique',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Émissions territoriales belges : 98,0 millions de tonnes d’équivalent CO₂ en 2024 (en baisse de 32,6 % par rapport à 1990).',
  },
  {
    id: 'ivanova-2020',
    label: 'Ivanova et al., Environmental Research Letters (2020) — Potentiel d’atténuation des choix de consommation',
    url: 'https://iopscience.iop.org/article/10.1088/1748-9326/ab8589',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Méta-analyse de 53 études : mobilité bas-carbone, rénovation thermique et alimentation végétalisée sont les leviers individuels au plus fort potentiel.',
  },
  {
    id: 'notz-stroeve-2016',
    label: 'Notz & Stroeve, Science (2016) — Lien direct entre émissions de CO₂ et recul de la banquise arctique',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27811286/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Relation observée : chaque tonne de CO₂ évitée préserve environ 3 mètres carrés de banquise arctique estivale.',
  },
  {
    id: 'onf-ademe-arbres',
    label: 'ONF / ADEME — Repère pédagogique d’absorption de CO₂ par un arbre mature (~25 kg/an)',
    url: 'https://www.onf.fr/onf/+/b44::le-carbone-en-foret-comment-ca-marche.html',
    reliability: 'indicative',
    theme: 'climat',
    note: 'Ordre de grandeur pédagogique pour illustrer les volumes évités (variable selon l’essence, l’âge et le climat) ; la plantation ne remplace pas la baisse des émissions.',
  },

  // ---------- Transport ----------
  {
    id: 'ademe-voiture-2025',
    label: 'ADEME Base Empreinte® (modèle voiture 2025) — Émissions sur tout le cycle de vie par véhicule',
    url: 'https://carbone.eco/calcul-carbone/voiture',
    reliability: 'sourced',
    theme: 'transport',
    note: 'Essence 218, diesel 205, hybride 148, électrique 103 g d’équivalent CO₂/km (France) ; gabarits citadine ×0,85, berline ×1,12, SUV ×1,45.',
  },
  {
    id: 'icct-lca-2025',
    label: 'ICCT (2025) — Émissions sur tout le cycle de vie des voitures en Union européenne',
    url: 'https://evbenefits.org/',
    reliability: 'sourced',
    theme: 'transport',
    note: 'En Europe, une voiture électrique à batterie émet en moyenne 73 % de gaz à effet de serre en moins sur son cycle de vie qu’un modèle essence.',
  },
  {
    id: 'ademe-tgv',
    label: 'ADEME Base Empreinte® — Train à grande vitesse, 2,9 g de CO₂ par voyageur et par km',
    url: 'https://www.roadmate.io/nos-outils/calcul-empreinte-carbone-trajet/',
    reliability: 'sourced',
    theme: 'transport',
  },
  {
    id: 'ademe-autocar',
    label: 'ADEME Base Empreinte® — Autocar, 38 g de CO₂ par voyageur et par km',
    url: 'https://www.centrale-autocar.com/guides/empreinte-carbone-bus',
    reliability: 'sourced',
    theme: 'transport',
  },
  {
    id: 'ademe-bus',
    label: 'ADEME chiffres clés — Bus urbain, 132,1 g de CO₂ par voyageur et par km',
    url: 'https://chair-energy-prosperity.org/wp-content/uploads/2019/01/emissions-de-co2-par-mode-de-transport.pdf',
    reliability: 'indicative',
    theme: 'transport',
    note: 'Ordre de grandeur prudent (bus thermique urbain) ; les bus électriques, métros et trams émettent encore moins.',
  },

  // ---------- Logement & Énergie ----------
  {
    id: 'rte-bilan-2025',
    label: 'RTE (2026) — Bilan électrique 2025 (France) : mix bas-carbone et électrification',
    url: 'https://analysesetdonnees.rte-france.com/bilan-electrique-2025/synthese',
    reliability: 'sourced',
    theme: 'logement',
    note: 'La production électrique française compte parmi les plus décarbonées d’Europe, renforçant l’intérêt des pompes à chaleur et des voitures électriques.',
  },
  {
    id: 'elia-mix-belgique',
    label: 'Elia (2025–2026) — Mix électrique belge et intensité carbone (~140 g de CO₂/kWh)',
    url: 'https://www.elia.be/fr/newsroom/2025/12/20251226_press-release-electricity-mix',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Production photovoltaïque en hausse de 21 % en 2025, nucléaire prolongé et échanges décarbonés : l’intensité moyenne belge avoisine 140 g de CO₂/kWh.',
  },
  {
    id: 'creg-belgique-2026',
    label: 'CREG (2026) — Tableaux de bord des prix résidentiels électricité, gaz et mazout en Belgique',
    url: 'https://www.creg.be/fr/consommateurs/marche-de-lenergie/evolution-du-prix-de-lenergie-en-belgique-et-dans-les-pays-voisins',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Ordres de grandeur résidentiels tout compris en Belgique (2026) : électricité ~0,33 €/kWh, gaz naturel ~0,10 €/kWh, mazout ~0,10 €/kWh.',
  },
  {
    id: 'spw-renopack-2026',
    label: 'SPW Logement & SWCS (2026) — Wallonie : certificat PEB et réforme Rénopack / Rénoprêt (oct. 2026)',
    url: 'https://logement.wallonie.be/fr/page/je-renove',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Depuis le 1er octobre 2026, le Rénopack remplace les Primes Habitation : prêt à 0 % jusqu’à 75 000 € dont 45 % (C1), 35 % (C2) ou 10 % (C3) non remboursé pour les logements PEB E–G avec saut de label.',
  },
  {
    id: 'bruxelles-renoboost-2026',
    label: 'Bruxelles Environnement & Fonds du Logement (2026) — Certificat PEB, crédit ECORENO et prêt RENO-BOOST',
    url: 'https://environnement.brussels/citoyen/services-et-demandes/primes-et-aides-financieres/le-credit-ecoreno',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Primes RENOLUTION suspendues pour 2025–2026 ; relais par le crédit ECORENO / prêt RENO-BOOST à 0 % ou 2,5 % (jusqu’à 60 000 €) et TVA à 6 % (hors chaudières fossiles).',
  },
  {
    id: 'iea-heat-pumps',
    label: 'Agence internationale de l’énergie (AIE, 2022 & 2025) — The Future of Heat Pumps',
    url: 'https://www.iea.org/reports/the-future-of-heat-pumps',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Les pompes à chaleur alimentées par une électricité bas-carbone constituent le levier principal de décarbonation du chauffage résidentiel.',
  },
  {
    id: 'sdes-electricite-2025',
    label: 'SDES (France) — Prix TTC de l’électricité ménages : 0,26 €/kWh au 1er semestre 2025',
    url: 'https://www.statistiques.developpement-durable.gouv.fr/prix-du-gaz-et-de-lelectricite-au-premier-semestre-2025',
    reliability: 'sourced',
    theme: 'logement',
  },
  {
    id: 'cre-gaz-2025',
    label: 'CRE (France) — Prix repère du gaz naturel chauffage : 0,11845 € TTC/kWh',
    url: 'https://www.eniplenitude.fr/en-lumiere/energies-renouvelables/marche-energie/prix-gaz-naturel',
    reliability: 'sourced',
    theme: 'logement',
  },
  {
    id: 'base-carbone-chauffage',
    label: 'ADEME Base Empreinte® — Facteurs chauffage : gaz 227 g, fioul/mazout 324 g, électricité France ~56 g, bois ~30 g de CO₂/kWh',
    url: 'https://base-empreinte.ademe.fr/',
    reliability: 'indicative',
    theme: 'logement',
    note: 'Valeurs usuelles ; en Belgique, le facteur électricité est ajusté au mix belge (~140 g/kWh).',
  },
  {
    id: 'france-renov-bareme-2026',
    label: 'France Rénov’ / Anah (2026) — Plafonds de ressources MaPrimeRénov’ (Bleu, Jaune, Violet, Rose)',
    url: 'https://france-renov.gouv.fr/bareme',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Barèmes officiels 2026 du revenu fiscal de référence (Hors Île-de-France et Île-de-France).',
  },
  {
    id: 'mpr-pac-2025',
    label: 'MaPrimeRénov’ parcours par geste (France) — Pompe à chaleur air/eau : 5 000 € (Bleu), 4 000 € (Jaune), 3 000 € (Violet), 0 € (Rose)',
    url: 'https://www.economie.gouv.fr/particuliers/faire-des-economies-denergie/maprimerenov-parcours-par-geste-la-prime-pour-la-renovation-energetique',
    reliability: 'sourced',
    theme: 'logement',
  },
  {
    id: 'pac-prix-2026',
    label: 'Coût installé d’une pompe à chaleur air/eau : 11 000 à 18 000 € avant aides (médian ~14 500 €)',
    url: 'https://pompe-chaleur-prix.fr/cout-installation-pompe-a-chaleur-france-2026',
    reliability: 'indicative',
    theme: 'logement',
    note: 'Fourchette de marché ; comparer plusieurs devis d’installateurs certifiés.',
  },
  {
    id: 'ite-prix',
    label: 'Isolation des murs par l’extérieur : 120 à 270 €/m², réduit d’environ 25 % les pertes de chaleur',
    url: 'https://www.quelleenergie.fr/economies-energie/isolation-thermique/prix-au-m2-pour-isoler-par-l-exterieur',
    reliability: 'sourced',
    theme: 'logement',
  },

  // ---------- Alimentation ----------
  {
    id: 'ngc-alimentation',
    label: 'Nos Gestes Climat (ADEME) — Alimentation : 2,1 tonnes de CO₂ par personne et par an en moyenne',
    url: 'https://nosgestesclimat.fr/themes/empreinte-carbone-alimentation',
    reliability: 'sourced',
    theme: 'alimentation',
  },
  {
    id: 'scarborough-2023',
    label: 'Scarborough et al., Nature Food (2023) — Empreinte comparée des régimes alimentaires (55 504 participants)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Régime végétalien ~65 % plus bas qu’un régime carné moyen (~75 % vs très carné) et ~41 % sous un régime végétarien grâce au retrait des produits laitiers.',
  },
  {
    id: 'eat-lancet-2025',
    label: 'Commission EAT-Lancet (2025) — Systèmes alimentaires sains, durables et justes (The Lancet)',
    url: 'https://eatforum.org/eat-lancet/summary-report/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Les systèmes alimentaires pèsent ~30 % des émissions mondiales ; végétaliser son assiette divise par deux l’impact climat et améliore la santé.',
  },
  {
    id: 'poore-nemecek-2018',
    label: 'Poore & Nemecek, Science (2018) — Impact environnemental de 38 700 fermes dans le monde',
    url: 'https://ourworldindata.org/grapher/ghg-per-kg-poore',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Par kg d’aliment : bœuf ~60 kg, fromage ~24 kg, porc ~7 kg, poulet ~6 kg, légumineuses ~1 kg de CO₂.',
  },
  {
    id: 'carbone4-regimes',
    label: 'Carbone 4 (2019) — « Faire sa part ? » : régime végétarien (−1,12 tonne/an) et circuits courts (−0,17 tonne/an)',
    url: 'https://ecotoxicologie.fr/empreinte-carbone-alimentation',
    reliability: 'sourced',
    theme: 'alimentation',
  },
  {
    id: 'springmann-2021',
    label: 'Springmann et al., The Lancet Planetary Health (2021) — Coût des régimes sains et durables',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8581186/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Dans les pays à revenu élevé, les régimes flexitariens, végétariens et végétaliens à base de produits bruts réduisent la facture alimentaire de 10 % à 34 %.',
  },
  {
    id: 'insee-alimentation-2025',
    label: 'INSEE / Statbel (2025) — Budget alimentaire des ménages (~310 €/mois/pers. en France, ~325 € en Belgique)',
    url: 'https://www.insee.fr/fr/statistiques/2830276',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Budget mensuel de référence entièrement modifiable dans le simulateur.',
  },

  // ---------- Consommation & Biens durables ----------
  {
    id: 'ademe-arcep-2025',
    label: 'ADEME & ARCEP (2025) — Impact environnemental du numérique en France',
    url: 'https://infos.ademe.fr/magazine-janvier-2025/numerique-quel-impact-environnemental-en-2022/',
    reliability: 'sourced',
    theme: 'consommation',
    note: 'La fabrication des appareils concentre l’essentiel de l’empreinte carbone et métallique ; prolonger leur durée d’usage est le levier numéro un.',
  },
  {
    id: 'ademe-reconditionne',
    label: 'ADEME (2022 / éd. 2025) — Bilan environnemental des produits reconditionnés',
    url: 'https://librairie.ademe.fr/economie-circulaire-et-dechets/5241-evaluation-de-l-impact-environnemental-d-un-ensemble-de-produits-reconditionnes.html',
    reliability: 'sourced',
    theme: 'consommation',
    note: 'Un smartphone reconditionné évite 64 % à 87 % d’impact annuel par rapport au neuf (43 % à 97 % pour un ordinateur portable) tout en coûtant 30 % à 50 % moins cher.',
  },
  {
    id: 'impactco2-biens',
    label: 'ADEME Impact CO₂ — Empreinte de fabrication des biens du quotidien (smartphone ~70 kg, ordinateur ~200 kg, jean ~25 kg)',
    url: 'https://impactco2.fr/outils/numerique',
    reliability: 'indicative',
    theme: 'consommation',
  },

  // ---------- Méthodologie ----------
  {
    id: 'hypotheses-modele',
    label: 'Hypothèses de modélisation propres au simulateur (documentées dans SOURCES.md)',
    url: 'https://github.com/Kersz96/le-co-t-de-la-transition/blob/main/SOURCES.md',
    reliability: 'indicative',
    theme: 'methode',
    note: 'Rendement de pompe à chaleur (×3,5), coûts d’usage au kilomètre, décote seconde main (−40 %), surcoût indicatif circuits courts (+5 %).',
  },
];

export function sourceById(id: string): Source {
  const found = SOURCES.find((s) => s.id === id);
  if (!found) throw new Error(`Source inconnue : ${id}`);
  return found;
}

/** Facteurs d'émission cycle de vie par véhicule en France, kg de CO₂/km (source : ademe-voiture-2025). */
export const CAR_CO2_PER_KM: Record<CarEnergy, number> = {
  essence: 0.218,
  diesel: 0.205,
  hybride: 0.148,
  electrique: 0.103,
};

/** Coefficient de gabarit (source : ademe-voiture-2025). */
export const CAR_SIZE_FACTOR: Record<CarSize, number> = {
  citadine: 0.85,
  berline: 1.12,
  suv: 1.45,
};

/** Transports en commun et modes doux, kg de CO₂ par voyageur et par km. */
export const TRANSIT_CO2_PER_KM = {
  tgv: 0.0029,
  autocar: 0.038,
  bus: 0.132,
  bike: 0.0,
} as const;

/** Coûts d'usage voiture en France, €/km (hypotheses-modele, indicatif). */
export const CAR_COST_PER_KM: Record<CarEnergy, number> = {
  essence: 0.177,
  diesel: 0.154,
  hybride: 0.14,
  electrique: 0.069,
};

/** Énergies de chauffage (valeurs France par défaut) : kg de CO₂/kWh et €/kWh. */
export const HEATING: Record<HeatingEnergy, { co2PerKwh: number; pricePerKwhEur: number; sourceIds: string[] }> = {
  gaz: { co2PerKwh: 0.227, pricePerKwhEur: 0.118, sourceIds: ['base-carbone-chauffage', 'cre-gaz-2025'] },
  fioul: { co2PerKwh: 0.324, pricePerKwhEur: 0.13, sourceIds: ['base-carbone-chauffage'] },
  electricite: { co2PerKwh: 0.056, pricePerKwhEur: 0.26, sourceIds: ['base-carbone-chauffage', 'sdes-electricite-2025'] },
  bois: { co2PerKwh: 0.03, pricePerKwhEur: 0.08, sourceIds: ['base-carbone-chauffage'] },
};

/** Besoins de chauffage par classe énergie (France DPE par défaut), kWh/m²/an. */
export const DPE_KWH_PER_M2: Record<DpeClass, number> = {
  A: 50,
  B: 90,
  C: 150,
  D: 250,
  E: 330,
  F: 450,
  G: 550,
};

/** Rendement saisonnier moyen de la pompe à chaleur air/eau (1 kWh élec → 3,5 kWh de chaleur). */
export const HEAT_PUMP_SCOP = 3.5;

/** MaPrimeRénov’ PAC air/eau France par profil de revenus, €. */
export const HEAT_PUMP_AID_BY_PROFILE: Record<IncomeProfile, number> = {
  tres_modeste: 5000,
  modeste: 4000,
  intermediaire: 3000,
  superieur: 0,
};

/** Empreinte alimentaire de référence, kg de CO₂/an/personne (source : ngc-alimentation). */
export const FOOD_BASELINE_KG = 2100;

/** Budget alimentaire mensuel moyen à domicile par personne en €, France (source : insee-alimentation-2025). */
export const FOOD_BASELINE_MONTHLY_EUR = 310;

/** Facteurs de régime alimentaire (CO₂ et coût relatif), cohérents avec la littérature scientifique. */
export const DIET_FACTOR: Record<
  Diet,
  {
    factor: number;
    costFactor: number;
    sourceIds: string[];
    costSourceIds: string[];
    note: string;
    costNote: string;
  }
> = {
  tres_carne: {
    factor: 1.35,
    costFactor: 1.15,
    sourceIds: ['scarborough-2023', 'hypotheses-modele'],
    costSourceIds: ['insee-alimentation-2025', 'hypotheses-modele'],
    note: 'Régime riche en viande (+35 % vs moyenne, Scarborough et al. 2023).',
    costNote: 'Part élevée de viandes rouges et charcuteries (+15 % indicatif).',
  },
  carne_moyen: {
    factor: 1.0,
    costFactor: 1.0,
    sourceIds: ['ngc-alimentation'],
    costSourceIds: ['insee-alimentation-2025'],
    note: 'Régime moyen de référence (2,1 tonnes de CO₂ par personne et par an).',
    costNote: 'Budget alimentaire moyen de référence.',
  },
  flexitarien: {
    factor: 0.75,
    costFactor: 0.9,
    sourceIds: ['scarborough-2023', 'eat-lancet-2025'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: 'Viande réduite de moitié (−25 % vs moyenne, Scarborough et al. 2023 / EAT-Lancet).',
    costNote: 'Remplacement partiel de la viande par légumineuses et céréales (−10 %, Springmann et al. 2021).',
  },
  vegetarien: {
    factor: (FOOD_BASELINE_KG - 1120) / FOOD_BASELINE_KG,
    costFactor: 0.82,
    sourceIds: ['carbone4-regimes', 'scarborough-2023'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: 'Carbone 4 (2019) : −1,12 tonne/an (−53 %) ; les fromages et produits laitiers restent le premier poste.',
    costNote: 'Sans viande ni poisson (−18 %, Springmann et al. 2021).',
  },
  vegetalien: {
    factor: 0.33,
    costFactor: 0.75,
    sourceIds: ['scarborough-2023', 'poore-nemecek-2018'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: '100 % végétal (−67 % vs moyenne, ~30 % plus bas que le végétarien grâce au retrait des laitages ; Scarborough et al., Nature Food 2023).',
    costNote: 'Produits végétaux bruts, sans viandes ni fromages (−25 %, Springmann et al. 2021).',
  },
};

/** Circuits courts : −170 kg de CO₂/an/personne (source : carbone4-regimes). */
export const LOCAL_FOOD_SAVING_KG = 170;

/** Effet prix indicatif des circuits courts (+5 % en moyenne, meilleure rémunération producteur). */
export const LOCAL_FOOD_COST_FACTOR = 1.05;

/** Empreintes unitaires de biens neufs, kg de CO₂ (source : impactco2-biens, indicatif). */
export const GOODS_CO2 = {
  smartphone: 70,
  laptop: 200,
  jeans: 25,
} as const;

/** Prix neufs moyens indicatifs, € (personnalisables par l'utilisateur). */
export const GOODS_PRICE_EUR = {
  smartphone: 500,
  laptop: 800,
  jeans: 70,
} as const;

/** Part des émissions de production évitée par le seconde main/reconditionné (ADEME 2022/2025). */
export const SECOND_HAND_AVOIDED_SHARE = 0.7;

/** Décote prix moyenne du reconditionné / seconde main par rapport au neuf (−40 %, indicatif). */
export const SECOND_HAND_PRICE_DISCOUNT = 0.4;

/** Repères climatiques pédagogiques (Synthèse). */
export const CLIMATE_BENCHMARKS = {
  /** Repère individuel soutenable Accord de Paris à horizon 2050, kg de CO₂/an/personne (GIEC). */
  parisTargetKgPerPerson: 2000,
  /** Surface de banquise arctique estivale préservée par tonne de CO₂ évitée, m² (Notz & Stroeve, Science 2016). */
  arcticIceM2PerTonneCo2: 3,
  /** Absorption annuelle moyenne d'un arbre mature, kg de CO₂/an (ordre de grandeur ONF/ADEME). */
  treeAnnualAbsorptionKg: 25,
  /** Émissions d'un aller-retour Paris–New York en avion, kg de CO₂ (ADEME). */
  parisNewYorkFlightKg: 1750,
  /** Émissions annuelles moyennes d'une voiture thermique (~12 000 km × 0,218 kg/km), kg de CO₂. */
  avgCarAnnualKg: 2616,
  /** Surface d'un terrain de football standard, m². */
  footballPitchM2: 7140,
  /** Émissions annuelles moyennes d'une centrale à charbon européenne, tonnes de CO₂/an. */
  coalPlantAnnualTonnes: 3_000_000,
} as const;
