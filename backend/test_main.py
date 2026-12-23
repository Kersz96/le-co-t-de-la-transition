"""Tests du service d'explication (aucun appel réel au modèle)."""

import importlib
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent))

import main  # noqa: E402


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setattr(main, "MISTRAL_API_KEY", "cle-de-test")
    monkeypatch.setattr(main, "RATE_LIMIT_REQUESTS", 100)
    main._hits.clear()
    return TestClient(main.app)


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["configured"] is True


def test_explain_sans_cle_api(monkeypatch):
    monkeypatch.setattr(main, "MISTRAL_API_KEY", "")
    main._hits.clear()
    with TestClient(main.app) as c:
        response = c.post("/api/explain", json={"inputs": {}, "results": {}, "sources": []})
    assert response.status_code == 503


def test_explain_transmet_les_resultats_au_modele(client, monkeypatch):
    captured = {}

    def fake_call_model(messages):
        captured["messages"] = messages
        return "Explication factice basée sur les chiffres fournis."

    monkeypatch.setattr(main, "call_model", fake_call_model)

    payload = {
        "inputs": {"transport": {"kmPerYear": 12000}},
        "results": {"totalCurrentCo2Kg": 2929.92, "totalProjectedCo2Kg": 1127.424},
        "sources": [{"id": "ademe-voiture-2025", "reliability": "sourced"}],
    }
    response = client.post("/api/explain", json=payload)
    assert response.status_code == 200
    assert "factice" in response.json()["explanation"]

    system = captured["messages"][0]["content"]
    assert "N'invente AUCUN chiffre" in system
    user = captured["messages"][1]["content"]
    assert "2929.92" in user
    assert "1127.424" in user
    # Température basse pour la fidélité aux chiffres.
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
