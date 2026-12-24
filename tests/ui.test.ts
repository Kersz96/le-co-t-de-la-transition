// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Tests d'interface : ils montent la vraie page (buildPage) dans jsdom.
 * Ils vérifient les résultats par catégorie, les volets financiers,
 * la bulle MaPrimeRénov', la synthèse collective, l'absence d'URL IA en frontend
 * et le filtrage des sources scientifiques.
 */

async function loadApp(): Promise<void> {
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

describe('affichage des résultats par catégorie', () => {
  it('les quatre sections affichent leurs résultats, leur volet financier et leur graphique dès le chargement', async () => {
    await loadApp();
    for (const key of ['Transport', 'Logement', 'Alimentation', 'Consommation']) {
      const el = slot(key);
      expect(el.querySelector('svg'), `graphique manquant pour ${key}`).not.toBeNull();
      expect(el.textContent).toContain('Résultats');
      expect(el.textContent).toContain('Émissions');
      expect(el.textContent).toContain('Coût actuel');
      expect(el.textContent).toContain('Économie annuelle');
      expect(el.textContent).not.toContain('NaN');
    }
  });

  it('aucun NaN nulle part dans la page', async () => {
    await loadApp();
    expect(document.body.textContent).not.toContain('NaN');
    expect(document.body.innerHTML).not.toContain('NaN');
  });

  it('utilise le titre lisible « Situation projetée de transition » dans les encadrés', async () => {
    await loadApp();
    const titles = Array.from(document.querySelectorAll('.fieldgroup-title')).map((el) => el.textContent);
    expect(titles.some((t) => t?.includes('Situation projetée de transition'))).toBe(true);
    expect(document.body.textContent).not.toContain('curseurs d’effort');
  });

  it('le curseur d’isolation met à jour les résultats du Logement et le libellé qualitatif', async () => {
    await loadApp();
    const before = slot('Logement').textContent ?? '';
    setRange('logement', 0, '0.3');
    const after = slot('Logement').textContent ?? '';
    expect(after).not.toBe(before);
    expect(after).not.toContain('NaN');
    expect(slot('Logement').querySelector('svg')).not.toBeNull();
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
    tabs[1].click(); // Île-de-France
    expect(pop!.textContent).toContain('24 031 €');
  });

  it('les curseurs de Consommation mettent à jour les résultats CO₂ et budget', async () => {
    await loadApp();
    const before = slot('Consommation').textContent ?? '';
    setRange('consommation', 0, '8'); // smartphone conservé 8 ans
    setRange('consommation', 2, '0.5'); // 50 % seconde main
    const after = slot('Consommation').textContent ?? '';
    expect(after).not.toBe(before);
    expect(after).not.toContain('NaN');
  });

  it('le champ surface du Logement recalcule les émissions', async () => {
    await loadApp();
    const input = document.querySelector<HTMLInputElement>('#logement input[type="number"]');
    expect(input).not.toBeNull();
    input!.value = '150';
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(slot('Logement').textContent).not.toContain('NaN');
    expect(slot('Logement').textContent).toContain('Émissions');
  });
});

describe('synthèse collective et filtres des sources', () => {
  it('met en perspective l’effet collectif dès qu’un effort est simulé', async () => {
    await loadApp();
    setRange('logement', 0, '0.25');
    const collective = document.querySelector('#collective-perspective');
    expect(collective).not.toBeNull();
    expect(collective!.textContent).toContain('banquise arctique');
    expect(collective!.textContent).toContain('359 MtCO₂e');

    const pills = collective!.querySelectorAll<HTMLButtonElement>('.scale-pill');
    expect(pills.length).toBeGreaterThanOrEqual(4);
    const beforeText = collective!.textContent;
    pills[3].click(); // Moitié de la France
    expect(document.querySelector('#collective-perspective')!.textContent).not.toBe(beforeText);
  });

  it('les filtres thématiques des sources filtrent la bibliographie', async () => {
    await loadApp();
    const allCount = document.querySelectorAll('#sources ul.sources li').length;
    expect(allCount).toBeGreaterThanOrEqual(20);
    const filters = document.querySelectorAll<HTMLButtonElement>('#sources .source-filter');
    filters[1].click(); // Climat
    const filteredCount = document.querySelectorAll('#sources ul.sources li').length;
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(allCount);
  });
});

describe('bouton d’explication IA (sans champ URL en frontend)', () => {
  it('n’affiche aucun champ URL dans la section Synthèse et appelle le backend par défaut', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        explanation: '**Votre trajectoire**\nExplication de test fidèle aux chiffres.',
        news_sources: [{ source: 'Bon Pote', title: 'Article climat test', link: 'https://bonpote.com' }],
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    await loadApp();
    expect(document.querySelector('#synthese input')).toBeNull();

    const button = document.querySelector<HTMLButtonElement>('#explain-button');
    expect(button).not.toBeNull();
    button!.click();

    await vi.waitFor(() => {
      expect(document.querySelector('#explain-output')!.textContent).toContain('Explication de test');
    });

    expect(document.querySelector('#explain-output')!.textContent).toContain('Article climat test');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toBe('https://le-cout-de-la-transition.onrender.com/api/explain');
  });

  it('affiche proprement le détail JSON d’erreur quand le backend est indisponible', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 502,
        text: async () => JSON.stringify({ detail: 'Budget API Mistral à activer côté serveur.' }),
      }))
    );
    await loadApp();
    document.querySelector<HTMLButtonElement>('#explain-button')!.click();
    await vi.waitFor(() => {
      const text = document.querySelector('#explain-output')!.textContent ?? '';
      expect(text).toContain('502');
      expect(text).toContain('Budget API Mistral');
      expect(text).not.toContain('{"detail"');
    });
  });
});

describe('réinitialisation', () => {
  it('le bouton Réinitialiser reconstruit la page avec les valeurs par défaut', async () => {
    await loadApp();
    setRange('logement', 0, '0.3');
    const modified = slot('Logement').textContent ?? '';
    const reset = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Réinitialiser')
    );
    expect(reset).toBeDefined();
    reset!.click();
    const restored = slot('Logement').textContent ?? '';
    expect(restored).not.toBe(modified);
    expect(restored).not.toContain('NaN');
  });
});
