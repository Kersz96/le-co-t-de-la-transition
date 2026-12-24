// SPDX-License-Identifier: GPL-3.0-or-later

import { sourceById } from '../engine/parameters';
import type { CategoryResult, SimulationResult } from '../engine/types';
import type { UiMessages } from '../i18n/fr';
import type { RegionConfig } from '../regions/types';
import {
  chartLegend,
  COLOR_CURRENT,
  COLOR_GAIN,
  COLOR_PROJECTED,
  formatEur,
  formatKg,
  renderCo2Chart,
} from './charts';
import { renderCollectivePerspective } from './collective';
import { h } from './dom';

export type MetricTone = 'current' | 'projected' | 'gain' | 'warn' | 'finance';

export function metricCard(
  tone: MetricTone,
  chip: string,
  label: string,
  value: string
): HTMLElement {
  return h(
    'div',
    { class: `metric tone-${tone}`, 'data-tone': tone },
    h('span', { class: 'metric-chip', text: chip }),
    h('div', { class: 'value', text: value }),
    h('div', { class: 'label', text: label })
  );
}

function resultsHeaderBar(title: string, messages: UiMessages): HTMLElement {
  return h(
    'div',
    { class: 'results-bar' },
    h('h3', { class: 'results-title', text: title }),
    h(
      'div',
      { class: 'results-legend-mini', 'aria-hidden': 'true' },
      h(
        'span',
        { class: 'mini-dot' },
        h('i', { style: `background:${COLOR_CURRENT}` }),
        messages.results.currentBadge
      ),
      h(
        'span',
        { class: 'mini-dot' },
        h('i', { style: `background:${COLOR_PROJECTED}` }),
        messages.results.projectedBadge
      ),
      h(
        'span',
        { class: 'mini-dot' },
        h('i', { style: `background:${COLOR_GAIN}` }),
        'Évité'
      )
    )
  );
}

function metricBand(title: string, cards: HTMLElement[]): HTMLElement {
  return h(
    'div',
    { class: 'metric-band' },
    h('p', { class: 'metric-band-label', text: title }),
    h('div', { class: 'grid' }, ...cards)
  );
}

/**
 * Affiche le panneau « Résultats estimés » d'une catégorie avec séparation visuelle
 * immédiate en 3 couleurs (Actuel / Projeté / Évité ou Économisé), alignée avec le graphique.
 */
export function renderCategoryResult(
  slot: HTMLElement,
  r: CategoryResult,
  messages: UiMessages
): void {
  slot.replaceChildren();

  const avoidedCo2 = r.currentCo2Kg - r.projectedCo2Kg;
  const co2GainTone: MetricTone = avoidedCo2 < -0.5 ? 'warn' : 'gain';
  const co2GainChip = avoidedCo2 < -0.5 ? 'En hausse' : 'Évité';
  const co2GainText =
    avoidedCo2 < -0.5
      ? `+${formatKg(Math.abs(avoidedCo2))}/an`
      : `${formatKg(Math.max(0, avoidedCo2))}/an`;

  const inner = h('div', { class: 'results-inner' });

  inner.append(
    metricBand('Impact climat (CO₂ par an)', [
      metricCard('current', messages.results.currentBadge, messages.results.currentCo2, `${formatKg(r.currentCo2Kg)}/an`),
      metricCard('projected', messages.results.projectedBadge, messages.results.projectedCo2, `${formatKg(r.projectedCo2Kg)}/an`),
      metricCard(co2GainTone, co2GainChip, avoidedCo2 < -0.5 ? 'Émissions en plus' : messages.results.avoidedCo2, co2GainText),
    ])
  );

  if (r.currentCostEur > 0 || r.projectedCostEur > 0) {
    const budgetTone: MetricTone = r.annualSavingsEur < -0.5 ? 'warn' : 'gain';
    const budgetChip = r.annualSavingsEur < -0.5 ? 'Surcoût' : 'Économisé';
    const budgetLabel = r.annualSavingsEur < -0.5 ? 'Surcoût annuel' : messages.results.annualSavings;
    const budgetVal =
      r.annualSavingsEur < -0.5
        ? `+${formatEur(Math.abs(r.annualSavingsEur))}/an`
        : `${formatEur(Math.max(0, r.annualSavingsEur))}/an`;

    inner.append(
      metricBand('Budget annuel estimé', [
        metricCard('current', messages.results.currentBadge, messages.results.currentCost, `${formatEur(r.currentCostEur)}/an`),
        metricCard('projected', messages.results.projectedBadge, messages.results.projectedCost, `${formatEur(r.projectedCostEur)}/an`),
        metricCard(budgetTone, budgetChip, budgetLabel, budgetVal),
      ])
    );
  }

  if (r.investmentEur > 0) {
    inner.append(
      metricBand('Investissement et aides', [
        metricCard('finance', messages.results.financeBadge, messages.results.investment, formatEur(r.investmentEur)),
        metricCard('finance', messages.results.financeBadge, messages.results.aids, formatEur(r.aidsEur)),
        metricCard(
          'finance',
          messages.results.financeBadge,
          messages.results.payback,
          r.paybackYears != null
            ? `${r.paybackYears.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ans`
            : messages.results.paybackUnreached
        ),
      ])
    );
  }

  const chart = h('div', { class: 'chart' });
  chart.append(renderCo2Chart([r]), chartLegend());
  inner.append(chart);

  inner.append(buildTracesDetails(r, messages));

  slot.append(resultsHeaderBar(messages.results.title, messages), inner);
}

/**
 * Affiche la Synthèse globale (4 postes réunis) avec le même code couleur strict
 * que chaque catégorie + le graphique comparatif + le bloc visuel « Effet d'échelle ».
 */
export function renderSummaryPanel(
  slot: HTMLElement,
  results: SimulationResult,
  persons: number,
  region: RegionConfig,
  messages: UiMessages,
  selectedScale: number,
  onSelectScale: (scale: number) => void
): void {
  slot.replaceChildren();

  const avoidedCo2 = results.totalCurrentCo2Kg - results.totalProjectedCo2Kg;
  const totalCurrentCost = results.categories.reduce((acc, c) => acc + c.currentCostEur, 0);
  const totalProjectedCost = results.categories.reduce((acc, c) => acc + c.projectedCostEur, 0);
  const netInvestment = Math.max(0, results.totalInvestmentEur - results.totalAidsEur);

  const co2GainTone: MetricTone = avoidedCo2 < -0.5 ? 'warn' : 'gain';
  const co2GainChip = avoidedCo2 < -0.5 ? 'En hausse' : 'Évité';
  const co2GainText =
    avoidedCo2 < -0.5
      ? `+${formatKg(Math.abs(avoidedCo2))}/an`
      : `${formatKg(Math.max(0, avoidedCo2))}/an`;

  const budgetTone: MetricTone = results.totalAnnualSavingsEur < -0.5 ? 'warn' : 'gain';
  const budgetChip = results.totalAnnualSavingsEur < -0.5 ? 'Surcoût' : 'Économisé';
  const budgetVal =
    results.totalAnnualSavingsEur < -0.5
      ? `+${formatEur(Math.abs(results.totalAnnualSavingsEur))}/an`
      : `${formatEur(Math.max(0, results.totalAnnualSavingsEur))}/an`;

  const metricsPanel = h(
    'div',
    { class: 'results' },
    resultsHeaderBar('Bilan global — 4 postes', messages),
    h(
      'div',
      { class: 'results-inner' },
      metricBand('Impact climat total (CO₂ par an)', [
        metricCard('current', messages.results.currentBadge, 'Empreinte actuelle', `${formatKg(results.totalCurrentCo2Kg)}/an`),
        metricCard('projected', messages.results.projectedBadge, 'Empreinte projetée', `${formatKg(results.totalProjectedCo2Kg)}/an`),
        metricCard(co2GainTone, co2GainChip, avoidedCo2 < -0.5 ? 'Émissions en plus' : 'Émissions évitées', co2GainText),
      ]),
      metricBand('Budget annuel total (4 postes)', [
        metricCard('current', messages.results.currentBadge, 'Budget actuel', `${formatEur(totalCurrentCost)}/an`),
        metricCard('projected', messages.results.projectedBadge, 'Budget projeté', `${formatEur(totalProjectedCost)}/an`),
        metricCard(budgetTone, budgetChip, results.totalAnnualSavingsEur < -0.5 ? 'Surcoût annuel' : 'Économies par an', budgetVal),
      ]),
      metricBand('Investissement et aides cumulés', [
        metricCard('finance', messages.results.financeBadge, 'Investissement total', formatEur(results.totalInvestmentEur)),
        metricCard('finance', messages.results.financeBadge, 'Aides mobilisables', formatEur(results.totalAidsEur)),
        metricCard('finance', messages.results.financeBadge, 'Reste à financer', formatEur(netInvestment)),
      ])
    )
  );

  // Classement du levier le plus efficace pour donner un repère positif et clair
  const sortedByGain = [...results.categories]
    .map((c) => ({ name: c.category, avoided: c.currentCo2Kg - c.projectedCo2Kg }))
    .sort((a, b) => b.avoided - a.avoided);
  const topLever = sortedByGain[0];

  const chartPanel = h(
    'div',
    { class: 'results' },
    resultsHeaderBar('Comparaison visuelle par poste', messages),
    h(
      'div',
      { class: 'results-inner' },
      h('div', { class: 'chart', style: 'margin-top:0' }, renderCo2Chart(results.categories), chartLegend()),
      h('p', {
        class: 'retro-gauge-note',
        style: 'margin-top:0.85rem',
        text:
          topLever && topLever.avoided > 1
            ? `Votre levier le plus efficace aujourd’hui : ${topLever.name} (${formatKg(topLever.avoided)} évités par an). Commencer par un ou deux postes concrets suffit déjà à obtenir un grand résultat.`
            : 'Chaque catégorie a son propre poids : essayez d’activer un seul levier qui vous semble réaliste dans votre quotidien pour observer son effet immédiat.',
      })
    )
  );

  const topGrid = h('div', { class: 'summary-top-grid' }, metricsPanel, chartPanel);

  slot.append(
    topGrid,
    renderCollectivePerspective({
      results,
      persons,
      region,
      selectedScale,
      onSelectScale,
    })
  );
}

function buildTracesDetails(r: CategoryResult, messages: UiMessages): HTMLElement {
  const table = h(
    'table',
    { class: 'traces' },
    h(
      'thead',
      {},
      h(
        'tr',
        {},
        h('th', { text: 'Calcul' }),
        h('th', { text: 'Formule' }),
        h('th', { text: 'Résultat' }),
        h('th', { text: 'Sources' })
      )
    ),
    h(
      'tbody',
      {},
      ...r.traces.map((t) =>
        h(
          'tr',
          {},
          h('td', { text: t.label }),
          h('td', { class: 'expr', text: t.expression }),
          h('td', {
            class: 'num',
            text: `${t.value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${t.unit}`,
          }),
          h(
            'td',
            {},
            ...t.sourceIds.map((id) => {
              const s = sourceById(id);
              return h(
                'div',
                {},
                h('a', {
                  href: s.url,
                  target: '_blank',
                  rel: 'noopener',
                  text: s.label.split('—')[0].trim(),
                }),
                ' ',
                h('span', {
                  class: `badge ${s.reliability}`,
                  text: s.reliability === 'sourced' ? 'sourcé' : 'indicatif',
                })
              );
            })
          )
        )
      )
    )
  );

  return h(
    'details',
    { class: 'traces' },
    h('summary', { text: messages.results.tracesSummary }),
    h('div', { class: 'table-wrap' }, table)
  );
}
