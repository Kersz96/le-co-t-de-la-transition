import './style.css';
import { explainResults } from './explain';
import { simulate, SOURCES, sourceById } from './engine/index';
import type {
  CategoryResult,
  SimulationResult,
  SimulatorInputs,
} from './engine/types';
import { chartLegend, formatEur, formatKg, renderCo2Chart } from './ui/charts';
import { exportJson, exportPdf } from './ui/export';

/**
 * Page unique à défilement. Tout état est en mémoire vive : rien n'est
 * persisté, rien n'est envoyé (hors clic explicite sur « Expliquer »).
 * Chaque saisie recalcule instantanément via le moteur déterministe.
 *
 * Les emplacements de résultats sont indexés par le NOM MOTEUR de la
 * catégorie ('Transport', 'Logement', …), jamais par le titre affiché :
 * c'est la clé de jointure avec refresh() (bug corrigé en déc. 2026).
 */

const DEFAULT_EXPLAIN_ENDPOINT = 'https://le-cout-de-la-transition.onrender.com';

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
    alimentation: { diet: 'carne_moyen', localFood: false, persons: 1 },
    consommation: { smartphoneYears: 2, laptopYears: 4, jeansPerYear: 2, secondHandShare: 0 },
  };
}

let state = defaultState();
let results: SimulationResult = simulate(state);
let explainEndpoint = DEFAULT_EXPLAIN_ENDPOINT;

const resultSlots = new Map<string, HTMLElement>();
let summarySlot: HTMLElement;

function h(tag: string, props: Record<string, unknown> = {}, ...children: (Node | string | null | undefined)[]): HTMLElement {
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
}

function numberField(value: number | null, opts: FieldOpts, onChange: (v: number | null) => void): HTMLElement {
  const input = h('input', {
    type: 'number',
    value: value ?? '',
    min: opts.min,
    max: opts.max,
    step: opts.step ?? 'any',
    oninput: (e: Event) => {
      const raw = (e.target as HTMLInputElement).value;
      onChange(raw === '' ? null : Number(raw));
    },
  });
  return h(
    'div',
    { class: 'field' },
    h('label', { text: opts.label }),
    input,
    opts.unit ? h('span', { class: 'hint', text: opts.unit }) : null,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function rangeField(value: number, opts: FieldOpts, onChange: (v: number) => void): HTMLElement {
  const display = h('span', { class: 'range-value', text: formatRange(value, opts) });
  const min = opts.min ?? 0;
  const max = opts.max ?? 1;
  const input = h('input', {
    type: 'range',
    value: String(value),
    min,
    max,
    step: opts.step ?? 0.05,
    oninput: (e: Event) => {
      const v = Number((e.target as HTMLInputElement).value);
      display.textContent = formatRange(v, opts);
      onChange(v);
    },
  });
  return h(
    'div',
    { class: 'field' },
    h('label', {}, opts.label, ' ', display),
    input,
    h('div', { class: 'rangebounds' }, h('span', { text: formatRange(min, opts) }), h('span', { text: formatRange(max, opts) })),
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function formatRange(v: number, opts: FieldOpts): string {
  const pct = (opts.max ?? 1) <= 1;
  return pct ? `${Math.round(v * 100)} %` : `${v}${opts.unit ?? ''}`;
}

function selectField(
  value: string,
  options: { value: string; label: string }[],
  opts: FieldOpts,
  onChange: (v: string) => void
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
  return h(
    'div',
    { class: 'field' },
    h('label', { text: opts.label }),
    select,
    opts.hint ? h('span', { class: 'hint', text: opts.hint }) : null
  );
}

function checkboxField(value: boolean, label: string, onChange: (v: boolean) => void, hint?: string): HTMLElement {
  const input = h('input', {
    type: 'checkbox',
    onchange: (e: Event) => onChange((e.target as HTMLInputElement).checked),
  });
  if (value) input.setAttribute('checked', '');
  return h(
    'div',
    { class: 'field checkbox' },
    input,
    h('label', { text: label }),
    hint ? h('span', { class: 'hint', text: hint }) : null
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
    h('div', { class: `value ${cls}`, text: value }),
    h('div', { class: 'label', text: label })
  );
}

function renderCategoryResult(slot: HTMLElement, r: CategoryResult): void {
  slot.replaceChildren();
  slot.append(h('h3', { class: 'results-title', text: 'Résultats' }));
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
      metric('Économie annuelle', formatEur(r.annualSavingsEur), r.annualSavingsEur > 0 ? 'delta-good' : '')
    );
  }
  if (r.investmentEur > 0) {
    grid.append(
      metric('Investissement', formatEur(r.investmentEur)),
      metric('Aides mobilisables', formatEur(r.aidsEur)),
      metric(
        'Retour sur investissement',
        r.paybackYears != null ? `${r.paybackYears.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ans` : 'non atteint'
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
      'tr',
      {},
      h('th', { text: 'Calcul' }),
      h('th', { text: 'Formule' }),
      h('th', { text: 'Résultat' }),
      h('th', { text: 'Sources' })
    ),
    ...r.traces.map((t) =>
      h(
        'tr',
        {},
        h('td', { text: t.label }),
        h('td', { class: 'expr', text: t.expression }),
        h('td', { class: 'num', text: `${t.value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${t.unit}` }),
        h(
          'td',
          {},
          ...t.sourceIds.map((id) => {
            const s = sourceById(id);
            return h(
              'div',
              {},
              h('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.label.split('—')[0].trim() }),
              ' ',
              h('span', { class: `badge ${s.reliability}`, text: s.reliability === 'sourced' ? 'sourcé' : 'indicatif' })
            );
          })
        )
      )
    )
  );
  slot.append(h('details', { class: 'traces' }, h('summary', { text: 'Détail des calculs et sources' }), table));
}

function renderSummary(): void {
  summarySlot.replaceChildren();
  const avoided = results.totalCurrentCo2Kg - results.totalProjectedCo2Kg;
  const grid = h('div', { class: 'grid' });
  grid.append(
    metric('Empreinte actuelle (périmètre simulé)', `${formatKg(results.totalCurrentCo2Kg)}/an`),
    metric('Empreinte projetée', `${formatKg(results.totalProjectedCo2Kg)}/an`, avoided > 0 ? 'delta-good' : ''),
    metric('Émissions évitées', `${formatKg(avoided)}/an`, avoided > 0 ? 'delta-good' : 'delta-bad'),
    metric('Investissement total', formatEur(results.totalInvestmentEur)),
    metric('Aides totales', formatEur(results.totalAidsEur)),
    metric('Économies annuelles', formatEur(results.totalAnnualSavingsEur), results.totalAnnualSavingsEur > 0 ? 'delta-good' : '')
  );
  summarySlot.append(grid);
  const chart = h('div', { class: 'chart' });
  chart.append(renderCo2Chart(results.categories), chartLegend());
  summarySlot.append(chart);
}

function fieldset(legend: string, fields: HTMLElement, className = ''): HTMLElement {
  return h('fieldset', { class: `fieldgroup ${className}` }, h('legend', { text: legend }), fields);
}

function categorySection(
  key: string,
  id: string,
  title: string,
  intro: string,
  currentFields: HTMLElement,
  effortFields: HTMLElement
): HTMLElement {
  const slot = h('div', { class: 'results', 'data-result-for': key });
  resultSlots.set(key, slot);
  return h(
    'section',
    { class: 'category', id },
    h('h2', {}, h('span', { class: 'section-icon', text: sectionIcon(key) }), title),
    h('p', { class: 'section-intro', text: intro }),
    fieldset('Votre situation actuelle', currentFields),
    fieldset('Votre scénario de transition — curseurs d’effort', effortFields, 'effort'),
    slot
  );
}

function sectionIcon(key: string): string {
  return { Transport: '🚗', Logement: '🏠', Alimentation: '🍽️', Consommation: '🛍️' }[key] ?? '';
}

function buildPage(): void {
  resultSlots.clear();
  const app = document.getElementById('app')!;

  const heroArt = h('div', { class: 'hero-art', 'aria-hidden': 'true' });
  heroArt.innerHTML = `
    <svg viewBox="0 0 420 240" role="img" aria-label="Illustration : maison solaire, soleil, collines et vélo">
      <circle cx="330" cy="55" r="34" fill="#ffd166"/>
      <g stroke="#ffd166" stroke-width="5" stroke-linecap="round">
        <line x1="330" y1="8" x2="330" y2="0"/><line x1="377" y1="55" x2="388" y2="55"/>
        <line x1="363" y1="22" x2="371" y2="14"/><line x1="363" y1="88" x2="371" y2="96"/>
        <line x1="297" y1="22" x2="289" y2="14"/><line x1="297" y1="88" x2="289" y2="96"/>
      </g>
      <ellipse cx="120" cy="235" rx="200" ry="55" fill="#95d5b2"/>
      <ellipse cx="330" cy="245" rx="180" ry="50" fill="#52b788"/>
      <g>
        <rect x="70" y="120" width="110" height="80" fill="#ffffff"/>
        <polygon points="60,120 125,70 190,120" fill="#2d6a4f"/>
        <rect x="95" y="150" width="26" height="50" fill="#2d6a4f"/>
        <rect x="140" y="140" width="24" height="22" fill="#74c0fc"/>
        <g fill="#48cae4" stroke="#ffffff" stroke-width="1.5">
          <rect x="78" y="82" width="42" height="24" transform="skewX(-18)"/>
          <rect x="126" y="82" width="42" height="24" transform="skewX(-18)"/>
        </g>
      </g>
      <g>
        <rect x="252" y="150" width="8" height="34" fill="#7f5539"/>
        <circle cx="256" cy="140" r="26" fill="#40916c"/>
        <circle cx="240" cy="152" r="18" fill="#52b788"/>
        <circle cx="272" cy="152" r="18" fill="#52b788"/>
      </g>
      <g stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round">
        <circle cx="312" cy="192" r="17"/>
        <circle cx="362" cy="192" r="17"/>
        <path d="M312 192 L332 160 L352 192 M332 160 L362 192 M327 152 L342 152"/>
      </g>
      <path d="M0 214 Q 210 190 420 214" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.5"/>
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
        h('p', { class: 'hero-kicker', text: 'Simulateur gratuit et open source' }),
        h('h1', { text: 'Le coût de la transition' }),
        h('p', {
          class: 'hero-baseline',
          text: 'Combien coûte votre transition énergétique — et combien vous fait-elle économiser ? Décrivez votre situation, actionnez les curseurs d’effort, et visualisez instantanément les coûts, les aides disponibles et les émissions de CO₂ évitées.',
        }),
        h(
          'div',
          { class: 'hero-badges' },
          h('span', { text: '⚙️ Calculs 100 % dans votre navigateur' }),
          h('span', { text: '🔬 Formules sourcées (ADEME, GIEC…) et auditables' }),
          h('span', { text: '🔓 Sans compte, sans stockage de vos données' })
        ),
        h(
          'div',
          { class: 'hero-cta' },
          h('a', { class: 'button', href: '#transport', text: 'Commencer la simulation' }),
          h('a', { class: 'button ghost', href: '#methodo', text: 'Comment ça marche ?' })
        )
      ),
      heroArt
    )
  );

  const methodo = h(
    'section',
    { class: 'category methodo', id: 'methodo' },
    h('h2', { text: 'Comment ça marche ?' }),
    h(
      'div',
      { class: 'steps' },
      stepCard(1, 'Décrivez votre situation', 'Km parcourus, chauffage, surface, alimentation, équipements : quelques champs par catégorie.'),
      stepCard(2, 'Actionnez les curseurs d’effort', 'Part du vélo, isolation visée, pompe à chaleur, véhicule électrique, régimes alimentaires, seconde main…'),
      stepCard(3, 'Lisez des résultats auditables', 'Coûts, aides, émissions évitées et retour sur investissement. Chaque chiffre est accompagné de sa formule et de sa source.')
    ),
    h('p', {
      class: 'hint',
      text: 'Le moteur de calcul est déterministe : à mêmes entrées, mêmes résultats, toujours. Il tourne entièrement dans votre navigateur (inspiration Publicodes / Nos Gestes Climat). L’IA, optionnelle, sert uniquement à expliquer des résultats déjà calculés — jamais à les inventer.',
    })
  );

  const nav = h(
    'nav',
    { class: 'toc' },
    h(
      'div',
      { class: 'wrap' },
      h('a', { href: '#transport', text: 'Transport' }),
      h('a', { href: '#logement', text: 'Logement' }),
      h('a', { href: '#alimentation', text: 'Alimentation' }),
      h('a', { href: '#consommation', text: 'Consommation' }),
      h('a', { href: '#synthese', text: 'Synthèse' }),
      h('a', { href: '#sources', text: 'Sources' }),
      h('button', {
        class: 'linkbutton',
        text: '↺ Réinitialiser',
        onclick: () => {
          state = defaultState();
          explainEndpoint = DEFAULT_EXPLAIN_ENDPOINT;
          buildPage();
        },
      })
    )
  );

  const t = state.transport;
  const transportSection = categorySection(
    'Transport',
    'transport',
    'Transport',
    'Facteurs d’émission cycle de vie par véhicule (ADEME Base Empreinte®) ; reports modaux vers le vélo et les transports en commun.',
    h(
      'div',
      { class: 'fields' },
      checkboxField(t.hasCar, 'Je possède une voiture', (v) => { t.hasCar = v; refresh(); }),
      selectField(
        t.carEnergy,
        [
          { value: 'essence', label: 'Essence' },
          { value: 'diesel', label: 'Diesel' },
          { value: 'hybride', label: 'Hybride' },
          { value: 'electrique', label: 'Électrique' },
        ],
        { label: 'Motorisation actuelle' },
        (v) => { t.carEnergy = v as typeof t.carEnergy; refresh(); }
      ),
      selectField(
        t.carSize,
        [
          { value: 'citadine', label: 'Citadine (×0,85)' },
          { value: 'berline', label: 'Berline (×1,12)' },
          { value: 'suv', label: 'SUV (×1,45)' },
        ],
        { label: 'Gabarit' },
        (v) => { t.carSize = v as typeof t.carSize; refresh(); }
      ),
      numberField(t.kmPerYear, { label: 'Kilomètres parcourus par an', min: 0, unit: 'km/an' }, (v) => {
        t.kmPerYear = v ?? 0; refresh();
      })
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(t.bikeShare, { label: 'Part des trajets reportée au vélo / à la marche' }, (v) => {
        t.bikeShare = v; refresh();
      }),
      rangeField(t.transitShare, { label: 'Part des trajets reportée aux transports en commun', hint: 'Comptabilisés en bus urbain' }, (v) => {
        t.transitShare = v; refresh();
      }),
      checkboxField(t.switchToEv, 'Je remplace ma thermique par un véhicule électrique', (v) => {
        t.switchToEv = v; refresh();
      }),
      numberField(t.evPriceEur, { label: 'Prix d’achat du VE', min: 0, unit: '€' }, (v) => {
        t.evPriceEur = v ?? 0; refresh();
      }),
      numberField(t.evAidEur, { label: 'Aides à l’achat du VE (bonus, prime…)', min: 0, unit: '€, voir service-public.fr' }, (v) => {
        t.evAidEur = v ?? 0; refresh();
      }),
      numberField(t.transitPassEurPerMonth, { label: 'Abonnement transports en commun', min: 0, unit: '€/mois' }, (v) => {
        t.transitPassEurPerMonth = v ?? 0; refresh();
      }),
      numberField(t.bikeEquipmentEur, { label: 'Équipement vélo (achat + entretien initial)', min: 0, unit: '€' }, (v) => {
        t.bikeEquipmentEur = v ?? 0; refresh();
      })
    )
  );

  const l = state.logement;
  const logementSection = categorySection(
    'Logement',
    'logement',
    'Logement & chauffage',
    'Besoin de chauffage saisi ou estimé (surface × classe DPE), isolation, pompe à chaleur (SCOP 3,5) et aides MaPrimeRénov’.',
    h(
      'div',
      { class: 'fields' },
      numberField(l.surfaceM2, { label: 'Surface habitable', min: 1, unit: 'm²' }, (v) => {
        l.surfaceM2 = v ?? 1; refresh();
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
        (v) => { l.heatingEnergy = v as typeof l.heatingEnergy; refresh(); }
      ),
      numberField(l.annualHeatingKwh, { label: 'Consommation de chauffage connue', hint: 'Laissez vide pour une estimation via le DPE', min: 0, unit: 'kWh/an' }, (v) => {
        l.annualHeatingKwh = v; refresh();
      }),
      selectField(
        l.dpeClass,
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => ({ value: c, label: `DPE ${c}` })),
        { label: 'Classe DPE (si consommation inconnue)' },
        (v) => { l.dpeClass = v as typeof l.dpeClass; refresh(); }
      ),
      selectField(
        l.incomeProfile,
        [
          { value: 'tres_modeste', label: 'Revenus très modestes (profil bleu)' },
          { value: 'modeste', label: 'Revenus modestes (profil jaune)' },
          { value: 'intermediaire', label: 'Revenus intermédiaires (profil violet)' },
          { value: 'superieur', label: 'Revenus supérieurs (profil rose)' },
        ],
        { label: 'Profil de revenus MaPrimeRénov’' },
        (v) => { l.incomeProfile = v as typeof l.incomeProfile; refresh(); }
      )
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(l.insulationEffort, { label: 'Effort d’isolation : réduction des besoins de chauffage', min: 0, max: 0.6, step: 0.05, hint: 'ITE seule ≈ 25 % ; rénovation globale jusqu’à 60 %' }, (v) => {
        l.insulationEffort = v; refresh();
      }),
      numberField(l.wallAreaM2, { label: 'Surface de murs à isoler', hint: 'Vide = 0,8 × surface habitable', min: 0, unit: 'm²' }, (v) => {
        l.wallAreaM2 = v; refresh();
      }),
      numberField(l.insulationCostPerM2Eur, { label: 'Coût de l’isolation', min: 0, unit: '€/m² (ITE : 120–270 €/m²)' }, (v) => {
        l.insulationCostPerM2Eur = v ?? 0; refresh();
      }),
      numberField(l.insulationAidPerM2Eur, { label: 'Aide à l’isolation', min: 0, unit: '€/m² (MaPrimeRénov’, selon profil)' }, (v) => {
        l.insulationAidPerM2Eur = v ?? 0; refresh();
      }),
      checkboxField(l.installHeatPump, 'J’installe une pompe à chaleur air/eau', (v) => {
        l.installHeatPump = v; refresh();
      }),
      numberField(l.heatPumpCostEur, { label: 'Coût d’installation de la PAC', min: 0, unit: '€ (fourchette : 11 000–18 000 €)' }, (v) => {
        l.heatPumpCostEur = v ?? 0; refresh();
      }),
      numberField(l.heatPumpAidEur, { label: 'Aide PAC personnalisée', hint: '0 = barème MaPrimeRénov’ selon profil', min: 0, unit: '€' }, (v) => {
        l.heatPumpAidEur = v ?? 0; refresh();
      })
    )
  );

  const a = state.alimentation;
  const alimentationSection = categorySection(
    'Alimentation',
    'alimentation',
    'Alimentation',
    'Référence : 2,1 tCO2e/an/personne (Nos Gestes Climat). Régime végétarien : −1,12 t (Carbone 4, 2019). Volet financier non modélisé en V1.',
    h(
      'div',
      { class: 'fields' },
      numberField(a.persons, { label: 'Nombre de personnes au foyer', min: 1, step: 1 }, (v) => {
        a.persons = Math.max(1, Math.round(v ?? 1)); refresh();
      })
    ),
    h(
      'div',
      { class: 'fields' },
      selectField(
        a.diet,
        [
          { value: 'tres_carne', label: 'Très carné (hypothèse +30 %)' },
          { value: 'carne_moyen', label: 'Carné moyen (référence)' },
          { value: 'flexitarien', label: 'Flexitarien (hypothèse −20 %)' },
          { value: 'vegetarien', label: 'Végétarien (Carbone 4 : −1,12 t)' },
          { value: 'vegetalien', label: 'Végétalien (hypothèse −40 %)' },
        ],
        { label: 'Régime alimentaire visé' },
        (v) => { a.diet = v as typeof a.diet; refresh(); }
      ),
      checkboxField(a.localFood, 'Je privilégie les circuits courts (−0,17 t, Carbone 4)', (v) => {
        a.localFood = v; refresh();
      })
    )
  );

  const c = state.consommation;
  const consommationSection = categorySection(
    'Consommation',
    'consommation',
    'Consommation (biens durables)',
    'Empreintes de fabrication annualisées sur la durée de vie des biens ; seconde main / reconditionné : −70 % de production (hypothèse). Valeurs unitaires indicatives (ADEME Impact CO₂).',
    h(
      'div',
      { class: 'fields' },
      numberField(c.jeansPerYear, { label: 'Jean(s) neuf(s) acheté(s) par an', min: 0, step: 1 }, (v) => {
        c.jeansPerYear = v ?? 0; refresh();
      })
    ),
    h(
      'div',
      { class: 'fields' },
      rangeField(c.smartphoneYears, { label: 'Durée de conservation du smartphone', min: 1, max: 10, step: 1, unit: ' ans' }, (v) => {
        c.smartphoneYears = v; refresh();
      }),
      rangeField(c.laptopYears, { label: 'Durée de conservation de l’ordinateur', min: 1, max: 15, step: 1, unit: ' ans' }, (v) => {
        c.laptopYears = v; refresh();
      }),
      rangeField(c.secondHandShare, { label: 'Part d’achats de seconde main / reconditionné' }, (v) => {
        c.secondHandShare = v; refresh();
      })
    )
  );

  summarySlot = h('div', { class: 'results', 'data-result-for': 'Synthese' });
  const explainOutput = h('div', { id: 'explain-output' });
  const explainButton = h('button', { class: 'action', id: 'explain-button', text: '✨ Expliquer mes résultats avec l’IA' });
  explainButton.addEventListener('click', async () => {
    explainButton.setAttribute('disabled', '');
    explainOutput.textContent = 'Génération de l’explication en cours…';
    try {
      const text = await explainResults(explainEndpoint, state, results);
      explainOutput.textContent =
        text +
        '\n\n— Texte généré par un modèle d’IA à partir de vos résultats calculés par le moteur déterministe. Les chiffres restent ceux du moteur ; vérifiez-les dans le détail des calculs.';
    } catch (err) {
      explainOutput.textContent = err instanceof Error ? err.message : String(err);
    } finally {
      explainButton.removeAttribute('disabled');
    }
  });

  const syntheseSection = h(
    'section',
    { class: 'category', id: 'synthese' },
    h('h2', { text: '📊 Synthèse' }),
    h('p', { class: 'section-intro', text: 'Périmètre : les quatre catégories simulées, hors services publics et autres postes non modélisés.' }),
    summarySlot,
    h(
      'div',
      { class: 'actions' },
      h('button', { class: 'action secondary', text: 'Exporter en JSON', onclick: () => exportJson(state, results) }),
      h('button', { class: 'action secondary', text: 'Exporter en PDF (impression)', onclick: () => exportPdf() })
    ),
    h('h3', { text: 'Explication par l’IA (optionnelle)' }),
    h('p', {
      class: 'hint',
      text: 'Un modèle Mistral commente vos résultats déjà calculés. La clé API reste côté serveur. L’URL du backend de production est préremplie ; vous pouvez la remplacer par celle de votre propre instance (voir backend/README.md).',
    }),
    h(
      'div',
      { class: 'fields' },
      h(
        'div',
        { class: 'field' },
        h('label', { text: 'URL du service d’explication' }),
        h('input', {
          type: 'text',
          value: DEFAULT_EXPLAIN_ENDPOINT,
          placeholder: 'https://votre-backend.exemple.fr',
          oninput: (e: Event) => { explainEndpoint = (e.target as HTMLInputElement).value; },
        })
      )
    ),
    h('div', { class: 'actions' }, explainButton),
    explainOutput
  );

  const sourcesSection = h(
    'section',
    { class: 'category', id: 'sources' },
    h('h2', { text: '🔬 Sources et fiabilité' }),
    h('p', {
      class: 'section-intro',
      text: 'Chaque paramètre du moteur est associé à une source. Badge « sourcé » : valeur publiée vérifiable. Badge « indicatif » : ordre de grandeur ou hypothèse de modélisation à consolider — assumé et signalé.',
    }),
    h(
      'ul',
      { class: 'sources' },
      ...SOURCES.map((s) =>
        h(
          'li',
          {},
          h('span', { class: `badge ${s.reliability}`, text: s.reliability === 'sourced' ? 'sourcé' : 'indicatif' }),
          ' ',
          h('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.label }),
          s.note ? h('div', { class: 'hint', text: s.note }) : null
        )
      )
    )
  );

  const notice = h('div', {
    class: 'notice',
    text: '⚠️ Avertissement : les résultats sont des ordres de grandeur pédagogiques issus de modèles simplifiés et sourcés. Ils ne remplacent ni un audit énergétique professionnel, ni un devis, ni un conseil personnalisé. Les aides (MaPrimeRénov’, bonus…) évoluent : vérifiez les barèmes officiels sur france-renov.gouv.fr et service-public.fr.',
  });

  const footer = h(
    'footer',
    {},
    h(
      'div',
      { class: 'wrap' },
      h('p', {
        text: 'Le coût de la transition — projet open source. Moteur déterministe inspiré de Publicodes / Nos Gestes Climat. Paradigme : raisonner en flux physiques pour changer avant de subir (esprit GIEC et J.-M. Jancovici).',
      }),
      h('p', { text: 'Aucune donnée personnelle collectée, aucun compte, aucun traceur. Les calculs tournent dans votre navigateur.' })
    )
  );

  app.replaceChildren(
    header,
    h('main', {}, methodo),
    nav,
    h('main', {}, notice, transportSection, logementSection, alimentationSection, consommationSection, syntheseSection, sourcesSection),
    footer
  );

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
