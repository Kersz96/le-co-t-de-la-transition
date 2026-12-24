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

## Déploiement pas à pas sur Render (instance de production)

Instance de production actuelle : `https://le-cout-de-la-transition.onrender.com`
(configurée automatiquement dans le frontend via `src/explain.ts` ou la variable de build `VITE_EXPLAIN_ENDPOINT`, sans champ URL exposé à l'utilisateur).

1. Créer la clé API sur [console.mistral.ai](https://console.mistral.ai) (**API keys**) et **activer un plan API** (offre gratuite *Experiment* ou *Pay-as-you-go* avec plafond mensuel dans **Billing / Plans**, sans quoi Mistral renvoie une erreur HTTP `402 billing_no_api_budget_configured`).
2. Sur [render.com](https://render.com) : **Sign in with GitHub** → **New +** →
   **Web Service** → connecter le dépôt `Kersz96/le-co-t-de-la-transition`.
3. Configuration : **Root Directory** = `backend`, **Runtime** = `Docker`,
   **Region** = `Frankfurt (EU Central)`, **Instance Type** = `Free`.
4. Variables d'environnement :
   - `MISTRAL_API_KEY` = la clé Mistral (saisie manuelle, jamais commitée) ;
   - `MISTRAL_MODEL` = `mistral-small-latest` ;
   - `ALLOWED_ORIGINS` = `https://kersz96.github.io` ;
   - `ENABLE_NEWS_FETCH` = `1` (optionnel, défaut `1` : croise la simulation avec des flux RSS écologie/énergie en cache 6 h, avec repli silencieux).
5. **Create Web Service**, attendre le statut **Live** (3–5 min).
6. Vérifier `https://<votre-service>.onrender.com/api/health` :
   `{"status":"ok","configured":true}`.
7. Sur le site, section « Synthèse » : l'utilisateur ne voit que le bouton
   d'analyse IA, prêt à l'emploi.

Note : l'instance gratuite se met en veille après ~15 min d'inactivité ; la
première requête suivante peut prendre 30–60 s.

## Tests

```bash
cd backend
pip install pytest httpx
pytest test_main.py
```

Les tests n'appellent jamais le vrai modèle (`call_model` est substitué) ni le réseau.

## Sécurité et coûts

- La clé API ne quitte jamais le serveur.
- Le rate limiting par IP limite les abus ; ajustez-le selon votre budget.
- Le prompt système interdit d'inventer des chiffres ; la température est
  basse (0,25). Restez vigilant : une relecture humaine reste recommandée.
- Surveillez votre consommation API Mistral (console.mistral.ai) et fixez des
  alertes de dépense.
