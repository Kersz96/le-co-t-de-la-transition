// SPDX-License-Identifier: GPL-3.0-or-later

import type { CategoryResult } from '../engine/types';

/**
 * Graphes SVG déterministes alignés avec le code couleur des cartes de résultats :
 * - Situation actuelle  : rouge brique (#c9412b)
 * - Situation projetée  : indigo cobalt (#4f4bc9)
 * - Gain / économie     : vert émeraude (#16794b)
 */

export const COLOR_CURRENT = '#c9412b';
export const COLOR_PROJECTED = '#4f4bc9';
export const COLOR_GAIN = '#16794b';
const TRACK = '#efe4d4';
const BORDER = '#1c1917';
const INK = '#1c1917';

export function renderCo2Chart(categories: CategoryResult[]): SVGElement {
  const width = 480;
  const rowHeight = 64;
  const labelWidth = 104;
  const valueWidth = 100;
  const barMaxWidth = width - labelWidth - valueWidth - 12;
  const height = categories.length * rowHeight + 8;

  const max = Math.max(...categories.map((c) => Math.max(c.currentCo2Kg, c.projectedCo2Kg)), 1);
  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': 'Comparaison des émissions de CO₂ : situation actuelle versus situation projetée',
  });

  categories.forEach((c, i) => {
    const y = i * rowHeight + 8;
    const avoided = c.currentCo2Kg - c.projectedCo2Kg;

    svg.appendChild(
      svgEl(
        'text',
        {
          x: 0,
          y: y + 20,
          'font-size': 13.5,
          'font-weight': 700,
          fill: INK,
        },
        c.category
      )
    );

    if (avoided > 1) {
      const pct = c.currentCo2Kg > 0 ? Math.round((avoided / c.currentCo2Kg) * 100) : 0;
      svg.appendChild(
        svgEl(
          'text',
          {
            x: 0,
            y: y + 38,
            'font-size': 11.5,
            'font-weight': 700,
            fill: COLOR_GAIN,
          },
          `−${pct} % évité`
        )
      );
    }

    const wBefore = (c.currentCo2Kg / max) * barMaxWidth;
    const wAfter = (c.projectedCo2Kg / max) * barMaxWidth;

    // Pistes bordées façon barre de progression rétro
    svg.appendChild(
      svgEl('rect', {
        x: labelWidth,
        y: y + 2,
        width: barMaxWidth,
        height: 16,
        fill: TRACK,
        stroke: BORDER,
        'stroke-width': 1.2,
        rx: 3,
      })
    );
    svg.appendChild(
      svgEl('rect', {
        x: labelWidth,
        y: y + 25,
        width: barMaxWidth,
        height: 16,
        fill: TRACK,
        stroke: BORDER,
        'stroke-width': 1.2,
        rx: 3,
      })
    );

    if (c.currentCo2Kg > 0) {
      svg.appendChild(
        svgEl('rect', {
          x: labelWidth,
          y: y + 2,
          width: Math.max(wBefore, 4),
          height: 16,
          fill: COLOR_CURRENT,
          stroke: BORDER,
          'stroke-width': 1.2,
          rx: 3,
        })
      );
    }
    if (c.projectedCo2Kg > 0) {
      svg.appendChild(
        svgEl('rect', {
          x: labelWidth,
          y: y + 25,
          width: Math.max(wAfter, 4),
          height: 16,
          fill: COLOR_PROJECTED,
          stroke: BORDER,
          'stroke-width': 1.2,
          rx: 3,
        })
      );
    }

    svg.appendChild(
      svgEl(
        'text',
        {
          x: labelWidth + barMaxWidth + 9,
          y: y + 14.5,
          'font-size': 12.5,
          'font-weight': 700,
          fill: COLOR_CURRENT,
        },
        formatKgShort(c.currentCo2Kg)
      )
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: labelWidth + barMaxWidth + 9,
          y: y + 37.5,
          'font-size': 12.5,
          'font-weight': 700,
          fill: COLOR_PROJECTED,
        },
        formatKgShort(c.projectedCo2Kg)
      )
    );
  });

  return svg;
}

export function chartLegend(): HTMLElement {
  const legend = document.createElement('div');
  legend.className = 'legend';
  legend.innerHTML =
    `<span><span class="swatch" style="background:${COLOR_CURRENT}"></span>Situation actuelle</span>` +
    `<span><span class="swatch" style="background:${COLOR_PROJECTED}"></span>Situation projetée</span>` +
    `<span><span class="swatch" style="background:${COLOR_GAIN}"></span>Part évitée</span>`;
  return legend;
}

/** Format lisible sans jargon pour les cartes et textes (ex. "2,1 tonnes" ou "810 kg"). */
export function formatKg(kg: number): string {
  const abs = Math.abs(kg);
  const sign = kg < 0 ? '−' : '';
  if (abs >= 1000) {
    const t = abs / 1000;
    const unit = t >= 1.995 ? 'tonnes' : 'tonne';
    return `${sign}${t.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${unit}`;
  }
  return `${sign}${abs.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} kg`;
}

/** Format compact pour l'étiquette au bout des barres SVG. */
export function formatKgShort(kg: number): string {
  const abs = Math.abs(kg);
  const sign = kg < 0 ? '−' : '';
  if (abs >= 1000) {
    return `${sign}${(abs / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} t`;
  }
  return `${sign}${abs.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} kg`;
}

/** Grands volumes collectifs exprimés en toutes lettres, accessibles à tous. */
export function formatTonnesAccessible(tonnes: number): string {
  const abs = Math.abs(tonnes);
  if (abs >= 1_000_000_000) {
    return `${(tonnes / 1_000_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} milliards de tonnes`;
  }
  if (abs >= 1_000_000) {
    return `${(tonnes / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} millions de tonnes`;
  }
  if (abs >= 1_000) {
    return `${(tonnes / 1_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} milliers de tonnes`;
  }
  return `${tonnes.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} tonnes`;
}

export function formatEur(eur: number): string {
  const sign = eur < 0 ? '−' : '';
  return `${sign}${Math.abs(eur).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €`;
}

function svgEl(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}
