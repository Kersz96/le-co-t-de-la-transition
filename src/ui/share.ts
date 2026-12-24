// SPDX-License-Identifier: GPL-3.0-or-later

import { SITE_CANONICAL_URL } from '../config';
import type {
  CarEnergy,
  CarSize,
  Diet,
  DpeClass,
  HeatingEnergy,
  IncomeProfile,
  SimulationResult,
  SimulatorInputs,
} from '../engine/types';
import { isRegionId, type RegionConfig, type RegionId } from '../regions/index';
import { formatEur, formatKg } from './charts';
import { h } from './dom';
import { iconSvg, type IconName } from './icons';

/**
 * Encodage/décodage compact d'une simulation dans l'URL (?region=...&s=...#synthese)
 * et modale de partage rétro-éditoriale (copie directe au clic + réseaux sociaux).
 *
 * Aucune donnée n'est stockée sur un serveur : toute la synthèse tient dans le lien.
 */

interface CompactSharePayload {
  v: 1;
  r: RegionId;
  sc?: number;
  t?: Partial<SimulatorInputs['transport']>;
  l?: Partial<SimulatorInputs['logement']>;
  a?: Partial<SimulatorInputs['alimentation']>;
  c?: Partial<SimulatorInputs['consommation']>;
}

const VALID_CAR_ENERGY: CarEnergy[] = ['essence', 'diesel', 'hybride', 'electrique'];
const VALID_CAR_SIZE: CarSize[] = ['citadine', 'berline', 'suv'];
const VALID_HEATING: HeatingEnergy[] = ['gaz', 'fioul', 'electricite', 'bois'];
const VALID_DPE: DpeClass[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const VALID_INCOME: IncomeProfile[] = ['tres_modeste', 'modeste', 'intermediaire', 'superieur'];
const VALID_DIET: Diet[] = ['tres_carne', 'carne_moyen', 'flexitarien', 'vegetarien', 'vegetalien'];

function diffObject<T extends object>(current: T, baseline: T): Partial<T> | undefined {
  const diff: Partial<T> = {};
  let hasDiff = false;
  for (const key of Object.keys(current) as (keyof T)[]) {
    if (current[key] !== baseline[key]) {
      diff[key] = current[key];
      hasDiff = true;
    }
  }
  return hasDiff ? diff : undefined;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function buildShareUrl(
  inputs: SimulatorInputs,
  baseline: SimulatorInputs,
  region: RegionConfig,
  selectedScale: number
): string {
  const payload: CompactSharePayload = {
    v: 1,
    r: region.id,
    sc: selectedScale,
  };
  const tDiff = diffObject(inputs.transport, baseline.transport);
  const lDiff = diffObject(inputs.logement, baseline.logement);
  const aDiff = diffObject(inputs.alimentation, baseline.alimentation);
  const cDiff = diffObject(inputs.consommation, baseline.consommation);
  if (tDiff) payload.t = tDiff;
  if (lDiff) payload.l = lDiff;
  if (aDiff) payload.a = aDiff;
  if (cDiff) payload.c = cDiff;

  const encoded = toBase64Url(JSON.stringify(payload));
  const baseUrl = resolveBasePageUrl();
  const url = new URL(baseUrl);
  url.searchParams.set('region', region.id);
  url.searchParams.set('s', encoded);
  url.hash = 'synthese';
  return url.toString();
}

function resolveBasePageUrl(): string {
  try {
    const loc = window.location;
    if (loc.hostname.endsWith('github.io')) {
      return SITE_CANONICAL_URL;
    }
    if (loc.origin && loc.origin !== 'null') {
      const normalizedPath = loc.pathname.replace('/le-co-t-de-la-transition/', '/le-cout-de-la-transition/');
      return `${loc.origin}${normalizedPath}`;
    }
  } catch {
    // Repli sur l'URL canonique.
  }
  return SITE_CANONICAL_URL;
}

function clampNum(v: unknown, fallback: number, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function clampNullableNum(v: unknown, fallback: number | null, min: number, max: number): number | null {
  if (v === null) return null;
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function pickEnum<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

export interface DecodedShare {
  inputs: SimulatorInputs;
  selectedScale?: number;
  isShared: boolean;
}

export function decodeSharedFromSearch(
  search: string,
  createDefaultState: (regionId: RegionId) => SimulatorInputs
): DecodedShare | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('s');
    if (!raw) return null;
    const json = fromBase64Url(raw);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<CompactSharePayload>;
    if (!parsed || typeof parsed !== 'object') return null;

    const urlRegion = params.get('region');
    const regionId: RegionId = isRegionId(parsed.r)
      ? parsed.r
      : isRegionId(urlRegion)
        ? urlRegion
        : 'fr';

    const state = createDefaultState(regionId);

    if (parsed.t && typeof parsed.t === 'object') {
      const src = parsed.t;
      const dst = state.transport;
      if (typeof src.hasCar === 'boolean') dst.hasCar = src.hasCar;
      dst.carEnergy = pickEnum(src.carEnergy, VALID_CAR_ENERGY, dst.carEnergy);
      dst.carSize = pickEnum(src.carSize, VALID_CAR_SIZE, dst.carSize);
      dst.kmPerYear = clampNum(src.kmPerYear, dst.kmPerYear, 0, 200_000);
      dst.bikeShare = clampNum(src.bikeShare, dst.bikeShare, 0, 1);
      dst.transitShare = clampNum(src.transitShare, dst.transitShare, 0, 1);
      if (typeof src.switchToEv === 'boolean') dst.switchToEv = src.switchToEv;
      dst.evPriceEur = clampNum(src.evPriceEur, dst.evPriceEur, 0, 300_000);
      dst.evAidEur = clampNum(src.evAidEur, dst.evAidEur, 0, 100_000);
      dst.transitPassEurPerMonth = clampNum(src.transitPassEurPerMonth, dst.transitPassEurPerMonth, 0, 2000);
      dst.bikeEquipmentEur = clampNum(src.bikeEquipmentEur, dst.bikeEquipmentEur, 0, 30_000);
    }

    if (parsed.l && typeof parsed.l === 'object') {
      const src = parsed.l;
      const dst = state.logement;
      dst.surfaceM2 = clampNum(src.surfaceM2, dst.surfaceM2, 1, 2000);
      dst.heatingEnergy = pickEnum(src.heatingEnergy, VALID_HEATING, dst.heatingEnergy);
      dst.annualHeatingKwh = clampNullableNum(src.annualHeatingKwh, dst.annualHeatingKwh, 0, 500_000);
      dst.dpeClass = pickEnum(src.dpeClass, VALID_DPE, dst.dpeClass);
      dst.insulationEffort = clampNum(src.insulationEffort, dst.insulationEffort, 0, 0.6);
      dst.wallAreaM2 = clampNullableNum(src.wallAreaM2, dst.wallAreaM2, 0, 2000);
      dst.insulationCostPerM2Eur = clampNum(src.insulationCostPerM2Eur, dst.insulationCostPerM2Eur, 0, 2000);
      dst.insulationAidPerM2Eur = clampNum(src.insulationAidPerM2Eur, dst.insulationAidPerM2Eur, 0, 2000);
      if (typeof src.installHeatPump === 'boolean') dst.installHeatPump = src.installHeatPump;
      dst.heatPumpCostEur = clampNum(src.heatPumpCostEur, dst.heatPumpCostEur, 0, 100_000);
      dst.heatPumpAidEur = clampNum(src.heatPumpAidEur, dst.heatPumpAidEur, 0, 100_000);
      dst.incomeProfile = pickEnum(src.incomeProfile, VALID_INCOME, dst.incomeProfile);
    }

    if (parsed.a && typeof parsed.a === 'object') {
      const src = parsed.a;
      const dst = state.alimentation;
      dst.currentDiet = pickEnum(src.currentDiet, VALID_DIET, dst.currentDiet ?? 'carne_moyen');
      dst.diet = pickEnum(src.diet, VALID_DIET, dst.diet);
      if (typeof src.localFood === 'boolean') dst.localFood = src.localFood;
      dst.persons = Math.round(clampNum(src.persons, dst.persons, 1, 20));
      dst.monthlyBudgetEurPerPerson = clampNum(
        src.monthlyBudgetEurPerPerson,
        dst.monthlyBudgetEurPerPerson ?? 310,
        0,
        5000
      );
    }

    if (parsed.c && typeof parsed.c === 'object') {
      const src = parsed.c;
      const dst = state.consommation;
      dst.smartphoneYears = clampNum(src.smartphoneYears, dst.smartphoneYears, 1, 20);
      dst.laptopYears = clampNum(src.laptopYears, dst.laptopYears, 1, 20);
      dst.jeansPerYear = clampNum(src.jeansPerYear, dst.jeansPerYear, 0, 50);
      dst.secondHandShare = clampNum(src.secondHandShare, dst.secondHandShare, 0, 1);
      dst.smartphonePriceEur = clampNum(src.smartphonePriceEur, dst.smartphonePriceEur ?? 500, 0, 10_000);
      dst.laptopPriceEur = clampNum(src.laptopPriceEur, dst.laptopPriceEur ?? 800, 0, 15_000);
      dst.jeansPriceEur = clampNum(src.jeansPriceEur, dst.jeansPriceEur ?? 70, 0, 2000);
    }

    const selectedScale =
      typeof parsed.sc === 'number' && Number.isFinite(parsed.sc) && parsed.sc > 0
        ? parsed.sc
        : undefined;

    return { inputs: state, selectedScale, isShared: true };
  } catch {
    return null;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Repli via textarea sélectionnée.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export interface ShareModalOptions {
  shareUrl: string;
  results: SimulationResult;
  region: RegionConfig;
}

export function openShareModal(opts: ShareModalOptions): void {
  document.getElementById('share-modal')?.remove();

  const avoidedCo2 = Math.max(0, opts.results.totalCurrentCo2Kg - opts.results.totalProjectedCo2Kg);
  const savings = opts.results.totalAnnualSavingsEur;

  const shareMessage =
    avoidedCo2 > 1
      ? `J’ai simulé ma transition énergétique (${opts.region.label}) : ${formatKg(avoidedCo2)} de CO₂ évités par an${
          savings > 0 ? ` et environ ${formatEur(savings)} d’économies par an` : ''
        }. Découvrez ma synthèse et faites votre propre test :`
      : `Je viens de tester le simulateur libre « Le coût de la transition » (${opts.region.label}). Découvrez ma synthèse et faites votre propre test :`;

  const encodedUrl = encodeURIComponent(opts.shareUrl);
  const encodedText = encodeURIComponent(shareMessage);
  const encodedFull = encodeURIComponent(`${shareMessage} ${opts.shareUrl}`);
  const mailSubject = encodeURIComponent('Ma synthèse — Le coût de la transition');
  const mailBody = encodeURIComponent(
    `${shareMessage}\n\n${opts.shareUrl}\n\n(Cliquez sur « Faire mon propre test » en haut de la synthèse pour simuler votre propre scénario.)`
  );

  const socials: { name: string; icon: IconName; href: string }[] = [
    {
      name: 'LinkedIn',
      icon: 'socialLinkedin',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      name: 'X (Twitter)',
      icon: 'socialX',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      name: 'WhatsApp',
      icon: 'socialWhatsapp',
      href: `https://wa.me/?text=${encodedFull}`,
    },
    {
      name: 'Bluesky',
      icon: 'socialBluesky',
      href: `https://bsky.app/intent/compose?text=${encodedFull}`,
    },
    {
      name: 'Facebook',
      icon: 'socialFacebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      name: 'E-mail',
      icon: 'mail',
      href: `mailto:?subject=${mailSubject}&body=${mailBody}`,
    },
  ];

  const copyBadge = h('span', { class: 'share-copy-pill', text: 'Cliquer pour copier' });
  const copyStatus = h('p', {
    class: 'share-copy-status',
    id: 'share-copy-status',
    'aria-live': 'polite',
  });

  const handleCopy = async () => {
    const ok = await copyToClipboard(opts.shareUrl);
    if (ok) {
      copyBadge.textContent = 'Copié !';
      copyBadge.classList.add('is-copied');
      copyStatus.textContent = 'Lien copié dans votre presse-papiers. Vous pouvez le coller directement dans une conversation.';
    } else {
      copyStatus.textContent = 'Sélectionnez le lien ci-dessus pour le copier manuellement.';
    }
  };

  const linkBox = h(
    'button',
    {
      type: 'button',
      class: 'share-link-box',
      id: 'share-link-box',
      title: 'Cliquer pour copier le lien de votre synthèse',
      onclick: () => void handleCopy(),
    },
    h('span', { class: 'share-link-url', text: opts.shareUrl }),
    copyBadge
  );

  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKeyDown);

  const backdrop = h(
    'div',
    {
      class: 'modal-backdrop',
      id: 'share-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'share-modal-title',
      onclick: (e: Event) => {
        if (e.target === backdrop) close();
      },
    },
    h(
      'div',
      { class: 'modal-window' },
      h(
        'div',
        { class: 'window-bar orange' },
        h(
          'span',
          { class: 'window-bar-left' },
          iconSvg('share', 16),
          h('span', { id: 'share-modal-title', text: 'Partager ma synthèse et mon effet collectif' })
        ),
        h('button', {
          type: 'button',
          class: 'help-close',
          'aria-label': 'Fermer la fenêtre de partage',
          text: '×',
          onclick: close,
        })
      ),
      h(
        'div',
        { class: 'modal-body' },
        h(
          'div',
          { class: 'share-snapshot' },
          h(
            'div',
            { class: 'share-snap-item' },
            h('span', { class: 'share-snap-label', text: 'Localisation' }),
            h('strong', { text: opts.region.label })
          ),
          h(
            'div',
            { class: 'share-snap-item is-gain' },
            h('span', { class: 'share-snap-label', text: 'CO₂ évité' }),
            h('strong', { text: `${formatKg(avoidedCo2)}/an` })
          ),
          h(
            'div',
            { class: 'share-snap-item is-gain' },
            h('span', { class: 'share-snap-label', text: 'Budget annuel' }),
            h('strong', {
              text: savings >= 0 ? `+${formatEur(savings)}/an` : `${formatEur(savings)}/an`,
            })
          )
        ),
        h('p', {
          class: 'modal-lead',
          text: 'Cliquez directement sur le lien ci-dessous pour le copier. Votre destinataire ouvrira votre Synthèse et votre effet collectif, avec un bouton dédié pour faire son propre test.',
        }),
        linkBox,
        copyStatus,
        h('p', { class: 'scale-label', style: 'margin-top:1rem', text: 'Ou partager directement sur :' }),
        h(
          'div',
          { class: 'share-socials' },
          ...socials.map((s) =>
            h(
              'a',
              {
                class: 'social-btn',
                href: s.href,
                target: s.href.startsWith('mailto:') ? undefined : '_blank',
                rel: s.href.startsWith('mailto:') ? undefined : 'noopener noreferrer',
              },
              iconSvg(s.icon, 18),
              h('span', { text: s.name })
            )
          )
        ),
        h('p', {
          class: 'modal-footnote',
          text: 'Respect de la vie privée : aucun serveur n’enregistre votre simulation. Vos résultats sont simplement encodés dans le lien partagé.',
        })
      )
    )
  );

  document.body.appendChild(backdrop);
  linkBox.focus();
}
