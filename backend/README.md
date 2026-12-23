# Backend d'explication IA — déploiement

Ce service FastAPI expose `POST /api/explain` : il reçoit les entrées, les
résultats **déjà calculés** par le moteur déterministe (dans le navigateur) et
les sources, puis fait rédiger une explication par un modèle Mistral.

## Variables d'environnement

Voir `.env.example` :

| Variable | Rôle |
| --- | --- |
| `MISTRAL_API_KEY` | **Obligatoire.** Clé API Mistral, côté serveur uniquement. |
| `MISTRAL_MODEL` | Modèle utilisé (défaut `mistral-small-latest`). |
| `ALLOWED_ORIGINS` | Origines CORS autorisées. Mettez `https://kersz96.github.io`. |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_S` | Anti-abus par IP (défaut 12 req / 10 min). |
| `MAX_PAYLOAD_CHARS` | Taille max de la charge utile (défaut 30 000). |

## Déploiement chez un hébergeur externe

Le frontend étant sur GitHub Pages (statique), ce backend doit être hébergé
ailleurs, avec HTTPS. Toute plateforme supportant Docker ou Python convient :

- **Render / Railway / Fly.io** : déployez le dossier `backend/` (Dockerfile
  fourni) ; déclarez les variables d'environnement dans leur interface.
- **VPS** : `docker build -t transition-explain .` puis
  `docker run -p 8000:8000 --env-file .env transition-explain`, derrière un
  reverse proxy HTTPS (Caddy, nginx).

Commandes locales :

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Tests

```bash
cd backend
pip install pytest httpx
pytest test_main.py
```

Les tests n'appellent jamais le vrai modèle (`call_model` est substitué).

## Configuration côté frontend

Sur le site, section « Synthèse », renseignez l'URL publique du backend
(ex. `https://votre-service.onrender.com`) dans le champ « URL du service
d'explication », puis cliquez sur « Expliquer mes résultats avec l'IA ».

## Sécurité et coûts

- La clé API ne quitte jamais le serveur.
- Le rate limiting par IP limite les abus ; ajustez-le selon votre budget.
- Le prompt système interdit d'inventer des chiffres ; la température est
  basse (0,2). Restez vigilant : une relecture humaine reste recommandée.
- Surveillez votre consommation API Mistral (console.mistral.ai) et fixez des
  alertes de dépense.
