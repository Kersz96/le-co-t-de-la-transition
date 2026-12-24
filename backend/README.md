# Backend d'explication IA (Gemini) — déploiement

Ce service FastAPI expose `POST /api/explain` : il reçoit les entrées, les
résultats **déjà calculés** par le moteur déterministe (dans le navigateur) et
les sources, puis fait rédiger une explication pédagogique par **Gemini**
(Google AI Studio), étayée par la littérature scientifique et croisée avec
l'actualité écologique et énergétique.

## Variables d'environnement

Voir `.env.example` :

| Variable | Rôle |
| --- | --- |
| `GEMINI_API_KEY` | **Obligatoire.** Clé API Google AI Studio (`aistudio.google.com`), côté serveur uniquement. |
| `GEMINI_MODEL` | Modèle utilisé (défaut `gemini-3.5-flash-lite`). |
| `ALLOWED_ORIGINS` | Origines CORS autorisées. Mettez `https://kersz96.github.io`. |
| `ENABLE_NEWS_FETCH` | Optionnel (défaut `1`) : active le croisement avec des flux RSS écologie/énergie (cache 6 h). |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_S` | Anti-abus par IP (défaut 12 req / 10 min). |
| `MAX_PAYLOAD_CHARS` | Taille max de la charge utile (défaut 60 000). |

## Déploiement sur Render (instance de production)

Instance de production actuelle : `https://le-cout-de-la-transition.onrender.com`
(configurée automatiquement dans le frontend via `src/explain.ts` ou la variable
de build `VITE_EXPLAIN_ENDPOINT`, sans champ URL exposé à l'utilisateur).

1. Créer une clé API gratuite sur [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (**Get API key**).
2. Dans **Render → Environment → Environment Variables**, configurer :
   - `ALLOWED_ORIGINS` = `https://kersz96.github.io`
   - `GEMINI_API_KEY` = votre clé API Google AI Studio (`AIza...`)
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   (et supprimer les anciennes variables `MISTRAL_API_KEY` / `MISTRAL_MODEL`).
3. Cliquer sur **Save, rebuild, and deploy**.
4. Vérifier `https://le-cout-de-la-transition.onrender.com/api/health` :
   `{"status":"ok","provider":"gemini","model":"gemini-3.5-flash-lite","configured":true}`.

Note : l'instance gratuite Render se met en veille après ~15 min d'inactivité ;
la première requête suivante peut prendre 30–60 s.

## Développement local & tests

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt pytest httpx
uvicorn main:app --reload --port 8000
pytest test_main.py
```

Les tests n'appellent jamais le vrai modèle (`call_model` est substitué) ni le réseau.

## Sécurité et coûts

- La clé API ne quitte jamais le serveur.
- Le rate limiting par IP limite les abus ; ajustez-le selon votre quota.
- Le prompt système interdit d'inventer des chiffres ; la température est basse (0,25).
