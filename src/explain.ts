import { SOURCES } from './engine/parameters';
import type { SimulationResult, SimulatorInputs } from './engine/types';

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
 * Le moteur déterministe a DÉJÀ calculé les résultats : on envoie entrées,
 * résultats et sources au backend, qui fait relire ces chiffres par un
 * modèle Mistral avec un prompt strict (aucun chiffre inventé), étayé par
 * la littérature scientifique et l'actualité écologique/énergétique.
 * La clé API Mistral reste côté serveur, jamais dans le navigateur.
 */
export async function explainResults(
  inputs: SimulatorInputs,
  results: SimulationResult,
  endpointUrl: string = DEFAULT_EXPLAIN_ENDPOINT
): Promise<ExplainOutput> {
  const base = endpointUrl.trim().replace(/\/+$/, '');
  if (!base) throw new Error('Service d’explication non configuré.');

  let response: Response;
  try {
    response = await fetch(`${base}/api/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs, results, sources: SOURCES }),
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
