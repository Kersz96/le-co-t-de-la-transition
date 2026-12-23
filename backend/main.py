"""Service d'explication « Le coût de la transition ».

Reçoit les entrées, les résultats DÉJÀ calculés par le moteur déterministe
(qui tourne dans le navigateur) et les sources, puis fait rédiger une
explication pédagogique par un modèle Mistral avec un prompt strict :
aucun chiffre inventé, aucune contradiction des résultats fournis.

La clé API Mistral reste ici, côté serveur. Jamais dans le frontend.
"""

import json
import os
import threading
import time
from collections import defaultdict

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MISTRAL_API_KEY = os.environ.get("MISTRAL_API_KEY", "")
MODEL = os.environ.get("MISTRAL_MODEL", "mistral-small-latest")
ALLOWED_ORIGINS = [
    o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()
]

# Protection contre les abus : endpoint public = coût maîtrisé.
RATE_LIMIT_REQUESTS = int(os.environ.get("RATE_LIMIT_REQUESTS", "12"))
RATE_LIMIT_WINDOW_S = int(os.environ.get("RATE_LIMIT_WINDOW_S", "600"))
MAX_PAYLOAD_CHARS = int(os.environ.get("MAX_PAYLOAD_CHARS", "30000"))

SYSTEM_PROMPT = """Tu es le rédacteur pédagogique du simulateur « Le coût de la transition ».

RÈGLES ABSOLUES :
1. N'utilise QUE les chiffres présents dans les données JSON fournies (entrées,
   résultats, traces de calcul). N'invente AUCUN chiffre, aide, prix ou source.
2. Ne contredis jamais un résultat fourni, même s'il te semble surprenant.
3. Quand une source est fournie pour un ordre de grandeur, cite-la.
4. Signale explicitement les valeurs marquées « indicatif » ou issues
d'hypothèses de modélisation : ce sont des ordres de grandeur à consolider.
5. Ne recommande aucune marque ni produit précis, n'effectue aucun acte de
   prescription commerciale.
6. Réponds en français, en 4 paragraphes courts maximum :
   - ce que montre la situation actuelle ;
   - ce que change le scénario projeté (émissions, coûts) ;
   - l'investissement, les aides et le temps de retour sur investissement ;
   - les points à vérifier (devis, barèmes d'aides officiels, audit).
Termine par un rappel que ce sont des estimations pédagogiques issues de
modèles simplifiés, pas un conseil personnalisé."""

app = FastAPI(title="Le coût de la transition — service d'explication", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class ExplainRequest(BaseModel):
    inputs: dict = Field(default_factory=dict)
    results: dict = Field(default_factory=dict)
    sources: list = Field(default_factory=list)


class ExplainResponse(BaseModel):
    explanation: str


_hits: dict[str, list[float]] = defaultdict(list)
_hits_lock = threading.Lock()


def rate_limit(client: str) -> None:
    now = time.time()
    with _hits_lock:
        window = [t for t in _hits[client] if now - t < RATE_LIMIT_WINDOW_S]
        if len(window) >= RATE_LIMIT_REQUESTS:
            raise HTTPException(status_code=429, detail="Trop de requêtes, réessayez dans quelques minutes.")
        window.append(now)
        _hits[client] = window


def call_model(messages: list[dict]) -> str:
    """Appel unique au modèle. Isolé pour être substituable en test."""
    from mistralai import Mistral

    client = Mistral(api_key=MISTRAL_API_KEY)
    response = client.chat.complete(
        model=MODEL,
        messages=messages,
        temperature=0.2,
        max_tokens=900,
    )
    content = response.choices[0].message.content
    if isinstance(content, list):
        return "".join(str(part.get("text", "")) for part in content if isinstance(part, dict))
    return str(content)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "model": MODEL, "configured": bool(MISTRAL_API_KEY)}


@app.post("/api/explain", response_model=ExplainResponse)
def explain(payload: ExplainRequest, request: Request) -> ExplainResponse:
    rate_limit(request.client.host if request.client else "unknown")

    if not MISTRAL_API_KEY:
        raise HTTPException(status_code=503, detail="Service non configuré : MISTRAL_API_KEY manquante.")

    data_json = json.dumps(
        {"inputs": payload.inputs, "results": payload.results, "sources": payload.sources},
        ensure_ascii=False,
    )
    if len(data_json) > MAX_PAYLOAD_CHARS:
        raise HTTPException(status_code=413, detail="Charge utile trop volumineuse.")

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                "Voici les données de la simulation, déjà calculées par le moteur "
                "déterministe (JSON). Rédige l'explication selon tes règles.\n\n"
                + data_json
            ),
        },
    ]

    try:
        text = call_model(messages)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Erreur lors de l'appel au modèle : {exc}") from exc

    return ExplainResponse(explanation=text)
