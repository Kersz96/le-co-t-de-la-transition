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
  {
    id: 'ademe-voiture-2025',
    label: 'ADEME Base Empreinte® / modèle voiture ADEME 2025 — facteurs cycle de vie par véhicule (repris par carbone.eco)',
    url: 'https://carbone.eco/calcul-carbone/voiture',
    reliability: 'sourced',
    note: 'Essence 218, diesel 205, hybride 148, électrique 103 gCO2e/km ; gabarits citadine ×0,85, berline ×1,12, SUV ×1,45.',
  },
  {
    id: 'ademe-tgv',
    label: 'ADEME Base Empreinte® — TGV, 2,9 gCO2e par passager.km',
    url: 'https://www.roadmate.io/nos-outils/calcul-empreinte-carbone-trajet/',
    reliability: 'sourced',
  },
  {
    id: 'ademe-autocar',
    label: 'ADEME Base Empreinte® — autocar, 38 gCO2e par passager.km',
    url: 'https://www.centrale-autocar.com/guides/empreinte-carbone-bus',
    reliability: 'sourced',
  },
  {
    id: 'ademe-bus',
    label: 'ADEME chiffres clés climat (2018) — bus urbain, 132,1 gCO2e par voyageur.km',
    url: 'https://chair-energy-prosperity.org/wp-content/uploads/2019/01/emissions-de-co2-par-mode-de-transport.pdf',
    reliability: 'indicative',
    note: 'Valeur ancienne, à actualiser avec la Base Empreinte® courante.',
  },
  {
    id: 'sdes-electricite-2025',
    label: 'SDES — prix TTC de l’électricité ménages : 260 €/MWh au 1er semestre 2025',
    url: 'https://www.statistiques.developpement-durable.gouv.fr/prix-du-gaz-et-de-lelectricite-au-premier-semestre-2025',
    reliability: 'sourced',
  },
  {
    id: 'cre-gaz-2025',
    label: 'CRE — prix repère du gaz naturel chauffage : 0,11845 € TTC/kWh (janvier 2025)',
    url: 'https://www.eniplenitude.fr/en-lumiere/energies-renouvelables/marche-energie/prix-gaz-naturel',
    reliability: 'sourced',
  },
  {
    id: 'base-carbone-chauffage',
    label: 'ADEME Base Carbone® — facteurs usuels : gaz 0,227 ; fioul 0,324 ; électricité (mix FR) ~0,056 ; bois ~0,03 kgCO2e/kWh',
    url: 'https://base-empreinte.ademe.fr/',
    reliability: 'indicative',
    note: 'Valeurs usuelles de la Base Carbone® ; le mix électrique français varie chaque année (RTE). à consolider sur base-empreinte.ademe.fr.',
  },
  {
    id: 'mpr-pac-2025',
    label: 'MaPrimeRénov’ parcours par geste 2025 — PAC air/eau : 4 000 € pour un ménage modeste (dans la limite de 12 000 € de dépense)',
    url: 'https://www.economie.gouv.fr/particuliers/faire-des-economies-denergie/maprimerenov-parcours-par-geste-la-prime-pour-la-renovation-energetique',
    reliability: 'sourced',
    note: 'Seul le montant « profil modeste » est confirmé par cette source ; les autres profils sont indicatifs. Barème officiel : anah.gouv.fr et france-renov.gouv.fr.',
  },
  {
    id: 'pac-prix-2026',
    label: 'Coût installé d’une PAC air/eau : 11 000–18 000 € avant aides (médian ~14 500 €), méthodologie ADEME 2023 / baromètres AFPAC',
    url: 'https://pompe-chaleur-prix.fr/cout-installation-pompe-a-chaleur-france-2026',
    reliability: 'indicative',
    note: 'Fourchette de marché reprise de sources secondaires ; faire devis RGE QualiPAC.',
  },
  {
    id: 'ite-prix',
    label: 'Isolation des murs par l’extérieur (ITE) : 120–270 €/m², réduit d’environ 25 % les déperditions',
    url: 'https://www.quelleenergie.fr/economies-energie/isolation-thermique/prix-au-m2-pour-isoler-par-l-exterieur',
    reliability: 'sourced',
  },
  {
    id: 'ngc-alimentation',
    label: 'Nos Gestes Climat (ADEME) — alimentation : 2,1 tCO2e par Français et par an (22 % de l’empreinte)',
    url: 'https://nosgestesclimat.fr/themes/empreinte-carbone-alimentation',
    reliability: 'sourced',
  },
  {
    id: 'carbone4-regimes',
    label: 'Carbone 4 (2019) — régime végétarien : −1,12 tCO2e/an/personne ; circuits courts : −0,17 tCO2e/an/personne',
    url: 'https://ecotoxicologie.fr/empreinte-carbone-alimentation',
    reliability: 'sourced',
    note: 'Valeurs reprises de la publication Carbone 4 « Faire sa part ? » (2019).',
  },
  {
    id: 'poore-nemecek-2018',
    label: 'Poore & Nemecek, Science (2018) — kgCO2e par kg d’aliment (via Our World in Data) : bœuf 60, fromage ~24, porc ~7, poulet ~6, pois 1',
    url: 'https://ourworldindata.org/grapher/ghg-per-kg-poore',
    reliability: 'sourced',
  },
  {
    id: 'impactco2-biens',
    label: 'ADEME Impact CO₂ — empreintes d’objets du quotidien (smartphone, ordinateur, jeans)',
    url: 'https://impactco2.fr/outils/numerique',
    reliability: 'indicative',
    note: 'Valeurs unitaires indicative en V1, à remplacer par les valeurs exactes d’Impact CO₂ / Base Empreinte®.',
  },
  {
    id: 'hypotheses-modele',
    label: 'Hypothèses de modélisation propres à ce simulateur (pas une source externe)',
    url: 'https://github.com/Kersz96/le-co-t-de-la-transition/blob/main/SOURCES.md',
    reliability: 'indicative',
    note: 'Coefficients DPE, SCOP de PAC, coûts d’usage kilométriques, parts modales : documentés dans SOURCES.md.',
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

/** MaPrimeRénov’ PAC air/eau par profil de revenus, € (source : mpr-pac-2025, profils non « modestes » indicatifs). */
export const HEAT_PUMP_AID_BY_PROFILE: Record<IncomeProfile, number> = {
  tres_modeste: 5000,
  modeste: 4000,
  intermediaire: 3000,
  superieur: 0,
};

/** Empreinte alimentaire de référence, kgCO2e/an/personne (source : ngc-alimentation). */
export const FOOD_BASELINE_KG = 2100;

/** Facteurs de régime alimentaire, multiplicateur de la référence (hypotheses-modele sauf végétarien). */
export const DIET_FACTOR: Record<Diet, { factor: number; sourceIds: string[]; note: string }> = {
  tres_carne: { factor: 1.3, sourceIds: ['hypotheses-modele'], note: 'Hypothèse : +30 % vs régime moyen.' },
  carne_moyen: { factor: 1.0, sourceIds: ['ngc-alimentation'], note: 'Régime moyen français de référence.' },
  flexitarien: { factor: 0.8, sourceIds: ['hypotheses-modele'], note: 'Hypothèse : −20 % vs régime moyen.' },
  vegetarien: {
    factor: (FOOD_BASELINE_KG - 1120) / FOOD_BASELINE_KG,
    sourceIds: ['carbone4-regimes'],
    note: 'Carbone 4 (2019) : −1,12 tCO2e/an pour un régime végétarien.',
  },
  vegetalien: { factor: 0.6, sourceIds: ['hypotheses-modele'], note: 'Hypothèse : −40 % vs régime moyen.' },
};

/** Circuits courts : −0,17 tCO2e/an/personne (source : carbone4-regimes). */
export const LOCAL_FOOD_SAVING_KG = 170;

/** Empreintes unitaires de biens, kgCO2e par unité neuve (source : impactco2-biens, indicatif). */
export const GOODS_CO2 = {
  smartphone: 70,
  laptop: 200,
  jeans: 25,
} as const;

/** Part des émissions de production évitée par le seconde main/reconditionné (hypotheses-modele). */
export const SECOND_HAND_AVOIDED_SHARE = 0.7;
