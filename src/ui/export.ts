import type { SimulationResult, SimulatorInputs } from '../engine/types';

/** Export JSON des entrées et résultats (téléchargement local, rien n'est envoyé). */
export function exportJson(inputs: SimulatorInputs, results: SimulationResult): void {
  const payload = {
    outil: 'le-cout-de-la-transition',
    version: '0.1.0',
    avertissement:
      'Ordres de grandeur pédagogiques issus de modèles simplifiés et sourcés. Ne remplace ni un audit professionnel, ni un devis.',
    entrees: inputs,
    resultats: results,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cout-de-la-transition-resultats.json';
  a.click();
  URL.revokeObjectURL(url);
}

/** Export PDF via la boîte de dialogue d'impression du navigateur. */
export function exportPdf(): void {
  window.print();
}
