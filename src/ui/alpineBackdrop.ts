// SPDX-License-Identifier: GPL-3.0-or-later

import { h } from './dom';

/**
 * Décors latéraux sur grands écrans (bandes de marge gauche et droite) :
 * - Clin d'œil alpin (Alpes, ciel étoilé clairsemé, cap 2050),
 * - Clins d'œil abstraits dans la même DA rétro-éditoriale :
 *   • bricolage / apprentissage autodidacte (équerre, compas, carnet schématique),
 *   • atome / énergie (orbitales géométriques, noyau, onde),
 *   • mécanique automobile (engrenages imbriqués, schéma piston / vilebrequin).
 * - Trame discontinue du haut en bas comme un dialogue discret entre les deux marges.
 * - Non interactif (pointer-events: none), masqué sous 1320 px et à l'impression PDF.
 */

interface VignetteSpec {
  topPct: number;
  svg: string;
}

const LEFT_VIGNETTES: VignetteSpec[] = [
  {
    topPct: 4,
    svg: `
      <svg viewBox="0 0 110 150" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V32" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.35"/>
        <path d="M36 46 A12 12 0 1 1 26 64 A9 9 0 1 0 36 46 Z" fill="#f5be2d" stroke="#1c1917" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M74 36 L76.2 42 L82 44.2 L76.2 46.4 L74 52 L71.8 46.4 L66 44.2 L71.8 42 Z" fill="#f5be2d" stroke="#1c1917" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="52" cy="80" r="2.2" fill="#1c1917" opacity="0.6"/>
        <circle cx="84" cy="96" r="1.8" fill="#4f4bc9" opacity="0.65"/>
        <path d="M36 62 L52 80 L84 96" fill="none" stroke="#1c1917" stroke-width="1" stroke-dasharray="2 5" opacity="0.35"/>
        <text x="16" y="128" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#1c1917" opacity="0.55">N 45° 50′</text>
        <path d="M55 136 V150" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
      </svg>
    `,
  },
  {
    topPct: 24,
    svg: `
      <svg viewBox="0 0 110 175" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V20" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
        <!-- Clin d'oeil abstrait : bricolage & apprentissage autodidacte -->
        <!-- Feuille / carnet de croquis géométrique -->
        <rect x="16" y="34" width="54" height="68" rx="3" fill="#fffaf0" stroke="#1c1917" stroke-width="1.7"/>
        <line x1="24" y1="48" x2="54" y2="48" stroke="#1c1917" stroke-width="1.4" stroke-linecap="round"/>
        <line x1="24" y1="57" x2="46" y2="57" stroke="#2799a8" stroke-width="1.4" stroke-linecap="round"/>
        <!-- Arc de compas d'apprentissage -->
        <path d="M26 88 A20 20 0 0 1 60 72" fill="none" stroke="#4f4bc9" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="44" cy="84" r="3" fill="#f5be2d" stroke="#1c1917" stroke-width="1.3"/>
        <!-- Équerre de bricolage graduée superposée -->
        <polygon points="44,116 96,116 96,52" fill="#f5be2d" fill-opacity="0.88" stroke="#1c1917" stroke-width="1.7" stroke-linejoin="round"/>
        <polygon points="62,106 86,106 86,78" fill="#f3e9db" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <line x1="56" y1="116" x2="56" y2="111" stroke="#1c1917" stroke-width="1.3"/>
        <line x1="68" y1="116" x2="68" y2="111" stroke="#1c1917" stroke-width="1.3"/>
        <line x1="80" y1="116" x2="80" y2="111" stroke="#1c1917" stroke-width="1.3"/>
        <!-- Clé / trait outil minimaliste -->
        <line x1="18" y1="114" x2="34" y2="98" stroke="#ea7317" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="16" cy="116" r="4" fill="#fffaf0" stroke="#1c1917" stroke-width="1.5"/>
        <text x="16" y="138" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.58">ATELIER · DIY</text>
        <path d="M96 86 Q104 86 110 82" fill="none" stroke="#ea7317" stroke-width="1.4" stroke-dasharray="3 4"/>
        <path d="M55 148 V175" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
      </svg>
    `,
  },
  {
    topPct: 50,
    svg: `
      <svg viewBox="0 0 110 175" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V26" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Massif alpin enneigé (clin d'oeil Alpes) -->
        <polygon points="6,126 32,74 52,100 72,44 104,126" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="72,44 86,78 73,83 62,74" fill="#2799a8" fill-opacity="0.28" stroke="#1c1917" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M22 126 L32 74 L42 126" fill="#efe2cc" fill-opacity="0.6" stroke="none"/>
        <line x1="6" y1="126" x2="104" y2="126" stroke="#1c1917" stroke-width="1.8"/>
        <!-- Sapins géométriques -->
        <polygon points="20,104 12,124 28,124" fill="#16794b" fill-opacity="0.75" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="90,108 83,124 97,124" fill="#16794b" fill-opacity="0.6" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <text x="16" y="144" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.55">ALPES · 4806m</text>
        <path d="M55 154 V175" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
      </svg>
    `,
  },
  {
    topPct: 77,
    svg: `
      <svg viewBox="0 0 110 150" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V24" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Ciel étoilé minimaliste et liaison vers la droite -->
        <path d="M36 44 L38 49.5 L43.5 51.5 L38 53.5 L36 59 L34 53.5 L28.5 51.5 L34 49.5 Z" fill="#fffaf0" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="72" cy="40" r="2.2" fill="#ea7317"/>
        <circle cx="84" cy="74" r="2" fill="#1c1917" opacity="0.55"/>
        <path d="M36 59 L72 40 L84 74 L108 82" fill="none" stroke="#4f4bc9" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.55"/>
        <path d="M16 112 Q42 98 68 110 T104 106" fill="none" stroke="#1c1917" stroke-width="1.5" opacity="0.45"/>
        <path d="M12 122 Q46 112 96 122" fill="none" stroke="#2799a8" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.5"/>
      </svg>
    `,
  },
];

const RIGHT_VIGNETTES: VignetteSpec[] = [
  {
    topPct: 12,
    svg: `
      <svg viewBox="0 0 110 170" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V22" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
        <path d="M0 78 Q12 72 22 78" fill="none" stroke="#2799a8" stroke-width="1.4" stroke-dasharray="3 4"/>
        <!-- Clin d'oeil abstrait : l'atome & l'énergie -->
        <g transform="translate(56 76)">
          <ellipse cx="0" cy="0" rx="38" ry="15" fill="none" stroke="#1c1917" stroke-width="1.6"/>
          <ellipse cx="0" cy="0" rx="38" ry="15" transform="rotate(60)" fill="none" stroke="#2799a8" stroke-width="1.6"/>
          <ellipse cx="0" cy="0" rx="38" ry="15" transform="rotate(-60)" fill="none" stroke="#4f4bc9" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="8" fill="#ea7317" stroke="#1c1917" stroke-width="1.7"/>
          <circle cx="-2.2" cy="-2" r="2.2" fill="#f5be2d"/>
          <circle cx="38" cy="0" r="3.4" fill="#f5be2d" stroke="#1c1917" stroke-width="1.3"/>
          <circle cx="-19" cy="-32.5" r="3.2" fill="#fffaf0" stroke="#1c1917" stroke-width="1.3"/>
          <circle cx="-19" cy="32.5" r="3.2" fill="#16794b" stroke="#1c1917" stroke-width="1.3"/>
        </g>
        <!-- Onde d'énergie discrète -->
        <path d="M18 122 Q32 114 46 122 T74 122 T96 122" fill="none" stroke="#ea7317" stroke-width="1.5" stroke-linecap="round"/>
        <text x="18" y="142" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.58">ATOME · kWh</text>
        <path d="M55 150 V170" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
      </svg>
    `,
  },
  {
    topPct: 37,
    svg: `
      <svg viewBox="0 0 110 155" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V24" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Liaison intermittente + petit ciel étoilé -->
        <path d="M0 44 Q24 52 46 44" fill="none" stroke="#ea7317" stroke-width="1.4" stroke-dasharray="3 5" opacity="0.65"/>
        <circle cx="48" cy="44" r="3" fill="#ea7317" stroke="#1c1917" stroke-width="1.3"/>
        <path d="M76 58 L77.8 63 L82.8 64.8 L77.8 66.6 L76 71.6 L74.2 66.6 L69.2 64.8 L74.2 63 Z" fill="#fffaf0" stroke="#1c1917" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="32" cy="84" r="2" fill="#4f4bc9" opacity="0.65"/>
        <path d="M48 44 L76 64 L32 84" fill="none" stroke="#1c1917" stroke-width="1" stroke-dasharray="2 5" opacity="0.35"/>
        <!-- Courbes de niveau -->
        <ellipse cx="56" cy="116" rx="34" ry="12" fill="none" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.38"/>
        <ellipse cx="56" cy="116" rx="18" ry="6" fill="none" stroke="#2799a8" stroke-width="1.3" opacity="0.5"/>
        <path d="M55 134 V155" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
      </svg>
    `,
  },
  {
    topPct: 63,
    svg: `
      <svg viewBox="0 0 110 175" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V22" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Clin d'oeil abstrait : mécanique automobile (piston + engrenages) -->
        <!-- Piston stylisé à gauche -->
        <rect x="16" y="34" width="26" height="22" rx="2.5" fill="#fffaf0" stroke="#1c1917" stroke-width="1.7"/>
        <line x1="16" y1="41" x2="42" y2="41" stroke="#ea7317" stroke-width="1.6"/>
        <line x1="16" y1="47" x2="42" y2="47" stroke="#1c1917" stroke-width="1.2"/>
        <!-- Bielle vers vilebrequin -->
        <line x1="29" y1="56" x2="44" y2="92" stroke="#1c1917" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="29" y1="56" x2="44" y2="92" stroke="#f5be2d" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="29" cy="56" r="3" fill="#fffaf0" stroke="#1c1917" stroke-width="1.4"/>
        <!-- Grand engrenage géométrique -->
        <g transform="translate(52 96)">
          <circle cx="0" cy="0" r="20" fill="#fffaf0" stroke="#1c1917" stroke-width="1.7"/>
          <circle cx="0" cy="0" r="14" fill="none" stroke="#2799a8" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="0" cy="0" r="6" fill="#ea7317" stroke="#1c1917" stroke-width="1.5"/>
          <line x1="0" y1="-24" x2="0" y2="-19" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <line x1="0" y1="19" x2="0" y2="24" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <line x1="-24" y1="0" x2="-19" y2="0" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <line x1="19" y1="0" x2="24" y2="0" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <line x1="-17" y1="-17" x2="-13.5" y2="-13.5" stroke="#1c1917" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="13.5" y1="13.5" x2="17" y2="17" stroke="#1c1917" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="17" y1="-17" x2="13.5" y2="-13.5" stroke="#1c1917" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="-13.5" y1="13.5" x2="-17" y2="17" stroke="#1c1917" stroke-width="2.8" stroke-linecap="round"/>
        </g>
        <!-- Petit pignon satellite -->
        <g transform="translate(83 68)">
          <circle cx="0" cy="0" r="11" fill="#f5be2d" stroke="#1c1917" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="3.5" fill="#fffaf0" stroke="#1c1917" stroke-width="1.4"/>
          <line x1="0" y1="-14" x2="0" y2="-10" stroke="#1c1917" stroke-width="2.4"/>
          <line x1="0" y1="10" x2="0" y2="14" stroke="#1c1917" stroke-width="2.4"/>
          <line x1="-14" y1="0" x2="-10" y2="0" stroke="#1c1917" stroke-width="2.4"/>
          <line x1="10" y1="0" x2="14" y2="0" stroke="#1c1917" stroke-width="2.4"/>
        </g>
        <text x="18" y="142" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.58">MÉCA · 4T</text>
        <path d="M55 152 V175" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
      </svg>
    `,
  },
  {
    topPct: 87,
    svg: `
      <svg viewBox="0 0 110 140" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V22" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Rose des vents & crête finale -->
        <circle cx="55" cy="50" r="16" fill="#fffaf0" stroke="#1c1917" stroke-width="1.5"/>
        <polygon points="55,36 58.5,50 55,64 51.5,50" fill="#ea7317" stroke="#1c1917" stroke-width="1.2"/>
        <polygon points="41,50 55,46.5 69,50 55,53.5" fill="#2799a8" stroke="#1c1917" stroke-width="1.2"/>
        <circle cx="24" cy="36" r="1.8" fill="#1c1917" opacity="0.5"/>
        <circle cx="88" cy="34" r="2" fill="#f5be2d" stroke="#1c1917" stroke-width="1"/>
        <polygon points="12,116 42,84 68,104 86,88 102,116" fill="#f7eedf" stroke="#1c1917" stroke-width="1.6" stroke-linejoin="round"/>
        <text x="20" y="132" font-family="JetBrains Mono, monospace" font-size="7.8" font-weight="700" fill="#1c1917" opacity="0.52">CAP 2050</text>
      </svg>
    `,
  },
];

function buildRail(side: 'left' | 'right', vignettes: VignetteSpec[]): HTMLElement {
  const rail = h('div', { class: `alpine-rail ${side}` });
  for (const item of vignettes) {
    const slot = h('div', {
      class: 'alpine-vignette',
      style: `top: ${item.topPct}%`,
    });
    slot.innerHTML = item.svg.trim();
    rail.append(slot);
  }
  return rail;
}

export function buildAlpineBackdrop(): HTMLElement {
  return h(
    'div',
    { class: 'alpine-margins', 'aria-hidden': 'true' },
    buildRail('left', LEFT_VIGNETTES),
    buildRail('right', RIGHT_VIGNETTES)
  );
}
