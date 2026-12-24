// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Dictionnaire d'interface en français — structuré pour accueillir
 * d'autres langues (nl, en, de…) sans dupliquer la logique applicative.
 */
export interface UiMessages {
  appTitle: string;
  appKicker: string;
  heroBaseline: string;
  ctaStart: string;
  ctaMethod: string;
  regionLabel: string;
  resetLabel: string;
  nav: {
    transport: string;
    logement: string;
    alimentation: string;
    consommation: string;
    synthese: string;
    sources: string;
  };
  groups: {
    currentTitle: string;
    currentTag: string;
    projectedTitle: string;
    projectedTag: string;
  };
  results: {
    title: string;
    currentBadge: string;
    projectedBadge: string;
    gainBadge: string;
    financeBadge: string;
    currentCo2: string;
    projectedCo2: string;
    avoidedCo2: string;
    currentCost: string;
    projectedCost: string;
    annualSavings: string;
    investment: string;
    aids: string;
    payback: string;
    paybackUnreached: string;
    tracesSummary: string;
  };
  privacy: {
    localSummary: string;
    aiTransparencyTitle: string;
    aiTransparencyBody: string;
  };
}

export const MESSAGES_FR: UiMessages = {
  appTitle: 'Le coût de la transition',
  appKicker: 'Simulateur ouvert, gratuit et sourcé',
  heroBaseline:
    'Calculez concrètement ce que coûte votre transition énergétique — et ce qu’elle vous fait économiser. Ajustez chaque levier pour comparer votre situation actuelle, votre situation projetée et votre gain annuel.',
  ctaStart: 'Commencer la simulation',
  ctaMethod: 'Comprendre la méthode',
  regionLabel: 'Votre localisation',
  resetLabel: 'Réinitialiser',
  nav: {
    transport: '01 · Transport',
    logement: '02 · Logement',
    alimentation: '03 · Alimentation',
    consommation: '04 · Biens durables',
    synthese: '05 · Synthèse',
    sources: '06 · Sources',
  },
  groups: {
    currentTitle: 'Votre situation actuelle',
    currentTag: 'Point de départ',
    projectedTitle: 'Situation projetée de transition',
    projectedTag: 'Vos leviers d’action',
  },
  results: {
    title: 'Résultats estimés',
    currentBadge: 'Actuel',
    projectedBadge: 'Projeté',
    gainBadge: 'Évité / économisé',
    financeBadge: 'Financement',
    currentCo2: 'Émissions actuelles',
    projectedCo2: 'Émissions projetées',
    avoidedCo2: 'Émissions évitées',
    currentCost: 'Budget actuel',
    projectedCost: 'Budget projeté',
    annualSavings: 'Économie par an',
    investment: 'Investissement initial',
    aids: 'Aides mobilisables',
    payback: 'Temps de retour',
    paybackUnreached: 'non atteint',
    tracesSummary: 'Afficher le détail des formules et sources',
  },
  privacy: {
    localSummary:
      'Calculs 100 % locaux dans votre navigateur, sans compte ni traceur. L’analyse par IA (optionnelle) ne transmet vos résultats au serveur que si vous cliquez sur son bouton.',
    aiTransparencyTitle: 'Transparence sur vos données (option IA)',
    aiTransparencyBody:
      'Tant que vous ne cliquez pas sur ce bouton, rien ne quitte votre navigateur. Si vous lancez l’analyse IA, les chiffres de votre simulation (sans nom, ni e-mail, ni compte) sont envoyés de manière chiffrée (HTTPS) à notre serveur Render, puis transmis à l’API Google Gemini pour rédiger le commentaire. Votre adresse IP n’est gardée en mémoire que 10 minutes pour éviter les abus. Note : sur l’offre gratuite Google AI Studio, Google peut utiliser les textes envoyés pour améliorer ses modèles.',
  },
};
