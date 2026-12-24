# SPDX-License-Identifier: GPL-3.0-or-later
"""Tests du service d'explication Gemini (aucun appel réel au modèle ni au réseau)."""

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent))

import main  # noqa: E402


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setattr(main, "GEMINI_API_KEY", "cle-de-test-gemini")
    monkeypatch.setattr(main, "RATE_LIMIT_REQUESTS", 100)
    monkeypatch.setattr(
        main,
        "fetch_ecology_news",
        lambda: [
            {
                "source": "Bon Pote",
                "title": "Bilan climatique 2025 : ce qu'il faut retenir",
                "link": "https://bonpote.com/exemple",
                "published": "2026-01-15",
            }
        ],
    )
    main._hits.clear()
    return TestClient(main.app)


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["provider"] == "gemini"
    assert body["configured"] is True


def test_explain_sans_cle_api(monkeypatch):
    monkeypatch.setattr(main, "GEMINI_API_KEY", "")
    monkeypatch.setattr(main, "fetch_ecology_news", lambda: [])
    main._hits.clear()
    with TestClient(main.app) as c:
        response = c.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []})
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


def test_explain_transmet_region_resultats_sources_et_actualites_au_modele(client, monkeypatch):
    captured = {}

    def fake_call_model(messages):
        captured["messages"] = messages
        return "Explication factice basée sur les chiffres fournis et la littérature scientifique."

    monkeypatch.setattr(main, "call_model", fake_call_model)

    payload = {
        "region": {"id": "be-wal", "label": "Belgique · Wallonie", "country": "Belgique"},
        "inputs": {"transport": {"kmPerYear": 12000}},
        "results": {"totalCurrentCo2Kg": 2929.92, "totalProjectedCo2Kg": 1127.424},
        "sources": [{"id": "ademe-voiture-2025", "reliability": "sourced"}],
    }
    response = client.post("/api/explain", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert "factice" in body["explanation"]
    assert len(body["news_sources"]) == 1
    assert body["news_sources"][0]["source"] == "Bon Pote"

    system = captured["messages"][0]["content"]
    assert "N'invente AUCUN chiffre" in system
    assert "littérature scientifique" in system
    assert "Rénopack" in system
    assert "anti éco-anxiété" in system
    user = captured["messages"][1]["content"]
    assert "be-wal" in user
    assert "2929.92" in user
    assert "1127.424" in user
    assert "ACTUALITES_CONTEXTE" in user
    assert "Bilan climatique 2025" in user
    assert captured["messages"][0]["role"] == "system"


def test_explain_charge_utile_trop_lourde(client, monkeypatch):
    monkeypatch.setattr(main, "MAX_PAYLOAD_CHARS", 10)
    response = client.post("/api/explain", json={"inputs": {"x": "y" * 100}, "results": {}, "sources": []})
    assert response.status_code == 413


def test_rate_limit(client, monkeypatch):
    monkeypatch.setattr(main, "RATE_LIMIT_REQUESTS", 2)
    monkeypatch.setattr(main, "RATE_LIMIT_WINDOW_S", 600)
    monkeypatch.setattr(main, "call_model", lambda messages: "ok")
    main._hits.clear()

    assert client.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []}).status_code == 200
    assert client.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []}).status_code == 200
    third = client.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []})
    assert third.status_code == 429


def test_erreur_modele_devient_502(client, monkeypatch):
    def failing(messages):
        raise RuntimeError("panne simulée")

    monkeypatch.setattr(main, "call_model", failing)
    response = client.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []})
    assert response.status_code == 502


def test_erreur_quota_gemini_message_clair(client, monkeypatch):
    def quota_error(messages):
        raise RuntimeError('Gemini HTTP 429 : {"error":{"status":"RESOURCE_EXHAUSTED"}}')

    monkeypatch.setattr(main, "call_model", quota_error)
    response = client.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []})
    assert response.status_code == 502
    detail = response.json()["detail"]
    assert "Gemini" in detail
    assert "quota" in detail.lower()


def test_extract_gemini_text_ignore_thoughts():
    payload = {
        "candidates": [
            {
                "content": {
                    "parts": [
                        {"text": "réflexion interne", "thought": True},
                        {"text": "**Votre trajectoire**\nExplication claire."},
                    ]
                }
            }
        ]
    }
    assert main.extract_gemini_text(payload) == "**Votre trajectoire**\nExplication claire."


def test_parse_rss_items():
    xml = b"""<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel>
      <item><title>Transition energetique 2026</title><link>https://exemple.fr/1</link><pubDate>Mon, 01 Dec 2026</pubDate></item>
      <item><title>Solaire record en Europe</title><link>https://exemple.fr/2</link></item>
      <item><title>Troisieme article ignore</title><link>https://exemple.fr/3</link></item>
    </channel></rss>"""
    items = main._parse_rss_items(xml, "TestMedia", limit=2)
    assert len(items) == 2
    assert items[0]["source"] == "TestMedia"
    assert items[0]["title"] == "Transition energetique 2026"
