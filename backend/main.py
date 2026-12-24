"""Service d'explication « Le coût de la transition ».

Reçoit les entrées, les résultats DÉJÀ calculés par le moteur déterministe
(qui tourne dans le navigateur) et les sources, puis fait rédiger une
explication pédagogique par un modèle Mistral avec un prompt strict :
aucun chiffre inventé, aucune contradiction des résultats fournis, étayée
par la littérature scientifique et croisée avec l'actualité écologique et
énergétique.

La clé API Mistral et la configuration du service restent ici, côté serveur.
"""

import json
import os
import threading
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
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
MAX_PAYLOAD_CHARS = int(os.environ.get("MAX_PAYLOAD_CHARS", "60000"))

# Veille actualité écologie & énergie (flux RSS publics avec cache TTL et repli gracieux).
ENABLE_NEWS_FETCH = os.environ.get("ENABLE_NEWS_FETCH", "1") != "0"
NEWS_CACHE_TTL_S = int(os.environ.get("NEWS_CACHE_TTL_S", "21600"))  # 6 heures
NEWS_FETCH_TIMEOUT_S = float(os.environ.get("NEWS_FETCH_TIMEOUT_S", "2.5"))

NEWS_FEEDS: list[tuple[str, str]] = [
    ("Bon Pote", "https://bonpote.com/feed/"),
    ("Connaissance des Énergies", "https://www.connaissancedesenergies.org/rss.xml"),
    ("Reporterre", "https://reporterre.net/spip.php?page=backend"),
    ("Carbon Brief", "https://www.carbonbrief.org/feed/"),
]

# Repères d'actualité vérifiés (2025-2026) utilisés en complément ou si les flux RSS sont injoignables.
BASELINE_CONTEXT_FACTS: list[str] = [
    "Global Carbon Budget 2025 (COP30, nov. 2025) : les émissions mondiales de CO2 fossile atteignent un record de 38,1 GtCO2 (+1,1 %), la concentration atteint 425,7 ppm et le budget carbone résiduel pour +1,5 °C est estimé à ~170 GtCO2 (~4 ans au rythme actuel).",
    "Citepa — Rapport Secten 2026 : les émissions territoriales françaises poursuivent leur baisse (359 MtCO2e en 2025), mais le Haut Conseil pour le climat souligne qu'une accélération dans les transports, le bâtiment et l'agriculture reste indispensable pour la SNBC 3.",
    "RTE — Bilan électrique 2025 (publié 2026) : le mix électrique français demeure parmi les plus décarbonés d'Europe, mais le rythme d'électrification des usages (véhicules électriques, pompes à chaleur) reste en deçà des objectifs européens Fit for 55.",
    "Commission EAT-Lancet 2025 (oct. 2025) : les systèmes alimentaires représentent ~30 % des GES mondiaux ; une alimentation majoritairement végétale divise par deux leurs émissions climatiques tout en améliorant la santé publique.",
    "ICCT (mise à jour UE 2025) : sur l'ensemble du cycle de vie, une voiture électrique à batterie émet environ 73 % de GES en moins qu'un véhicule essence en Europe, et davantage encore en France.",
    "ADEME & ARCEP (actualisation 2025) : la fabrication des terminaux numériques concentre la majorité de l'empreinte carbone et métallique ; l'allongement de la durée d'usage et le reconditionné sont les premiers leviers.",
]

SYSTEM_PROMPT = """Tu es l'analyste scientifique et pédagogique du simulateur « Le coût de la transition ».

RÈGLES ABSOLUES :
1. N'utilise QUE les chiffres présents dans les données JSON fournies (entrées,
   résultats, traces de calcul) pour décrire la simulation de l'utilisateur.
   N'invente AUCUN chiffre, aide, prix, article ou source.
2. Ne contredis jamais un résultat fourni, même s'il te semble surprenant.
3. Appuie ton analyse sur la littérature scientifique fournie dans `sources`
   (ex. GIEC AR6, Global Carbon Budget 2025, Scarborough et al. Nature Food 2023,
   Poore & Nemecek Science 2018, Springmann et al. The Lancet Planetary Health 2021,
   EAT-Lancet 2025, ICCT 2025, RTE Bilan électrique 2025, ADEME-ARCEP 2025,
   Ivanova et al. 2020) en nommant explicitement les études pertinentes.
4. Croise les résultats avec le contexte et les brèves d'actualité écologique
   et énergétique fournis dans le bloc `actualites_contexte` (cite le média ou
   le rapport quand tu t'y réfères, sans inventer d'autres faits d'actualité).
5. Signale clairement les valeurs marquées « indicatif » ou issues d'hypothèses
   de modélisation : ce sont des ordres de grandeur à consolider.
6. Ne recommande aucune marque ni produit précis, n'effectue aucun acte de
   prescription commerciale.
7. Rédige en français clair, sobre, rigoureux et encourageant, structuré en
   4 courtes sections avec titres en gras :
   - **Votre trajectoire en un coup d'œil** (situation actuelle, émissions évitées, impact collectif)
   - **Éclairage par la littérature scientifique** (ce que confirment les études sur vos principaux leviers)
   - **Écho avec l'actualité climatique et énergétique** (mise en perspective avec les tendances et actualités fournies)
   - **Bilan financier & points de vigilance** (investissements, aides, économies annuelles, devis RGE / France Rénov')
Termine par une courte phrase rappelant que ces résultats sont des ordres de
grandeur pédagogiques issus d'un modèle simplifié et ne remplacent pas un audit
ou un devis personnalisé."""

app = FastAPI(title="Le coût de la transition — service d'explication", version="0.2.0")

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


class NewsItem(BaseModel):
    source: str
    title: str
    link: str = ""
    published: str = ""


class ExplainResponse(BaseModel):
    explanation: str
    news_sources: list[NewsItem] = Field(default_factory=list)


_hits: dict[str, list[float]] = defaultdict(list)
_hits_lock = threading.Lock()

_news_cache: tuple[float, list[dict]] = (0.0, [])
_news_lock = threading.Lock()


def rate_limit(client: str) -> None:
    now = time.time()
    with _hits_lock:
        window = [t for t in _hits[client] if now - t < RATE_LIMIT_WINDOW_S]
        if len(window) >= RATE_LIMIT_REQUESTS:
            raise HTTPException(status_code=429, detail="Trop de requêtes, réessayez dans quelques minutes.")
        window.append(now)
        _hits[client] = window


def _parse_rss_items(xml_bytes: bytes, source_name: str, limit: int = 2) -> list[dict]:
    """Extrait quelques titres récents d'un flux RSS/Atom (stdlib uniquement)."""
    items: list[dict] = []
    root = ET.fromstring(xml_bytes)

    # RSS 2.0 : <channel><item>
    for item in root.findall(".//item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        pub = (item.findtext("pubDate") or "").strip()
        if title:
            items.append({"source": source_name, "title": title, "link": link, "published": pub})
        if len(items) >= limit:
            return items

    # Atom fallback : <entry>
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    for entry in root.findall(".//atom:entry", ns):
        title = (entry.findtext("atom:title", default="", namespaces=ns) or "").strip()
        link_el = entry.find("atom:link", ns)
        link = (link_el.attrib.get("href", "") if link_el is not None else "").strip()
        pub = (entry.findtext("atom:updated", default="", namespaces=ns) or "").strip()
        if title:
            items.append({"source": source_name, "title": title, "link": link, "published": pub})
        if len(items) >= limit:
            return items

    return items


def fetch_ecology_news() -> list[dict]:
    """Récupère quelques brèves récentes d'écologie/énergie (avec cache 6h et repli silencieux)."""
    global _news_cache
    if not ENABLE_NEWS_FETCH:
        return []

    now = time.time()
    with _news_lock:
        cached_at, cached_items = _news_cache
        if cached_items and (now - cached_at) < NEWS_CACHE_TTL_S:
            return list(cached_items)

    collected: list[dict] = []
    for source_name, feed_url in NEWS_FEEDS:
        try:
            req = urllib.request.Request(
                feed_url,
                headers={"User-Agent": "LeCoutDeLaTransition/0.2 (+https://kersz96.github.io/le-co-t-de-la-transition/)"},
            )
            with urllib.request.urlopen(req, timeout=NEWS_FETCH_TIMEOUT_S) as resp:
                raw = resp.read(250_000)
            collected.extend(_parse_rss_items(raw, source_name, limit=2))
        except (urllib.error.URLError, TimeoutError, ET.ParseError, OSError, ValueError):
            continue

    with _news_lock:
        if collected:
            _news_cache = (now, collected)
            return list(collected)
        return list(_news_cache[1])


def call_model(messages: list[dict]) -> str:
    """Appel unique au modèle. Isolé pour être substituable en test."""
    from mistralai import Mistral

    client = Mistral(api_key=MISTRAL_API_KEY)
    response = client.chat.complete(
        model=MODEL,
        messages=messages,
        temperature=0.25,
        max_tokens=1300,
    )
    content = response.choices[0].message.content
    if isinstance(content, list):
        return "".join(str(part.get("text", "")) for part in content if isinstance(part, dict))
    return str(content)


def format_upstream_error(exc: Exception) -> str:
    """Transforme les erreurs API Mistral fréquentes en messages français lisibles."""
    msg = str(exc)
    lower = msg.lower()
    if "402" in msg or "billing_no_api_budget_configured" in lower or "subscription" in lower:
        return (
            "Le service d'explication IA nécessite l'activation d'un abonnement ou d'un "
            "budget API sur le compte Mistral côté serveur (erreur 402). "
            "Vos calculs chiffrés ci-dessus restent entièrement complets et fiables."
        )
    if "401" in msg or "unauthorized" in lower or "invalid api key" in lower:
        return "La clé API Mistral configurée sur le serveur semble invalide ou expirée."
    if "429" in msg or "rate limit" in lower:
        return "Le fournisseur IA est temporairement saturé. Réessayez dans une minute."
    return f"Erreur lors de l'appel au modèle : {msg}"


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

    recent_news = fetch_ecology_news()
    news_context = {
        "reperes_recents_2025_2026": BASELINE_CONTEXT_FACTS,
        "breves_actualite_recentes": recent_news,
    }

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                "Voici les données de la simulation déjà calculées par le moteur "
                "déterministe (JSON), suivies du contexte d'actualité écologique "
                "et énergétique. Rédige l'analyse selon tes règles.\n\n"
                "DONNEES_SIMULATION:\n"
                + data_json
                + "\n\nACTUALITES_CONTEXTE:\n"
                + json.dumps(news_context, ensure_ascii=False)
            ),
        },
    ]

    try:
        text = call_model(messages)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=format_upstream_error(exc)) from exc

    return ExplainResponse(
        explanation=text,
        news_sources=[NewsItem(**item) for item in recent_news],
    )
