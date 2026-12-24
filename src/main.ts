import './style.css';
import { explainResults, type ExplainNewsSource } from './explain';
import {
  CLIMATE_BENCHMARKS,
  FOOD_BASELINE_MONTHLY_EUR,
  GOODS_PRICE_EUR,
  MAPRIMERENOV_BRACKETS_2026,
  simulate,
  SOURCES,
  sourceById,
} from './engine/index';
import type {
  CategoryResult,
  SimulationResult,
  SimulatorInputs,
  SourceTheme,
} from './engine/types';
import { chartLegend, formatEur, formatKg, renderCo2Chart } from './ui/charts';
import { exportJson, exportPdf } from './ui/export';

/**
 * Page unique à défilement, esthétique minimaliste façon Notion.
 * Tout état est en mémoire vive : rien n'est persisté, rien n'est envoyé
 * (hors clic explicite sur le bouton d'analyse IA).
 * Chaque saisie recalcule instantanément via le moteur déterministe.
 *
 * Les emplacements de résultats sont indexés par le NOM MOTEUR de la
 * catégorie ('Transport', 'Logement', 'Alimentation', 'Consommation'),
 * jamais par le titre affiché.
 */

function defaultState(): SimulatorInputs {
  return {
    transport: {
      hasCar: true,
      carEnergy: 'essence',
      carSize: 'berline',
      kmPerYear: 12000,
      bikeShare: 0,
      transitShare: 0,
      switchToEv: false,
      evPriceEur: 30000,
      evAidEur: 0,
      transitPassEurPerMonth: 75,
      bikeEquipmentEur: 800,
    },
    logement: {
      surfaceM2: 100,
      heatingEnergy: 'gaz',
      annualHeatingKwh: null,
      dpeClass: 'D',
      insulationEffort: 0,
      wallAreaM2: null,
      insulationCostPerM2Eur: 180,
      insulationAidPerM2Eur: 40,
      installHeatPump: false,
      heatPumpCostEur: 14500,
      heatPumpAidEur: 0,
      incomeProfile: 'modeste',
    },
    alimentation: {
      currentDiet: 'carne_moyen',
      diet: 'carne_moyen',
      localFood: false,
      persons: 1,
      monthlyBudgetEurPerPerson: FOOD_BASELINE_MONTHLY_EUR,
    },
    consommation: {
      smartphoneYears: 2,
      laptopYears: 4,
      jeansPerYear: 2,
      secondHandShare: 0,
      smartphonePriceEur: GOODS_PRICE_EUR.smartphone,
      laptopPriceEur: GOODS_PRICE_EUR.laptop,
      jeansPriceEur: GOODS_PRICE_EUR.jeans,
    },
  };
}

let state = defaultState();
let results: SimulationResult = simulate(state);
let selectedCollectiveScale = 1_000_000;
let selectedSourceTheme: SourceTheme | 'all' = 'all';

const COLLECTIVE_SCALES = [
  { count: 100_000, label: '100 000 personnes', phrase: '100 000 personnes faisaient' },
  { count: 1_000_000, label: '1 million', phrase: '1 million de personnes faisaient' },
  { count: 10_000_000, label: '10 millions', phrase: '10 millions de Français faisaient' },
  { count: 34_000_000, label: 'Moitié de la France (34 M)', phrase: 'la moitié de la France (34 M) faisait' },
  { count: 45_000_000, label: '10 % de l’UE (45 M)', phrase: '10 % de l’UE (45 M) faisaient' },
] as const;

const SOURCE_THEMES: { key: SourceTheme | 'all'; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'climat', label: 'Climat' },
  { key: 'transport', label: 'Transport' },
  { key: 'logement', label: 'Logement & Énergie' },
  { key: 'alimentation', label: 'Alimentation' },
  { key: 'consommation', label: 'Biens durables' },
  { key: 'methode', label: 'Méthode' },
];

const resultSlots = new Map<string, HTMLElement>();
let summarySlot: HTMLElement;
let sourcesListSlot: HTMLElement;

function h(
  tag: string,
  props: Record<string, unknown> = {},
  ...children: (Node | string | null | undefined)[]
): HTMLElement {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null) continue;
    if (k === 'class') node.className = String(v);
    else if (k === 'text') node.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2), v as EventListener);
    } else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child !== null && child !== undefined) node.append(child);
  }
  return node;
}

interface FieldOpts {
  label: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  spanFull?: boolean;
  describeValue?: (v: number) => string;
}

function numberField(
  value: number | null,
  opts: FieldOpts,
  onChange: (v: number | null) => void
): HTMLElement {
  const input = h('input', {
    type: 'number',
    value: value ?? '',
    min: opts.min,
    max: opts.max,
    step: opts.step ?? 'any',
    inputmode: 'decimal',
    oninput: (e: Event) => {
      const raw = (e.target as HTMLInputElement).value;
      onChange(raw === '' ? null : Number(raw));
    },
  });

  const control = opts.unit
    ? h('div', { class: 'input-with-unit' }, input, h('span', { class: 'input-unit', text: opts.unit }))
    : input;

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    h('label', { text: opts.label }),
    control,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function rangeField(
  value: number,
  opts: FieldOpts,
  onChange: (v: number) => void
): HTMLElement {
  const min = opts.min ?? 0;
  const max = opts.max ?? 1;
  const display = h('span', { class: 'range-value', text: formatRange(value, opts) });
  const stage = opts.describeValue
    ? h('div', { class: 'range-stage', text: opts.describeValue(value) })
    : null;

  const setFill = (el: HTMLInputElement, v: number) => {
    const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  };

  const input = h('input', {
    type: 'range',
    value: String(value),
    min,
    max,
    step: opts.step ?? 0.05,
    oninput: (e: Event) => {
      const el = e.target as HTMLInputElement;
      const v = Number(el.value);
      setFill(el, v);
      display.textContent = formatRange(v, opts);
      if (stage && opts.describeValue) stage.textContent = opts.describeValue(v);
      onChange(v);
    },
  }) as HTMLInputElement;
  setFill(input, value);

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    h('div', { class: 'label-row' }, h('label', { text: opts.label }), display),
    input,
    h(
      'div',
      { class: 'rangebounds' },
      h('span', { text: formatRange(min, opts) }),
      h('span', { text: formatRange(max, opts) })
    ),
    stage,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function formatRange(v: number, opts: FieldOpts): string {
  const pct = (opts.max ?? 1) <= 1;
  return pct ? `${Math.round(v * 100)} %` : `${v}${opts.unit ?? ''}`;
}

function describeInsulationLevel(effort: number): string {
  const pct = Math.round(effort * 100);
  if (pct === 0) return 'Aucun travaux d’isolation prévu';
  if (pct <= 15) return 'Isolation ciblée (combles perdus ou fenêtres)';
  if (pct <= 30) return 'Isolation des murs (ITE ou ITI ≈ −25 % de déperditions)';
  if (pct <= 45) return 'Bouquet de travaux (murs + toiture + planchers)';
  return 'Rénovation globale performante (jusqu’à −60 % de besoin)';
}

function selectField(
  value: string,
  options: { value: string; label: string }[],
  opts: FieldOpts,
  onChange: (v: string) => void,
  extraHelp?: { button: HTMLElement; popover: HTMLElement }
): HTMLElement {
  const select = h(
    'select',
    { onchange: (e: Event) => onChange((e.target as HTMLSelectElement).value) },
    ...options.map((o) => {
      const opt = h('option', { value: o.value, text: o.label });
      if (o.value === value) opt.setAttribute('selected', '');
      return opt;
    })
  );

  const labelEl = extraHelp
    ? h('div', { class: 'label-with-help' }, h('label', { text: opts.label }), extraHelp.button)
    : h('label', { text: opts.label });

  return h(
    'div',
    { class: `field${opts.spanFull ? ' span-full' : ''}` },
    labelEl,
    extraHelp ? extraHelp.popover : null,
    select,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function checkboxField(
  value: boolean,
  label: string,
  onChange: (v: boolean) => void,
  hint?: string,
  spanFull = false
): HTMLElement {
  const id = `chk-${Math.random().toString(36).slice(2, 9)}`;
  const input = h('input', {
    type: 'checkbox',
    id,
    onchange: (e: Event) => onChange((e.target as HTMLInputElement).checked),
  });
  if (value) input.setAttribute('checked', '');
  return h(
    'div',
    { class: `field checkbox${spanFull ? ' span-full' : ''}` },
    input,
    h(
      'div',
      { class: 'checkbox-text' },
      h('label', { for: id, text: label }),
      hint ? h('span', { class: 'hint', text: hint }) : null
    )
  );
}

/**
 * Bulle d'aide interactive « ? » détaillant les 4 tranches officielles MaPrimeRénov' 2026
 * (Revenu fiscal de référence — Hors Île-de-France et Île-de-France, source France Rénov' / Anah).
 */
function buildMaPrimeRenovHelp(): { button: HTMLElement; popover: HTMLElement } {
  let zone: 'horsIdf' | 'idf' = 'horsIdf';

  const tableHost = h('div', { class: 'table-wrap' });
  const renderTable = () => {
    const rows = MAPRIMERENOV_BRACKETS_2026[zone];
    const tbl = h(
      'table',
      { class: 'mpr-table' },
      h(
        'thead',
        {},
        h(
          'tr',
          {},
          h('th', { text: 'Foyer' }),
          h('th', {}, h('span', { class: 'dot-color dot-bleu' }), 'Bleu'),
          h('th', {}, h('span', { class: 'dot-color dot-jaune' }), 'Jaune'),
          h('th', {}, h('span', { class: 'dot-color dot-violet' }), 'Violet'),
          h('th', {}, h('span', { class: 'dot-color dot-rose' }), 'Rose')
        )
      ),
      h(
        'tbody',
        {},
        ...rows.map((r) =>
          h(
            'tr',
            {},
            h('td', { text: r.personsLabel }),
            h('td', { text: r.bleu }),
            h('td', { text: r.jaune }),
            h('td', { text: r.violet }),
            h('td', { text: r.rose })
          )
        )
      )
    );
    tableHost.replaceChildren(tbl);
  };

  const tabHorsIdf = h('button', {
    type: 'button',
    class: 'help-tab is-active',
    text: 'Hors Île-de-France',
  });
  const tabIdf = h('button', {
    type: 'button',
    class: 'help-tab',
    text: 'Île-de-France',
  });

  tabHorsIdf.addEventListener('click', () => {
    zone = 'horsIdf';
    tabHorsIdf.classList.add('is-active');
    tabIdf.classList.remove('is-active');
    renderTable();
  });
  tabIdf.addEventListener('click', () => {
    zone = 'idf';
    tabIdf.classList.add('is-active');
    tabHorsIdf.classList.remove('is-active');
    renderTable();
  });

  renderTable();

  const popoverId = 'mpr-help-popover';
  const btn = h('button', {
    type: 'button',
    class: 'help-btn',
    id: 'mpr-help-btn',
    'aria-expanded': 'false',
    'aria-controls': popoverId,
    'aria-label': 'Afficher les tranches de revenus MaPrimeRénov’ 2026',
    title: 'Voir les plafonds de revenus MaPrimeRénov’ 2026',
    text: '?',
  });

  const closeBtn = h('button', {
    type: 'button',
    class: 'help-close',
    'aria-label': 'Fermer les tranches de revenus',
    text: '×',
  });

  const popover = h(
    'div',
    { class: 'help-popover', id: popoverId, role: 'region', 'aria-label': 'Barème MaPrimeRénov’ 2026' },
    h(
      'div',
      { class: 'help-popover-head' },
      h('p', {
        class: 'help-popover-title',
        text: 'Plafonds de revenu fiscal de référence (barème 2026)',
      }),
      closeBtn
    ),
    h('div', { class: 'help-tabs' }, tabHorsIdf, tabIdf),
    tableHost,
    h(
      'p',
      { class: 'help-source' },
      'Bleu = très modestes · Jaune = modestes · Violet = intermédiaires · Rose = supérieurs. Source officielle : ',
      h('a', {
        href: 'https://france-renov.gouv.fr/bareme',
        target: '_blank',
        rel: 'noopener',
        text: 'France Rénov’ / Anah',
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

function callout(
  icon: string,
  title: string,
  bodyNodes: (Node | string)[],
  variant: '' | 'sage' | 'warn' = '',
  extraClass = ''
): HTMLElement {
  return h(
    'div',
    { class: `callout ${variant} ${extraClass}`.trim() },
    h('span', { class: 'callout-icon', 'aria-hidden': 'true', text: icon }),
    h('div', { class: 'callout-body' }, h('p', { class: 'callout-title', text: title }), ...bodyNodes)
  );
}

function refresh(): void {
  results = simulate(state);
  for (const category of results.categories) {
    const slot = resultSlots.get(category.category);
    if (slot) renderCategoryResult(slot, category);
  }
  renderSummary();
}

function metric(label: string, value: string, cls = ''): HTMLElement {
  return h(
    'div',
    { class: 'metric' },
    h('div', { class: `value ${cls}`.trim(), text: value }),
    h('div', { class: 'label', text: label })
  );
}

function renderCategoryResult(slot: HTMLElement, r: CategoryResult): void {
  slot.replaceChildren();
  slot.append(h('h3', { class: 'results-title', text: 'Résultats estimés' }));
  const co2Delta = r.projectedCo2Kg - r.currentCo2Kg;
  const grid = h('div', { class: 'grid' });
  grid.append(
    metric('Émissions actuelles', `${formatKg(r.currentCo2Kg)}/an`),
    metric(
      'Émissions projetées',
      `${formatKg(r.projectedCo2Kg)}/an`,
      co2Delta < 0 ? 'delta-good' : co2Delta > 0 ? 'delta-bad' : ''
    ),
    metric(
      'Émissions évitées',
      `${co2Delta <= 0 ? '' : '−'}${formatKg(Math.abs(co2Delta))}/an`,
      co2Delta < 0 ? 'delta-good' : co2Delta > 0 ? 'delta-bad' : ''
    )
  );
  if (r.currentCostEur > 0 || r.projectedCostEur > 0) {
    grid.append(
      metric('Coût actuel', `${formatEur(r.currentCostEur)}/an`),
      metric('Coût projeté', `${formatEur(r.projectedCostEur)}/an`),
      metric(
        'Économie annuelle',
        formatEur(r.annualSavingsEur),
        r.annualSavingsEur > 0 ? 'delta-good' : r.annualSavingsEur < 0 ? 'delta-bad' : ''
      )
    );
  }
  if (r.investmentEur > 0) {
    grid.append(
      metric('Investissement', formatEur(r.investmentEur)),
      metric('Aides mobilisables', formatEur(r.aidsEur)),
      metric(
        'Retour sur investissement',
        r.paybackYears != null
          ? `${r.paybackYears.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ans`
          : 'non atteint'
      )
    );
  }
  slot.append(grid);

  const chart = h('div', { class: 'chart' });
  chart.append(renderCo2Chart([r]), chartLegend());
  slot.append(chart);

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
  slot.append(
    h(
      'details',
      { class: 'traces' },
      h('summary', { text: 'Détail des calculs et sources' }),
      h('div', { class: 'table-wrap' }, table)
    )
  );
}

function formatTonnesLarge(tonnes: number): string {
  const abs = Math.abs(tonnes);
  if (abs >= 1_000_000) {
    return `${(tonnes / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} MtCO₂e`;
  }
  if (abs >= 1_000) {
    return `${(tonnes / 1_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ktCO₂e`;
  }
  return `${tonnes.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} tCO₂e`;
}

function renderCollectivePerspective(avoidedKg: number): HTMLElement {
  const card = h('div', { class: 'collective-card', id: 'collective-perspective' });
  const persons = Math.max(1, state.alimentation.persons);
  const projectedPerPersonKg = results.totalProjectedCo2Kg / persons;
  const currentPerPersonKg = results.totalCurrentCo2Kg / persons;
  const targetKg = CLIMATE_BENCHMARKS.parisTargetKgPerPerson;

  // Jauge de progression vers les 2 tCO2e/pers./an (périmètre simulé)
  const reductionPct =
    currentPerPersonKg > 0 ? Math.max(0, Math.min(100, (avoidedKg / results.totalCurrentCo2Kg) * 100)) : 0;
  const targetProgress =
    projectedPerPersonKg <= targetKg
      ? 100
      : Math.max(8, Math.min(95, (targetKg / projectedPerPersonKg) * 100));

  const gauge = h(
    'div',
    { class: 'paris-gauge' },
    h(
      'div',
      { class: 'paris-gauge-top' },
      h('strong', {
        text: `Cap Accord de Paris (~2 tCO₂e/pers./an d’ici 2050)`,
      }),
      h('span', {
        text:
          avoidedKg > 0
            ? `−${reductionPct.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} % sur votre périmètre simulé`
            : 'Ajustez un levier ci-dessus pour observer la baisse',
      })
    ),
    h(
      'div',
      { class: 'paris-gauge-track' },
      h('div', { class: 'paris-gauge-fill', style: `width: ${targetProgress}%` })
    ),
    h('p', {
      class: 'paris-gauge-note',
      text: `Périmètre simulé projeté : ${formatKg(results.totalProjectedCo2Kg)}/an${persons > 1 ? ` (soit ~${formatKg(projectedPerPersonKg)}/pers.)` : ''}, hors services publics (~1,4 tCO₂e/pers. en France).`,
    })
  );

  if (avoidedKg <= 0) {
    card.append(
      h(
        'div',
        { class: 'collective-head' },
        h(
          'div',
          {},
          h('h4', { text: '🌍 Et si nous étions des millions à faire le même pas ?' }),
          h('p', {
            class: 'collective-sub',
            text: 'Actionnez un ou deux leviers dans les sections ci-dessus (mobilité, isolation, alimentation ou seconde main) pour mesurer l’effet multiplicateur collectif de votre transition.',
          })
        )
      ),
      gauge,
      h(
        'div',
        { class: 'future-manifesto' },
        h('p', {}, 'Selon le ', h('strong', { text: 'GIEC (AR6, 2023)' }), ', chaque dixième de degré évité réduit concrètement la fréquence des canicules, des sécheresses et des pertes agricoles. Construire un monde vivable pour les générations futures ne repose pas sur la perfection individuelle, mais sur le basculement collectif de nos usages quotidiens.')
      )
    );
    return card;
  }

  const avoidedTonnes = avoidedKg / 1000;
  const arcticIceM2 = Math.round(avoidedTonnes * CLIMATE_BENCHMARKS.arcticIceM2PerTonneCo2);
  const parisNyFlights = avoidedKg / CLIMATE_BENCHMARKS.parisNewYorkFlightKg;
  const carKmAvoided = Math.round(avoidedKg / 0.218);

  const equivalents = h(
    'div',
    { class: 'equivalents-grid' },
    h(
      'div',
      { class: 'equiv-item' },
      h('div', { class: 'equiv-icon', text: '🧊' }),
      h('div', { class: 'equiv-val', text: `${arcticIceM2.toLocaleString('fr-FR')} m²/an` }),
      h('div', {
        class: 'equiv-label',
        text: 'de banquise arctique estivale préservés chaque année (Notz & Stroeve, Science 2016)',
      })
    ),
    h(
      'div',
      { class: 'equiv-item' },
      h('div', { class: 'equiv-icon', text: '🚗' }),
      h('div', { class: 'equiv-val', text: `${carKmAvoided.toLocaleString('fr-FR')} km/an` }),
      h('div', { class: 'equiv-label', text: 'équivalents en voiture essence retirés des routes chaque année' })
    ),
    h(
      'div',
      { class: 'equiv-item' },
      h('div', { class: 'equiv-icon', text: '✈️' }),
      h('div', {
        class: 'equiv-val',
        text: `${parisNyFlights.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} A/R`,
      }),
      h('div', { class: 'equiv-label', text: 'Paris–New York évités chaque année par votre scénario' })
    )
  );

  // Effet d'échelle collectif
  const avoidedPerPersonTonnes = avoidedTonnes / persons;
  const collectiveAnnualTonnes = avoidedPerPersonTonnes * selectedCollectiveScale;
  const collectiveTenYearsTonnes = collectiveAnnualTonnes * 10;
  const franceSharePct = (collectiveAnnualTonnes / CLIMATE_BENCHMARKS.franceAnnualEmissionsTonnes) * 100;
  const carsOffRoad = Math.round((collectiveAnnualTonnes * 1000) / CLIMATE_BENCHMARKS.avgCarAnnualKg);

  const scalePills = h(
    'div',
    { class: 'scale-pills', role: 'group', 'aria-label': 'Échelle de projection collective' },
    ...COLLECTIVE_SCALES.map((s) =>
      h('button', {
        type: 'button',
        class: `scale-pill${selectedCollectiveScale === s.count ? ' is-active' : ''}`,
        text: s.label,
        onclick: () => {
          selectedCollectiveScale = s.count;
          renderSummary();
        },
      })
    )
  );

  const selectedPhrase =
    COLLECTIVE_SCALES.find((s) => s.count === selectedCollectiveScale)?.phrase ??
    `${selectedCollectiveScale.toLocaleString('fr-FR')} personnes faisaient`;

  const collectiveMetrics = h(
    'div',
    { class: 'collective-metrics' },
    h(
      'div',
      { class: 'collective-metric' },
      h('div', { class: 'value', text: `${formatTonnesLarge(collectiveAnnualTonnes)}/an` }),
      h('div', {
        class: 'label',
        text: `évitées chaque année si ${selectedPhrase} ce même effort`,
      })
    ),
    h(
      'div',
      { class: 'collective-metric' },
      h('div', {
        class: 'value',
        text:
          franceSharePct >= 0.1
            ? `${franceSharePct.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`
            : '< 0,1 %',
      }),
      h('div', {
        class: 'label',
        text: 'des émissions territoriales annuelles de la France (359 MtCO₂e, Citepa 2026)',
      })
    ),
    h(
      'div',
      { class: 'collective-metric' },
      h('div', {
        class: 'value',
        text:
          carsOffRoad >= 1_000_000
            ? `${(carsOffRoad / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M`
            : carsOffRoad.toLocaleString('fr-FR'),
      }),
      h('div', {
        class: 'label',
        text: `voitures thermiques en moins — et ${formatTonnesLarge(collectiveTenYearsTonnes)} évitées en 10 ans`,
      })
    )
  );

  const manifesto = h(
    'div',
    { class: 'future-manifesto' },
    h(
      'p',
      {},
      h('strong', { text: 'Donner un sens à ces chiffres : ' }),
      `seul, ${formatKg(avoidedKg)} évités par an peut sembler modeste face aux 38,1 milliards de tonnes de CO₂ fossile émises dans le monde en 2025. Pourtant, le changement climatique fonctionne par addition : chaque tonne non émise est définitivement soustraite au réchauffement futur, et chaque dixième de degré évité protège des millions de personnes contre les canicules extrêmes, les tensions sur l’eau et l’effondrement du vivant (GIEC AR6).`
    ),
    h(
      'p',
      {},
      `Plus encore, agir aujourd’hui transforme la norme collective : nos choix orientent la demande, rendent les alternatives bas-carbone accessibles à tous et légitiment des politiques publiques ambitieuses. `,
      results.totalAnnualSavingsEur > 0
        ? `Votre scénario montre aussi qu’on ne choisit pas la sobriété contre sa qualité de vie : il libère environ ${formatEur(results.totalAnnualSavingsEur)}/an d’économies récurrentes tout en préparant un monde plus sain, plus sobre et vivable pour les générations futures.`
        : `Choisir cette trajectoire dès maintenant, c’est décider de transformer notre quotidien par choix plutôt que de subir demain des crises bien plus coûteuses — pour laisser un monde habitable à ceux qui viennent après nous.`
    )
  );

  card.append(
    h(
      'div',
      { class: 'collective-head' },
      h(
        'div',
        {},
        h('h4', { text: '🌍 Effet d’échelle : votre effort multiplié pour demain' }),
        h('p', {
          class: 'collective-sub',
          text: `Votre simulation évite ${formatKg(avoidedKg)}/an${persons > 1 ? ` (${formatKg(avoidedKg / persons)}/pers.)` : ''}. Voici ce que cela représente concrètement — pour vous et si nous sommes nombreux à agir.`,
        })
      )
    ),
    gauge,
    equivalents,
    h(
      'div',
      { class: 'scale-picker' },
      h('p', { class: 'scale-label', text: 'Projetez votre effort à l’échelle collective :' }),
      scalePills
    ),
    collectiveMetrics,
    manifesto
  );

  return card;
}

function renderSummary(): void {
  summarySlot.replaceChildren();
  const avoided = results.totalCurrentCo2Kg - results.totalProjectedCo2Kg;
  const grid = h('div', { class: 'grid' });
  grid.append(
    metric('Empreinte actuelle (périmètre simulé)', `${formatKg(results.totalCurrentCo2Kg)}/an`),
    metric('Empreinte projetée', `${formatKg(results.totalProjectedCo2Kg)}/an`, avoided > 0 ? 'delta-good' : ''),
    metric('Émissions évitées', `${formatKg(avoided)}/an`, avoided > 0 ? 'delta-good' : avoided < 0 ? 'delta-bad' : ''),
    metric('Investissement total', formatEur(results.totalInvestmentEur)),
    metric('Aides totales', formatEur(results.totalAidsEur)),
    metric(
      'Économies annuelles',
      formatEur(results.totalAnnualSavingsEur),
      results.totalAnnualSavingsEur > 0 ? 'delta-good' : results.totalAnnualSavingsEur < 0 ? 'delta-bad' : ''
    )
  );
  summarySlot.append(grid);

  const chart = h('div', { class: 'chart' });
  chart.append(renderCo2Chart(results.categories), chartLegend());
  summarySlot.append(chart);

  summarySlot.append(renderCollectivePerspective(avoided));
}

function fieldgroup(
  title: string,
  tag: string,
  fields: HTMLElement,
  variant: 'current' | 'effort'
): HTMLElement {
  const titleId = `fg-${Math.random().toString(36).slice(2, 9)}`;
  return h(
    'div',
    {
      class: `fieldgroup${variant === 'effort' ? ' effort' : ''}`,
      role: 'group',
      'aria-labelledby': titleId,
    },
    h(
      'div',
      { class: 'fieldgroup-header' },
      h('h3', { class: 'fieldgroup-title', id: titleId }, h('span', { class: 'fieldgroup-dot' }), title),
      h('span', { class: 'fieldgroup-tag', text: tag })
    ),
    fields
  );
}

function categorySection(
  key: string,
  id: string,
  title: string,
  intro: string,
  currentFields: HTMLElement,
  effortFields: HTMLElement,
  extraInfo?: HTMLElement
): HTMLElement {
  const slot = h('div', { class: 'results', 'data-result-for': key });
  resultSlots.set(key, slot);
  return h(
    'section',
    { class: 'category', id },
    h('h2', {}, h('span', { class: 'section-icon', 'aria-hidden': 'true', text: sectionIcon(key) }), title),
    h('p', { class: 'section-intro', text: intro }),
    extraInfo ?? null,
    fieldgroup('Votre situation actuelle', 'Point de départ', currentFields, 'current'),
    fieldgroup('Situation projetée de transition', 'Vos leviers d’action', effortFields, 'effort'),
    slot
  );
}

function sectionIcon(key: string): string {
  return { Transport: '🚗', Logement: '🏠', Alimentation: '🍽️', Consommation: '🛍️' }[key] ?? '';
}

/**
 * Rendu sûr (DOM uniquement, sans innerHTML) d'une réponse markdown légère
 * renvoyée par le backend IA.
 */
function renderFormattedExplanation(
  container: HTMLElement,
  text: string,
  newsSources: ExplainNewsSource[]
): void {
  container.replaceChildren();
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.every((l) => /^[-*•]\s+/.test(l));
    if (isList) {
      const ul = h('ul');
      for (const line of lines) {
        const li = h('li');
        appendInlineMarkdown(li, line.replace(/^[-*•]\s+/, ''));
        ul.append(li);
      }
      container.append(ul);
      continue;
    }

    if (lines.length === 1 && (/^#{1,4}\s+/.test(lines[0]) || /^\*\*[^*]+\*\*$/.test(lines[0]))) {
      const heading = lines[0].replace(/^#{1,4}\s+/, '').replace(/^\*\*|\*\*$/g, '');
      container.append(h('h4', { text: heading }));
      continue;
    }

    for (const line of lines) {
      if (/^#{1,4}\s+/.test(line)) {
        container.append(h('h4', { text: line.replace(/^#{1,4}\s+/, '') }));
      } else {
        const p = h('p');
        appendInlineMarkdown(p, line);
        container.append(p);
      }
    }
  }

  if (newsSources.length > 0) {
    const newsBox = h(
      'div',
      { class: 'explain-news-box' },
      h('strong', { text: 'Repères d’actualité écologie & énergie consultés côté serveur :' }),
      h(
        'ul',
        {},
        ...newsSources.slice(0, 6).map((item) =>
          h(
            'li',
            {},
            h('strong', { text: `${item.source} : ` }),
            item.link
              ? h('a', { href: item.link, target: '_blank', rel: 'noopener', text: item.title })
              : item.title
          )
        )
      )
    );
    container.append(newsBox);
  }

  container.append(
    h('p', {
      class: 'explain-disclaimer',
      text: 'Analyse générée par IA à partir des chiffres calculés par le moteur déterministe, de la littérature scientifique intégrée et de l’actualité écologique/énergétique. Les chiffres restent ceux du moteur ; vérifiez-les dans le détail des calculs.',
    })
  );
}

function appendInlineMarkdown(parent: HTMLElement, text: string): void {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      parent.append(h('strong', { text: part.slice(2, -2) }));
    } else {
      parent.append(document.createTextNode(part));
    }
  }
}

function renderSourcesList(): void {
  const filtered =
    selectedSourceTheme === 'all'
      ? SOURCES
      : SOURCES.filter((s) => s.theme === selectedSourceTheme);

  sourcesListSlot.replaceChildren(
    ...filtered.map((s) =>
      h(
        'li',
        {},
        h(
          'div',
          { class: 'source-head' },
          h('span', {
            class: `badge ${s.reliability}`,
            text: s.reliability === 'sourced' ? 'sourcé' : 'indicatif',
          }),
          h('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.label })
        ),
        s.note ? h('div', { class: 'hint', text: s.note }) : null
      )
    )
  );
}

function setupActiveNavHighlight(navEl: HTMLElement): void {
  if (typeof IntersectionObserver === 'undefined') return;
  const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>('.toc-links a[href^="#"]'));
  const byId = new Map(links.map((a) => [a.getAttribute('href')!.slice(1), a]));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const active = byId.get(entry.target.id);
        if (!active) continue;
        links.forEach((l) => l.classList.toggle('is-active', l === active));
      }
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
  );

  for (const id of byId.keys()) {
    const sec = document.getElementById(id);
    if (sec) observer.observe(sec);
  }
}

function buildPage(): void {
  resultSlots.clear();
  const app = document.getElementById('app')!;

  const heroArt = h('div', { class: 'hero-art', 'aria-hidden': 'true' });
  heroArt.innerHTML = `
    <svg viewBox="0 0 360 220" role="img" aria-label="Illustration minimaliste : maison sobre, nature et mobilité douce">
      <rect x="0" y="0" width="360" height="220" rx="12" fill="#fbfbfa"/>
      <circle cx="290" cy="52" r="24" fill="#f7e2a8"/>
      <path d="M0 176 Q 110 144 215 168 T 360 162 L 360 220 L 0 220 Z" fill="#e6f2ea"/>
      <path d="M0 192 Q 160 172 360 190 L 360 220 L 0 220 Z" fill="#d3e8db"/>
      <g stroke="#37352f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
        <rect x="54" y="106" width="96" height="68" rx="3" fill="#ffffff"/>
        <polygon points="44,106 102,62 160,106" fill="#eef6f1"/>
        <rect x="76" y="136" width="22" height="38" rx="2" fill="#1f6e4a"/>
        <rect x="112" y="124" width="22" height="20" rx="2" fill="#e6f2ea"/>
        <rect x="74" y="76" width="32" height="16" rx="2" transform="skewX(-16)" fill="#1f6e4a" opacity="0.82"/>
      </g>
      <g stroke="#37352f" stroke-width="2" stroke-linecap="round">
        <line x1="205" y1="176" x2="205" y2="140"/>
        <circle cx="205" cy="126" r="22" fill="#cde5d6"/>
        <circle cx="192" cy="136" r="14" fill="#dfeee5"/>
      </g>
      <g stroke="#1f6e4a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="262" cy="176" r="14"/>
        <circle cx="308" cy="176" r="14"/>
        <path d="M262 176 L279 148 L298 176 M279 148 L308 176 M274 142 L288 142"/>
      </g>
    </svg>`;

  const header = h(
    'header',
    { class: 'hero' },
    h(
      'div',
      { class: 'wrap hero-grid' },
      h(
        'div',
        { class: 'hero-text' },
        h('div', { class: 'hero-page-icon', 'aria-hidden': 'true', text: '🌱' }),
        h('p', { class: 'hero-kicker', text: 'Simulateur ouvert & sourcé' }),
        h('h1', { text: 'Le coût de la transition' }),
        h('p', {
          class: 'hero-baseline',
          text: 'Estimez concrètement ce que coûte votre transition énergétique — et ce qu’elle vous fait économiser. Ajustez vos leviers pour visualiser vos émissions évitées, vos aides, votre budget et l’impact collectif.',
        }),
        h(
          'div',
          { class: 'hero-meta' },
          h('span', { text: '⚙️ 100 % dans votre navigateur' }),
          h('span', { text: '🔬 Sourcé (GIEC, ADEME, Nature Food…)' }),
          h('span', { text: '🔓 Sans compte, zéro suivi' })
        ),
        h(
          'div',
          { class: 'hero-cta' },
          h('a', { class: 'button', href: '#transport', text: 'Commencer la simulation →' }),
          h('a', { class: 'button ghost', href: '#methodo', text: 'Comment ça marche ?' })
        )
      ),
      heroArt
    )
  );

  const methodo = h(
    'section',
    { class: 'category methodo', id: 'methodo' },
    h('h2', {}, h('span', { class: 'section-icon', 'aria-hidden': 'true', text: '🧭' }), 'Comment ça marche ?'),
    h(
      'div',
      { class: 'steps' },
      stepCard(1, 'Décrivez votre point de départ', 'Kilomètres parcourus, chauffage, surface, budget alimentaire et renouvellement de vos équipements.'),
      stepCard(2, 'Testez votre transition', 'Vélo, voiture électrique, isolation, pompe à chaleur, alimentation végétalisée, seconde main…'),
      stepCard(3, 'Lisez des chiffres auditables', 'Émissions évitées, budget, aides et effet d’échelle collectif. Chaque calcul expose sa formule et ses sources.')
    ),
    h('p', {
      class: 'hint',
      text: 'Le moteur de calcul est déterministe : à mêmes entrées, mêmes résultats, toujours. Il tourne entièrement dans votre navigateur (inspiration Publicodes / Nos Gestes Climat). L’analyse IA optionnelle commente vos résultats déjà calculés à la lumière de la littérature scientifique et de l’actualité.',
    })
  );

  const nav = h(
    'nav',
    { class: 'toc', 'aria-label': 'Navigation des catégories' },
    h(
      'div',
      { class: 'wrap' },
      h(
        'div',
        { class: 'toc-links' },
        h('a', { href: '#transport', text: 'Transport' }),
        h('a', { href: '#logement', text: 'Logement' }),
        h('a', { href: '#alimentation', text: 'Alimentation' }),
        h('a', { href: '#consommation', text: 'Biens durables' }),
        h('a', { href: '#synthese', text: 'Synthèse' }),
        h('a', { href: '#sources', text: 'Sources' })
      ),
      h('button', {
        type: 'button',
        class: 'linkbutton',
        text: '↺ Réinitialiser',
        onclick: () => {
          state = defaultState();
          selectedCollectiveScale = 1_000_000;
          selectedSourceTheme = 'all';
          buildPage();
        },
      })
    )
  );

  // ---------- 1. TRANSPORT ----------
  const t = state.transport;
  const transportSection = categorySection(
    'Transport',
    'transport',
    'Transport',
    'Facteurs d’émission sur l’ensemble du cycle de vie (ADEME Base Empreinte® & ICCT 2025), coûts d’usage et reports modaux vers le vélo et les transports en commun.',
    h(
      'div',
      { class: 'fields' },
      checkboxField(t.hasCar, 'Je possède une voiture', (v) => {
        t.hasCar = v;
        refresh();
      }, undefined, true),
      selectField(
        t.carEnergy,
        [
          { value: 'essence', label: 'Essence' },
          { value: 'diesel', label: 'Diesel' },
          { value: 'hybride', label: 'Hybride' },
          { value: 'electrique', label: 'Électrique' },
        ],
        { label: 'Motorisation actuelle' },
        (v) => {
          t.carEnergy = v as typeof t.carEnergy;
          refresh();
        }
      ),
      selectField(
        t.carSize,
        [
          { value: 'citadine', label: 'Citadine (×0,85)' },
          { value: 'berline', label: 'Berline (×1,12)' },
          { value: 'suv', label: 'SUV (×1,45)' },
        ],
        { label: 'Gabarit du véhicule' },
        (v) => {
          t.carSize = v as typeof t.carSize;
          refresh();
        }
      ),
      numberField(
        t.kmPerYear,
        { label: 'Distance parcourue par an', min: 0, unit: 'km/an', spanFull: true },
        (v) => {
          t.kmPerYear = v ?? 0;
          refresh();
        }
      )
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(
        t.bikeShare,
        { label: 'Part des trajets reportée au vélo / à la marche', spanFull: true },
        (v) => {
          t.bikeShare = v;
          refresh();
        }
      ),
      rangeField(
        t.transitShare,
        {
          label: 'Part des trajets reportée aux transports en commun',
          hint: 'Comptabilisés en bus urbain (ordre de grandeur prudent ; train/métro sont encore plus bas).',
          spanFull: true,
        },
        (v) => {
          t.transitShare = v;
          refresh();
        }
      ),
      checkboxField(
        t.switchToEv,
        'Je remplace ma thermique par un véhicule électrique',
        (v) => {
          t.switchToEv = v;
          refresh();
        },
        'Cycle de vie : −50 % à −73 % de CO₂ en Europe (ADEME / ICCT 2025).',
        true
      ),
      numberField(t.evPriceEur, { label: 'Prix d’achat du VE', min: 0, unit: '€' }, (v) => {
        t.evPriceEur = v ?? 0;
        refresh();
      }),
      numberField(
        t.evAidEur,
        { label: 'Aides à l’achat du VE', min: 0, unit: '€', hint: 'Bonus, prime… voir service-public.fr' },
        (v) => {
          t.evAidEur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        t.transitPassEurPerMonth,
        { label: 'Abonnement transports en commun', min: 0, unit: '€/mois' },
        (v) => {
          t.transitPassEurPerMonth = v ?? 0;
          refresh();
        }
      ),
      numberField(
        t.bikeEquipmentEur,
        { label: 'Équipement vélo', min: 0, unit: '€', hint: 'Achat + entretien initial' },
        (v) => {
          t.bikeEquipmentEur = v ?? 0;
          refresh();
        }
      )
    )
  );

  // ---------- 2. LOGEMENT & CHAUFFAGE ----------
  const l = state.logement;
  const mprHelp = buildMaPrimeRenovHelp();
  const logementSection = categorySection(
    'Logement',
    'logement',
    'Logement & chauffage',
    'Besoin de chauffage saisi ou estimé (surface × classe DPE), travaux d’isolation, pompe à chaleur (SCOP 3,5) et aides MaPrimeRénov’ 2026.',
    h(
      'div',
      { class: 'fields' },
      numberField(l.surfaceM2, { label: 'Surface habitable', min: 1, unit: 'm²' }, (v) => {
        l.surfaceM2 = v ?? 1;
        refresh();
      }),
      selectField(
        l.heatingEnergy,
        [
          { value: 'gaz', label: 'Gaz naturel' },
          { value: 'fioul', label: 'Fioul' },
          { value: 'electricite', label: 'Électricité (radiateurs)' },
          { value: 'bois', label: 'Bois' },
        ],
        { label: 'Énergie de chauffage actuelle' },
        (v) => {
          l.heatingEnergy = v as typeof l.heatingEnergy;
          refresh();
        }
      ),
      numberField(
        l.annualHeatingKwh,
        {
          label: 'Consommation de chauffage connue',
          hint: 'Laissez vide pour estimer via la classe DPE',
          min: 0,
          unit: 'kWh/an',
        },
        (v) => {
          l.annualHeatingKwh = v;
          refresh();
        }
      ),
      selectField(
        l.dpeClass,
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => ({ value: c, label: `DPE ${c}` })),
        { label: 'Classe DPE (si consommation inconnue)' },
        (v) => {
          l.dpeClass = v as typeof l.dpeClass;
          refresh();
        }
      ),
      selectField(
        l.incomeProfile,
        [
          { value: 'tres_modeste', label: 'Revenus très modestes (profil bleu)' },
          { value: 'modeste', label: 'Revenus modestes (profil jaune)' },
          { value: 'intermediaire', label: 'Revenus intermédiaires (profil violet)' },
          { value: 'superieur', label: 'Revenus supérieurs (profil rose)' },
        ],
        {
          label: 'Profil de revenus MaPrimeRénov’',
          hint: 'Cliquez sur « ? » pour consulter les plafonds officiels 2026 par taille de foyer.',
          spanFull: true,
        },
        (v) => {
          l.incomeProfile = v as typeof l.incomeProfile;
          refresh();
        },
        mprHelp
      )
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(
        l.insulationEffort,
        {
          label: 'Ampleur des travaux d’isolation (baisse du chauffage)',
          min: 0,
          max: 0.6,
          step: 0.05,
          spanFull: true,
          describeValue: describeInsulationLevel,
          hint: 'Part de vos besoins annuels de chauffage supprimée grâce aux travaux d’isolation (plus le pourcentage est élevé, moins votre logement perd de chaleur).',
        },
        (v) => {
          l.insulationEffort = v;
          refresh();
        }
      ),
      numberField(
        l.wallAreaM2,
        { label: 'Surface de murs à isoler', hint: 'Vide = 0,8 × surface habitable', min: 0, unit: 'm²' },
        (v) => {
          l.wallAreaM2 = v;
          refresh();
        }
      ),
      numberField(
        l.insulationCostPerM2Eur,
        { label: 'Coût de l’isolation', min: 0, unit: '€/m²', hint: 'ITE : 120–270 €/m²' },
        (v) => {
          l.insulationCostPerM2Eur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        l.insulationAidPerM2Eur,
        { label: 'Aide à l’isolation', min: 0, unit: '€/m²', hint: 'MaPrimeRénov’ + CEE, selon profil' },
        (v) => {
          l.insulationAidPerM2Eur = v ?? 0;
          refresh();
        }
      ),
      checkboxField(
        l.installHeatPump,
        'J’installe une pompe à chaleur air/eau',
        (v) => {
          l.installHeatPump = v;
          refresh();
        },
        'Divise par ~3,5 l’énergie consommée (SCOP 3,5) sur une électricité française décarbonée (RTE 2025).',
        true
      ),
      numberField(
        l.heatPumpCostEur,
        { label: 'Coût d’installation de la PAC', min: 0, unit: '€', hint: 'Fourchette : 11 000–18 000 €' },
        (v) => {
          l.heatPumpCostEur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        l.heatPumpAidEur,
        { label: 'Aide PAC personnalisée', hint: '0 = barème MaPrimeRénov’ selon votre profil', min: 0, unit: '€' },
        (v) => {
          l.heatPumpAidEur = v ?? 0;
          refresh();
        }
      )
    )
  );

  // ---------- 3. ALIMENTATION ----------
  const a = state.alimentation;
  const alimentationInfo = callout(
    '🌿',
    'Repères clés : régimes alimentaires, budget et circuits courts',
    [
      h(
        'p',
        {},
        h('strong', { text: 'Pourquoi le régime végétalien est nettement plus sobre que le végétarien : ' }),
        'un régime végétarien supprime viande et poisson (−53 % selon Carbone 4), mais conserve le fromage et les produits laitiers (~24 kgCO₂e/kg pour le fromage, issus des ruminants). En retirant aussi laitages et œufs, le régime végétalien descend autour de −67 % vs moyenne française (~−30 à −41 % sous le végétarien ; Scarborough et al., ',
        h('em', { text: 'Nature Food' }),
        ' 2023).'
      ),
      h(
        'p',
        {},
        h('strong', { text: 'Qu’est-ce qu’un circuit court ? ' }),
        'Un achat avec zéro ou un seul intermédiaire entre le producteur et vous, idéalement de saison (hors serres chauffées et fret aérien). Exemples concrets :'
      ),
      h(
        'ul',
        { class: 'callout-list' },
        h('li', {}, h('strong', { text: 'AMAP' }), ' : panier hebdomadaire de légumes, fruits ou œufs directement auprès d’un maraîcher local ;'),
        h('li', {}, h('strong', { text: 'Marchés de producteurs & vente à la ferme' }), ' : achat direct sans intermédiaire logistique ;'),
        h('li', {}, h('strong', { text: 'Magasins de producteurs & coopératives locales' }), ' (épiceries paysannes, groupements type La Ruche qui dit Oui ! ou Cagette.net) ;'),
        h('li', {}, h('strong', { text: 'Cueillette à la ferme & produits bruts de saison' }), ' (légumineuses, céréales, fruits locaux).')
      ),
      h(
        'p',
        {},
        'Côté budget, végétaliser son assiette avec des produits bruts réduit la facture alimentaire de −10 % à −25 % (Springmann et al., ',
        h('em', { text: 'The Lancet Planetary Health' }),
        ' 2021), ce qui compense largement un éventuel léger surcoût (+5 % indicatif) des circuits courts.'
      ),
    ],
    'sage'
  );

  const alimentationSection = categorySection(
    'Alimentation',
    'alimentation',
    'Alimentation',
    'Référence moyenne française : 2,1 tCO₂e/an/pers. (Nos Gestes Climat / ADEME) et ~310 €/mois/pers. (INSEE 2025). Empreinte carbone et budget sont modélisés conjointement.',
    h(
      'div',
      { class: 'fields' },
      numberField(a.persons, { label: 'Nombre de personnes au foyer', min: 1, step: 1 }, (v) => {
        a.persons = Math.max(1, Math.round(v ?? 1));
        refresh();
      }),
      numberField(
        a.monthlyBudgetEurPerPerson ?? FOOD_BASELINE_MONTHLY_EUR,
        {
          label: 'Budget alimentaire actuel',
          min: 0,
          step: 10,
          unit: '€/mois/pers.',
          hint: 'Moyenne France à domicile : ~310 €/mois/pers. (INSEE 2025)',
        },
        (v) => {
          a.monthlyBudgetEurPerPerson = Math.max(0, v ?? 0);
          refresh();
        }
      ),
      selectField(
        a.currentDiet ?? 'carne_moyen',
        [
          { value: 'tres_carne', label: 'Très carné (+35 % vs moyenne)' },
          { value: 'carne_moyen', label: 'Carné moyen (référence — 2,1 t/an)' },
          { value: 'flexitarien', label: 'Flexitarien (−25 %)' },
          { value: 'vegetarien', label: 'Végétarien (−53 %)' },
          { value: 'vegetalien', label: 'Végétalien / Végan (−67 %)' },
        ],
        { label: 'Régime alimentaire actuel', spanFull: true },
        (v) => {
          a.currentDiet = v as typeof a.diet;
          refresh();
        }
      )
    ),
    h(
      'div',
      { class: 'fields' },
      selectField(
        a.diet,
        [
          { value: 'tres_carne', label: 'Très carné (+35 % CO₂ · +15 % budget)' },
          { value: 'carne_moyen', label: 'Carné moyen (référence)' },
          { value: 'flexitarien', label: 'Flexitarien (−25 % CO₂ · −10 % budget)' },
          { value: 'vegetarien', label: 'Végétarien (−53 % CO₂ · −18 % budget)' },
          { value: 'vegetalien', label: 'Végétalien / Végan (−67 % CO₂ · −25 % budget)' },
        ],
        { label: 'Régime alimentaire visé', spanFull: true },
        (v) => {
          a.diet = v as typeof a.diet;
          refresh();
        }
      ),
      checkboxField(
        a.localFood,
        'Je privilégie les circuits courts de saison (−170 kgCO₂e/an/pers., Carbone 4)',
        (v) => {
          a.localFood = v;
          refresh();
        },
        'AMAP, marchés de producteurs, vente directe à la ferme (+5 % indicatif sur le panier, compensé par la baisse de viande).',
        true
      )
    ),
    alimentationInfo
  );

  // ---------- 4. CONSOMMATION (BIENS DURABLES) ----------
  const c = state.consommation;
  const consommationInfo = callout(
    '📦',
    'Que recouvre la catégorie « biens durables » ?',
    [
      h(
        'p',
        {},
        'Les ',
        h('strong', { text: 'biens durables' }),
        ' désignent les objets conçus pour être utilisés plusieurs années : appareils numériques (smartphones, ordinateurs portables, tablettes, écrans), électroménager (lave-linge, réfrigérateur…), mobilier et vêtements/textiles.'
      ),
      h(
        'p',
        {},
        'Selon l’étude ',
        h('strong', { text: 'ADEME & ARCEP (2025)' }),
        ', ',
        h('strong', { text: '70 % à 85 % de leur empreinte carbone et métallique est émise avant même leur première utilisation' }),
        ' (extraction minière, fabrication de composants, assemblage, transport). Allonger leur durée de vie et acheter reconditionné ou de seconde main évite ~70 % de l’empreinte de fabrication et réduit le budget de ~40 % en moyenne.'
      ),
      h(
        'p',
        {},
        'Ci-dessous, trois biens emblématiques du quotidien (smartphone, ordinateur portable, jeans) illustrent ces ordres de grandeur : ajustez leurs prix neufs moyens si besoin.'
      ),
    ]
  );

  const consommationSection = categorySection(
    'Consommation',
    'consommation',
    'Consommation (biens durables)',
    'Empreinte de fabrication et budget annualisés sur la durée de vie de vos biens ; le reconditionné / seconde main évite ~70 % des émissions de production et ~40 % du prix neuf (ADEME).',
    h(
      'div',
      { class: 'fields' },
      numberField(c.jeansPerYear, { label: 'Jean(s) acheté(s) par an', min: 0, step: 1, unit: '/an' }, (v) => {
        c.jeansPerYear = v ?? 0;
        refresh();
      }),
      numberField(
        c.jeansPriceEur ?? GOODS_PRICE_EUR.jeans,
        { label: 'Prix neuf moyen d’un jean', min: 0, step: 5, unit: '€' },
        (v) => {
          c.jeansPriceEur = Math.max(0, v ?? 0);
          refresh();
        }
      ),
      numberField(
        c.smartphonePriceEur ?? GOODS_PRICE_EUR.smartphone,
        { label: 'Prix neuf moyen du smartphone', min: 0, step: 25, unit: '€', hint: 'Renouvellement de référence : tous les 2 ans' },
        (v) => {
          c.smartphonePriceEur = Math.max(0, v ?? 0);
          refresh();
        }
      ),
      numberField(
        c.laptopPriceEur ?? GOODS_PRICE_EUR.laptop,
        { label: 'Prix neuf moyen de l’ordinateur', min: 0, step: 50, unit: '€', hint: 'Renouvellement de référence : tous les 4 ans' },
        (v) => {
          c.laptopPriceEur = Math.max(0, v ?? 0);
          refresh();
        }
      )
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(
        c.smartphoneYears,
        { label: 'Durée de conservation du smartphone', min: 1, max: 10, step: 1, unit: ' ans' },
        (v) => {
          c.smartphoneYears = v;
          refresh();
        }
      ),
      rangeField(
        c.laptopYears,
        { label: 'Durée de conservation de l’ordinateur', min: 1, max: 15, step: 1, unit: ' ans' },
        (v) => {
          c.laptopYears = v;
          refresh();
        }
      ),
      rangeField(
        c.secondHandShare,
        {
          label: 'Part d’achats de seconde main / reconditionné',
          spanFull: true,
          hint: 'Évite ~70 % de CO₂ de fabrication (ADEME 2022/2025) et réduit le prix d’achat d’environ 40 %.',
        },
        (v) => {
          c.secondHandShare = v;
          refresh();
        }
      )
    ),
    consommationInfo
  );

  // ---------- 5. SYNTHÈSE & ANALYSE IA ----------
  summarySlot = h('div', { class: 'results', 'data-result-for': 'Synthese' });
  const explainOutput = h('div', { id: 'explain-output', 'aria-live': 'polite' });
  const explainButton = h('button', {
    type: 'button',
    class: 'action',
    id: 'explain-button',
    text: '✨ Générer l’analyse scientifique et d’actualité',
  });

  explainButton.addEventListener('click', async () => {
    explainButton.setAttribute('disabled', '');
    explainOutput.replaceChildren(
      h('p', {
        class: 'explain-loading',
        text: 'Analyse de votre simulation en cours (croisement avec la littérature scientifique et l’actualité écologique/énergétique — le premier appel peut prendre quelques secondes)…',
      })
    );
    try {
      const { explanation, newsSources } = await explainResults(state, results);
      renderFormattedExplanation(explainOutput, explanation, newsSources);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      explainOutput.replaceChildren(h('p', { class: 'explain-error', text: message }));
    } finally {
      explainButton.removeAttribute('disabled');
    }
  });

  const syntheseSection = h(
    'section',
    { class: 'category', id: 'synthese' },
    h('h2', {}, h('span', { class: 'section-icon', 'aria-hidden': 'true', text: '📊' }), 'Synthèse'),
    h('p', {
      class: 'section-intro',
      text: 'Vue d’ensemble sur les quatre postes simulés (transport, logement, alimentation, biens durables), hors services publics et postes non modélisés.',
    }),
    summarySlot,
    h(
      'div',
      { class: 'actions' },
      h('button', {
        type: 'button',
        class: 'action secondary',
        text: 'Exporter en JSON',
        onclick: () => exportJson(state, results),
      }),
      h('button', {
        type: 'button',
        class: 'action secondary',
        text: 'Exporter en PDF (impression)',
        onclick: () => exportPdf(),
      })
    ),
    h(
      'div',
      { class: 'ai-panel' },
      h('h3', {}, '✨ Explication par l’IA (optionnelle)'),
      h('p', {
        class: 'hint',
        text: 'Cliquez ci-dessous pour générer une lecture synthétique de vos résultats, étayée par la littérature scientifique récente et croisée avec l’actualité climatique et énergétique. Vos calculs restent 100 % déterministes.',
      }),
      h('div', { class: 'actions' }, explainButton),
      explainOutput
    )
  );

  // ---------- 6. SOURCES ET FIABILITÉ ----------
  sourcesListSlot = h('ul', { class: 'sources' });
  const filterButtons: HTMLElement[] = [];
  const sourceFilters = h(
    'div',
    { class: 'source-filters', role: 'group', 'aria-label': 'Filtrer les sources par thème' },
    ...SOURCE_THEMES.map((theme) => {
      const b = h('button', {
        type: 'button',
        class: `source-filter${selectedSourceTheme === theme.key ? ' is-active' : ''}`,
        text: theme.label,
        onclick: () => {
          selectedSourceTheme = theme.key;
          filterButtons.forEach((btn, idx) =>
            btn.classList.toggle('is-active', SOURCE_THEMES[idx].key === selectedSourceTheme)
          );
          renderSourcesList();
        },
      });
      filterButtons.push(b);
      return b;
    })
  );
  renderSourcesList();

  const sourcesSection = h(
    'section',
    { class: 'category', id: 'sources' },
    h('h2', {}, h('span', { class: 'section-icon', 'aria-hidden': 'true', text: '🔬' }), 'Sources et fiabilité'),
    h('p', {
      class: 'section-intro',
      text: 'Chaque paramètre et repère du simulateur renvoie à la littérature scientifique ou aux organismes publics de référence. Badge « sourcé » : publication vérifiable ; badge « indicatif » : ordre de grandeur ou hypothèse assumée.',
    }),
    sourceFilters,
    sourcesListSlot
  );

  const notice = callout(
    '⚠️',
    'Ordres de grandeur pédagogiques',
    [
      h(
        'p',
        {},
        'Ces résultats reposent sur des modèles simplifiés et sourcés. Ils ne remplacent ni un audit énergétique professionnel, ni un devis RGE, ni un conseil personnalisé. Les barèmes d’aides évoluent : vérifiez-les sur ',
        h('a', { href: 'https://france-renov.gouv.fr', target: '_blank', rel: 'noopener', text: 'france-renov.gouv.fr' }),
        ' et ',
        h('a', { href: 'https://www.service-public.fr', target: '_blank', rel: 'noopener', text: 'service-public.fr' }),
        '.'
      ),
    ],
    'warn',
    'notice'
  );

  const footer = h(
    'footer',
    {},
    h(
      'div',
      { class: 'wrap' },
      h('p', {
        text: 'Le coût de la transition — projet open source. Moteur déterministe inspiré de Publicodes / Nos Gestes Climat. Raisonner en flux physiques pour choisir sa transition avant de la subir (GIEC & travaux climat-énergie).',
      }),
      h('p', {
        text: 'Aucune donnée personnelle collectée, aucun compte, aucun traceur. Les calculs s’exécutent localement dans votre navigateur.',
      })
    )
  );

  app.replaceChildren(
    header,
    nav,
    h(
      'main',
      {},
      methodo,
      notice,
      transportSection,
      logementSection,
      alimentationSection,
      consommationSection,
      syntheseSection,
      sourcesSection
    ),
    footer
  );

  setupActiveNavHighlight(nav);
  refresh();
}

function stepCard(n: number, title: string, text: string): HTMLElement {
  return h(
    'div',
    { class: 'step' },
    h('div', { class: 'step-number', text: String(n) }),
    h('h3', { text: title }),
    h('p', { text })
  );
}

buildPage();
