# Contribuer au projet « Le coût de la transition »

Merci de votre intérêt ! Ce projet est un logiciel libre publié sous licence **GNU GPLv3 ou ultérieure (`GPL-3.0-or-later`)** — une licence **Copyleft forte** garantissant que le code et ses dérivés restent libres, auditables et ouverts à toutes et tous.

## Principes directeurs

1. **Aucune boîte noire** : toute valeur du moteur (`src/engine/`, `src/regions/`) doit citer une source publique vérifiable dans [`SOURCES.md`](SOURCES.md) et `src/engine/parameters.ts`, avec un statut honnête (`sourced` ou `indicative`).
2. **Langage accessible** : éviter les abréviations techniques opaques dans l’interface utilisateur (préférer « millions de tonnes de CO₂ » à « MtCO₂e », « voiture électrique » à « VE », « pompe à chaleur » à « PAC »).
3. **Ton constructif** : informer avec rigueur et nuance, sans culpabilisation ni éco-anxiété.
4. **Confidentialité transparente** : les calculs restent 100 % locaux dans le navigateur ; tout appel réseau optionnel (ex. analyse IA) doit être explicitement déclenché et documenté.

## Ajouter un nouveau pays ou une nouvelle région

L’architecture est conçue pour accueillir de nouveaux territoires sans dupliquer le moteur :

1. Ajoutez l’identifiant du territoire au type `RegionId` dans `src/regions/types.ts` (ex. `'ch-fr'`, `'be-fl'`, `'ca-qc'`).
2. Créez un fichier `src/regions/<id>.ts` exportant un objet `RegionConfig` (prix de l’énergie, intensité carbone de l’électricité, barèmes et libellés d’aides, certificats énergie, exemples de circuits courts, émissions nationales de référence).
3. Enregistrez ce profil dans `src/regions/index.ts` (`REGIONS`, `REGION_LIST`, `isRegionId`).
4. Ajoutez les sources officielles correspondantes dans `src/engine/parameters.ts` et [`SOURCES.md`](SOURCES.md).
5. Ajoutez des tests unitaires dans `tests/engine.test.ts` et `tests/ui.test.ts`.

## Ajouter une nouvelle langue

1. Ajoutez le code langue dans `LocaleCode` (`src/regions/types.ts`, ex. `'nl'`, `'en'`, `'de'`).
2. Créez `src/i18n/<lang>.ts` implémentant l’interface `UiMessages` (`src/i18n/fr.ts`).
3. Enregistrez le dictionnaire dans `src/i18n/index.ts`.

## Lancer le projet et les tests localement

```bash
# Frontend (Bun ou Node.js 20+)
bun install
bun run typecheck
bun run test
bun run build
bun run dev

# Backend IA optionnel (Python 3.11+)
python3 -m venv .venv && .venv/bin/pip install -r backend/requirements.txt pytest httpx
.venv/bin/pytest backend/test_main.py
```

## En-têtes SPDX & Licence

Chaque fichier source créé ou modifié porte l’en-tête :

```ts
// SPDX-License-Identifier: GPL-3.0-or-later
```

(ou `# SPDX-License-Identifier: GPL-3.0-or-later` pour les fichiers Python). En ouvrant une Pull Request, vous acceptez de publier vos contributions sous licence **GNU GPL-3.0-or-later**.
