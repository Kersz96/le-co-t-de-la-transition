// SPDX-License-Identifier: GPL-3.0-or-later

import './style.css';
import {
  CREATOR_NAME,
  CREATOR_PORTFOLIO_URL,
  getLastUpdatedLabel,
  REPO_URL,
  SITE_CANONICAL_URL,
} from './config';
import { explainResults, type ExplainNewsSource } from './explain';
import { GOODS_PRICE_EUR, simulate, SOURCES } from './engine/index';
import type { SimulationResult, SimulatorInputs, SourceTheme } from './engine/types';
import { getMessages } from './i18n/index';
import {
  DEFAULT_REGION_ID,
  getRegion,
  isRegionId,
  REGION_LIST,
  type RegionConfig,
  type RegionId,
} from './regions/index';
import { buildAlpineBackdrop } from './ui/alpineBackdrop';
import { formatEur, formatKg } from './ui/charts';
import {
  callout,
  checkboxField,
  describeInsulationLevel,
  fieldgroup,
  h,
  numberField,
  rangeField,
  selectField,
} from './ui/dom';
import { exportPdf } from './ui/export';
import { iconSvg, spinnerSvg, type IconName } from './ui/icons';
import { buildIncomeHelp } from './ui/incomeHelp';
import { openReportModal } from './ui/reportModal';
import { renderCategoryResult, renderSummaryPanel } from './ui/resultsPanel';
import { buildShareUrl, decodeSharedFromSearch, openShareModal } from './ui/share';

/**
 * Simulateur « Le coût de la transition » — interface rétro-éditoriale large.
 *
 * - Calculs 100 % locaux dans le navigateur (moteur déterministe).
 * - Multi-territoires : France, Belgique (Wallonie) et Belgique (Bruxelles),
 *   extensible à d'autres pays et langues via src/regions/ et src/i18n/.
 * - Partage direct de la synthèse par lien encodé (sans base de données serveur).
 */

function readInitialRegionId(): RegionId {
  try {
    const param = new URLSearchParams(window.location.search).get('region');
    if (isRegionId(param)) return param;
  } catch {
    // Environnement sans URLSearchParams complet.
  }
  return DEFAULT_REGION_ID;
}

function updateUrlParams(regionId: RegionId, clearShare = false): void {
  try {
    const url = new URL(window.location.href);
    if (regionId === DEFAULT_REGION_ID) {
      url.searchParams.delete('region');
    } else {
      url.searchParams.set('region', regionId);
    }
    if (clearShare) {
      url.searchParams.delete('s');
      if (url.hash === '#synthese') url.hash = '';
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore si l'historique n'est pas modifiable.
  }
}

function defaultState(regionId: RegionId = DEFAULT_REGION_ID): SimulatorInputs {
  const region = getRegion(regionId);
  return {
    regionId: region.id,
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
      transitPassEurPerMonth: region.defaultTransitPassEurPerMonth,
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
      insulationAidPerM2Eur: region.defaultInsulationAidPerM2Eur,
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
      monthlyBudgetEurPerPerson: region.foodBaselineMonthlyEur,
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

const initialShared = decodeSharedFromSearch(
  typeof window !== 'undefined' ? window.location.search : '',
  defaultState
);

let isViewingShared = Boolean(initialShared?.isShared);
let state: SimulatorInputs = initialShared ? initialShared.inputs : defaultState(readInitialRegionId());
let results: SimulationResult = simulate(state);
let selectedCollectiveScale: number =
  initialShared?.selectedScale ??
  getRegion(state.regionId).collectiveScales[1]?.count ??
  1_000_000;
let selectedSourceTheme: SourceTheme | 'all' = 'all';

const SOURCE_THEMES: { key: SourceTheme | 'all'; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'climat', label: 'Climat' },
  { key: 'transport', label: 'Transport' },
  { key: 'logement', label: 'Logement et énergie' },
  { key: 'alimentation', label: 'Alimentation' },
  { key: 'consommation', label: 'Biens durables' },
  { key: 'methode', label: 'Méthode' },
];

const resultSlots = new Map<string, HTMLElement>();
let summarySlot: HTMLElement;
let sourcesListSlot: HTMLElement;
let heroCurrentValEl: HTMLElement;
let heroProjectedValEl: HTMLElement;
let heroAvoidedValEl: HTMLElement;
let statusAvoidedEl: HTMLElement;
let statusSavingsEl: HTMLElement;

function switchRegion(nextId: RegionId): void {
  if (state.regionId === nextId) return;
  const prev = getRegion(state.regionId);
  const next = getRegion(nextId);

  if (state.logement.insulationAidPerM2Eur === prev.defaultInsulationAidPerM2Eur) {
    state.logement.insulationAidPerM2Eur = next.defaultInsulationAidPerM2Eur;
  }
  if (state.transport.transitPassEurPerMonth === prev.defaultTransitPassEurPerMonth) {
    state.transport.transitPassEurPerMonth = next.defaultTransitPassEurPerMonth;
  }
  if (state.alimentation.monthlyBudgetEurPerPerson === prev.foodBaselineMonthlyEur) {
    state.alimentation.monthlyBudgetEurPerPerson = next.foodBaselineMonthlyEur;
  }

  state.regionId = nextId;
  selectedCollectiveScale = next.collectiveScales[1]?.count ?? next.collectiveScales[0].count;
  isViewingShared = false;
  updateUrlParams(nextId, true);
  buildPage();
}

function startOwnSimulation(): void {
  const currentRegionId = state.regionId ?? DEFAULT_REGION_ID;
  isViewingShared = false;
  state = defaultState(currentRegionId);
  selectedCollectiveScale = getRegion(currentRegionId).collectiveScales[1]?.count ?? 1_000_000;
  selectedSourceTheme = 'all';
  updateUrlParams(currentRegionId, true);
  buildPage();
  const target = document.getElementById('transport');
  if (target && typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateLiveBars(): void {
  const avoided = results.totalCurrentCo2Kg - results.totalProjectedCo2Kg;
  if (heroCurrentValEl) heroCurrentValEl.textContent = `${formatKg(results.totalCurrentCo2Kg)}/an`;
  if (heroProjectedValEl) heroProjectedValEl.textContent = `${formatKg(results.totalProjectedCo2Kg)}/an`;
  if (heroAvoidedValEl) {
    heroAvoidedValEl.textContent =
      avoided < -0.5
        ? `+${formatKg(Math.abs(avoided))}/an`
        : `${formatKg(Math.max(0, avoided))}/an`;
  }
  if (statusAvoidedEl) {
    statusAvoidedEl.textContent =
      avoided > 0 ? `−${formatKg(avoided)}/an` : `${formatKg(Math.max(0, avoided))}/an`;
  }
  if (statusSavingsEl) {
    statusSavingsEl.textContent =
      results.totalAnnualSavingsEur >= 0
        ? `+${formatEur(results.totalAnnualSavingsEur)}/an`
        : `${formatEur(results.totalAnnualSavingsEur)}/an`;
  }
}

function refresh(): void {
  const region = getRegion(state.regionId);
  const messages = getMessages(region.locale);
  results = simulate(state);

  for (const category of results.categories) {
    const slot = resultSlots.get(category.category);
    if (slot) renderCategoryResult(slot, category, messages);
  }

  renderSummaryPanel(
    summarySlot,
    results,
    state.alimentation.persons,
    region,
    messages,
    selectedCollectiveScale,
    (scale) => {
      selectedCollectiveScale = scale;
      refresh();
    }
  );

  updateLiveBars();
}

function categorySection(opts: {
  key: string;
  id: string;
  num: string;
  icon: IconName;
  accent?: '' | 'teal' | 'indigo' | 'sand';
  title: string;
  intro: string;
  currentFields: HTMLElement;
  effortFields: HTMLElement;
  extraInfo?: HTMLElement | null;
  secondaryInfo?: HTMLElement | null;
}): HTMLElement {
  const region = getRegion(state.regionId);
  const messages = getMessages(region.locale);
  const slot = h('div', { class: 'results', 'data-result-for': opts.key });
  resultSlots.set(opts.key, slot);

  return h(
    'section',
    {
      class: 'category',
      id: opts.id,
      'data-accent': opts.accent || undefined,
    },
    h(
      'div',
      { class: 'section-header-bar' },
      h(
        'div',
        { class: 'section-header-left' },
        h('span', { class: 'section-num', text: opts.num }),
        h('h2', {}, iconSvg(opts.icon, 22), opts.title)
      ),
      h('span', { class: 'section-num', text: region.badgeCode })
    ),
    h(
      'div',
      { class: 'section-body' },
      h('p', { class: 'section-intro', text: opts.intro }),
      opts.extraInfo ?? null,
      h(
        'div',
        { class: 'category-split' },
        h(
          'div',
          { class: 'category-inputs' },
          opts.secondaryInfo ?? null,
          fieldgroup(messages.groups.currentTitle, messages.groups.currentTag, opts.currentFields, 'current'),
          fieldgroup(messages.groups.projectedTitle, messages.groups.projectedTag, opts.effortFields, 'effort')
        ),
        h('div', { class: 'category-results-col' }, slot)
      )
    )
  );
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
      h('strong', { text: 'Repères d’actualité écologie et énergie consultés côté serveur :' }),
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
      text: 'Analyse générée par Google Gemini à partir des chiffres calculés localement par le moteur déterministe, de la littérature scientifique intégrée et de l’actualité. Les chiffres restent ceux du moteur ; vérifiez-les dans le détail des formules.',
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

function buildRegionSwitcher(activeRegion: RegionConfig, labelText: string): HTMLElement {
  return h(
    'div',
    { class: 'region-switcher' },
    h('span', { class: 'region-label', text: labelText }),
    h(
      'div',
      {
        class: 'region-pills',
        role: 'group',
        'aria-label': 'Sélection de votre localisation',
      },
      ...REGION_LIST.map((r) =>
        h('button', {
          type: 'button',
          class: `region-btn${r.id === activeRegion.id ? ' is-active' : ''}`,
          'data-region': r.id,
          'aria-pressed': String(r.id === activeRegion.id),
          text: r.label,
          onclick: () => switchRegion(r.id),
        })
      )
    )
  );
}

function stepCard(num: number, title: string, desc: string): HTMLElement {
  return h(
    'div',
    { class: 'step' },
    h('span', { class: 'step-number', text: `ÉTAPE 0${num}` }),
    h('h3', { text: title }),
    h('p', { text: desc })
  );
}

function buildCreatorControl(): HTMLElement {
  const pendingNote = h('span', {
    class: 'creator-pending-note',
    id: 'creator-pending-note',
    'aria-live': 'polite',
  });

  if (CREATOR_PORTFOLIO_URL) {
    return h(
      'span',
      { class: 'creator-wrap' },
      'Conçu par ',
      h(
        'a',
        {
          id: 'creator-link',
          class: 'creator-pill',
          href: CREATOR_PORTFOLIO_URL,
          target: '_blank',
          rel: 'noopener',
        },
        iconSvg('mountain', 14),
        CREATOR_NAME
      )
    );
  }

  const btn = h(
    'button',
    {
      type: 'button',
      id: 'creator-link',
      class: 'creator-pill is-pending',
      title: `Portfolio de ${CREATOR_NAME} en cours de création — lien bientôt disponible`,
      onclick: () => {
        const shown = pendingNote.classList.toggle('is-visible');
        pendingNote.textContent = shown
          ? `Portfolio ${CREATOR_NAME} en préparation — lien bientôt disponible.`
          : '';
      },
    },
    iconSvg('mountain', 14),
    h('span', { text: CREATOR_NAME }),
    h('span', { class: 'creator-soon', text: 'portfolio bientôt' })
  );

  return h('span', { class: 'creator-wrap' }, 'Conçu par ', btn, pendingNote);
}

function buildPage(): void {
  resultSlots.clear();
  const app = document.getElementById('app')!;
  const region = getRegion(state.regionId);
  const messages = getMessages(region.locale);
  const lastUpdated = getLastUpdatedLabel();

  // En-tête compact visible uniquement lors de l'impression / export PDF
  const printMeta = h(
    'div',
    { class: 'print-report-meta' },
    h('strong', { text: `${messages.appTitle} — Rapport de simulation (${region.label})` }),
    h('span', { text: `Édité depuis ${SITE_CANONICAL_URL} · Mise à jour du ${lastUpdated}` })
  );

  // ---------- BARRE SUPÉRIEURE + SÉLECTEUR DE LOCALISATION ----------
  const topbar = h(
    'div',
    { class: 'topbar' },
    h(
      'div',
      { class: 'wrap' },
      h(
        'div',
        { class: 'topbar-brand' },
        h('span', { class: 'brand-mark', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'), h('span')),
        h('span', { text: 'TRANSITION.CALC // OPEN SOURCE GPLv3' }),
        h('span', {
          class: 'wip-badge',
          title: 'Projet actif en amélioration continue (nouveaux pays, barèmes et fonctionnalités)',
          text: 'WORK IN PROGRESS',
        })
      ),
      buildRegionSwitcher(region, messages.regionLabel)
    )
  );

  // ---------- EN-TÊTE ÉDITORIAL LARGE (CODE COULEUR EN TEMPS RÉEL) ----------
  heroCurrentValEl = h('div', { class: 'hero-legend-val', text: '—' });
  heroProjectedValEl = h('div', { class: 'hero-legend-val', text: '—' });
  heroAvoidedValEl = h('div', { class: 'hero-legend-val', text: '—' });

  const heroPreview = h(
    'aside',
    { class: 'hero-preview', 'aria-label': 'Code couleur et aperçu en direct' },
    h('p', { class: 'hero-preview-title', text: 'Repère couleur permanent (résultats et graphiques)' }),
    h(
      'div',
      { class: 'hero-legend-cards' },
      h(
        'div',
        { class: 'hero-legend-card is-current' },
        h('div', { class: 'hero-legend-tag', text: messages.results.currentBadge }),
        heroCurrentValEl
      ),
      h(
        'div',
        { class: 'hero-legend-card is-projected' },
        h('div', { class: 'hero-legend-tag', text: messages.results.projectedBadge }),
        heroProjectedValEl
      ),
      h(
        'div',
        { class: 'hero-legend-card is-gain' },
        h('div', { class: 'hero-legend-tag', text: 'Évité' }),
        heroAvoidedValEl
      )
    ),
    h('p', {
      class: 'hero-preview-note',
      text: `Localisation active : ${region.label}. Tous les tableaux de résultats et graphiques en barres utilisent ces 3 mêmes couleurs pour lire votre progression en un clin d’œil.`,
    })
  );

  const header = h(
    'header',
    { class: 'hero' },
    h(
      'div',
      { class: 'wrap' },
      h(
        'div',
        { class: 'hero-window' },
        h(
          'div',
          { class: 'window-bar' },
          h(
            'span',
            { class: 'window-bar-left' },
            h('span', { class: 'window-dots', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
            h('span', { text: `Simulateur citoyen · ${region.label}` })
          ),
          h('span', { text: 'Work in progress · Zéro traceur' })
        ),
        h(
          'div',
          { class: 'hero-body' },
          h(
            'div',
            {},
            h('p', { class: 'hero-kicker', text: messages.appKicker }),
            h('h1', { text: messages.appTitle }),
            h('p', { class: 'hero-baseline', text: messages.heroBaseline }),
            h(
              'div',
              { class: 'hero-meta' },
              h('span', {}, iconSvg('shield', 15), 'Calculs 100 % locaux'),
              h('span', {}, iconSvg('sources', 15), 'Sourcé (GIEC, ADEME, Climat.be)'),
              h('span', {}, iconSvg('globe', 15), 'France · Wallonie · Bruxelles')
            ),
            h(
              'div',
              { class: 'hero-cta' },
              h('a', { class: 'button', href: '#transport' }, messages.ctaStart, iconSvg('arrowRight', 16)),
              h('a', { class: 'button ghost', href: '#methodo', text: messages.ctaMethod })
            )
          ),
          heroPreview
        )
      )
    )
  );

  // ---------- NAVIGATION COLLANTE + BARRE D'ÉTAT LIVE ----------
  const nav = h(
    'nav',
    { class: 'toc', 'aria-label': 'Navigation des catégories' },
    h(
      'div',
      { class: 'wrap' },
      h(
        'div',
        { class: 'toc-links' },
        h('a', { href: '#transport', text: messages.nav.transport }),
        h('a', { href: '#logement', text: messages.nav.logement }),
        h('a', { href: '#alimentation', text: messages.nav.alimentation }),
        h('a', { href: '#consommation', text: messages.nav.consommation }),
        h('a', { href: '#synthese', text: messages.nav.synthese }),
        h('a', { href: '#sources', text: messages.nav.sources })
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'linkbutton',
          onclick: () => {
            const currentRegionId = state.regionId ?? DEFAULT_REGION_ID;
            isViewingShared = false;
            state = defaultState(currentRegionId);
            selectedCollectiveScale =
              getRegion(currentRegionId).collectiveScales[1]?.count ?? 1_000_000;
            selectedSourceTheme = 'all';
            updateUrlParams(currentRegionId, true);
            buildPage();
          },
        },
        iconSvg('reset', 14),
        messages.resetLabel
      )
    )
  );

  statusAvoidedEl = h('span', { class: 'status-pill gain', text: '0 kg/an' });
  statusSavingsEl = h('span', { class: 'status-pill gain', text: '0 €/an' });

  const statusStrip = h(
    'div',
    { class: 'status-strip', role: 'status', 'aria-live': 'polite' },
    h(
      'div',
      { class: 'wrap' },
      h(
        'div',
        { class: 'status-item' },
        h('span', { class: 'status-pill region', text: region.badgeCode }),
        h('span', { text: `Barèmes et prix énergie : ${region.label}` })
      ),
      h(
        'div',
        { class: 'status-item' },
        h('span', { text: 'Émissions évitées :' }),
        statusAvoidedEl,
        h('span', { text: '· Économies estimées :' }),
        statusSavingsEl
      )
    )
  );

  // ---------- MÉTHODE ----------
  const methodo = h(
    'section',
    { class: 'category methodo', id: 'methodo', 'data-accent': 'sand' },
    h(
      'div',
      { class: 'section-header-bar' },
      h(
        'div',
        { class: 'section-header-left' },
        h('span', { class: 'section-num', text: '00' }),
        h('h2', {}, iconSvg('methodo', 22), 'Comprendre la méthode')
      )
    ),
    h(
      'div',
      { class: 'section-body' },
      h(
        'div',
        { class: 'steps' },
        stepCard(
          1,
          'Décrivez votre point de départ',
          'Distance en voiture, chauffage, surface du logement, alimentation et renouvellement de vos objets.'
        ),
        stepCard(
          2,
          'Testez des leviers à votre rythme',
          'Vélo, transports en commun, voiture électrique, isolation, pompe à chaleur, repas végétaux, seconde main.'
        ),
        stepCard(
          3,
          'Comparez en trois couleurs',
          'Rouge pour votre point de départ, indigo pour votre projection, vert pour ce que vous évitez et économisez.'
        )
      ),
      h('p', {
        class: 'hint',
        text: 'Le moteur de calcul est déterministe : à mêmes entrées, mêmes résultats, toujours. Chaque calcul se fait localement dans votre navigateur et affiche sa formule exacte ainsi que ses sources.',
      })
    )
  );

  // ---------- AVERTISSEMENT TERRITORIAL ----------
  const agencyLinks: (Node | string)[] = [];
  region.officialAgenciesLinks.forEach((link, idx) => {
    if (idx > 0) agencyLinks.push(' et ');
    agencyLinks.push(h('a', { href: link.url, target: '_blank', rel: 'noopener', text: link.label }));
  });

  const disclaimer = callout(
    'info',
    `Repères pédagogiques — ${region.label}`,
    [
      h(
        'p',
        {},
        'Ce simulateur donne des ordres de grandeur sourcés pour éclairer vos choix. Il ne remplace ni un audit énergétique, ni un devis d’artisan. ',
        region.officialAgenciesText,
        ' Portails officiels : ',
        ...agencyLinks,
        '.'
      ),
    ],
    'warn',
    'notice'
  );

  // ---------- 01. TRANSPORT ----------
  const t = state.transport;
  const transportSection = categorySection({
    key: 'Transport',
    id: 'transport',
    num: '01',
    icon: 'transport',
    accent: '',
    title: 'Transport et mobilité',
    intro: `Émissions sur tout le cycle de vie (fabrication + carburant ou électricité en ${region.countryName}), coûts d’usage et reports vers le vélo et les transports en commun.`,
    currentFields: h(
      'div',
      { class: 'fields' },
      checkboxField(
        t.hasCar,
        'Je possède une voiture',
        (v) => {
          t.hasCar = v;
          refresh();
        },
        undefined,
        true
      ),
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
          { value: 'citadine', label: 'Citadine (compacte, −15 %)' },
          { value: 'berline', label: 'Berline (standard, +12 %)' },
          { value: 'suv', label: 'Grand modèle / SUV (+45 %)' },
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
    effortFields: h(
      'div',
      { class: 'fields' },
      rangeField(
        t.bikeShare,
        { label: 'Part des trajets reportée au vélo ou à la marche', spanFull: true },
        (v) => {
          t.bikeShare = v;
          refresh();
        }
      ),
      rangeField(
        t.transitShare,
        {
          label: 'Part des trajets reportée aux transports en commun',
          hint: 'Estimés prudemment sur la base d’un bus urbain (le train, le tram et le métro émettent encore beaucoup moins).',
          spanFull: true,
        },
        (v) => {
          t.transitShare = v;
          refresh();
        }
      ),
      checkboxField(
        t.switchToEv,
        'Je remplace ma voiture essence ou diesel par une voiture électrique',
        (v) => {
          t.switchToEv = v;
          refresh();
        },
        'Sur tout le cycle de vie, une voiture électrique émet 50 % à 73 % de CO₂ en moins en Europe (ADEME / ICCT 2025).',
        true
      ),
      numberField(t.evPriceEur, { label: 'Prix d’achat de la voiture électrique', min: 0, unit: '€' }, (v) => {
        t.evPriceEur = v ?? 0;
        refresh();
      }),
      numberField(
        t.evAidEur,
        { label: 'Aides à l’achat (voiture électrique)', min: 0, unit: '€', hint: region.defaultEvAidHint },
        (v) => {
          t.evAidEur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        t.transitPassEurPerMonth,
        {
          label: 'Abonnement transports en commun',
          min: 0,
          unit: '€/mois',
          hint: region.transitPassHint,
        },
        (v) => {
          t.transitPassEurPerMonth = v ?? 0;
          refresh();
        }
      ),
      numberField(
        t.bikeEquipmentEur,
        { label: 'Équipement vélo', min: 0, unit: '€', hint: 'Achat, antivol et entretien initial' },
        (v) => {
          t.bikeEquipmentEur = v ?? 0;
          refresh();
        }
      )
    ),
  });

  // ---------- 02. LOGEMENT & CHAUFFAGE ----------
  const l = state.logement;
  const incomeHelp = buildIncomeHelp(region);
  const housingBanner = region.housingNoticeBanner
    ? callout(
        'info',
        region.housingNoticeBanner.title,
        [h('p', { text: region.housingNoticeBanner.body })],
        'teal'
      )
    : null;

  const logementSection = categorySection({
    key: 'Logement',
    id: 'logement',
    num: '02',
    icon: 'logement',
    accent: 'teal',
    title: 'Logement et chauffage',
    intro: `Besoin de chauffage saisi ou estimé à partir de votre ${region.buildingRatingName}, travaux d’isolation, pompe à chaleur (rendement moyen ×3,5) et aides en vigueur (${region.label}).`,
    extraInfo: housingBanner,
    currentFields: h(
      'div',
      { class: 'fields' },
      numberField(l.surfaceM2, { label: 'Surface habitable', min: 1, unit: 'm²' }, (v) => {
        l.surfaceM2 = v ?? 1;
        refresh();
      }),
      selectField(
        l.heatingEnergy,
        [
          { value: 'gaz', label: region.heatingLabels.gaz },
          { value: 'fioul', label: region.heatingLabels.fioul },
          { value: 'electricite', label: region.heatingLabels.electricite },
          { value: 'bois', label: region.heatingLabels.bois },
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
          hint: `Laissez vide pour estimer via votre ${region.buildingRatingShort}`,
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
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => ({
          value: c,
          label: `${region.buildingRatingShort} ${c}`,
        })),
        { label: `Classe ${region.buildingRatingShort} (si consommation inconnue)` },
        (v) => {
          l.dpeClass = v as typeof l.dpeClass;
          refresh();
        }
      ),
      selectField(
        l.incomeProfile,
        [
          { value: 'tres_modeste', label: region.incomeProfileOptions.tres_modeste },
          { value: 'modeste', label: region.incomeProfileOptions.modeste },
          { value: 'intermediaire', label: region.incomeProfileOptions.intermediaire },
          { value: 'superieur', label: region.incomeProfileOptions.superieur },
        ],
        {
          label: region.incomeProfileFieldLabel,
          hint: region.incomeProfileFieldHint,
          spanFull: true,
        },
        (v) => {
          l.incomeProfile = v as typeof l.incomeProfile;
          refresh();
        },
        incomeHelp
      )
    ),
    effortFields: h(
      'div',
      { class: 'fields' },
      rangeField(
        l.insulationEffort,
        {
          label: 'Ampleur des travaux d’isolation (baisse du besoin de chauffage)',
          min: 0,
          max: 0.6,
          step: 0.05,
          spanFull: true,
          describeValue: describeInsulationLevel,
          hint: 'Part de votre chauffage annuel évitée grâce à l’isolation : plus ce pourcentage monte, mieux votre logement garde sa chaleur.',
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
        {
          label: 'Coût de l’isolation des murs',
          min: 0,
          unit: '€/m²',
          hint: 'Fourchette usuelle par l’extérieur : 120 à 270 €/m²',
        },
        (v) => {
          l.insulationCostPerM2Eur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        l.insulationAidPerM2Eur,
        {
          label: region.insulationAidLabel,
          min: 0,
          unit: '€/m²',
          hint: region.insulationAidHint,
        },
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
        'Divise par environ 3,5 l’énergie nécessaire pour chauffer votre logement (rendement saisonnier moyen de 3,5).',
        true
      ),
      numberField(
        l.heatPumpCostEur,
        {
          label: 'Coût d’installation de la pompe à chaleur',
          min: 0,
          unit: '€',
          hint: 'Fourchette courante avant aides : 11 000 à 18 000 €',
        },
        (v) => {
          l.heatPumpCostEur = v ?? 0;
          refresh();
        }
      ),
      numberField(
        l.heatPumpAidEur,
        {
          label: region.heatPumpAidLabel,
          hint: region.heatPumpAidHint,
          min: 0,
          unit: '€',
        },
        (v) => {
          l.heatPumpAidEur = v ?? 0;
          refresh();
        }
      )
    ),
  });

  // ---------- 03. ALIMENTATION ----------
  const a = state.alimentation;
  const alimentationInfo = callout(
    'alimentation',
    'Repères clés : régimes alimentaires, budget et circuits courts',
    [
      h(
        'p',
        {},
        h('strong', { text: 'Pourquoi le régime végétalien est nettement plus sobre que le végétarien : ' }),
        'un régime végétarien retire viande et poisson (−53 % selon Carbone 4), mais garde les fromages et produits laitiers (environ 24 kg de CO₂ par kilo de fromage, liés aux ruminants). En retirant aussi les laitages et les œufs, le régime végétalien descend autour de −67 % par rapport à la moyenne (environ 30 % à 41 % plus bas que le végétarien ; Scarborough et al., ',
        h('em', { text: 'Nature Food' }),
        ' 2023).'
      ),
      h(
        'p',
        {},
        h('strong', { text: `Exemples concrets de circuits courts (${region.label}) : ` }),
        'acheter avec zéro ou un seul intermédiaire entre le producteur et votre assiette, en privilégiant la saison :'
      ),
      h(
        'ul',
        { class: 'callout-list' },
        ...region.localFoodExamples.map((ex) =>
          h('li', {}, h('strong', { text: `${ex.title} : ` }), ex.description)
        )
      ),
      h(
        'p',
        {},
        'Côté budget, végétaliser son assiette avec des produits bruts réduit les courses de 10 % à 25 % (Springmann et al., ',
        h('em', { text: 'The Lancet Planetary Health' }),
        ' 2021), ce qui compense largement le léger surcoût indicatif (+5 %) des circuits courts.'
      ),
    ],
    'sage'
  );

  const alimentationSection = categorySection({
    key: 'Alimentation',
    id: 'alimentation',
    num: '03',
    icon: 'alimentation',
    accent: '',
    title: 'Alimentation',
    intro: `Référence moyenne : 2,1 tonnes de CO₂ par personne et par an (ADEME) et environ ${region.foodBaselineMonthlyEur} €/mois par personne. Empreinte climat et budget courses sont calculés ensemble.`,
    secondaryInfo: alimentationInfo,
    currentFields: h(
      'div',
      { class: 'fields' },
      numberField(a.persons, { label: 'Nombre de personnes au foyer', min: 1, step: 1 }, (v) => {
        a.persons = Math.max(1, Math.round(v ?? 1));
        refresh();
      }),
      numberField(
        a.monthlyBudgetEurPerPerson ?? region.foodBaselineMonthlyEur,
        {
          label: 'Budget alimentaire actuel',
          min: 0,
          step: 10,
          unit: '€/mois/pers.',
          hint: `Ordre de grandeur courant : ~${region.foodBaselineMonthlyEur} €/mois par personne`,
        },
        (v) => {
          a.monthlyBudgetEurPerPerson = Math.max(0, v ?? 0);
          refresh();
        }
      ),
      selectField(
        a.currentDiet ?? 'carne_moyen',
        [
          { value: 'tres_carne', label: 'Très carné (+35 % par rapport à la moyenne)' },
          { value: 'carne_moyen', label: 'Carné moyen (référence : 2,1 tonnes par an)' },
          { value: 'flexitarien', label: 'Flexitarien (−25 %)' },
          { value: 'vegetarien', label: 'Végétarien (−53 %)' },
          { value: 'vegetalien', label: 'Végétalien / 100 % végétal (−67 %)' },
        ],
        { label: 'Régime alimentaire actuel', spanFull: true },
        (v) => {
          a.currentDiet = v as typeof a.diet;
          refresh();
        }
      )
    ),
    effortFields: h(
      'div',
      { class: 'fields' },
      selectField(
        a.diet,
        [
          { value: 'tres_carne', label: 'Très carné (+35 % de CO₂ · +15 % de budget)' },
          { value: 'carne_moyen', label: 'Carné moyen (référence)' },
          { value: 'flexitarien', label: 'Flexitarien (−25 % de CO₂ · −10 % de budget)' },
          { value: 'vegetarien', label: 'Végétarien (−53 % de CO₂ · −18 % de budget)' },
          { value: 'vegetalien', label: 'Végétalien / 100 % végétal (−67 % de CO₂ · −25 % de budget)' },
        ],
        { label: 'Régime alimentaire visé', spanFull: true },
        (v) => {
          a.diet = v as typeof a.diet;
          refresh();
        }
      ),
      checkboxField(
        a.localFood,
        'Je privilégie les circuits courts de saison (−170 kg de CO₂ par personne et par an)',
        (v) => {
          a.localFood = v;
          refresh();
        },
        'Achat direct ou coopératif auprès de producteurs locaux (+5 % indicatif sur le panier, compensé dès qu’on réduit un peu la viande).',
        true
      )
    ),
  });

  // ---------- 04. BIENS DURABLES ----------
  const c = state.consommation;
  const consommationInfo = callout('consommation', 'Que désigne la catégorie « biens durables » ?', [
    h(
      'p',
      {},
      'Les ',
      h('strong', { text: 'biens durables' }),
      ' sont les objets conçus pour servir plusieurs années : appareils numériques (téléphones, ordinateurs portables, tablettes, écrans), gros électroménager (lave-linge, réfrigérateur…), meubles et vêtements.'
    ),
    h(
      'p',
      {},
      'Selon l’étude ',
      h('strong', { text: 'ADEME et ARCEP (2025)' }),
      ', ',
      h('strong', { text: '70 % à 85 % de leur empreinte climat est émise avant même leur première utilisation' }),
      ' (extraction des métaux, usines de composants, transport). Les garder plus longtemps et privilégier le reconditionné ou la seconde main évite environ 70 % de l’empreinte de fabrication et réduit le prix d’achat d’environ 40 %.'
    ),
  ]);

  const consommationSection = categorySection({
    key: 'Consommation',
    id: 'consommation',
    num: '04',
    icon: 'consommation',
    accent: 'teal',
    title: 'Consommation (biens durables)',
    intro:
      'Empreinte de fabrication et budget annualisés selon la durée de vie de trois objets emblématiques (téléphone, ordinateur portable, jeans).',
    secondaryInfo: consommationInfo,
    currentFields: h(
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
        {
          label: 'Prix neuf moyen du smartphone',
          min: 0,
          step: 25,
          unit: '€',
          hint: 'Point de départ de référence : remplacé tous les 2 ans',
        },
        (v) => {
          c.smartphonePriceEur = Math.max(0, v ?? 0);
          refresh();
        }
      ),
      numberField(
        c.laptopPriceEur ?? GOODS_PRICE_EUR.laptop,
        {
          label: 'Prix neuf moyen de l’ordinateur',
          min: 0,
          step: 50,
          unit: '€',
          hint: 'Point de départ de référence : remplacé tous les 4 ans',
        },
        (v) => {
          c.laptopPriceEur = Math.max(0, v ?? 0);
          refresh();
        }
      )
    ),
    effortFields: h(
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
          label: 'Part d’achats de seconde main ou reconditionnés',
          spanFull: true,
          hint: 'Évite environ 70 % du CO₂ de fabrication (ADEME) et réduit le prix d’achat d’environ 40 %.',
        },
        (v) => {
          c.secondHandShare = v;
          refresh();
        }
      )
    ),
  });

  // ---------- 05. SYNTHÈSE, PARTAGE & ANALYSE IA ----------
  const sharedBanner = isViewingShared
    ? h(
        'div',
        { class: 'shared-banner', id: 'shared-scenario-banner' },
        h(
          'div',
          { class: 'shared-banner-copy' },
          h('strong', { text: `Vous consultez une synthèse partagée (${region.label})` }),
          h('p', {
            text: 'Explorez ces résultats et leur effet collectif ci-dessous, ou lancez gratuitement votre propre simulation en 2 minutes.',
          })
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'action',
            id: 'start-own-test-btn',
            onclick: () => startOwnSimulation(),
          },
          'Faire mon propre test',
          iconSvg('arrowRight', 16)
        )
      )
    : null;

  summarySlot = h('div', { 'data-result-for': 'Synthese' });
  const explainOutput = h('div', { id: 'explain-output', 'aria-live': 'polite' });

  const setExplainButtonIdle = (btn: HTMLElement) => {
    btn.replaceChildren(
      iconSvg('sparkles', 18),
      document.createTextNode('Générer l’analyse scientifique et d’actualité')
    );
  };

  const explainButton = h('button', {
    type: 'button',
    class: 'action',
    id: 'explain-button',
    onclick: async () => {
      explainButton.setAttribute('disabled', '');
      explainButton.replaceChildren(
        spinnerSvg(18),
        document.createTextNode('Analyse en cours…')
      );
      explainOutput.replaceChildren(
        h(
          'div',
          { class: 'explain-loading-box', role: 'status' },
          spinnerSvg(30),
          h(
            'div',
            { class: 'explain-loading-text' },
            h('strong', {
              text: `Analyse de votre scénario (${region.label}) avec la littérature scientifique et l’actualité récente…`,
            }),
            h('span', {
              text: 'Le serveur peut mettre 10 à 30 secondes à se réveiller au premier appel.',
            })
          )
        )
      );
      try {
        const out = await explainResults(state, results);
        renderFormattedExplanation(explainOutput, out.explanation, out.newsSources);
      } catch (err) {
        explainOutput.replaceChildren(
          h('p', {
            class: 'explain-error',
            text: err instanceof Error ? err.message : String(err),
          })
        );
      } finally {
        explainButton.removeAttribute('disabled');
        setExplainButtonIdle(explainButton);
      }
    },
  });
  setExplainButtonIdle(explainButton);

  const privacyNote = h(
    'div',
    { class: 'privacy-note', id: 'ai-privacy-notice' },
    iconSvg('shield', 20),
    h(
      'div',
      {},
      h('strong', { text: `${messages.privacy.aiTransparencyTitle} : ` }),
      messages.privacy.aiTransparencyBody
    )
  );

  const shareButton = h(
    'button',
    {
      type: 'button',
      class: 'action share-primary',
      id: 'share-button',
      onclick: () => {
        const shareUrl = buildShareUrl(state, defaultState(region.id), region, selectedCollectiveScale);
        openShareModal({ shareUrl, results, region });
      },
    },
    iconSvg('share', 17),
    'Partager ma synthèse'
  );

  const printButton = h(
    'button',
    {
      type: 'button',
      class: 'action secondary',
      id: 'print-button',
      onclick: () => exportPdf(),
    },
    iconSvg('print', 17),
    'Imprimer ou enregistrer en PDF'
  );

  const synthese = h(
    'section',
    { class: 'category', id: 'synthese', 'data-accent': 'indigo' },
    h(
      'div',
      { class: 'section-header-bar' },
      h(
        'div',
        { class: 'section-header-left' },
        h('span', { class: 'section-num', text: '05' }),
        h('h2', {}, iconSvg('synthese', 22), 'Synthèse et effet collectif')
      ),
      h('span', { class: 'section-num', text: region.label })
    ),
    h(
      'div',
      { class: 'section-body' },
      sharedBanner,
      summarySlot,
      h('div', { class: 'actions' }, shareButton, printButton),
      h(
        'div',
        { class: 'ai-panel' },
        h('h3', {}, iconSvg('sparkles', 20), 'Explication approfondie par l’IA (optionnelle)'),
        h('p', {
          class: 'hint',
          text: `Obtenez un commentaire pédagogique personnalisé pour votre scénario (${region.label}), appuyé sur la littérature scientifique intégrée et croisé avec l’actualité climatique et énergétique. Aucun chiffre n’est inventé : l’IA commente uniquement vos résultats calculés ci-dessus.`,
        }),
        h('div', { class: 'actions' }, explainButton),
        privacyNote,
        explainOutput
      )
    )
  );

  // ---------- 06. SOURCES ET FIABILITÉ ----------
  sourcesListSlot = h('ul', { class: 'sources' });
  const filterButtons: HTMLElement[] = [];
  const sourceFilters = h(
    'div',
    { class: 'source-filters', role: 'group', 'aria-label': 'Filtrer les sources par thème' },
    ...SOURCE_THEMES.map((theme) => {
      const btn = h('button', {
        type: 'button',
        class: `source-filter${selectedSourceTheme === theme.key ? ' is-active' : ''}`,
        text: theme.label,
        onclick: () => {
          selectedSourceTheme = theme.key;
          filterButtons.forEach((b, i) =>
            b.classList.toggle('is-active', SOURCE_THEMES[i].key === selectedSourceTheme)
          );
          renderSourcesList();
        },
      });
      filterButtons.push(btn);
      return btn;
    })
  );
  renderSourcesList();

  const sourcesSection = h(
    'section',
    { class: 'category', id: 'sources', 'data-accent': 'sand' },
    h(
      'div',
      { class: 'section-header-bar' },
      h(
        'div',
        { class: 'section-header-left' },
        h('span', { class: 'section-num', text: '06' }),
        h('h2', {}, iconSvg('sources', 22), 'Sources scientifiques et fiabilité')
      ),
      h('span', { class: 'section-num', text: `${SOURCES.length} références` })
    ),
    h(
      'div',
      { class: 'section-body' },
      h(
        'p',
        { class: 'section-intro' },
        'Chaque paramètre du simulateur est relié à une source publique et classé ',
        h('span', { class: 'badge sourced', text: 'sourcé' }),
        ' (étude scientifique ou barème officiel vérifiable) ou ',
        h('span', { class: 'badge indicative', text: 'indicatif' }),
        ' (ordre de grandeur pédagogique à affiner selon votre situation).'
      ),
      sourceFilters,
      sourcesListSlot,
      h(
        'div',
        { class: 'sources-report-bar' },
        h('span', {
          text: 'Vous repérez une erreur de barème, un lien cassé ou une étude plus récente ?',
        }),
        h(
          'button',
          {
            type: 'button',
            class: 'linkbutton',
            onclick: () => openReportModal(region, '06 · Sources'),
          },
          iconSvg('flag', 14),
          'Signaler une erreur ou proposer une source'
        )
      )
    )
  );

  // ---------- PIED DE PAGE (MISE À JOUR, AZ96, WORK IN PROGRESS, SIGNALER, GPLv3) ----------
  const footer = h(
    'footer',
    {},
    h(
      'div',
      { class: 'wrap footer-grid' },
      h(
        'div',
        { class: 'footer-main' },
        h('p', { text: messages.privacy.localSummary }),
        h(
          'p',
          {},
          'Projet open source sous licence Copyleft forte GNU GPLv3 (code librement consultable, partageable et modifiable à condition de préserver les mêmes libertés). ',
          h('a', {
            href: REPO_URL,
            target: '_blank',
            rel: 'noopener',
            text: 'Code source sur GitHub',
          }),
          '.'
        ),
        h(
          'div',
          { class: 'footer-meta-row' },
          h('span', { class: 'footer-meta-chip', id: 'last-updated', text: `Dernière mise à jour : ${lastUpdated}` }),
          h('span', { class: 'footer-meta-chip is-wip', text: 'Work in progress · amélioration continue' }),
          buildCreatorControl()
        )
      ),
      h(
        'div',
        { class: 'footer-actions' },
        h(
          'button',
          {
            type: 'button',
            class: 'report-footer-btn',
            id: 'report-error-btn',
            onclick: () => openReportModal(region),
          },
          iconSvg('flag', 16),
          'Signaler une erreur'
        ),
        h(
          'a',
          {
            class: 'license-badge',
            href: `${REPO_URL}/blob/main/LICENSE`,
            target: '_blank',
            rel: 'noopener',
          },
          iconSvg('shield', 16),
          'GNU GPL-3.0-or-later · Copyleft'
        )
      )
    )
  );

  const main = h(
    'main',
    {},
    methodo,
    disclaimer,
    transportSection,
    logementSection,
    alimentationSection,
    consommationSection,
    synthese,
    sourcesSection
  );

  const pageShell = h(
    'div',
    { class: 'page-shell' },
    buildAlpineBackdrop(),
    h('div', { class: 'page-content' }, printMeta, topbar, header, nav, statusStrip, main, footer)
  );

  app.replaceChildren(pageShell);
  setupActiveNavHighlight(nav);
  refresh();
}

buildPage();

if (isViewingShared && typeof window !== 'undefined') {
  const syntheseEl = document.getElementById('synthese');
  if (syntheseEl && typeof syntheseEl.scrollIntoView === 'function') {
    syntheseEl.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}
