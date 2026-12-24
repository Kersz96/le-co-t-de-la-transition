// SPDX-License-Identifier: GPL-3.0-or-later
// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Tests d'interface : montent la vraie page dans jsdom et vérifient :
 * - le code couleur strict Actuel / Projeté / Évité sur toutes les catégories et la Synthèse,
 * - l'absence totale d'emojis et de jargon opaque,
 * - le sélecteur "Votre localisation" (France, Wallonie, Bruxelles),
 * - les visuels SVG collectifs + décors alpins latéraux,
 * - le partage de synthèse par lien encodé (copie au clic, réseaux sociaux, "Faire mon propre test"),
 * - la roue de chargement IA,
 * - le pied de page (mise à jour, Work in progress, AZ96 en attente, fenêtre Signaler une erreur).
 */

async function loadApp(search = ''): Promise<void> {
  window.history.replaceState({}, '', `/${search}`);
  document.body.innerHTML = '<div id="app"></div>';
  vi.resetModules();
  await import('../src/main');
}

function slot(key: string): HTMLElement {
  const el = document.querySelector<HTMLElement>(`[data-result-for="${key}"]`);
  if (!el) throw new Error(`Emplacement de résultats introuvable : ${key}`);
  return el;
}

function setRange(sectionId: string, index: number, value: string): void {
  const input = document.querySelectorAll<HTMLInputElement>(`#${sectionId} input[type="range"]`)[index];
  if (!input) throw new Error(`Curseur ${index} introuvable dans #${sectionId}`);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

describe('code couleur unifié, résultats et accessibilité du langage', () => {
  it('chaque catégorie et la Synthèse distinguent Actuel / Projeté / Évité par code couleur cohérent', async () => {
    await loadApp();
    for (const key of ['Transport', 'Logement', 'Alimentation', 'Consommation', 'Synthese']) {
      const el = slot(key);
      expect(el.querySelector('svg'), `graphique manquant pour ${key}`).not.toBeNull();
      expect(el.querySelector('.metric.tone-current'), `tone-current manquant pour ${key}`).not.toBeNull();
      expect(el.querySelector('.metric.tone-projected'), `tone-projected manquant pour ${key}`).not.toBeNull();
      expect(el.querySelector('.metric.tone-gain'), `tone-gain manquant pour ${key}`).not.toBeNull();
      expect(el.textContent).not.toContain('NaN');
    }
  });

  it('affiche "Votre localisation", zéro emoji et aucun sigle technique opaque', async () => {
    await loadApp();
    setRange('logement', 0, '0.25');
    expect(document.querySelector('.region-label')?.textContent).toBe('Votre localisation');
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(text).not.toContain('MtCO₂e');
    expect(text).not.toContain('ktCO₂e');
    expect(text).not.toContain('curseurs d’effort');
    expect(text).not.toContain('NaN');
  });

  it('rend les décors latéraux abstraits sans les mentions textuelles retirées', async () => {
    await loadApp();
    const margins = document.querySelector('.alpine-margins');
    expect(margins).not.toBeNull();
    expect(margins!.querySelector('[data-motif="bricolage-diy"] svg')).not.toBeNull();
    expect(margins!.querySelector('[data-motif="atome-energie"] svg')).not.toBeNull();
    expect(margins!.querySelector('[data-motif="alpes"] svg')).not.toBeNull();
    expect(margins!.querySelector('[data-motif="mecanique-auto"] svg')).not.toBeNull();
    const svgText = margins!.textContent ?? '';
    expect(svgText).not.toContain('ATELIER');
    expect(svgText).not.toContain('ATOME');
    expect(svgText).not.toContain('ALPES');
    expect(svgText).not.toContain('MÉCA');
  });

  it('le curseur d’isolation met à jour les résultats du Logement et le libellé qualitatif', async () => {
    await loadApp();
    const before = slot('Logement').textContent ?? '';
    setRange('logement', 0, '0.3');
    const after = slot('Logement').textContent ?? '';
    expect(after).not.toBe(before);
    expect(document.querySelector('#logement .range-stage')?.textContent).toContain('Isolation des murs');
  });

  it('la bulle "?" MaPrimeRénov’ affiche les plafonds 2026 Hors IDF et Île-de-France', async () => {
    await loadApp();
    const btn = document.querySelector<HTMLButtonElement>('#mpr-help-btn');
    const pop = document.querySelector<HTMLElement>('#mpr-help-popover');
    expect(btn).not.toBeNull();
    expect(pop).not.toBeNull();
    expect(pop!.classList.contains('is-open')).toBe(false);

    btn!.click();
    expect(pop!.classList.contains('is-open')).toBe(true);
    expect(pop!.textContent).toContain('17 363 €');

    const tabs = pop!.querySelectorAll<HTMLButtonElement>('.help-tab');
    tabs[1].click();
    expect(pop!.textContent).toContain('24 031 €');
  });
});

describe('sélecteur multi-territoires (France, Belgique · Wallonie, Belgique · Bruxelles)', () => {
  it('bascule en Wallonie et conserve la position DOM des curseurs lors d’un second changement', async () => {
    await loadApp();
    document.querySelector<HTMLButtonElement>('.region-btn[data-region="be-wal"]')!.click();

    const logementText = document.querySelector('#logement')!.textContent ?? '';
    expect(logementText).toContain('PEB');
    expect(logementText).toContain('Mazout');
    expect(logementText).toContain('Rénopack');
    expect(logementText).not.toContain('MaPrimeRénov');

    document.querySelector<HTMLButtonElement>('#mpr-help-btn')!.click();
    expect(document.querySelector('#mpr-help-popover')!.textContent).toContain('28 900 €');

    expect(document.querySelector('#alimentation')!.textContent).toContain('GAC');

    setRange('logement', 0, '0.25');
    expect(document.querySelector('#collective-perspective')!.textContent).toContain('98 millions de tonnes');

    document.querySelector<HTMLButtonElement>('.region-btn[data-region="be-bru"]')!.click();
    const bruRange = document.querySelector<HTMLInputElement>('#logement input[type="range"]')!;
    expect(Number(bruRange.value)).toBeCloseTo(0.25, 2);
  });

  it('bascule à Bruxelles (PEB Bruxelles, RENOLUTION suspendues, RENO-BOOST / ECORENO)', async () => {
    await loadApp('?region=be-bru');
    const logementText = document.querySelector('#logement')!.textContent ?? '';
    expect(logementText).toContain('PEB Bruxelles');
    expect(logementText).toContain('RENO-BOOST');
    expect(logementText).toContain('RENOLUTION');

    document.querySelector<HTMLButtonElement>('#mpr-help-btn')!.click();
    expect(document.querySelector('#mpr-help-popover')!.textContent).toContain('47 100 €');
  });
});

describe('partage de synthèse et vue destinataire ("Faire mon propre test")', () => {
  it('remplace l’export JSON par une fenêtre Partager avec copie au clic et réseaux sociaux', async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    await loadApp('?region=be-wal');
    expect(document.body.textContent).not.toContain('Télécharger mes résultats (JSON)');

    setRange('logement', 0, '0.3');
    const shareBtn = document.querySelector<HTMLButtonElement>('#share-button');
    expect(shareBtn).not.toBeNull();
    shareBtn!.click();

    const modal = document.querySelector<HTMLElement>('#share-modal');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);

    const linkBox = modal!.querySelector<HTMLButtonElement>('#share-link-box');
    expect(linkBox).not.toBeNull();
    const sharedUrl = modal!.querySelector('.share-link-url')!.textContent ?? '';
    expect(sharedUrl).toContain('region=be-wal');
    expect(sharedUrl).toContain('&s=');
    expect(sharedUrl).toContain('#synthese');

    linkBox!.click();
    await vi.waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(sharedUrl);
      expect(modal!.querySelector('#share-copy-status')!.textContent).toContain('Lien copié');
    });

    const socialLinks = Array.from(modal!.querySelectorAll<HTMLAnchorElement>('.social-btn')).map(
      (a) => a.textContent?.trim()
    );
    expect(socialLinks).toContain('LinkedIn');
    expect(socialLinks).toContain('WhatsApp');
    expect(socialLinks).toContain('Bluesky');

    // Recharge la page avec le lien partagé : restaure le scénario et affiche le CTA "Faire mon propre test"
    const parsedUrl = new URL(sharedUrl);
    await loadApp(parsedUrl.search);

    const banner = document.querySelector<HTMLElement>('#shared-scenario-banner');
    expect(banner).not.toBeNull();
    expect(banner!.textContent).toContain('Belgique · Wallonie');
    const rangeAfterShare = document.querySelector<HTMLInputElement>('#logement input[type="range"]')!;
    expect(Number(rangeAfterShare.value)).toBeCloseTo(0.3, 2);

    // Clic sur "Faire mon propre test" réinitialise le scénario et retire la bannière
    document.querySelector<HTMLButtonElement>('#start-own-test-btn')!.click();
    expect(document.querySelector('#shared-scenario-banner')).toBeNull();
    expect(Number(document.querySelector<HTMLInputElement>('#logement input[type="range"]')!.value)).toBe(0);
  });
});

describe('synthèse collective, roue IA et transparence', () => {
  it('affiche les 3 cartes visuelles SVG, la cascade collective et la jauge segmentée', async () => {
    await loadApp();
    setRange('logement', 0, '0.25');
    const collective = document.querySelector('#collective-perspective');
    expect(collective).not.toBeNull();
    expect(collective!.querySelectorAll('.retro-seg').length).toBe(20);
    expect(collective!.querySelectorAll('.visual-card svg').length).toBe(3);
    expect(collective!.querySelector('.cascade-box svg')).not.toBeNull();
    expect(collective!.textContent).toContain('359 millions de tonnes');
    expect(collective!.textContent).toContain('sans culpabilité');
  });

  it('affiche une roue animée pendant l’appel IA puis le résultat formaté', async () => {
    let resolveFetch!: (val: unknown) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    await loadApp('?region=be-wal');
    expect(document.querySelector('#synthese input')).toBeNull();

    const button = document.querySelector<HTMLButtonElement>('#explain-button')!;
    button.click();

    // Pendant le chargement : la roue rétro .ai-spinner est affichée
    expect(document.querySelector('#explain-output .ai-spinner')).not.toBeNull();
    expect(button.querySelector('.ai-spinner')).not.toBeNull();
    expect(button.hasAttribute('disabled')).toBe(true);

    resolveFetch({
      ok: true,
      json: async () => ({
        explanation: '**Votre trajectoire**\nExplication claire fidèle aux chiffres.',
        news_sources: [{ source: 'Bon Pote', title: 'Article climat test', link: 'https://bonpote.com' }],
      }),
    });

    await vi.waitFor(() => {
      expect(document.querySelector('#explain-output')!.textContent).toContain('Explication claire');
    });
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(document.querySelector('#ai-privacy-notice')!.textContent).toContain('Google Gemini');
  });
});

describe('pied de page (mise à jour, AZ96, WIP) et signalement d’erreur', () => {
  it('affiche la date de mise à jour, Work in progress, AZ96 cliquable et ouvre la fenêtre Signaler une erreur', async () => {
    await loadApp();

    expect(document.querySelector('#last-updated')?.textContent).toContain('Dernière mise à jour :');
    expect(document.body.textContent).toContain('Work in progress');

    const creatorBtn = document.querySelector<HTMLButtonElement>('#creator-link');
    expect(creatorBtn).not.toBeNull();
    expect(creatorBtn!.textContent).toContain('AZ96');
    creatorBtn!.click();
    expect(document.querySelector('#creator-pending-note')!.textContent).toContain('en préparation');

    const reportButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).filter((b) =>
      b.textContent?.includes('Signaler une erreur')
    );
    expect(reportButtons.length).toBe(1);
    expect(document.querySelector('#sources button')?.textContent).not.toContain('Signaler');

    const reportBtn = document.querySelector<HTMLButtonElement>('#report-error-btn');
    expect(reportBtn).not.toBeNull();
    reportBtn!.click();

    const modal = document.querySelector<HTMLElement>('#report-modal');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toContain('AZ96');
    expect(modal!.textContent).not.toContain('romainzimmer');
    expect(modal!.textContent).not.toContain('proton.me');
    expect(modal!.textContent).not.toContain('@');
    expect(modal!.querySelectorAll('.report-kind-btn').length).toBe(4);
    expect(modal!.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);

    // Validation message vide
    modal!.querySelector<HTMLButtonElement>('#report-send-btn')!.click();
    expect(modal!.querySelector('#report-feedback')!.textContent).toContain('Merci d’écrire');
  });
});
