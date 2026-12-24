import type { CarEnergy, CarSize, Diet, DpeClass, HeatingEnergy, IncomeProfile, Source } from './types';

/**
 * Paramètres du moteur. CHAQUE valeur porte sa source et son niveau de
 * fiabilité :
 * - 'sourced'    : valeur publiée, référence vérifiable (URL).
 * - 'indicative' : ordre de grandeur à consolider (hypothèse de modélisation
 *                  assumée, à faire valider par une source primaire).
 *
 * Les valeurs 'indicative' sont un choix de transparence : elles sont
 * affichées comme telles dans l'interface et dans SOURCES.md.
 */

export const SOURCES: Source[] = [
  // ---------- Climat & Trajectoires ----------
  {
    id: 'ipcc-ar6-syr-2023',
    label: 'GIEC (IPCC, 2023) — AR6 Synthesis Report: Climate Change 2023',
    url: 'https://www.ipcc.ch/assessment-report/ar6/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Chaque dixième de degré compte : les choix de la décennie conditionnent l’ampleur des événements extrêmes pour les générations futures ; cible ~2 tCO2e/pers./an à horizon 2050.',
  },
  {
    id: 'gcb-2025',
    label: 'Friedlingstein et al. (2025) — Global Carbon Budget 2025 (Global Carbon Project)',
    url: 'https://globalcarbonbudget.org/gcb-2025/',
    reliability: 'sourced',
    theme: 'climat',
    note: '38,1 GtCO₂ fossiles en 2025 (425,7 ppm CO₂) ; budget carbone résiduel estimé à 170 GtCO₂ pour +1,5 °C (~4 ans) et 1 055 GtCO₂ pour +2 °C (~25 ans).',
  },
  {
    id: 'citepa-secten-2026',
    label: 'Citepa (2026) — Rapport Secten édition 2026 & Haut Conseil pour le climat',
    url: 'https://www.citepa.org/le-rapport-secten-edition-2026-est-en-ligne/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Émissions territoriales françaises de gaz à effet de serre : 359 MtCO₂e en 2025 (hors puits de carbone), en baisse mais encore en deçà du rythme SNBC 3.',
  },
  {
    id: 'ivanova-2020',
    label: 'Ivanova et al., Environmental Research Letters (2020) — Quantifying the potential for climate change mitigation of consumption options',
    url: 'https://iopscience.iop.org/article/10.1088/1748-9326/ab8589',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Méta-analyse de 53 études : mobilité décarbonée, rénovation thermique et alimentation végétale constituent les leviers individuels au plus fort potentiel d’atténuation.',
  },
  {
    id: 'notz-stroeve-2016',
    label: 'Notz & Stroeve, Science (2016) — Observed Arctic sea-ice loss directly follows anthropogenic CO₂ emission',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27811286/',
    reliability: 'sourced',
    theme: 'climat',
    note: 'Relation linéaire observée : chaque tonne de CO₂ émise correspond à environ 3 ± 0,3 m² de banquise arctique estivale perdue.',
  },

  // ---------- Transport ----------
  {
    id: 'ademe-voiture-2025',
    label: 'ADEME Base Empreinte® / modèle voiture ADEME 2025 — facteurs cycle de vie par véhicule',
    url: 'https://carbone.eco/calcul-carbone/voiture',
    reliability: 'sourced',
    theme: 'transport',
    note: 'Essence 218, diesel 205, hybride 148, électrique 103 gCO₂e/km ; gabarits citadine ×0,85, berline ×1,12, SUV ×1,45.',
  },
  {
    id: 'icct-lca-2025',
    label: 'ICCT (2025) — Life-cycle greenhouse gas emissions from passenger cars in the EU: 2025 update',
    url: 'https://evbenefits.org/',
    reliability: 'sourced',
    theme: 'transport',
    note: 'En Europe, un véhicule électrique à batterie émet en moyenne 73 % de GES en moins sur son cycle de vie qu’un modèle essence (et davantage sur le mix électrique français décarboné).',
  },
  {
    id: 'ademe-tgv',
    label: 'ADEME Base Empreinte® — TGV, 2,9 gCO₂e par passager.km',
    url: 'https://www.roadmate.io/nos-outils/calcul-empreinte-carbone-trajet/',
    reliability: 'sourced',
    theme: 'transport',
  },
  {
    id: 'ademe-autocar',
    label: 'ADEME Base Empreinte® — autocar, 38 gCO₂e par passager.km',
    url: 'https://www.centrale-autocar.com/guides/empreinte-carbone-bus',
    reliability: 'sourced',
    theme: 'transport',
  },
  {
    id: 'ademe-bus',
    label: 'ADEME chiffres clés climat — bus urbain, 132,1 gCO₂e par voyageur.km',
    url: 'https://chair-energy-prosperity.org/wp-content/uploads/2019/01/emissions-de-co2-par-mode-de-transport.pdf',
    reliability: 'indicative',
    theme: 'transport',
    note: 'Ordre de grandeur bus thermique urbain ; les réseaux électrifiés ou GNV sont plus bas (Base Empreinte®).',
  },

  // ---------- Logement & Énergie ----------
  {
    id: 'rte-bilan-2025',
    label: 'RTE (2026) — Bilan électrique 2025 : mix bas-carbone et électrification des usages',
    url: 'https://analysesetdonnees.rte-france.com/bilan-electrique-2025/synthese',
    reliability: 'sourced',
    theme: 'logement',
    note: 'La production électrique française compte parmi les plus décarbonées d’Europe, faisant de l’électrification (PAC, VE) un levier majeur de sortie des énergies fossiles.',
  },
  {
    id: 'iea-heat-pumps',
    label: 'AIE / IEA (2022 & WEO 2025) — The Future of Heat Pumps & World Energy Outlook 2025',
    url: 'https://www.iea.org/reports/the-future-of-heat-pumps',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Les pompes à chaleur alimentées par une électricité bas-carbone constituent la technologie centrale de décarbonation du chauffage résidentiel (potentiel > 500 MtCO₂/an en 2030).',
  },
  {
    id: 'sdes-electricite-2025',
    label: 'SDES — prix TTC de l’électricité ménages : 260 €/MWh au 1er semestre 2025',
    url: 'https://www.statistiques.developpement-durable.gouv.fr/prix-du-gaz-et-de-lelectricite-au-premier-semestre-2025',
    reliability: 'sourced',
    theme: 'logement',
  },
  {
    id: 'cre-gaz-2025',
    label: 'CRE — prix repère du gaz naturel chauffage : 0,11845 € TTC/kWh (janvier 2025)',
    url: 'https://www.eniplenitude.fr/en-lumiere/energies-renouvelables/marche-energie/prix-gaz-naturel',
    reliability: 'sourced',
    theme: 'logement',
  },
  {
    id: 'base-carbone-chauffage',
    label: 'ADEME Base Empreinte® — facteurs chauffage : gaz 0,227 ; fioul 0,324 ; électricité FR ~0,056 ; bois ~0,03 kgCO₂e/kWh',
    url: 'https://base-empreinte.ademe.fr/',
    reliability: 'indicative',
    theme: 'logement',
    note: 'Valeurs usuelles de la Base Carbone® / Base Empreinte® ; le contenu carbone du mix électrique varie selon les usages saisonniers (RTE).',
  },
  {
    id: 'france-renov-bareme-2026',
    label: 'France Rénov’ / Anah (2026) — Plafonds de ressources MaPrimeRénov’ (profils Bleu, Jaune, Violet, Rose)',
    url: 'https://france-renov.gouv.fr/bareme',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Barèmes officiels 2026 du revenu fiscal de référence (Hors Île-de-France et Île-de-France) utilisés dans l’infobulle d’aide.',
  },
  {
    id: 'mpr-pac-2025',
    label: 'MaPrimeRénov’ parcours par geste — PAC air/eau : 5 000 € (Bleu), 4 000 € (Jaune), 3 000 € (Violet), 0 € (Rose)',
    url: 'https://www.economie.gouv.fr/particuliers/faire-des-economies-denergie/maprimerenov-parcours-par-geste-la-prime-pour-la-renovation-energetique',
    reliability: 'sourced',
    theme: 'logement',
    note: 'Montants forfaitaires hors CEE ; barèmes susceptibles d’évoluer, à confirmer sur france-renov.gouv.fr.',
  },
  {
    id: 'pac-prix-2026',
    label: 'Coût installé d’une PAC air/eau : 11 000–18 000 € avant aides (médian ~14 500 €), méthodologie ADEME / AFPAC',
    url: 'https://pompe-chaleur-prix.fr/cout-installation-pompe-a-chaleur-france-2026',
    reliability: 'indicative',
    theme: 'logement',
    note: 'Fourchette de marché reprise de sources secondaires ; demander plusieurs devis RGE QualiPAC.',
  },
  {
    id: 'ite-prix',
    label: 'Isolation des murs par l’extérieur (ITE) : 120–270 €/m², réduit d’environ 25 % les déperditions',
    url: 'https://www.quelleenergie.fr/economies-energie/isolation-thermique/prix-au-m2-pour-isoler-par-l-exterieur',
    reliability: 'sourced',
    theme: 'logement',
  },

  // ---------- Alimentation ----------
  {
    id: 'ngc-alimentation',
    label: 'Nos Gestes Climat (ADEME) — alimentation : 2,1 tCO₂e par Français et par an (22–25 % de l’empreinte)',
    url: 'https://nosgestesclimat.fr/themes/empreinte-carbone-alimentation',
    reliability: 'sourced',
    theme: 'alimentation',
  },
  {
    id: 'scarborough-2023',
    label: 'Scarborough et al., Nature Food (2023) — Vegans, vegetarians, fish-eaters and meat-eaters show discrepant environmental impacts',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Étude sur 55 504 personnes croisée avec 570 ACV (38 000 fermes) : empreinte végane ~65 % sous un régime carné moyen (~75 % sous un régime très carné) et ~41 % sous un régime végétarien (retrait des laitages/fromages).',
  },
  {
    id: 'eat-lancet-2025',
    label: 'EAT-Lancet Commission (2025) — Healthy, Sustainable, and Just Food Systems (The Lancet)',
    url: 'https://eatforum.org/eat-lancet/summary-report/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Les systèmes alimentaires pèsent ~30 % des GES mondiaux ; la bascule vers une alimentation majoritairement végétale divise par deux leurs émissions tout en prévenant ~15 M de décès prématurés/an.',
  },
  {
    id: 'poore-nemecek-2018',
    label: 'Poore & Nemecek, Science (2018) — Reducing food’s environmental impacts through producers and consumers',
    url: 'https://ourworldindata.org/grapher/ghg-per-kg-poore',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'kgCO₂e/kg d’aliment : bœuf ~60, fromage ~24, porc ~7, poulet ~6, légumineuses/pois ~1. Le choix des aliments pèse bien davantage que la distance de transport.',
  },
  {
    id: 'carbone4-regimes',
    label: 'Carbone 4 (2019) — « Faire sa part ? » : régime végétarien (−1,12 tCO₂e/an) et circuits courts (−0,17 tCO₂e/an)',
    url: 'https://ecotoxicologie.fr/empreinte-carbone-alimentation',
    reliability: 'sourced',
    theme: 'alimentation',
  },
  {
    id: 'springmann-2021',
    label: 'Springmann et al., The Lancet Planetary Health (2021) — The global and regional costs of healthy and sustainable dietary patterns',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8581186/',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Dans les pays à revenu élevé, les régimes flexitariens, végétariens et végétaliens réduisent le coût du panier alimentaire (jusqu’à −10 % à −34 % sur des produits bruts), confirmé en France par WWF (2022).',
  },
  {
    id: 'insee-alimentation-2025',
    label: 'INSEE (2025) — Consommation effective des ménages par fonction : alimentation ~12,5 % des dépenses (~310 €/mois/pers.)',
    url: 'https://www.insee.fr/fr/statistiques/2830276',
    reliability: 'sourced',
    theme: 'alimentation',
    note: 'Budget mensuel de référence modifiable par l’utilisateur dans le simulateur.',
  },

  // ---------- Consommation & Biens durables ----------
  {
    id: 'ademe-arcep-2025',
    label: 'ADEME & ARCEP (2025) — Évaluation de l’impact environnemental du numérique en France',
    url: 'https://infos.ademe.fr/magazine-janvier-2025/numerique-quel-impact-environnemental-en-2022/',
    reliability: 'sourced',
    theme: 'consommation',
    note: 'La fabrication des terminaux (smartphones, ordinateurs, écrans) concentre l’essentiel de l’empreinte carbone et métallique ; prolonger leur durée d’usage est le 1er levier.',
  },
  {
    id: 'ademe-reconditionne',
    label: 'ADEME (2022 / éd. 2025) — Évaluation de l’impact environnemental d’un ensemble de produits reconditionnés',
    url: 'https://librairie.ademe.fr/economie-circulaire-et-dechets/5241-evaluation-de-l-impact-environnemental-d-un-ensemble-de-produits-reconditionnes.html',
    reliability: 'sourced',
    theme: 'consommation',
    note: 'Un smartphone reconditionné évite 64 % à 87 % d’impact annuel par rapport au neuf (43 % à 97 % pour un ordinateur portable) tout en réduisant le prix d’achat d’environ 30 % à 50 %.',
  },
  {
    id: 'impactco2-biens',
    label: 'ADEME Impact CO₂ — empreintes d’objets du quotidien (smartphone ~70, ordinateur ~200, jean ~25 kgCO₂e)',
    url: 'https://impactco2.fr/outils/numerique',
    reliability: 'indicative',
    theme: 'consommation',
    note: 'Ordres de grandeur de fabrication utilisés pour l’annualisation sur la durée de vie des biens.',
  },

  // ---------- Méthodologie ----------
  {
    id: 'hypotheses-modele',
    label: 'Hypothèses de modélisation propres à ce simulateur (documentées dans SOURCES.md)',
    url: 'https://github.com/Kersz96/le-co-t-de-la-transition/blob/main/SOURCES.md',
    reliability: 'indicative',
    theme: 'methode',
    note: 'Coefficients DPE, SCOP de PAC (3,5), coûts d’usage kilométriques, décote prix seconde main (−40 %), surcoût indicatif circuits courts (+5 %).',
  },
];

export function sourceById(id: string): Source {
  const found = SOURCES.find((s) => s.id === id);
  if (!found) throw new Error(`Source inconnue : ${id}`);
  return found;
}

/** Facteurs d'émission cycle de vie par véhicule, kgCO2e/km (source : ademe-voiture-2025). */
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

/** Transports en commun et modes doux, kgCO2e par passager.km. */
export const TRANSIT_CO2_PER_KM = {
  tgv: 0.0029, // source : ademe-tgv
  autocar: 0.038, // source : ademe-autocar
  bus: 0.132, // source : ademe-bus (indicatif)
  bike: 0.0, // hypothèse : émission d'usage négligeable, fabrication non comptabilisée (hypotheses-modele)
} as const;

/** Coûts d'usage voiture, €/km (hypotheses-modele, indicatif). */
export const CAR_COST_PER_KM: Record<CarEnergy, number> = {
  // essence : 6,5 L/100 km × 1,80 €/L + entretien ~0,06 €/km
  essence: 0.177,
  // diesel : 5,5 L/100 km × 1,70 €/L + entretien ~0,06 €/km
  diesel: 0.154,
  // hybride : 5,0 L/100 km × 1,80 €/L + entretien ~0,05 €/km
  hybride: 0.14,
  // électrique : 15 kWh/100 km × 0,26 €/kWh (SDES 2025) + entretien ~0,03 €/km
  electrique: 0.069,
};

/** Énergies de chauffage : kgCO2e/kWh et €/kWh TTC. */
export const HEATING: Record<HeatingEnergy, { co2PerKwh: number; pricePerKwhEur: number; sourceIds: string[] }> = {
  gaz: { co2PerKwh: 0.227, pricePerKwhEur: 0.118, sourceIds: ['base-carbone-chauffage', 'cre-gaz-2025'] },
  fioul: { co2PerKwh: 0.324, pricePerKwhEur: 0.13, sourceIds: ['base-carbone-chauffage'] },
  electricite: { co2PerKwh: 0.056, pricePerKwhEur: 0.26, sourceIds: ['base-carbone-chauffage', 'sdes-electricite-2025'] },
  bois: { co2PerKwh: 0.03, pricePerKwhEur: 0.08, sourceIds: ['base-carbone-chauffage'] },
};

/** Besoins de chauffage par classe DPE, kWh/m²/an (hypotheses-modele, indicatif). */
export const DPE_KWH_PER_M2: Record<DpeClass, number> = {
  A: 50,
  B: 90,
  C: 150,
  D: 250,
  E: 330,
  F: 450,
  G: 550,
};

/** SCOP (performance saisonnière) de la pompe à chaleur air/eau (hypotheses-modele). */
export const HEAT_PUMP_SCOP = 3.5;

/** MaPrimeRénov’ PAC air/eau par profil de revenus, € (source : mpr-pac-2025). */
export const HEAT_PUMP_AID_BY_PROFILE: Record<IncomeProfile, number> = {
  tres_modeste: 5000,
  modeste: 4000,
  intermediaire: 3000,
  superieur: 0,
};

/**
 * Plafonds de ressources MaPrimeRénov’ 2026 (revenu fiscal de référence en €).
 * Source officielle : France Rénov’ / Anah (https://france-renov.gouv.fr/bareme).
 */
export interface MprBracketRow {
  personsLabel: string;
  bleu: string;
  jaune: string;
  violet: string;
  rose: string;
}

export const MAPRIMERENOV_BRACKETS_2026: {
  horsIdf: MprBracketRow[];
  idf: MprBracketRow[];
} = {
  horsIdf: [
    { personsLabel: '1 pers.', bleu: '≤ 17 363 €', jaune: '≤ 22 259 €', violet: '≤ 31 185 €', rose: '> 31 185 €' },
    { personsLabel: '2 pers.', bleu: '≤ 25 393 €', jaune: '≤ 32 553 €', violet: '≤ 45 842 €', rose: '> 45 842 €' },
    { personsLabel: '3 pers.', bleu: '≤ 30 540 €', jaune: '≤ 39 148 €', violet: '≤ 55 196 €', rose: '> 55 196 €' },
    { personsLabel: '4 pers.', bleu: '≤ 35 676 €', jaune: '≤ 45 735 €', violet: '≤ 64 550 €', rose: '> 64 550 €' },
    { personsLabel: '5 pers.', bleu: '≤ 40 835 €', jaune: '≤ 52 348 €', violet: '≤ 73 907 €', rose: '> 73 907 €' },
    { personsLabel: '+1 pers.', bleu: '+5 151 €', jaune: '+6 598 €', violet: '+9 357 €', rose: '+9 357 €' },
  ],
  idf: [
    { personsLabel: '1 pers.', bleu: '≤ 24 031 €', jaune: '≤ 29 253 €', violet: '≤ 40 851 €', rose: '> 40 851 €' },
    { personsLabel: '2 pers.', bleu: '≤ 35 270 €', jaune: '≤ 42 933 €', violet: '≤ 60 051 €', rose: '> 60 051 €' },
    { personsLabel: '3 pers.', bleu: '≤ 42 357 €', jaune: '≤ 51 564 €', violet: '≤ 71 846 €', rose: '> 71 846 €' },
    { personsLabel: '4 pers.', bleu: '≤ 49 455 €', jaune: '≤ 60 208 €', violet: '≤ 84 562 €', rose: '> 84 562 €' },
    { personsLabel: '5 pers.', bleu: '≤ 56 580 €', jaune: '≤ 68 877 €', violet: '≤ 96 817 €', rose: '> 96 817 €' },
    { personsLabel: '+1 pers.', bleu: '+7 116 €', jaune: '+8 663 €', violet: '+12 257 €', rose: '+12 257 €' },
  ],
};

/** Empreinte alimentaire de référence, kgCO2e/an/personne (source : ngc-alimentation). */
export const FOOD_BASELINE_KG = 2100;

/** Budget alimentaire mensuel moyen à domicile par personne en €, France (source : insee-alimentation-2025). */
export const FOOD_BASELINE_MONTHLY_EUR = 310;

/**
 * Facteurs de régime alimentaire (CO₂ et coût relatif), ordonnés de façon cohérente
 * avec la littérature scientifique (Carbone 4 2019, Scarborough et al. Nature Food 2023,
 * Springmann et al. The Lancet Planetary Health 2021).
 *
 * En particulier, le régime végétalien (sans produits laitiers ni œufs) est
 * strictement plus sobre que le régime végétarien (~−30 à −41 % d’émissions en moins
 * par rapport au végétarien, les fromages et produits laitiers représentant la part
 * majeure des émissions résiduelles d’un régime végétarien).
 */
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
    note: 'Régime riche en viande (+35 % vs moyenne française, cohérent avec Scarborough et al. 2023).',
    costNote: 'Part élevée de viandes rouges et charcuteries (+15 % indicatif).',
  },
  carne_moyen: {
    factor: 1.0,
    costFactor: 1.0,
    sourceIds: ['ngc-alimentation'],
    costSourceIds: ['insee-alimentation-2025'],
    note: 'Régime moyen français de référence (2,1 tCO₂e/an/personne).',
    costNote: 'Budget alimentaire moyen français de référence.',
  },
  flexitarien: {
    factor: 0.75,
    costFactor: 0.9,
    sourceIds: ['scarborough-2023', 'eat-lancet-2025'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: 'Viande réduite de moitié (−25 % vs moyenne, Scarborough et al. 2023 / EAT-Lancet).',
    costNote: 'Substitution partielle de la viande par légumineuses et céréales (−10 %, Springmann et al. 2021).',
  },
  vegetarien: {
    factor: (FOOD_BASELINE_KG - 1120) / FOOD_BASELINE_KG,
    costFactor: 0.82,
    sourceIds: ['carbone4-regimes', 'scarborough-2023'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: 'Carbone 4 (2019) : −1,12 tCO₂e/an (−53 %) ; les produits laitiers/fromages restent le 1er poste.',
    costNote: 'Sans viande ni poisson (−18 %, cohérent avec Springmann et al. 2021 et WWF France).',
  },
  vegetalien: {
    factor: 0.33,
    costFactor: 0.75,
    sourceIds: ['scarborough-2023', 'poore-nemecek-2018'],
    costSourceIds: ['springmann-2021', 'insee-alimentation-2025'],
    note: '100 % végétal (−67 % vs moyenne, ~−30 % vs végétarien grâce au retrait des produits laitiers/fromages ; Scarborough et al., Nature Food 2023).',
    costNote: 'Produits végétaux bruts, sans viandes ni fromages (−25 %, Springmann et al. 2021 : jusqu’à −34 % hors substituts ultra-transformés).',
  },
};

/** Circuits courts : −0,17 tCO2e/an/personne (source : carbone4-regimes). */
export const LOCAL_FOOD_SAVING_KG = 170;

/** Effet prix indicatif des circuits courts (+5 % en moyenne, meilleure rémunération directe des producteurs). */
export const LOCAL_FOOD_COST_FACTOR = 1.05;

/** Empreintes unitaires de biens, kgCO2e par unité neuve (source : impactco2-biens, indicatif). */
export const GOODS_CO2 = {
  smartphone: 70,
  laptop: 200,
  jeans: 25,
} as const;

/** Prix neufs moyens indicatifs en France, € (personnalisables par l'utilisateur). */
export const GOODS_PRICE_EUR = {
  smartphone: 500,
  laptop: 800,
  jeans: 70,
} as const;

/** Part des émissions de production évitée par le seconde main/reconditionné (ADEME 2022/2025 : 64–87 % sur smartphone). */
export const SECOND_HAND_AVOIDED_SHARE = 0.7;

/** Décote prix moyenne du reconditionné / seconde main par rapport au neuf (−40 %, indicatif ADEME). */
export const SECOND_HAND_PRICE_DISCOUNT = 0.4;

/** Repères climatiques collectifs (Synthèse). */
export const CLIMATE_BENCHMARKS = {
  /** Objectif individuel soutenable Accord de Paris à horizon 2050, kgCO2e/an/personne (GIEC AR6). */
  parisTargetKgPerPerson: 2000,
  /** Émissions territoriales annuelles de la France, tonnes CO2e (Citepa Secten 2026 : 359 MtCO2e en 2025). */
  franceAnnualEmissionsTonnes: 359_000_000,
  /** Surface de banquise arctique estivale perdue par tonne de CO2 émise, m² (Notz & Stroeve, Science 2016). */
  arcticIceM2PerTonneCo2: 3,
  /** Émissions d'un aller-retour Paris–New York en avion, kgCO2e (ADEME Base Empreinte®). */
  parisNewYorkFlightKg: 1750,
  /** Émissions annuelles moyennes d'une voiture thermique française (~12 000 km × 0,218 kg/km), kgCO2e. */
  avgCarAnnualKg: 2616,
} as const;
