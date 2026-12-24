// SPDX-License-Identifier: GPL-3.0-or-later

import { CLIMATE_BENCHMARKS } from '../engine/parameters';
import type { SimulationResult } from '../engine/types';
import type { RegionConfig } from '../regions/types';
import {
  COLOR_GAIN,
  COLOR_PROJECTED,
  formatEur,
  formatKg,
  formatTonnesAccessible,
} from './charts';
import { h } from './dom';
import { iconSvg } from './icons';

export interface CollectiveViewOptions {
  results: SimulationResult;
  persons: number;
  region: RegionConfig;
  selectedScale: number;
  onSelectScale: (scale: number) => void;
}

/**
 * Construit le panneau « Effet d'échelle : votre effort multiplié pour demain » :
 * - Jauge rétro segmentée vers le repère 2 tonnes/pers./an (horizon 2050)
 * - 3 cartes visuelles SVG dynamiques (banquise arctique, forêt vivante, mobilité & horizon 10 ans)
 * - Cascade visuelle SVG de l'effet multiplicateur collectif face aux émissions nationales
 * - Message nuancé, constructif et anti éco-anxiété
 */
export function renderCollectivePerspective(opts: CollectiveViewOptions): HTMLElement {
  const { results, region, selectedScale, onSelectScale } = opts;
  const persons = Math.max(1, opts.persons);
  const avoidedKg = results.totalCurrentCo2Kg - results.totalProjectedCo2Kg;

  const card = h('div', { class: 'collective-card', id: 'collective-perspective' });

  const headerBar = h(
    'div',
    { class: 'collective-bar' },
    h(
      'h4',
      {},
      iconSvg('globe', 20),
      avoidedKg > 0
        ? 'Effet d’échelle : votre effort multiplié pour demain'
        : 'Construire demain : votre effort à l’échelle collective'
    ),
    h('span', {
      class: 'section-num',
      text: region.label,
    })
  );

  const body = h('div', { class: 'collective-body' });

  // 1. Jauge segmentée rétro vers le cap 2 tonnes/pers./an (horizon 2050)
  const projectedPerPersonKg = results.totalProjectedCo2Kg / persons;
  const targetKg = CLIMATE_BENCHMARKS.parisTargetKgPerPerson;
  const reductionPct =
    results.totalCurrentCo2Kg > 0
      ? Math.max(0, Math.min(100, (avoidedKg / results.totalCurrentCo2Kg) * 100))
      : 0;
  const progressRatio =
    projectedPerPersonKg <= targetKg
      ? 1
      : Math.max(0.08, Math.min(0.95, targetKg / projectedPerPersonKg));
  const filledSegments = Math.max(1, Math.round(progressRatio * 20));
  const isNearTarget = projectedPerPersonKg <= targetKg * 1.25;

  const segments = h(
    'div',
    {
      class: 'retro-segments',
      role: 'progressbar',
      'aria-valuenow': String(Math.round(progressRatio * 100)),
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-label': 'Progression vers le repère climatique de 2 tonnes de CO₂ par personne et par an',
    },
    ...Array.from({ length: 20 }, (_, i) =>
      h('span', {
        class: `retro-seg${i < filledSegments ? ` is-filled${isNearTarget ? ' is-green' : ''}` : ''}`,
      })
    )
  );

  const gauge = h(
    'div',
    { class: 'retro-gauge' },
    h(
      'div',
      { class: 'retro-gauge-head' },
      h('strong', { text: 'Boussole 2050 (Accord de Paris : environ 2 tonnes de CO₂ par personne et par an)' }),
      h('span', {
        text:
          avoidedKg > 0
            ? `−${reductionPct.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} % sur votre périmètre simulé`
            : 'Ajustez un levier ci-dessus pour voir la trajectoire bouger',
      })
    ),
    segments,
    h('p', {
      class: 'retro-gauge-note',
      text: `Votre périmètre simulé projeté : ${formatKg(results.totalProjectedCo2Kg)} par an${
        persons > 1 ? ` (environ ${formatKg(projectedPerPersonKg)} par personne)` : ''
      }. Ce repère est une boussole collective à horizon 2050 — pas un examen individuel à réussir du jour au lendemain.`,
    })
  );

  // Cas initial : aucun gain positif encore actionné
  if (avoidedKg <= 0) {
    body.append(
      h('p', {
        class: 'collective-sub',
        text: 'Déplacez simplement un ou deux curseurs ci-dessus (mobilité douce, isolation, repas plus végétaux ou seconde main) : vous verrez aussitôt l’impact concret de votre choix, pour vous comme à l’échelle de millions de foyers.',
      }),
      gauge,
      buildNuancedManifesto(0, results.totalAnnualSavingsEur, region)
    );
    card.append(headerBar, body);
    return card;
  }

  // 2. Sélecteur d'échelle collective adapté au pays/territoire
  const scales = region.collectiveScales;
  const activeScaleObj = scales.find((s) => s.count === selectedScale) ?? scales[1] ?? scales[0];
  const activeCount = activeScaleObj.count;

  const avoidedTonnes = avoidedKg / 1000;
  const avoidedPerPersonTonnes = avoidedTonnes / persons;
  const collectiveAnnualTonnes = avoidedPerPersonTonnes * activeCount;
  const collectiveTenYearsTonnes = collectiveAnnualTonnes * 10;
  const countrySharePct = (collectiveAnnualTonnes / region.countryAnnualEmissionsTonnes) * 100;

  // Repères physiques concrets
  const personalIceM2 = Math.round(avoidedTonnes * CLIMATE_BENCHMARKS.arcticIceM2PerTonneCo2);
  const collectiveIceM2 = collectiveAnnualTonnes * CLIMATE_BENCHMARKS.arcticIceM2PerTonneCo2;
  const collectiveFootballPitches = collectiveIceM2 / CLIMATE_BENCHMARKS.footballPitchM2;

  const personalTrees = Math.max(1, Math.round(avoidedKg / CLIMATE_BENCHMARKS.treeAnnualAbsorptionKg));
  const collectiveTrees = Math.round((collectiveAnnualTonnes * 1000) / CLIMATE_BENCHMARKS.treeAnnualAbsorptionKg);

  const collectiveCarsOffRoad = Math.round((collectiveAnnualTonnes * 1000) / CLIMATE_BENCHMARKS.avgCarAnnualKg);
  const coalPlantsEquiv = collectiveAnnualTonnes / CLIMATE_BENCHMARKS.coalPlantAnnualTonnes;

  const scalePills = h(
    'div',
    { class: 'scale-pills', role: 'group', 'aria-label': 'Échelle de projection collective' },
    ...scales.map((s) =>
      h('button', {
        type: 'button',
        class: `scale-pill${activeCount === s.count ? ' is-active' : ''}`,
        text: s.label,
        onclick: () => onSelectScale(s.count),
      })
    )
  );

  // 3. Trois cartes visuelles SVG vivantes et explicites
  const iceSurfaceLabel = formatAreaAccessible(collectiveIceM2, collectiveFootballPitches);
  const treesLabel = formatCountAccessible(collectiveTrees, 'arbre', 'arbres');
  const carsLabel = formatCountAccessible(collectiveCarsOffRoad, 'voiture', 'voitures');

  const visualGrid = h(
    'div',
    { class: 'visual-impact-grid' },
    // Carte 1 : Banquise arctique préservée
    visualCard(
      buildArcticIceSvg(Math.min(1, Math.max(0.22, Math.log10(Math.max(10, collectiveIceM2)) / 8))),
      'Banquise arctique préservée chaque année',
      iceSurfaceLabel,
      `À votre seule échelle : environ ${personalIceM2.toLocaleString('fr-FR')} m² préservés par an (relation mesurée : 3 m² par tonne évitée, Notz & Stroeve, Science 2016).`
    ),
    // Carte 2 : Équivalent forêt vivante (absorption annuelle)
    visualCard(
      buildForestSvg(Math.min(18, Math.max(4, Math.round(Math.log10(Math.max(10, collectiveTrees)) * 2.6)))),
      'Équivalent en arbres matures (1 an d’absorption)',
      treesLabel,
      `À votre échelle : l’équivalent d’environ ${personalTrees.toLocaleString('fr-FR')} arbres adultes absorbant du CO₂ pendant un an (~25 kg par arbre et par an, repère ONF / ADEME).`
    ),
    // Carte 3 : Voitures thermiques retirées & cumul 10 ans
    visualCard(
      buildHorizonSvg(Math.min(1, Math.max(0.18, countrySharePct / 25))),
      'Voitures essence retirées des routes',
      carsLabel,
      coalPlantsEquiv >= 0.5
        ? `Soit l’équivalent d’environ ${coalPlantsEquiv.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} centrale(s) à charbon arrêtée(s), et ${formatTonnesAccessible(collectiveTenYearsTonnes)} évitées en 10 ans.`
        : `Et sur 10 ans, ce même élan collectif évite ${formatTonnesAccessible(collectiveTenYearsTonnes)} de CO₂ — de quoi infléchir durablement la courbe climatique.`
    )
  );

  // 4. Cascade visuelle collective (de 1 foyer à l'échelle nationale)
  const cascadeBox = buildCascadeSvgBox(
    avoidedPerPersonTonnes,
    activeCount,
    activeScaleObj.phrase,
    collectiveAnnualTonnes,
    countrySharePct,
    region
  );

  body.append(
    h('p', {
      class: 'collective-sub',
      text: `Votre scénario évite ${formatKg(avoidedKg)} de CO₂ par an${
        persons > 1 ? ` (environ ${formatKg(avoidedKg / persons)} par personne)` : ''
      }. Multiplié à l’échelle d’un territoire, un geste accessible devient une véritable transformation collective.`,
    }),
    gauge,
    h(
      'div',
      { class: 'scale-picker' },
      h('p', { class: 'scale-label', text: 'Choisissez une échelle collective pour donner vie aux chiffres :' }),
      scalePills
    ),
    visualGrid,
    cascadeBox,
    buildNuancedManifesto(avoidedKg, results.totalAnnualSavingsEur, region)
  );

  card.append(headerBar, body);
  return card;
}

function visualCard(svg: SVGElement, kicker: string, value: string, desc: string): HTMLElement {
  return h(
    'article',
    { class: 'visual-card' },
    h('div', { class: 'visual-card-art', 'aria-hidden': 'true' }, svg),
    h(
      'div',
      { class: 'visual-card-copy' },
      h('div', { class: 'visual-card-kicker', text: kicker }),
      h('div', { class: 'visual-card-value', text: value }),
      h('p', { class: 'visual-card-desc', text: desc })
    )
  );
}

function buildArcticIceSvg(fillRatio: number): SVGElement {
  const floeWidth = Math.round(90 + fillRatio * 120);
  const floeX = Math.round((260 - floeWidth) / 2);
  return parseSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 92">
      <rect x="0" y="0" width="260" height="92" rx="4" fill="#e3f5f7"/>
      <circle cx="222" cy="24" r="13" fill="#f5be2d" stroke="#1c1917" stroke-width="1.8"/>
      <path d="M0 54 H260 V92 H0 Z" fill="#2799a8"/>
      <path d="M12 72 Q36 66 60 72 T108 72 T156 72 T204 72 T252 72" fill="none" stroke="#fffaf0" stroke-width="1.8" opacity="0.65"/>
      <polygon points="${floeX},58 ${floeX + 16},40 ${floeX + floeWidth - 22},38 ${floeX + floeWidth},58 ${floeX + floeWidth - 10},68 ${floeX + 12},68" fill="#fffaf0" stroke="#1c1917" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="${floeX + 26},42 ${floeX + 46},25 ${floeX + 68},40" fill="#dff3f6" stroke="#1c1917" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="0" y1="54" x2="${floeX}" y2="54" stroke="#1c1917" stroke-width="1.5"/>
      <line x1="${floeX + floeWidth}" y1="54" x2="260" y2="54" stroke="#1c1917" stroke-width="1.5"/>
    </svg>
  `);
}

function buildForestSvg(treeCount: number): SVGElement {
  const clamped = Math.max(4, Math.min(18, treeCount));
  const trees: string[] = [];
  for (let i = 0; i < clamped; i++) {
    const x = 18 + (i * (224 / Math.max(1, clamped - 1)));
    const backRow = i % 2 === 1;
    const baseY = backRow ? 68 : 78;
    const hTree = backRow ? 26 : 32;
    const fill = i % 3 === 0 ? '#16794b' : i % 3 === 1 ? '#2c9665' : '#43aa78';
    trees.push(
      `<line x1="${x.toFixed(1)}" y1="${baseY}" x2="${x.toFixed(1)}" y2="${baseY - 12}" stroke="#1c1917" stroke-width="2"/>` +
        `<polygon points="${x.toFixed(1)},${baseY - hTree} ${(x - 11).toFixed(1)},${baseY - 10} ${(x + 11).toFixed(1)},${baseY - 10}" fill="${fill}" stroke="#1c1917" stroke-width="1.6" stroke-linejoin="round"/>`
    );
  }
  return parseSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 92">
      <rect x="0" y="0" width="260" height="92" rx="4" fill="#fef6db"/>
      <path d="M0 66 Q75 56 150 64 T260 62 V92 H0 Z" fill="#cdebd9" stroke="#1c1917" stroke-width="1.5"/>
      ${trees.join('')}
    </svg>
  `);
}

function buildHorizonSvg(progress: number): SVGElement {
  const greenWidth = Math.round(52 + progress * 170);
  return parseSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 92">
      <rect x="0" y="0" width="260" height="92" rx="4" fill="#eeeefc"/>
      <rect x="14" y="18" width="232" height="22" rx="4" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8"/>
      <rect x="14" y="18" width="${greenWidth}" height="22" rx="4" fill="#16794b" stroke="#1c1917" stroke-width="1.8"/>
      <circle cx="52" cy="68" r="10" fill="none" stroke="#4f4bc9" stroke-width="2.2"/>
      <circle cx="88" cy="68" r="10" fill="none" stroke="#4f4bc9" stroke-width="2.2"/>
      <path d="M52 68 L66 50 L80 68 M66 50 L88 68 M62 46 H74" fill="none" stroke="#1c1917" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="132" y="52" width="54" height="20" rx="4" fill="#ea7317" stroke="#1c1917" stroke-width="1.8"/>
      <rect x="140" y="56" width="14" height="8" rx="1" fill="#fffaf0" stroke="#1c1917" stroke-width="1.3"/>
      <rect x="159" y="56" width="18" height="8" rx="1" fill="#fffaf0" stroke="#1c1917" stroke-width="1.3"/>
      <circle cx="144" cy="74" r="5" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8"/>
      <circle cx="174" cy="74" r="5" fill="#fffaf0" stroke="#1c1917" stroke-width="1.8"/>
      <line x1="202" y1="62" x2="238" y2="62" stroke="#16794b" stroke-width="2.5" stroke-linecap="round"/>
      <polyline points="228,53 238,62 228,71" fill="none" stroke="#16794b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `);
}

function buildCascadeSvgBox(
  avoidedPerPersonTonnes: number,
  activeCount: number,
  activePhrase: string,
  collectiveAnnualTonnes: number,
  countrySharePct: number,
  region: RegionConfig
): HTMLElement {
  const scales = region.collectiveScales;
  const maxTonnes = Math.max(
    ...scales.map((s) => s.count * avoidedPerPersonTonnes),
    0.001
  );

  const width = 620;
  const rowH = 34;
  const leftCol = 215;
  const rightCol = 155;
  const barMax = width - leftCol - rightCol - 10;
  const height = scales.length * rowH + 14;

  const rowsSvg = scales
    .map((s, idx) => {
      const y = idx * rowH + 8;
      const tonnes = s.count * avoidedPerPersonTonnes;
      const w = Math.max(12, (tonnes / maxTonnes) * barMax);
      const isActive = s.count === activeCount;
      const fill = isActive ? COLOR_GAIN : COLOR_PROJECTED;
      const opacity = isActive ? '1' : '0.45';
      const labelWeight = isActive ? '700' : '600';
      return `
        <text x="0" y="${y + 17}" font-size="12.5" font-weight="${labelWeight}" fill="#1c1917">${escapeXml(s.label)}</text>
        <rect x="${leftCol}" y="${y + 4}" width="${barMax}" height="18" rx="3" fill="#fffaf0" stroke="#1c1917" stroke-width="1.2"/>
        <rect x="${leftCol}" y="${y + 4}" width="${w.toFixed(1)}" height="18" rx="3" fill="${fill}" fill-opacity="${opacity}" stroke="#1c1917" stroke-width="1.2"/>
        <text x="${leftCol + barMax + 10}" y="${y + 17}" font-size="12" font-weight="700" fill="${isActive ? COLOR_GAIN : '#44403c'}">${escapeXml(formatTonnesAccessible(tonnes))}</text>
      `;
    })
    .join('');

  const shareText =
    countrySharePct >= 0.1
      ? `${countrySharePct.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % ${region.countryEmissionsCaption}`
      : `moins de 0,1 % ${region.countryEmissionsCaption}`;

  const svg = parseSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Progression des émissions évitées selon le nombre de personnes mobilisées">${rowsSvg}</svg>`
  );

  return h(
    'div',
    { class: 'cascade-box' },
    h(
      'div',
      { class: 'cascade-box-head' },
      h('p', {
        class: 'cascade-box-title',
        text: `Si ${activePhrase} ce même pas : ${formatTonnesAccessible(collectiveAnnualTonnes)} évitées chaque année`,
      }),
      h('span', { class: 'cascade-box-sub', text: `Soit ${shareText}` })
    ),
    svg
  );
}

/**
 * Message volontairement nuancé, chaleureux et anti éco-anxiété :
 * valorise l'agentivité, le progrès par étapes et les bénéfices immédiats.
 */
function buildNuancedManifesto(
  avoidedKg: number,
  annualSavingsEur: number,
  region: RegionConfig
): HTMLElement {
  const firstParagraph =
    avoidedKg > 0
      ? `Pas besoin de viser la perfection ni de tout bouleverser d’un coup : votre scénario évite déjà ${formatKg(avoidedKg)} par an, et chaque pas choisi à votre rythme compte pour de bon. En climat, rien n’est jamais « trop petit » ou « trop tard » — chaque tonne évitée est définitivement gagnée pour les décennies à venir (GIEC, 2023).`
      : `La transition n’est pas une course à la perfection individuelle, ni un motif de culpabilité : c’est un projet collectif passionnant que chacun peut aborder étape par étape, selon ses moyens et son quotidien.`;

  const secondParagraph =
    annualSavingsEur > 0
      ? `Surtout, ces choix ne sont pas des privations : ici, ils libèrent environ ${formatEur(annualSavingsEur)} par an sur votre budget, tout en apportant des bénéfices immédiats (logement plus confortable, air plus sain, déplacements apaisés). Les gestes citoyens et les politiques publiques avancent ensemble : en changeant nos habitudes en ${region.countryName} et en Europe, nous rendons les alternatives durables plus accessibles et nous dessinons concrètement le monde vivable de demain.`
      : `Les gestes individuels ne portent pas tout seuls le poids du monde — ils s’appuient sur les infrastructures, les entreprises et les décisions publiques. Mais chacun de nos choix envoie un signal concret, fait baisser le coût des solutions bas-carbone et ouvre la voie à un quotidien plus sain, plus sobre et plus désirable pour les générations futures.`;

  return h(
    'div',
    { class: 'future-manifesto' },
    h(
      'p',
      {},
      h('strong', { text: 'Avancer sans culpabilité, mais avec envie : ' }),
      firstParagraph
    ),
    h('p', {}, secondParagraph)
  );
}

function formatAreaAccessible(m2: number, footballPitches: number): string {
  if (m2 >= 1_000_000) {
    const km2 = m2 / 1_000_000;
    return `${km2.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} km² (${Math.round(footballPitches).toLocaleString('fr-FR')} terrains de foot)`;
  }
  if (footballPitches >= 1) {
    return `${Math.round(footballPitches).toLocaleString('fr-FR')} terrains de foot`;
  }
  return `${Math.round(m2).toLocaleString('fr-FR')} m²`;
}

function formatCountAccessible(count: number, singular: string, plural: string): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} millions de ${plural}`;
  }
  if (count >= 10_000) {
    return `${Math.round(count / 1000).toLocaleString('fr-FR')} 000 ${plural}`;
  }
  return `${count.toLocaleString('fr-FR')} ${count > 1 ? plural : singular}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseSvg(markup: string): SVGElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = markup.trim();
  return wrapper.firstElementChild as SVGElement;
}
