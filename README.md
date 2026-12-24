# Le coût de la transition

Simulateur web, gratuit et sans compte, qui permet à chacun — particuliers comme
professionnels — d'estimer le **coût et les gains de sa transition énergétique**
dans plusieurs domaines : transport, logement/chauffage, alimentation, consommation.

## Vision

Le paradigme du projet est de raisonner en **flux physiques** (énergie, émissions,
infrastructures) pour anticiper l'effort nécessaire et **changer avant de subir**,
dans l'esprit des travaux de Jean-Marc Jancovici et des rapports du GIEC.

## Principes

- **Moteur déterministe** : des formules mathématiques explicites, codées en dur
  dans le navigateur. À mêmes entrées, résultats rigoureusement identiques,
  auditables et sourcés (inspiration : [Publicodes](https://publi.codes) /
  [Nos Gestes Climat](https://nosgestesclimat.fr)).
- **Zéro stockage** : aucune donnée personnelle n'est collectée ni conservée ;
  les calculs tournent entièrement dans le navigateur de l'utilisateur.
- **Transparence scientifique** : chaque formule affiche ses hypothèses, sa source
  (GIEC, ADEME Base Empreinte, etc.) et sa date de référence.
- **IA en appoint pédagogique** : un modèle de langage (Mistral) sert uniquement à
  **expliquer** des résultats déjà calculés par le moteur déterministe. Il n'invente
  aucun chiffre.

## Architecture

- `src/engine/` — moteur de calcul déterministe en TypeScript (formules sourcées,
  testées unitairement), exécuté dans le navigateur.
- `src/` — interface web statique (Vite + TypeScript) : page à défilement par
  catégories, champs de situation, curseurs d'effort, graphes, export JSON/PDF.
- `backend/` — petit service FastAPI expose `POST /api/explain` : il transmet au
  modèle Mistral les entrées, les résultats calculés et les sources, et renvoie une
  explication en langage naturel. Déployé séparément chez un hébergeur externe,
  avec la clé API Mistral en variable d'environnement (jamais dans le code).
- Déploiement du frontend : GitHub Pages (site statique public, gratuit).

## Avertissement

Les estimations produites sont des **ordres de grandeur pédagogiques** basés sur
des modèles simplifiés et sourcés. Elles ne remplacent ni un audit énergétique
professionnel, ni un devis, ni un conseil personnalisé.

## Développement

Prérequis : [Bun](https://bun.sh) (ou Node.js 20+).

```bash
bun install          # installer les dépendances
bun run dev          # serveur de développement (Vite)
bunx vitest run      # tests du moteur déterministe
bunx tsc --noEmit    # vérification de types
bun run build        # build statique dans dist/
```

Backend d'explication IA : voir [`backend/README.md`](backend/README.md).

## Déploiement

- **Frontend** : GitHub Pages, déployé automatiquement à chaque push sur
  `main` via [`.github/workflows/pages.yml`](.github/workflows/pages.yml).
  URL : `https://kersz96.github.io/le-co-t-de-la-transition/`.
  Dans les settings du dépôt : **Settings → Pages → Build and deployment →
  Source : GitHub Actions**.
- **Backend IA** : déployé sur Render (`https://le-cout-de-la-transition.onrender.com`,
  Dockerfile fourni), avec `MISTRAL_API_KEY` en variable d'environnement. Son URL
  est configurée côté code (`src/explain.ts` / `VITE_EXPLAIN_ENDPOINT`) afin que
  l'utilisateur ne voie que le bouton d'analyse.

## Sources

Toutes les valeurs du moteur et leurs niveaux de fiabilité sont documentés
dans [`SOURCES.md`](SOURCES.md) et affichés dans le site (section « Sources »
et détail de chaque calcul).
