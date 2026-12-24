import type { CategoryResult } from '../engine/types';

/**
 * Graphes SVG maison : aucune dépendance, rendu déterministe.
 * Barres groupées « situation actuelle / situation projetée » au style minimaliste.
 */

const BEFORE = '#c4554d';
const AFTER = '#1f6e4a';
const TRACK = '#efece6';
const INK = '#37352f';

export function renderCo2Chart(categories: CategoryResult[]): SVGElement {
  const width = 480;
  const rowHeight = 56;
  const labelWidth = 104;
  const valueWidth = 76;
  const barMaxWidth = width - labelWidth - valueWidth - 10;
  const height = categories.length * rowHeight + 8;

  const max = Math.max(...categories.map((c) => Math.max(c.currentCo2Kg, c.projectedCo2Kg)), 1);
  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': 'Comparaison des émissions de CO₂ avant et après transition',
  });

  categories.forEach((c, i) => {
    const y = i * rowHeight + 8;
    svg.appendChild(
      svgEl(
        'text',
        {
          x: 0,
          y: y + 23,
          'font-size': 13.5,
          'font-weight': 600,
          fill: INK,
        },
        c.category
      )
    );

    const wBefore = (c.currentCo2Kg / max) * barMaxWidth;
    const wAfter = (c.projectedCo2Kg / max) * barMaxWidth;

    // Pistes subtiles pour faciliter la lecture proportionnelle
    svg.appendChild(svgEl('rect', { x: labelWidth, y: y + 2, width: barMaxWidth, height: 14, fill: TRACK, rx: 4 }));
    svg.appendChild(svgEl('rect', { x: labelWidth, y: y + 22, width: barMaxWidth, height: 14, fill: TRACK, rx: 4 }));

    svg.appendChild(
      svgEl('rect', {
        x: labelWidth,
        y: y + 2,
        width: Math.max(wBefore, c.currentCo2Kg > 0 ? 3 : 0),
        height: 14,
        fill: BEFORE,
        rx: 4,
      })
    );
    svg.appendChild(
      svgEl('rect', {
        x: labelWidth,
        y: y + 22,
        width: Math.max(wAfter, c.projectedCo2Kg > 0 ? 3 : 0),
        height: 14,
        fill: AFTER,
        rx: 4,
      })
    );

    svg.appendChild(
      svgEl(
        'text',
        {
          x: labelWidth + barMaxWidth + 8,
          y: y + 13,
          'font-size': 13,
          'font-weight': 600,
          fill: BEFORE,
        },
        formatKg(c.currentCo2Kg)
      )
    );
    svg.appendChild(
      svgEl(
        'text',
        {
          x: labelWidth + barMaxWidth + 8,
          y: y + 33,
          'font-size': 13,
          'font-weight': 600,
          fill: AFTER,
        },
        formatKg(c.projectedCo2Kg)
      )
    );
  });

  return svg;
}

export function chartLegend(): HTMLElement {
  const legend = document.createElement('div');
  legend.className = 'legend';
  legend.innerHTML =
    `<span><span class="swatch" style="background:${BEFORE}"></span>Situation actuelle</span>` +
    `<span><span class="swatch" style="background:${AFTER}"></span>Situation projetée</span>`;
  return legend;
}

export function formatKg(kg: number): string {
  const abs = Math.abs(kg);
  const sign = kg < 0 ? '−' : '';
  if (abs >= 1000) return `${sign}${(abs / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} t`;
  return `${sign}${abs.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} kg`;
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
