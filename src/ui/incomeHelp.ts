// SPDX-License-Identifier: GPL-3.0-or-later

import type { RegionConfig } from '../regions/types';
import { h } from './dom';

/**
 * Bulle d'aide interactive « ? » adaptative au territoire sélectionné :
 * - France : plafonds MaPrimeRénov' 2026 (Hors Île-de-France / Île-de-France)
 * - Belgique · Wallonie : catégories C1 à C4 Rénopack / Rénoprêt (oct. 2026)
 * - Belgique · Bruxelles : plafonds RENO-BOOST / ECORENO (Isolé / Couple)
 */
export function buildIncomeHelp(region: RegionConfig): { button: HTMLElement; popover: HTMLElement } {
  let activeTabIndex = 0;
  const tables = region.incomeHelpTables;

  const tableHost = h('div', { class: 'table-wrap' });
  const renderTable = () => {
    const tableDef = tables[activeTabIndex] ?? tables[0];
    if (!tableDef) return;

    const tbl = h(
      'table',
      { class: 'mpr-table' },
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          ...tableDef.columns.map((col) =>
            h(
              'th',
              {},
              col.colorClass ? h('span', { class: `dot-color ${col.colorClass}` }) : null,
              col.label
            )
          )
        )
      ),
      h(
        'tbody',
        {},
        ...tableDef.rows.map((row) =>
          h(
            'tr',
            {},
            ...row.map((cell) => h('td', { text: cell }))
          )
        )
      )
    );
    tableHost.replaceChildren(tbl);
  };

  let tabsEl: HTMLElement | null = null;
  if (tables.length > 1) {
    const tabButtons: HTMLElement[] = [];
    tables.forEach((t, idx) => {
      const tabBtn = h('button', {
        type: 'button',
        class: `help-tab${idx === 0 ? ' is-active' : ''}`,
        text: t.tabLabel,
      });
      tabBtn.addEventListener('click', () => {
        activeTabIndex = idx;
        tabButtons.forEach((b, i) => b.classList.toggle('is-active', i === idx));
        renderTable();
      });
      tabButtons.push(tabBtn);
    });
    tabsEl = h('div', { class: 'help-tabs' }, ...tabButtons);
  }

  renderTable();

  const popoverId = 'mpr-help-popover';
  const btn = h('button', {
    type: 'button',
    class: 'help-btn',
    id: 'mpr-help-btn',
    'aria-expanded': 'false',
    'aria-controls': popoverId,
    'aria-label': `Afficher les plafonds de revenus (${region.label})`,
    title: region.incomeHelpTitle,
    text: '?',
  });

  const closeBtn = h('button', {
    type: 'button',
    class: 'help-close',
    'aria-label': 'Fermer le barème de revenus',
    text: '×',
  });

  const popover = h(
    'div',
    {
      class: 'help-popover',
      id: popoverId,
      role: 'region',
      'aria-label': region.incomeHelpTitle,
    },
    h(
      'div',
      { class: 'help-popover-head' },
      h('p', { class: 'help-popover-title', text: region.incomeHelpTitle }),
      closeBtn
    ),
    tabsEl,
    tableHost,
    h(
      'p',
      { class: 'help-source' },
      `${region.incomeHelpFootnote} Source officielle : `,
      h('a', {
        href: region.incomeHelpSourceUrl,
        target: '_blank',
        rel: 'noopener',
        text: region.incomeHelpSourceLabel,
      }),
      '.'
    )
  );

  const toggle = (open?: boolean) => {
    const next = open ?? !popover.classList.contains('is-open');
    popover.classList.toggle('is-open', next);
    btn.setAttribute('aria-expanded', String(next));
  };

  btn.addEventListener('click', () => toggle());
  closeBtn.addEventListener('click', () => toggle(false));

  return { button: btn, popover };
}
