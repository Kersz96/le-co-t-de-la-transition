# Sources et méthodologies

Chaque paramètre du moteur (`src/engine/parameters.ts`) porte sa source et son
niveau de fiabilité. Deux niveaux sont assumés et affichés dans l'interface :

- **sourcé** : valeur publiée, référence scientifique ou institutionnelle vérifiable ;
- **indicatif** : ordre de grandeur ou hypothèse de modélisation à consolider.

## Littérature scientifique & cadre climatique

| Référence | Apport principal | Lien |
| --- | --- | --- |
| GIEC / IPCC AR6 Synthesis Report (2023) | Trajectoire neutralité carbone 2050 (~2 tCO₂e/pers./an) ; chaque dixième de degré compte | [ipcc.ch](https://www.ipcc.ch/assessment-report/ar6/) |
| Friedlingstein et al. — Global Carbon Budget 2025 | 38,1 GtCO₂ fossiles en 2025 (425,7 ppm) ; budgets résiduels : 170 Gt (+1,5 °C) et 1 055 Gt (+2 °C) | [globalcarbonbudget.org](https://globalcarbonbudget.org/gcb-2025/) |
| Citepa — Rapport Secten édition 2026 | Émissions territoriales françaises : 359 millions de tonnes d'équivalent CO₂ en 2025 | [citepa.org](https://www.citepa.org/le-rapport-secten-edition-2026-est-en-ligne/) |
| Climat.be (2026) — Inventaire national Belgique | Émissions territoriales belges : 98,0 millions de tonnes d'équivalent CO₂ en 2024 | [climat.be](https://climat.be/en-belgique/climat-et-emissions/emissions-des-gaz-a-effet-de-serre/historique) |
| Elia (2025–2026) — Mix électrique belge | Intensité moyenne ~140 g de CO₂/kWh, +21 % de solaire en 2025 | [elia.be](https://www.elia.be/fr/newsroom/2025/12/20251226_press-release-electricity-mix) |
| CREG (2026) — Prix résidentiels Belgique | Ordres de grandeur tout compris : électricité ~0,33 €/kWh, gaz ~0,10 €/kWh, mazout ~0,10 €/kWh | [creg.be](https://www.creg.be/fr/consommateurs/marche-de-lenergie/evolution-du-prix-de-lenergie-en-belgique-et-dans-les-pays-voisins) |
| SPW Logement & SWCS (oct. 2026) — Wallonie | Réforme Rénopack / Rénoprêt (prêt 0 % jusqu'à 75 000 €, 10–45 % non remboursé sur PEB E–G) | [logement.wallonie.be](https://logement.wallonie.be/fr/page/je-renove) |
| Bruxelles Environnement & Fonds du Logement (2026) | Primes RENOLUTION suspendues 2025–2026 ; relais ECORENO / prêt RENO-BOOST (0 % / 2,5 %) | [environnement.brussels](https://environnement.brussels/citoyen/services-et-demandes/primes-et-aides-financieres/le-credit-ecoreno) |
| Ivanova et al., *Environmental Research Letters* (2020) | Méta-analyse des leviers individuels d’atténuation (mobilité, rénovation, alimentation végétale) | [IOPscience](https://iopscience.iop.org/article/10.1088/1748-9326/ab8589) |
| Notz & Stroeve, *Science* (2016) | ~3 ± 0,3 m² de banquise arctique estivale préservée par tonne de CO₂ évitée | [PubMed](https://pubmed.ncbi.nlm.nih.gov/27811286/) |
| ONF / ADEME — Carbone forestier | Repère pédagogique : ~25 kg de CO₂ absorbés par arbre mature et par an | [onf.fr](https://www.onf.fr/onf/+/b44::le-carbone-en-foret-comment-ca-marche.html) |
| ICCT (2025) — EU Passenger Car LCA Update | VE à batterie : −73 % d’émissions cycle de vie vs essence en Europe | [evbenefits.org](https://evbenefits.org/) |
| RTE (2026) — Bilan électrique 2025 | Mix électrique français très bas-carbone, levier clé d’électrification (PAC, VE) | [rte-france.com](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/synthese) |
| AIE / IEA (2022 & WEO 2025) — *The Future of Heat Pumps* | Décarbonation du chauffage résidentiel par pompes à chaleur (> 500 MtCO₂/an en 2030) | [iea.org](https://www.iea.org/reports/the-future-of-heat-pumps) |
| Scarborough et al., *Nature Food* (2023) | 55 504 participants, 570 ACV : végan ~−65 % vs carné moyen (~−75 % vs très carné) et ~−41 % vs végétarien | [PMC10365988](https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/) |
| EAT-Lancet Commission (2025) | Systèmes alimentaires (~30 % des GES) ; régime végétalisé divise par deux les émissions | [eatforum.org](https://eatforum.org/eat-lancet/summary-report/) |
| Poore & Nemecek, *Science* (2018) | Empreintes par kg : bœuf 60, fromage ~24, porc ~7, poulet ~6, pois 1 kgCO₂e/kg | [Our World in Data](https://ourworldindata.org/grapher/ghg-per-kg-poore) |
| Springmann et al., *The Lancet Planetary Health* (2021) | Pays à revenu élevé : régimes durables (flexitarien, végétarien, végan) −10 % à −34 % moins chers | [PMC8581186](https://pmc.ncbi.nlm.nih.gov/articles/PMC8581186/) |
| ADEME & ARCEP (2025) — Numérique en France | La fabrication des terminaux concentre la majorité de l’empreinte carbone et métallique | [infos.ademe.fr](https://infos.ademe.fr/magazine-janvier-2025/numerique-quel-impact-environnemental-en-2022/) |
| ADEME (2022 / 2025) — Produits reconditionnés | Smartphone reconditionné : −64 % à −87 % d’impact annuel (PC portable : −43 % à −97 %) | [librairie.ademe.fr](https://librairie.ademe.fr/economie-circulaire-et-dechets/5241-evaluation-de-l-impact-environnemental-d-un-ensemble-de-produits-reconditionnes.html) |

## Facteurs d'émission, prix et aides (valeurs sourcées)

| Paramètre | Valeur | Source |
| --- | --- | --- |
| Voiture essence / diesel / hybride / électrique (cycle de vie, par véhicule) | 0,218 / 0,205 / 0,148 / 0,103 kgCO₂e/km | ADEME Base Empreinte®, modèle voiture ADEME 2025, repris par [carbone.eco](https://carbone.eco/calcul-carbone/voiture) |
| Gabarits citadine / berline / SUV | ×0,85 / ×1,12 / ×1,45 | idem |
| TGV | 0,0029 kgCO₂e/passager.km | ADEME Base Empreinte®, via [roadmate.io](https://www.roadmate.io/nos-outils/calcul-empreinte-carbone-trajet/) |
| Autocar | 0,038 kgCO₂e/passager.km | ADEME Base Empreinte®, via [centrale-autocar.com](https://www.centrale-autocar.com/guides/empreinte-carbone-bus) |
| Électricité ménages | 0,26 € TTC/kWh (260 €/MWh, S1 2025) | [SDES](https://www.statistiques.developpement-durable.gouv.fr/prix-du-gaz-et-de-lelectricite-au-premier-semestre-2025) |
| Gaz naturel (chauffage) | 0,11845 € TTC/kWh (janv. 2025) | [CRE, prix repère](https://www.eniplenitude.fr/en-lumiere/energies-renouvelables/marche-energie/prix-gaz-naturel) |
| Plafonds de ressources MaPrimeRénov’ 2026 (Bleu, Jaune, Violet, Rose) | Barèmes Hors IDF et IDF par taille de foyer | [France Rénov’ / Anah](https://france-renov.gouv.fr/bareme) |
| MaPrimeRénov’ PAC air/eau | 5 000 € (Bleu), 4 000 € (Jaune), 3 000 € (Violet), 0 € (Rose) | [economie.gouv.fr](https://www.economie.gouv.fr/particuliers/faire-des-economies-denergie/maprimerenov-parcours-par-geste-la-prime-pour-la-renovation-energetique) |
| Isolation thermique par l’extérieur | 120–270 €/m² ; ≈ −25 % de déperditions | [quelleenergie.fr](https://www.quelleenergie.fr/economies-energie/isolation-thermique/prix-au-m2-pour-isoler-par-l-exterieur) |
| Alimentation, moyenne française | 2,1 tCO₂e/an/personne (22–25 % de l’empreinte) | [Nos Gestes Climat / ADEME](https://nosgestesclimat.fr/themes/empreinte-carbone-alimentation) |
| Budget alimentaire mensuel moyen | ~310 €/mois/personne (12,5 % des dépenses ménages) | [INSEE (2025)](https://www.insee.fr/fr/statistiques/2830276) |
| Régime végétarien / circuits courts | −1,12 t / −0,17 tCO₂e/an/personne | Carbone 4 (2019), repris par [ecotoxicologie.fr](https://ecotoxicologie.fr/empreinte-carbone-alimentation) |
| Régime végétalien (100 % végétal) | ×0,33 (−67 % vs moyenne, ~−30 % vs végétarien) | Scarborough et al., [*Nature Food* (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10365988/) & Poore & Nemecek (*Science*, 2018) |

## Valeurs indicatives (à consolider)

| Paramètre | Valeur utilisée | Commentaire |
| --- | --- | --- |
| Bus urbain | 0,132 kgCO₂e/voyageur.km | ADEME chiffres clés, ordre de grandeur bus thermique urbain |
| Facteurs de chauffage | gaz 0,227 ; fioul 0,324 ; électricité FR ~0,056 ; bois ~0,03 kgCO₂e/kWh | Valeurs usuelles Base Carbone® ; le mix électrique varie selon les usages (RTE) |
| Prix fioul / bois | 0,13 / 0,08 € TTC/kWh | Ordres de grandeur de marché |
| Coût d’installation PAC air/eau | 14 500 € (fourchette 11 000–18 000 €) | [pompe-chaleur-prix.fr](https://pompe-chaleur-prix.fr/cout-installation-pompe-a-chaleur-france-2026), méthodologie ADEME / AFPAC |
| Aides isolation (€/m²) | saisie utilisateur | Barèmes évolutifs : [france-renov.gouv.fr](https://france-renov.gouv.fr/bareme) |
| Empreintes unitaires des biens | smartphone 70, ordinateur 200, jean 25 kgCO₂e | [ADEME Impact CO₂](https://impactco2.fr/outils/numerique) |
| Prix neufs moyens des biens durables | smartphone 500 €, ordinateur portable 800 €, jean 70 € | Ordres de grandeur France, personnalisables par l’utilisateur |

## Hypothèses de modélisation propres au simulateur

Documentées ici et dans le code (`hypotheses-modele`) :

- **Coûts d’usage voiture** (€/km, carburant/électricité + entretien) :
  essence 0,177 (6,5 L/100 km × 1,80 €/L + 0,06), diesel 0,154 (5,5 L × 1,70 € + 0,06),
  hybride 0,14 (5,0 L × 1,80 € + 0,05), électrique 0,069 (15 kWh/100 km × 0,26 € + 0,03).
- **Reports modaux** : les km reportés en transports en commun sont comptabilisés
  en bus urbain ; le vélo est compté à 0 en usage (fabrication non comptabilisée) ;
  au-delà de 100 % de reports saisis, les parts sont normalisées proportionnellement.
- **Achat du VE** : compté en investissement, sans revente de l’ancien véhicule ;
  les émissions de fabrication sont incluses dans les facteurs cycle de vie par km.
- **Besoin de chauffage** (si consommation non saisie) : surface × coefficient DPE
  (A 50, B 90, C 150, D 250, E 330, F 450, G 550 kWh/m²/an).
- **Surface de murs isolée** (si non saisie) : 0,8 × surface habitable.
- **Pompe à chaleur** : SCOP saisonnier 3,5 ; consommation élec = besoin ÷ SCOP.
- **Ampleur des travaux d’isolation** : bornée à 60 % de réduction des besoins.
- **Régimes alimentaires — CO₂ et budget** :
  - CO₂ (multiplicateur de 2,1 tCO₂e/an/pers.) : très carné ×1,35, carné moyen ×1,00, flexitarien ×0,75, végétarien ×0,467 (−1,12 t Carbone 4), végétalien ×0,33 (−67 %, cohérent avec Scarborough et al. 2023).
  - Budget (multiplicateur du budget saisi, défaut 310 €/mois/pers.) : très carné ×1,15, carné moyen ×1,00, flexitarien ×0,90, végétarien ×0,82, végétalien ×0,75 (Springmann et al., *The Lancet Planetary Health* 2021).
  - Circuits courts : −170 kgCO₂e/an/pers. (Carbone 4), surcoût indicatif +5 % (vente directe / rémunération producteur).
- **Seconde main / reconditionné** : 70 % des émissions de production du neuf évitées (ADEME 2022/2025) et décote prix moyenne de −40 % (indicatif).

## Avertissement

Ces modèles sont des **simplifications pédagogiques**. Ils ne remplacent ni un
audit énergétique professionnel, ni un devis, ni un conseil personnalisé.
Les barèmes d’aides évoluent : vérifier sur [france-renov.gouv.fr](https://france-renov.gouv.fr) et
[service-public.fr](https://www.service-public.fr).
