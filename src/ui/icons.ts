// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Icônes SVG sur mesure au trait net (2px), dans l'esprit rétro-éditorial
 * (zéro emoji, rendu identique sur tous les systèmes d'exploitation).
 */

export type IconName =
  | 'transport'
  | 'logement'
  | 'alimentation'
  | 'consommation'
  | 'synthese'
  | 'sources'
  | 'methodo'
  | 'globe'
  | 'sparkles'
  | 'info'
  | 'shield'
  | 'reset'
  | 'export'
  | 'print'
  | 'arrowRight'
  | 'share'
  | 'copy'
  | 'check'
  | 'flag'
  | 'mail'
  | 'mountain'
  | 'socialLinkedin'
  | 'socialX'
  | 'socialWhatsapp'
  | 'socialBluesky'
  | 'socialFacebook';

const ICON_PATHS: Record<IconName, string> = {
  transport: `
    <rect x="3" y="10" width="18" height="7" rx="2" fill="#f5be2d" stroke="currentColor" stroke-width="2"/>
    <path d="M6 10 L8 5 H16 L18 10" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="7.5" cy="17.5" r="2.2" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <circle cx="16.5" cy="17.5" r="2.2" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
  `,
  logement: `
    <path d="M3 11 L12 3.5 L21 11 V20.5 H3 Z" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M2 11.5 L12 3 L22 11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="9.5" y="13.5" width="5" height="7" fill="#ea7317" stroke="currentColor" stroke-width="2"/>
  `,
  alimentation: `
    <circle cx="12" cy="12" r="8.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <path d="M12 16.5 C12 11 15 8.5 17 8 C17 12 14.5 14.5 12 16.5 Z" fill="#16794b" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M12 16.5 C12 12 9.5 10 7.5 9.5 C7.5 13 9.5 15 12 16.5 Z" fill="#f5be2d" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
  `,
  consommation: `
    <rect x="3.5" y="7" width="17" height="13.5" rx="2" fill="#2799a8" stroke="currentColor" stroke-width="2"/>
    <path d="M3.5 11.5 H20.5" stroke="currentColor" stroke-width="2"/>
    <path d="M8.5 7 V5.5 C8.5 4.1 9.6 3 11 3 H13 C14.4 3 15.5 4.1 15.5 5.5 V7" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="9.5" y="14" width="5" height="3" fill="#fffaf0" stroke="currentColor" stroke-width="1.6"/>
  `,
  synthese: `
    <rect x="3" y="3.5" width="18" height="17" rx="2" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <rect x="6" y="12.5" width="3" height="5" fill="#c9412b" stroke="currentColor" stroke-width="1.5"/>
    <rect x="10.5" y="9.5" width="3" height="8" fill="#4f4bc9" stroke="currentColor" stroke-width="1.5"/>
    <rect x="15" y="6.5" width="3" height="11" fill="#16794b" stroke="currentColor" stroke-width="1.5"/>
  `,
  sources: `
    <rect x="4" y="3" width="13" height="18" rx="1.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <line x1="7.5" y1="8" x2="13.5" y2="8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="7.5" y1="12" x2="12" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16.5" cy="15.5" r="3.8" fill="#2799a8" stroke="currentColor" stroke-width="2"/>
    <line x1="19.3" y1="18.3" x2="21.5" y2="20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  methodo: `
    <rect x="3" y="4" width="18" height="16" rx="2" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <rect x="3" y="4" width="18" height="4.5" rx="1" fill="#ea7317" stroke="currentColor" stroke-width="2"/>
    <line x1="7" y1="12.5" x2="17" y2="12.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="7" y1="16" x2="13.5" y2="16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  globe: `
    <circle cx="12" cy="12" r="9" fill="#2799a8" stroke="currentColor" stroke-width="2"/>
    <ellipse cx="12" cy="12" rx="4.2" ry="9" fill="#fffaf0" fill-opacity="0.35" stroke="currentColor" stroke-width="1.8"/>
    <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="1.8"/>
  `,
  sparkles: `
    <rect x="3" y="4" width="18" height="16" rx="2" fill="#4f4bc9" stroke="currentColor" stroke-width="2"/>
    <path d="M8 10 L10.5 12 L8 14" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="12.5" y1="14" x2="16.5" y2="14" stroke="#f5be2d" stroke-width="2" stroke-linecap="round"/>
  `,
  info: `
    <polygon points="12,3 21.5,19.5 2.5,19.5" fill="#f5be2d" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <line x1="12" y1="9.5" x2="12" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="12" cy="16.8" r="1" fill="currentColor"/>
  `,
  shield: `
    <path d="M12 3 L19.5 6 V11.5 C19.5 16.2 16.3 19.6 12 21 C7.7 19.6 4.5 16.2 4.5 11.5 V6 Z" fill="#e7f6ee" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.5 12 L11 14.5 L15.8 9.5" fill="none" stroke="#16794b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  reset: `
    <path d="M4.5 12 A7.5 7.5 0 1 1 6.7 17.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <polyline points="4.5,7.5 4.5,12.5 9.5,12.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  export: `
    <path d="M12 4 V14.5 M8 10.5 L12 14.5 L16 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4 16.5 V19.5 H20 V16.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  print: `
    <rect x="6" y="3.5" width="12" height="5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <rect x="3.5" y="8.5" width="17" height="8" rx="1.5" fill="#f5be2d" stroke="currentColor" stroke-width="2"/>
    <rect x="6.5" y="14" width="11" height="6.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
  `,
  arrowRight: `
    <line x1="4" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <polyline points="13.5,6.5 19,12 13.5,17.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  share: `
    <line x1="8.2" y1="10.8" x2="15.8" y2="6.8" stroke="currentColor" stroke-width="2"/>
    <line x1="8.2" y1="13.2" x2="15.8" y2="17.2" stroke="currentColor" stroke-width="2"/>
    <circle cx="6" cy="12" r="2.8" fill="#ea7317" stroke="currentColor" stroke-width="2"/>
    <circle cx="18" cy="6" r="2.8" fill="#f5be2d" stroke="currentColor" stroke-width="2"/>
    <circle cx="18" cy="18" r="2.8" fill="#16794b" stroke="currentColor" stroke-width="2"/>
  `,
  copy: `
    <rect x="8.5" y="7.5" width="11" height="13" rx="1.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <path d="M5 15.5 H4.5 V4.5 H14 V6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  check: `
    <circle cx="12" cy="12" r="8.5" fill="#16794b" stroke="currentColor" stroke-width="2"/>
    <polyline points="8.2,12.2 10.8,14.8 16,9.4" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  flag: `
    <line x1="5.5" y1="3.5" x2="5.5" y2="20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M5.5 4.5 H18.5 L15.8 9 L18.5 13.5 H5.5 Z" fill="#ea7317" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  `,
  mail: `
    <rect x="3" y="5.5" width="18" height="13" rx="1.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <polyline points="3.5,6.5 12,13 20.5,6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  `,
  mountain: `
    <polygon points="2.5,19.5 10,6 15.5,15 18.5,11 22,19.5" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <polyline points="7.5,10.5 10,12 12.2,10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  socialLinkedin: `
    <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <circle cx="8" cy="8.5" r="1.2" fill="currentColor"/>
    <line x1="8" y1="11.5" x2="8" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 17 V11.5 M12 13.2 C12.5 11.7 16.5 11.4 16.5 14 V17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  socialX: `
    <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <line x1="7.5" y1="7.5" x2="16.5" y2="16.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="16.5" y1="7.5" x2="7.5" y2="16.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  `,
  socialWhatsapp: `
    <path d="M12 3.5 A8.2 8.2 0 0 1 19.1 16.1 L20 20.2 L15.8 19.3 A8.2 8.2 0 1 1 12 3.5 Z" fill="#e7f6ee" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M9.5 9.2 C9.5 12.2 11.8 14.5 14.8 14.5" fill="none" stroke="#16794b" stroke-width="2.2" stroke-linecap="round"/>
  `,
  socialBluesky: `
    <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#e3f5f7" stroke="currentColor" stroke-width="2"/>
    <path d="M12 12 C10 8.5 6.8 7 6.8 9.8 C6.8 11.8 8.8 13.2 10.5 13.5 C8.5 14.2 8 16.5 9.8 16.8 C11.1 17 12 15.2 12 14.2 C12 15.2 12.9 17 14.2 16.8 C16 16.5 15.5 14.2 13.5 13.5 C15.2 13.2 17.2 11.8 17.2 9.8 C17.2 7 14 8.5 12 12 Z" fill="#2799a8" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  `,
  socialFacebook: `
    <rect x="3" y="3" width="18" height="18" rx="2.5" fill="#fffaf0" stroke="currentColor" stroke-width="2"/>
    <path d="M14.5 8 H12.8 C11.7 8 11.2 8.6 11.2 9.8 V17.5 M9 12.5 H14.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
};

export function iconSvg(name: IconName, size = 18): SVGElement {
  const wrapper = document.createElement('span');
  wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
  return wrapper.firstElementChild as SVGElement;
}

/**
 * Roue mécanique rétro-éditoriale qui tourne pendant le chargement de l'analyse IA.
 */
export function spinnerSvg(size = 24): SVGElement {
  const wrapper = document.createElement('span');
  wrapper.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 28 28" class="ui-icon ai-spinner" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#fffaf0" stroke="#1c1917" stroke-width="2"/>
      <path d="M14 3 A11 11 0 0 1 25 14" fill="none" stroke="#ea7317" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M14 25 A11 11 0 0 1 3 14" fill="none" stroke="#4f4bc9" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="14" y1="6.5" x2="14" y2="9.5" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <line x1="14" y1="18.5" x2="14" y2="21.5" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <line x1="6.5" y1="14" x2="9.5" y2="14" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <line x1="18.5" y1="14" x2="21.5" y2="14" stroke="#1c1917" stroke-width="2" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="3" fill="#f5be2d" stroke="#1c1917" stroke-width="1.8"/>
    </svg>
  `.trim();
  return wrapper.firstElementChild as SVGElement;
}
