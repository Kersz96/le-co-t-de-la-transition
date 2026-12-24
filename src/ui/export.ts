// SPDX-License-Identifier: GPL-3.0-or-later

import type { SimulationResult, SimulatorInputs } from '../engine/types';
import { getRegion } from '../regions/index';

/** Export JSON des entrées et résultats (téléchargement local, rien n'est envoyé). */
export function exportJson(inputs: SimulatorInputs, results: SimulationResult): void {
  const region = getRegion(inputs.regionId);
  const payload = {
    outil: 'le-cout-de-la-transition',
    licence: 'GPL-3.0-or-later',
    version: '0.2.0',
    territoire: {
      id: region.id,
      libelle: region.label,
    },
    avertissement:
      'Ordres de grandeur pédagogiques issus de modèles simplifiés et sourcés. Ne remplace ni un audit professionnel, ni un devis.',
    entrees: inputs,
    resultats: results,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cout-de-la-transition-${region.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Export PDF via la boîte de dialogue d'impression du navigateur. */
export function exportPdf(): void {
  window.print();
}
