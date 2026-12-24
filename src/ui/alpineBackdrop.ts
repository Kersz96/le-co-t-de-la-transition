// SPDX-License-Identifier: GPL-3.0-or-later

import { h } from './dom';

/**
 * Décors latéraux alpins (bandes de marge gauche et droite sur grands écrans) :
 * - Silhouettes de montagnes et cols alpins (clin d'œil au Galibier, Izoard, Mont-Blanc),
 * - Ciel étoilé clairsemé et trame topographique intermittente du haut en bas de la page,
 *   comme un dialogue discret entre les deux rives de l'écran.
 * - Strictement dans la DA rétro-éditoriale (#1c1917, #fffaf0, #efe2cc, #ea7317, #2799a8, #f5be2d).
 * - Non interactif (pointer-events: none), masqué sous 1260 px et en impression PDF.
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
        <path d="M55 0 V24" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
        <!-- Col alpin et lacets -->
        <polygon points="8,118 42,56 76,118" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="42,56 54,78 44,82 36,75" fill="#e3f5f7" stroke="#1c1917" stroke-width="1.3" stroke-linejoin="round"/>
        <polygon points="50,118 78,72 104,118" fill="#f7eedf" stroke="#1c1917" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M22 118 C36 108 62 110 48 96 C38 86 68 86 60 76" fill="none" stroke="#ea7317" stroke-width="2" stroke-linecap="round"/>
        <!-- Panneau de col -->
        <line x1="82" y1="48" x2="82" y2="70" stroke="#1c1917" stroke-width="1.8"/>
        <rect x="66" y="34" width="34" height="16" rx="2" fill="#f5be2d" stroke="#1c1917" stroke-width="1.6"/>
        <text x="83" y="45" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700" fill="#1c1917">COL</text>
        <text x="12" y="136" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.6">GALIBIER · 2642m</text>
        <path d="M96 92 Q104 92 110 88" fill="none" stroke="#2799a8" stroke-width="1.5" stroke-dasharray="3 4"/>
        <path d="M55 148 V175" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
      </svg>
    `,
  },
  {
    topPct: 50,
    svg: `
      <svg viewBox="0 0 110 175" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V26" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Massif alpin enneigé (clin d'oeil Mont-Blanc / Aiguille) -->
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
      <svg viewBox="0 0 110 165" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V22" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
        <path d="M0 54 Q14 48 28 56" fill="none" stroke="#2799a8" stroke-width="1.4" stroke-dasharray="3 4"/>
        <!-- Étoile polaire et crête alpine -->
        <path d="M68 28 L70.2 34 L76 36.2 L70.2 38.4 L68 44 L65.8 38.4 L60 36.2 L65.8 34 Z" fill="#f5be2d" stroke="#1c1917" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="34" cy="40" r="1.8" fill="#1c1917" opacity="0.5"/>
        <polygon points="10,122 44,68 72,102 88,78 104,122" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="44,68 56,86 45,90 36,82" fill="#fef6db" stroke="#1c1917" stroke-width="1.2" stroke-linejoin="round"/>
        <line x1="10" y1="122" x2="104" y2="122" stroke="#1c1917" stroke-width="1.8"/>
        <text x="16" y="139" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.58">CRÊTE · 2360m</text>
        <path d="M55 148 V165" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.3"/>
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
      <svg viewBox="0 0 110 170" xmlns="http://www.w3.org/2000/svg">
        <path d="M55 0 V24" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
        <!-- Col de l'Izoard + refuge alpin -->
        <path d="M10 124 Q34 86 58 100 T102 90 V124 Z" fill="#e7f6ee" stroke="#1c1917" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="32,76 48,62 64,76 64,96 32,96" fill="#fffaf0" stroke="#1c1917" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="44" y="83" width="8" height="13" fill="#ea7317" stroke="#1c1917" stroke-width="1.3"/>
        <polygon points="82,76 74,98 90,98" fill="#16794b" fill-opacity="0.72" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <polygon points="20,90 13,108 27,108" fill="#16794b" fill-opacity="0.55" stroke="#1c1917" stroke-width="1.4" stroke-linejoin="round"/>
        <text x="16" y="142" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#1c1917" opacity="0.58">IZOARD · 2360m</text>
        <path d="M55 152 V170" stroke="#1c1917" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.28"/>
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
