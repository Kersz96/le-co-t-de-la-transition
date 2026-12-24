// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Configuration centrale du site « Le coût de la transition ».
 * Regroupe l'URL canonique, les métadonnées du créateur et la date de mise à jour.
 */

export const SITE_CANONICAL_URL = 'https://kersz96.github.io/le-cout-de-la-transition/';
export const REPO_URL = 'https://github.com/Kersz96/le-cout-de-la-transition';
export const CREATOR_NAME = 'AZ96';

/**
 * Destinataire des signalements assemblé uniquement au clic (jamais affiché dans l'interface).
 */
const REPORT_RECIPIENT_PARTS = ['romainzimmer', 'proton', 'me'] as const;

export function resolveReportRecipient(): string {
  return `${REPORT_RECIPIENT_PARTS[0]}@${REPORT_RECIPIENT_PARTS[1]}.${REPORT_RECIPIENT_PARTS[2]}`;
}

/**
 * URL du portfolio AZ96 : laissée à `null` tant que le site portfolio n'est pas en ligne.
 * Dès qu'il sera prêt, remplacez `null` par l'URL complète (ex. 'https://az96.dev') :
 * le badge AZ96 dans le pied de page deviendra automatiquement un lien externe actif.
 */
export const CREATOR_PORTFOLIO_URL: string | null = null;

declare const __BUILD_DATE__: string | undefined;

export function getLastUpdatedLabel(): string {
  if (typeof __BUILD_DATE__ !== 'undefined' && __BUILD_DATE__) {
    return __BUILD_DATE__;
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}
