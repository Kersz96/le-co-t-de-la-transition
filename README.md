# Le coût de la transition

Simulateur web **open source (GNU GPLv3 — Copyleft)**, gratuit et sans compte, qui permet d’estimer concrètement le **coût, les économies et les émissions de CO₂ évitées** de sa transition énergétique dans quatre domaines : transport, logement et chauffage, alimentation et biens durables.

**Démo en ligne** : [https://kersz96.github.io/le-co-t-de-la-transition/](https://kersz96.github.io/le-co-t-de-la-transition/)

## Territoires pris en charge (extensible multi-pays & multi-langues)

Un sélecteur en haut de page adapte automatiquement les prix de l’énergie, le mix électrique, la terminologie et les barèmes d’aides en vigueur :

- **France (`?region=fr`)** : étiquette énergie DPE, fioul, mix électrique RTE, barèmes MaPrimeRénov’ 2026 (Hors Île-de-France / Île-de-France), circuits courts type AMAP.
- **Belgique · Wallonie (`?region=be-wal`)** : certificat PEB Wallonie, mazout, mix électrique belge (Elia), prix CREG 2026, réforme **Rénopack / Rénoprêt** en vigueur depuis le 1er octobre 2026 (remplaçant les anciennes Primes Habitation), circuits courts type GAC.
- **Belgique · Bruxelles (`?region=be-bru`)** : certificat PEB Bruxelles, mazout, mix électrique belge (Elia), prix CREG 2026, statut des Primes RENOLUTION suspendues et relais **crédit ECORENO / prêt RENO-BOOST** à 0 % ou 2,5 %, circuits courts bruxellois.

L’architecture modulaire (`src/regions/` + `src/i18n/`) est préparée pour ajouter d’autres pays et d’autres langues : voir [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Principes

- **Moteur déterministe auditable** : des formules explicites tournant localement dans votre navigateur. À mêmes entrées, résultats strictement identiques, avec formules et sources dépliables ligne par ligne.
- **Lecture visuelle immédiate (code couleur unifié)** : rouge brique pour la situation **actuelle**, indigo pour la situation **projetée**, vert émeraude pour ce qui est **évité / économisé** — strictement aligné entre toutes les cartes et les graphiques.
- **Transparence totale sur la vie privée** :
  - **Par défaut (simulateur)** : aucun compte, aucun cookie, aucun traceur. Tous les calculs s’exécutent localement dans votre navigateur.
  - **Option « Explication par l’IA » (uniquement si vous cliquez)** : les chiffres de votre simulation (sans nom, e-mail ni identité) et le territoire sélectionné sont envoyés en HTTPS au serveur Render, qui interroge l’API **Google Gemini** pour rédiger un commentaire sourcé. L’adresse IP n’est gardée en mémoire que 10 minutes pour limiter les abus. Sur l’offre gratuite Google AI Studio, Google peut utiliser les requêtes envoyées pour améliorer ses modèles.
- **Ton nuancé, sans éco-anxiété** : le simulateur encourage l’action par étapes, met en avant les co-bénéfices immédiats et illustre la puissance de l’effet d’échelle collectif.

## Architecture du projet

```text
src/
├── engine/        # Moteur de calcul déterministe pur (transport, logement, alimentation, consommation)
├── regions/       # Profils territoriaux (fr.ts, be-wal.ts, be-bru.ts) — prêts pour d'autres pays
├── i18n/          # Dictionnaires d'interface (fr.ts) — prêts pour d'autres langues
├── ui/            # Composants modulaires (icônes SVG, graphiques, résultats colorés, visuels collectifs, aide revenus, export)
├── explain.ts     # Client optionnel vers le service d'explication IA
├── main.ts        # Orchestration de l'interface
└── style.css      # Système visuel rétro-éditorial responsive
backend/
└── main.py        # Service FastAPI autonome (Google Gemini + veille actualité RSS)
tests/
├── engine.test.ts # Tests unitaires du moteur (France, Wallonie, Bruxelles)
└── ui.test.ts     # Tests d'intégration DOM (code couleur, multi-territoires, accessibilité)
```

## Développement local

Prérequis : [Bun](https://bun.sh) ou Node.js 20+.

```bash
bun install          # installer les dépendances
bun run dev          # serveur de développement (Vite)
bun run test         # tests unitaires et UI (Vitest)
bun run typecheck    # vérification TypeScript
bun run build        # build statique dans dist/
```

Backend d’explication IA : voir [`backend/README.md`](backend/README.md).

## Sources et avertissement

Toutes les références scientifiques et barèmes officiels sont recensés dans [`SOURCES.md`](SOURCES.md) et consultables directement sur le site. Les estimations restent des **ordres de grandeur pédagogiques** et ne remplacent ni un audit énergétique, ni un devis professionnel.

## Licence (Open Source & Copyleft)

Ce projet est distribué sous licence **GNU General Public License v3.0 ou ultérieure (`GPL-3.0-or-later`)** — voir le fichier [`LICENSE`](LICENSE). Toute réutilisation, modification ou redistribution doit conserver la même licence libre Copyleft et mentionner les sources.
