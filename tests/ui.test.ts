// SPDX-License-Identifier: GPL-3.0-or-later
// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Tests d'interface : ils montent la vraie page dans jsdom et vérifient :
 * - le code couleur strict Actuel / Projeté / Évité sur toutes les catégories et la Synthèse,
 * - l'absence totale d'emojis et de jargon technique opaque,
 * - le sélecteur France / Belgique · Wallonie / Belgique · Bruxelles,
 * - les visuels SVG créatifs de l'effet d'échelle et le ton anti éco-anxiété,
 * - la transparence vie privée sur le bouton IA (sans champ URL en frontend).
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

  it('ne contient aucun emoji dans le rendu DOM ni aucun sigle opaque', async () => {
    await loadApp();
    setRange('logement', 0, '0.25');
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(text).not.toContain('MtCO₂e');
    expect(text).not.toContain('ktCO₂e');
    expect(text).not.toContain('curseurs d’effort');
    expect(text).not.toContain('NaN');
  });

  it('utilise le titre lisible « Situation projetée de transition » dans les encadrés', async () => {
    await loadApp();
    const titles = Array.from(document.querySelectorAll('.fieldgroup-title')).map((el) => el.textContent);
    expect(titles.some((t) => t?.includes('Situation projetée de transition'))).toBe(true);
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
  it('bascule en Wallonie (PEB, mazout, Rénopack oct. 2026, GAC, 98 millions de tonnes)', async () => {
    await loadApp();
    const walBtn = document.querySelector<HTMLButtonElement>('.region-btn[data-region="be-wal"]');
    expect(walBtn).not.toBeNull();
    walBtn!.click();

    const logementText = document.querySelector('#logement')!.textContent ?? '';
    expect(logementText).toContain('PEB');
    expect(logementText).toContain('Mazout');
    expect(logementText).toContain('Rénopack');
    expect(logementText).not.toContain('MaPrimeRénov');

    // Bulle "?" adaptée Wallonie (C1 à C4)
    document.querySelector<HTMLButtonElement>('#mpr-help-btn')!.click();
    const popText = document.querySelector('#mpr-help-popover')!.textContent ?? '';
    expect(popText).toContain('28 900 €');
    expect(popText).toContain('Rénopack');

    // Circuits courts adaptés Wallonie (GAC)
    expect(document.querySelector('#alimentation')!.textContent).toContain('GAC');

    // Effet d'échelle avec émissions belges en toutes lettres
    setRange('logement', 0, '0.25');
    expect(document.querySelector('#collective-perspective')!.textContent).toContain('98 millions de tonnes');

    // Régression : basculer de territoire conserve la position DOM du curseur fractionnaire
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
    const popText = document.querySelector('#mpr-help-popover')!.textContent ?? '';
    expect(popText).toContain('47 100 €');
    expect(popText).toContain('Isolé');
  });
});

describe('synthèse collective visuelle, anti éco-anxiété et sources', () => {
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

    const pills = collective!.querySelectorAll<HTMLButtonElement>('.scale-pill');
    expect(pills.length).toBeGreaterThanOrEqual(4);
    const beforeText = collective!.textContent;
    pills[3].click();
    expect(document.querySelector('#collective-perspective')!.textContent).not.toBe(beforeText);
  });

  it('les filtres thématiques des sources filtrent la bibliographie enrichie', async () => {
    await loadApp();
    const allCount = document.querySelectorAll('#sources ul.sources li').length;
    expect(allCount).toBeGreaterThanOrEqual(25);
    const filters = document.querySelectorAll<HTMLButtonElement>('#sources .source-filter');
    filters[1].click(); // Climat
    const filteredCount = document.querySelectorAll('#sources ul.sources li').length;
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(allCount);
  });
});

describe('transparence IA et licence GPLv3', () => {
  it('affiche la mention transparente de transfert vers Render et Google Gemini et transmet la région', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        explanation: '**Votre trajectoire**\nExplication claire fidèle aux chiffres.',
        news_sources: [{ source: 'Bon Pote', title: 'Article climat test', link: 'https://bonpote.com' }],
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    await loadApp('?region=be-wal');
    expect(document.querySelector('#synthese input')).toBeNull();

    const privacyText = document.querySelector('#ai-privacy-notice')!.textContent ?? '';
    expect(privacyText).toContain('Render');
    expect(privacyText).toContain('Google Gemini');
    expect(document.body.textContent).toContain('GPLv3');

    const button = document.querySelector<HTMLButtonElement>('#explain-button');
    button!.click();

    await vi.waitFor(() => {
      expect(document.querySelector('#explain-output')!.textContent).toContain('Explication claire');
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://le-cout-de-la-transition.onrender.com/api/explain');
    const sent = JSON.parse(String(init.body));
    expect(sent.region.id).toBe('be-wal');
  });

  it('affiche proprement le détail JSON d’erreur quand le backend est indisponible', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 502,
        text: async () => JSON.stringify({ detail: 'Le quota gratuit de l’API Gemini est temporairement atteint.' }),
      }))
    );
    await loadApp();
    document.querySelector<HTMLButtonElement>('#explain-button')!.click();
    await vi.waitFor(() => {
      const text = document.querySelector('#explain-output')!.textContent ?? '';
      expect(text).toContain('502');
      expect(text).toContain('quota gratuit');
      expect(text).not.toContain('{"detail"');
    });
  });
});

describe('réinitialisation', () => {
  it('le bouton Réinitialiser restaure les valeurs par défaut tout en gardant le territoire actif', async () => {
    await loadApp('?region=be-wal');
    setRange('logement', 0, '0.3');
    const modified = slot('Logement').textContent ?? '';
    const reset = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Réinitialiser')
    );
    expect(reset).toBeDefined();
    reset!.click();
    const restored = slot('Logement').textContent ?? '';
    expect(restored).not.toBe(modified);
    expect(document.querySelector('#logement')!.textContent).toContain('Rénopack');
  });
});
