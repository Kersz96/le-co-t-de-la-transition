import type { CategoryResult } from '../engine/types';

/**
 * Graphes SVG maison : aucune dépendance, rendu déterministe.
 * Barres groupées « avant / après » par catégorie.
 */

const BEFORE = '#b0552f';
const AFTER = '#1f7a4d';

export function renderCo2Chart(categories: CategoryResult[]): SVGElement {
  const width = 640;
  const rowHeight = 54;
  const labelWidth = 130;
  const barMaxWidth = width - labelWidth - 90;
  const height = categories.length * rowHeight + 10;

  const max = Math.max(...categories.map((c) => Math.max(c.currentCo2Kg, c.projectedCo2Kg)), 1);
  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Émissions de CO2 avant et après' });

  categories.forEach((c, i) => {
    const y = i * rowHeight + 8;
    svg.appendChild(svgEl('text', { x: 0, y: y + 16, 'font-size': 13, fill: '#1d2a24' }, c.category));

    const wBefore = (c.currentCo2Kg / max) * barMaxWidth;
    const wAfter = (c.projectedCo2Kg / max) * barMaxWidth;
    svg.appendChild(svgEl('rect', { x: labelWidth, y, width: Math.max(wBefore, 0.5), height: 14, fill: BEFORE, rx: 3 }));
    svg.appendChild(svgEl('rect', { x: labelWidth, y: y + 20, width: Math.max(wAfter, 0.5), height: 14, fill: AFTER, rx: 3 }));
    svg.appendChild(
      svgEl('text', { x: labelWidth + wBefore + 6, y: y + 12, 'font-size': 11, fill: BEFORE }, formatKg(c.currentCo2Kg))
    );
    svg.appendChild(
      svgEl('text', { x: labelWidth + wAfter + 6, y: y + 32, 'font-size': 11, fill: AFTER }, formatKg(c.projectedCo2Kg))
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
  if (kg >= 1000) return `${(kg / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} t`;
  return `${kg.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} kg`;
}

export function formatEur(eur: number): string {
  return `${eur.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €`;
}

function svgEl(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}
