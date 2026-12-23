// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Tests d'interface : ils montent la vraie page (buildPage) dans jsdom.
 * Ils verrouillent notamment le bug où les sections « Logement » et
 * « Consommation » n'affichaient jamais leurs résultats (clé de jointure
 * titre affichée vs nom moteur).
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
  it('les quatre sections affichent leurs résultats et leur graphique dès le chargement', async () => {
    await loadApp();
    for (const key of ['Transport', 'Logement', 'Alimentation', 'Consommation']) {
      const el = slot(key);
      expect(el.querySelector('svg'), `graphique manquant pour ${key}`).not.toBeNull();
      expect(el.textContent).toContain('Résultats');
      expect(el.textContent).toContain('Émissions');
      expect(el.textContent).not.toContain('NaN');
    }
  });

  it('aucun NaN nulle part dans la page', async () => {
    await loadApp();
    expect(document.body.textContent).not.toContain('NaN');
    expect(document.body.innerHTML).not.toContain('NaN');
  });

  it('le curseur d’isolation met à jour les résultats du Logement', async () => {
    await loadApp();
    const before = slot('Logement').textContent ?? '';
    setRange('logement', 0, '0.3');
    const after = slot('Logement').textContent ?? '';
    expect(after).not.toBe(before);
    expect(after).not.toContain('NaN');
    expect(slot('Logement').querySelector('svg')).not.toBeNull();
  });

  it('les curseurs de Consommation mettent à jour les résultats', async () => {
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

describe('bouton d’explication IA', () => {
  it('appelle le backend prérempli et affiche l’explication', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ explanation: 'Explication de test fidèle aux chiffres.' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    await loadApp();
    const button = document.querySelector<HTMLButtonElement>('#explain-button');
    expect(button).not.toBeNull();
    button!.click();

    await vi.waitFor(() => {
      expect(document.querySelector('#explain-output')!.textContent).toContain('Explication de test');
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toBe('https://le-cout-de-la-transition.onrender.com/api/explain');
  });

  it('affiche l’erreur quand le backend est injoignable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, text: async () => 'indisponible' })));
    await loadApp();
    document.querySelector<HTMLButtonElement>('#explain-button')!.click();
    await vi.waitFor(() => {
      expect(document.querySelector('#explain-output')!.textContent).toContain('503');
    });
  });
});

describe('réinitialisation', () => {
  it('le bouton Réinitialiser reconstruit la page avec les valeurs par défaut', async () => {
    await loadApp();
    setRange('logement', 0, '0.3');
    const modified = slot('Logement').textContent ?? '';
    const reset = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.includes('Réinitialiser')
    );
    expect(reset).toBeDefined();
    reset!.click();
    const restored = slot('Logement').textContent ?? '';
    expect(restored).not.toBe(modified);
    expect(restored).not.toContain('NaN');
  });
});
