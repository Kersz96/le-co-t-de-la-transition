# SPDX-License-Identifier: GPL-3.0-or-later
"""Service d'explication « Le coût de la transition ».

Reçoit les entrées, le territoire choisi (France, Wallonie, Bruxelles…), les
résultats DÉJÀ calculés par le moteur déterministe (qui tourne dans le
navigateur) et les sources, puis fait rédiger une explication pédagogique par
Gemini (Google AI Studio) avec un prompt strict : aucun chiffre inventé,
aucune contradiction des résultats fournis, langage accessible sans jargon,
ton constructif sans culpabilisation, étayé par la littérature scientifique et
croisé avec l'actualité écologique et énergétique.

La clé API Gemini et la configuration du service restent ici, côté serveur.
"""

import json
import os
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
GEMINI_TIMEOUT_S = float(os.environ.get("GEMINI_TIMEOUT_S", "45"))

ALLOWED_ORIGINS = [
    o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()
]

# Protection contre les abus : endpoint public = coût maîtrisé.
RATE_LIMIT_REQUESTS = int(os.environ.get("RATE_LIMIT_REQUESTS", "12"))
RATE_LIMIT_WINDOW_S = int(os.environ.get("RATE_LIMIT_WINDOW_S", "600"))
MAX_PAYLOAD_CHARS = int(os.environ.get("MAX_PAYLOAD_CHARS", "65000"))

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

# Repères d'actualité vérifiés (2025-2026) couvrant France, Belgique et Europe.
BASELINE_CONTEXT_FACTS: list[str] = [
    "Global Carbon Budget 2025 : les émissions mondiales de CO2 fossile atteignent 38,1 milliards de tonnes en 2025, mais 35 pays réduisent déjà durablement leurs émissions tout en maintenant leur niveau de vie.",
    "Citepa — Rapport Secten 2026 (France) : les émissions territoriales françaises poursuivent leur baisse à 359 millions de tonnes d'équivalent CO2 en 2025 ; transports, bâtiment et agriculture restent les leviers clés.",
    "Climat.be (2026) & Elia (2025-2026, Belgique) : les émissions belges s'établissent à 98 millions de tonnes d'équivalent CO2 en 2024 (−32,6 % depuis 1990), et le mix électrique belge poursuit sa décarbonation (~140 g de CO2/kWh) avec +21 % de solaire en 2025.",
    "Rénovation en Belgique francophone (fin 2026) : en Wallonie, le Rénopack (en vigueur depuis octobre 2026) remplace les Primes Habitation par un prêt à 0 % avec 10 à 45 % non remboursé pour les logements PEB E–G ; à Bruxelles, les Primes RENOLUTION sont suspendues au profit du crédit ECORENO / prêt RENO-BOOST à 0 % ou 2,5 %.",
    "RTE — Bilan électrique 2025 (France) : le mix électrique français demeure parmi les plus décarbonés d'Europe, renforçant l'efficacité climatique des pompes à chaleur et des voitures électriques.",
    "Commission EAT-Lancet 2025 : les systèmes alimentaires pèsent environ 30 % des émissions mondiales ; végétaliser progressivement son assiette divise l'impact climat tout en améliorant la santé et le budget.",
    "ICCT (mise à jour Europe 2025) : sur tout le cycle de vie, une voiture électrique à batterie émet environ 73 % de gaz à effet de serre en moins qu'un modèle essence en Europe.",
    "ADEME & ARCEP (2025) : la fabrication concentre la majorité de l'empreinte des appareils numériques et textiles ; allonger leur durée d'usage et choisir le reconditionné sont les premiers leviers.",
]

SYSTEM_PROMPT = """Tu es l'analyste scientifique et pédagogique du simulateur open source « Le coût de la transition ».

RÈGLES ABSOLUES :
1. N'utilise QUE les chiffres présents dans les données JSON fournies (entrées,
   résultats, traces de calcul) pour décrire la simulation de l'utilisateur.
   N'invente AUCUN chiffre, aide, prix, article ou source.
2. Ne contredis jamais un résultat fourni, même s'il te semble surprenant.
3. Adapte impérativement ton vocabulaire et tes repères d'aides au territoire
   indiqué dans le champ `region` (France : DPE, fioul, MaPrimeRénov', France
   Rénov' ; Wallonie : certificat PEB, mazout, réforme Rénopack / Rénoprêt
   d'octobre 2026, Guichet Énergie Wallonie ; Bruxelles : certificat PEB,
   mazout, Primes RENOLUTION suspendues, crédit ECORENO / prêt RENO-BOOST,
   Homegrade).
4. Écris en français accessible à un néophyte : évite les abréviations opaques
   (écris « millions de tonnes de CO₂ » plutôt que « MtCO₂e », « voiture
   électrique » plutôt que « VE », « pompe à chaleur » plutôt que « PAC »).
5. Adopte un ton chaleureux, nuancé, constructif et anti éco-anxiété : ne
   culpabilise jamais l'utilisateur, valorise chaque pas choisi à son rythme,
   rappelle que gestes individuels et politiques publiques avancent ensemble,
   et mets en lumière les bénéfices concrets dès aujourd'hui.
6. Appuie ton analyse sur la littérature scientifique fournie dans `sources`
   (ex. GIEC AR6, Global Carbon Budget 2025, Scarborough et al. Nature Food
   2023, Poore & Nemecek Science 2018, Springmann et al. The Lancet Planetary
   Health 2021, EAT-Lancet 2025, ICCT 2025, RTE / Elia, ADEME-ARCEP 2025,
   Ivanova et al. 2020) en nommant explicitement les études pertinentes.
7. Croise les résultats avec le contexte et les brèves d'actualité fournis
   dans `actualites_contexte` (cite le média ou le rapport sans inventer
   d'autres faits).
8. Signale clairement les valeurs marquées « indicatif » ou issues d'hypothèses
   de modélisation. Ne recommande aucune marque ni produit précis.
9. Structure ta réponse en 4 courtes sections avec titres en gras (sans emoji) :
   - **Votre trajectoire en un coup d'œil** (situation actuelle, part évitée, élan collectif)
   - **Éclairage par la littérature scientifique** (ce que confirment les études sur vos leviers)
   - **Écho avec l'actualité climatique et énergétique** (mise en perspective locale et européenne)
   - **Bilan financier et prochaines étapes concrètes** (budget, aides adaptées au territoire, accompagnement public gratuit)
Termine par une courte phrase rappelant que ces résultats sont des ordres de
grandeur pédagogiques issus d'un modèle simplifié et ne remplacent pas un audit
ou un devis personnalisé."""

app = FastAPI(title="Le coût de la transition — service d'explication (Gemini)", version="0.4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class ExplainRequest(BaseModel):
    region: dict = Field(default_factory=dict)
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
                headers={"User-Agent": "LeCoutDeLaTransition/0.4 (+https://kersz96.github.io/le-co-t-de-la-transition/)"},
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


def extract_gemini_text(data: dict) -> str:
    """Extrait le texte final (hors pensées internes éventuelles) d'une réponse Gemini."""
    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError("Aucune réponse retournée par Gemini.")
    parts = candidates[0].get("content", {}).get("parts", [])
    chunks = [
        str(p.get("text", ""))
        for p in parts
        if isinstance(p, dict) and p.get("text") and not p.get("thought", False)
    ]
    text = "".join(chunks).strip()
    if not text:
        raise RuntimeError("Réponse vide retournée par Gemini.")
    return text


def call_model(messages: list[dict]) -> str:
    """Appel unique à l'API REST Gemini (stdlib urllib). Isolé pour être substituable en test."""
    system_parts: list[dict] = []
    contents: list[dict] = []

    for msg in messages:
        role = msg.get("role", "user")
        text = str(msg.get("content", ""))
        if role == "system":
            system_parts.append({"text": text})
        else:
            gemini_role = "model" if role == "assistant" else "user"
            contents.append({"role": gemini_role, "parts": [{"text": text}]})

    body: dict = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.25,
            "maxOutputTokens": 1500,
        },
    }
    if system_parts:
        body["systemInstruction"] = {"parts": system_parts}

    model_slug = urllib.parse.quote(GEMINI_MODEL.strip(), safe="")
    url = f"{GEMINI_API_BASE}/{model_slug}:generateContent"
    req = urllib.request.Request(
        url,
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY.strip(),
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=GEMINI_TIMEOUT_S) as resp:
            raw = resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"Gemini HTTP {exc.code} : {err_body}") from exc

    return extract_gemini_text(json.loads(raw))


def format_upstream_error(exc: Exception) -> str:
    """Transforme les erreurs API Gemini fréquentes en messages français lisibles."""
    msg = str(exc)
    lower = msg.lower()
    if "api_key_invalid" in lower or "401" in msg or "403" in msg or "permission_denied" in lower:
        return "La clé API Gemini configurée sur le serveur semble invalide ou non autorisée (vérifiez GEMINI_API_KEY sur Render)."
    if "404" in msg or "not_found" in lower:
        return f"Le modèle Gemini configuré (« {GEMINI_MODEL} ») est introuvable (vérifiez GEMINI_MODEL sur Render)."
    if "429" in msg or "resource_exhausted" in lower or "quota" in lower or "rate limit" in lower:
        return "Le quota gratuit de l'API Gemini est temporairement atteint. Réessayez dans une minute."
    if "402" in msg or "billing" in lower:
        return "Le compte API Gemini nécessite l'activation de la facturation pour ce modèle."
    return f"Erreur lors de l'appel à Gemini : {msg}"


@app.get("/api/health")
def health() -> dict:
    return {
        "status": "ok",
        "provider": "gemini",
        "model": GEMINI_MODEL,
        "configured": bool(GEMINI_API_KEY),
    }


@app.post("/api/explain", response_model=ExplainResponse)
def explain(payload: ExplainRequest, request: Request) -> ExplainResponse:
    rate_limit(request.client.host if request.client else "unknown")

    if not GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="Service non configuré : GEMINI_API_KEY manquante.")

    data_json = json.dumps(
        {
            "region": payload.region,
            "inputs": payload.inputs,
            "results": payload.results,
            "sources": payload.sources,
        },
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
                "déterministe (JSON), incluant le territoire sélectionné, suivies "
                "du contexte d'actualité écologique et énergétique. Rédige l'analyse "
                "selon tes règles.\n\n"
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
