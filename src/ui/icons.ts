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
  | 'arrowRight';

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
};

export function iconSvg(name: IconName, size = 18): SVGElement {
  const wrapper = document.createElement('span');
  wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" class="ui-icon" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
  return wrapper.firstElementChild as SVGElement;
}
