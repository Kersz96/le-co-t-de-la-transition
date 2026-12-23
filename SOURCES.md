# Sources et méthodologies

Chaque paramètre du moteur (`src/engine/parameters.ts`) porte sa source et son
niveau de fiabilité. Deux niveaux sont assumés et affichés dans l'interface :

- **sourcé** : valeur publiée, référence vérifiable ;
- **indicatif** : ordre de grandeur ou hypothèse de modélisation à consolider.

## Facteurs d'émission et prix (valeurs sourcées)

| Paramètre | Valeur | Source |
| --- | --- | --- |
| Voiture essence / diesel / hybride / électrique (cycle de vie, par véhicule) | 0,218 / 0,205 / 0,148 / 0,103 kgCO2e/km | ADEME Base Empreinte®, modèle voiture ADEME 2025, repris par [carbone.eco](https://carbone.eco/calcul-carbone/voiture) |
| Gabarits citadine / berline / SUV | ×0,85 / ×1,12 / ×1,45 | idem |
| TGV | 0,0029 kgCO2e/passager.km | ADEME Base Empreinte®, via [roadmate.io](https://www.roadmate.io/nos-outils/calcul-empreinte-carbone-trajet/) |
| Autocar | 0,038 kgCO2e/passager.km | ADEME Base Empreinte®, via [centrale-autocar.com](https://www.centrale-autocar.com/guides/empreinte-carbone-bus) |
| Électricité ménages | 0,26 € TTC/kWh (260 €/MWh, S1 2025) | [SDES](https://www.statistiques.developpement-durable.gouv.fr/prix-du-gaz-et-de-lelectricite-au-premier-semestre-2025) |
| Gaz naturel (chauffage) | 0,11845 € TTC/kWh (janv. 2025) | [CRE, prix repère](https://www.eniplenitude.fr/en-lumiere/energies-renouvelables/marche-energie/prix-gaz-naturel) |
| MaPrimeRénov’ PAC air/eau, profil modeste | 4 000 € (dans la limite de 12 000 € de dépense) | [economie.gouv.fr](https://www.economie.gouv.fr/particuliers/faire-des-economies-denergie/maprimerenov-parcours-par-geste-la-prime-pour-la-renovation-energetique) |
| Isolation thermique par l’extérieur | 120–270 €/m² ; ≈ −25 % de déperditions | [quelleenergie.fr](https://www.quelleenergie.fr/economies-energie/isolation-thermique/prix-au-m2-pour-isoler-par-l-exterieur) |
| Alimentation, moyenne française | 2,1 tCO2e/an/personne (22 % de l’empreinte) | [Nos Gestes Climat / ADEME](https://nosgestesclimat.fr/themes/empreinte-carbone-alimentation) |
| Régime végétarien / circuits courts | −1,12 t / −0,17 tCO2e/an/personne | Carbone 4 (2019), repris par [ecotoxicologie.fr](https://ecotoxicologie.fr/empreinte-carbone-alimentation) |
| Empreintes alimentaires par kg | bœuf 60, fromage ~24, porc ~7, poulet ~6, pois 1 kgCO2e/kg | Poore & Nemecek, [Science (2018)](https://ourworldindata.org/grapher/ghg-per-kg-poore), via Our World in Data |

## Valeurs indicatives (à consolider)

| Paramètre | Valeur utilisée | Commentaire |
| --- | --- | --- |
| Bus urbain | 0,132 kgCO2e/voyageur.km | ADEME chiffres clés 2018, à actualiser (Base Empreinte® courante) |
| Facteurs de chauffage | gaz 0,227 ; fioul 0,324 ; électricité FR ~0,056 ; bois ~0,03 kgCO2e/kWh | Valeurs usuelles Base Carbone® ; le mix électrique varie chaque année (RTE) |
| Prix fioul / bois | 0,13 / 0,08 € TTC/kWh | Ordres de grandeur de marché |
| Coût d’installation PAC air/eau | 14 500 € (fourchette 11 000–18 000 €) | [pompe-chaleur-prix.fr](https://pompe-chaleur-prix.fr/cout-installation-pompe-a-chaleur-france-2026), méthodologie ADEME 2023 / AFPAC, source secondaire |
| MaPrimeRénov’ PAC, autres profils | 5 000 / 3 000 / 0 € (très modestes / intermédiaires / supérieurs) | Seul le profil modeste (4 000 €) est confirmé par la source ci-dessus ; barème officiel : [anah.gouv.fr](https://www.anah.gouv.fr/) |
| Aides isolation (€/m²) | saisie utilisateur | Barèmes évolutifs : france-renov.gouv.fr |
| Empreintes unitaires des biens | smartphone 70, ordinateur 200, jean 25 kgCO2e | [ADEME Impact CO₂](https://impactco2.fr/outils/numerique), valeurs à remplacer par les valeurs exactes |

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
- **Effort d’isolation** : borné à 60 % de réduction des besoins.
- **Régimes alimentaires** : facteurs multiplicatifs de la référence de 2,1 t
  (très carné ×1,3 ; flexitarien ×0,8 ; végétalien ×0,6) — hypothèses ;
  seul le végétarien s’appuie sur Carbone 4 (−1,12 t).
- **Seconde main / reconditionné** : 70 % des émissions de production du neuf évitées.
- **Volets financiers non modélisés en V1** : alimentation et biens de consommation
  (prix trop variables) — signalé dans l’interface.

## Avertissement

Ces modèles sont des **simplifications pédagogiques**. Ils ne remplacent ni un
audit énergétique professionnel, ni un devis, ni un conseil personnalisé.
Les barèmes d’aides évoluent : vérifier sur france-renov.gouv.fr et
service-public.fr.
