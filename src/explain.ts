import { SOURCES } from './engine/parameters';
import type { SimulationResult, SimulatorInputs } from './engine/types';

/**
 * Appel du service d'explication (backend FastAPI externe).
 *
 * Le moteur déterministe a DÉJÀ calculé les résultats : on envoie entrées,
 * résultats et sources au backend, qui fait relire ces chiffres par un
 * modèle Mistral avec un prompt strict (aucun chiffre inventé).
 * La clé API Mistral reste côté serveur, jamais dans le navigateur.
 */
export async function explainResults(
  endpointUrl: string,
  inputs: SimulatorInputs,
  results: SimulationResult
): Promise<string> {
  const base = endpointUrl.trim().replace(/\/+$/, '');
  if (!base) throw new Error('Renseignez d’abord l’URL du service d’explication.');

  const response = await fetch(`${base}/api/explain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputs, results, sources: SOURCES }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Service d'explication injoignable (${response.status}) : ${detail.slice(0, 300)}`);
  }
  const data = (await response.json()) as { explanation?: string };
  if (!data.explanation) throw new Error('Réponse inattendue du service d’explication.');
  return data.explanation;
}
