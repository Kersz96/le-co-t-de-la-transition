// SPDX-License-Identifier: GPL-3.0-or-later

import { SOURCES } from './engine/parameters';
import type { SimulationResult, SimulatorInputs } from './engine/types';
import { getRegion } from './regions/index';

/**
 * URL du service d'explication (backend FastAPI sur Render).
 * Configurée côté code / build (VITE_EXPLAIN_ENDPOINT), sans champ technique
 * exposé à l'utilisateur dans l'interface.
 */
const envEndpoint = (
  import.meta as ImportMeta & { env?: Record<string, string | undefined> }
).env?.VITE_EXPLAIN_ENDPOINT?.trim();

export const DEFAULT_EXPLAIN_ENDPOINT =
  envEndpoint || 'https://le-cout-de-la-transition.onrender.com';

export interface ExplainNewsSource {
  source: string;
  title: string;
  link?: string;
  published?: string;
}

export interface ExplainOutput {
  explanation: string;
  newsSources: ExplainNewsSource[];
}

/**
 * Appel du service d'explication (backend FastAPI externe).
 *
 * Transparence : rien n'est transmis tant que l'utilisateur ne clique pas
 * sur le bouton. Lors du clic, les données chiffrées de la simulation (sans
 * identité ni compte), le territoire choisi et les sources sont envoyés en
 * HTTPS au serveur Render, qui interroge l'API Google Gemini avec la clé
 * gardée côté serveur.
 */
export async function explainResults(
  inputs: SimulatorInputs,
  results: SimulationResult,
  endpointUrl: string = DEFAULT_EXPLAIN_ENDPOINT
): Promise<ExplainOutput> {
  const base = endpointUrl.trim().replace(/\/+$/, '');
  if (!base) throw new Error('Service d’explication non configuré.');

  const region = getRegion(inputs.regionId);

  let response: Response;
  try {
    response = await fetch(`${base}/api/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        region: {
          id: region.id,
          label: region.label,
          country: region.countryName,
          context: region.aiJurisdictionContext,
        },
        inputs,
        results,
        sources: SOURCES,
      }),
    });
  } catch {
    throw new Error(
      'Impossible de joindre le service d’analyse IA pour le moment. Vérifiez votre connexion ou réessayez dans quelques secondes (le serveur peut être en train de se réveiller).'
    );
  }

  if (!response.ok) {
    const raw = await response.text();
    let message = raw.slice(0, 300);
    try {
      const parsed = JSON.parse(raw) as { detail?: string };
      if (parsed.detail) message = parsed.detail;
    } catch {
      // Texte brut conservé tel quel.
    }
    throw new Error(`Service d'explication indisponible (${response.status}) : ${message}`);
  }

  const data = (await response.json()) as {
    explanation?: string;
    news_sources?: ExplainNewsSource[];
  };
  if (!data.explanation) throw new Error('Réponse inattendue du service d’explication.');
  return {
    explanation: data.explanation,
    newsSources: Array.isArray(data.news_sources) ? data.news_sources : [],
  };
}
