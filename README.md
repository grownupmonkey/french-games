# Jeux de français

Jeux interactifs de français pour les classes d'Alberta. Chaque jeu est un seul fichier HTML. Ouvre `index.html` pour la page d'accueil, ou ouvre directement un jeu dans son dossier.

## Structure

- `10-3y/` : les jeux de français 10-3Y, un fichier par jeu.
- `20-3y/` : Français 20-3Y, « Le grand voyage » (un voyage en 8 escales dans la francophonie). `voyage.html` est le passeport ; chaque escale est un fichier.
- `30-3y/` : Français 30-3Y, « La colocation » (en cours). Premier jeu : `01-ma-semaine.html` (planificateur de semaine).
- `kit/fr20/` : le code source des jeux 20-3Y (`python3 build.py` reconstruit les pages).
- `kit/fr30/` : le code source des jeux 30-3Y (`python3 build.py` assemble les pages dans `out/30-3y/`).
- `index.html` : la page d'accueil qui relie tous les jeux.

## Jeux

### Français 10-3Y

| Scène | Jeu | Fichier | Lien |
|---|---|---|---|
| 1 | Première rencontre | `10-3y/premiere-rencontre.html` | https://grownupmonkey.github.io/french-games/10-3y/premiere-rencontre.html |
| 2 | Un après-midi à Paris | `10-3y/apres-midi-a-paris.html` | https://grownupmonkey.github.io/french-games/10-3y/apres-midi-a-paris.html |
| 3 | Qui a mangé le gâteau ? | `10-3y/qui-a-mange-le-gateau.html` | https://grownupmonkey.github.io/french-games/10-3y/qui-a-mange-le-gateau.html |
| 4 | Les tâches de Mamie | `10-3y/taches-de-mamie.html` | https://grownupmonkey.github.io/french-games/10-3y/taches-de-mamie.html |
| 5 | La valise | `10-3y/la-valise.html` | https://grownupmonkey.github.io/french-games/10-3y/la-valise.html |
| 6 | Le premier jour au lycée | `10-3y/premier-jour-au-lycee.html` | https://grownupmonkey.github.io/french-games/10-3y/premier-jour-au-lycee.html |
| 7 | La fête de Camille | `10-3y/la-fete-de-camille.html` | https://grownupmonkey.github.io/french-games/10-3y/la-fete-de-camille.html |

### Français 20-3Y : Le grand voyage

Les élèves créent leur voyageur (prénom, genre, teint) dans `voyage.html`. La progression est gardée dans le navigateur, et chaque escale réussie ajoute un tampon au passeport.

| Escale | Jeu | Fichier | Lien |
|---|---|---|---|
| — | Le passeport | `20-3y/voyage.html` | https://grownupmonkey.github.io/french-games/20-3y/voyage.html |
| 1 | Québec : La ceinture fléchée | `20-3y/01-quebec.html` | https://grownupmonkey.github.io/french-games/20-3y/01-quebec.html |
| 2 | Montréal : Le grand spectacle | `20-3y/02-montreal.html` | https://grownupmonkey.github.io/french-games/20-3y/02-montreal.html |
| 3 | Acadie : La veillée | `20-3y/03-acadie.html` | https://grownupmonkey.github.io/french-games/20-3y/03-acadie.html |
| 4 | Dakar : La teranga | `20-3y/04-dakar.html` | https://grownupmonkey.github.io/french-games/20-3y/04-dakar.html |
| 5 | Bretagne : La semaine bretonne | `20-3y/05-bretagne.html` | https://grownupmonkey.github.io/french-games/20-3y/05-bretagne.html |
| 6 | Bruxelles : La BD de l'été | `20-3y/06-bruxelles.html` | https://grownupmonkey.github.io/french-games/20-3y/06-bruxelles.html |
| 7 | Martinique : La montagne Pelée | `20-3y/07-martinique.html` | https://grownupmonkey.github.io/french-games/20-3y/07-martinique.html |
| 8 | Louisiane : L'enquête | `20-3y/08-enquete.html` | https://grownupmonkey.github.io/french-games/20-3y/08-enquete.html |
| 30-1 | La colocation : Ma semaine | `30-3y/01-ma-semaine.html` | https://grownupmonkey.github.io/french-games/30-3y/01-ma-semaine.html |
| 30-2 | La colocation : Le marché | `30-3y/02-le-marche.html` | https://grownupmonkey.github.io/french-games/30-3y/02-le-marche.html |
| 30-3 | La colocation : Mon style | `30-3y/03-mon-style.html` | https://grownupmonkey.github.io/french-games/30-3y/03-mon-style.html |
| 30-3 | La colocation : Le salon des métiers | `30-3y/04-le-salon-des-metiers.html` | https://grownupmonkey.github.io/french-games/30-3y/04-le-salon-des-metiers.html |
| 30-3 | La colocation : Photos d’enfance | `30-3y/05-photos-denfance.html` | https://grownupmonkey.github.io/french-games/30-3y/05-photos-denfance.html |
| 30-3 | La colocation : La nouvelle coloc (défi final) | `30-3y/06-la-nouvelle-coloc.html` | https://grownupmonkey.github.io/french-games/30-3y/06-la-nouvelle-coloc.html |
| 30-3 | La colocation : Le job d’été (extra, Montréal; adapté du jeu espagnol Se busca) | `30-3y/07-le-job-dete.html` | https://grownupmonkey.github.io/french-games/30-3y/07-le-job-dete.html |

## Crédits (30-3Y)

Art pixel : « Modern Interiors » de LimeZu (https://limezu.itch.io/moderninteriors), licence achetée ; les fichiers de l'ensemble ne sont pas dans ce dépôt, seulement les pages de jeu construites. Personnages : Character Generator (0a3r). Police : Jersey 15 (SIL OFL).

## Seasonal

`seasonal.html` is the Seasonal page, linked from the ❄ Seasonal button in the hub's top bar. It marks whichever game is in season. All seasonal games are hint-and-find: a hint pops up in the target language, students click the matching word among 50 themed shapes, one try each, 20 random hints, score at the end.

Shared files in `seasonal/`: `shapes.js` (shapes, themes, background effects), `game.js` (game logic), `game.css`. Each game page only holds its 50 words and hints.

| Game | File |
|---|---|
| L'automne ! | `seasonal/automne.html` |
| Joyeuse Halloween ! | `seasonal/halloween.html` |
| Joyeux Noël ! | `seasonal/noel.html` |
| Le printemps ! | `seasonal/printemps.html` |
| Joyeuses Pâques ! | `seasonal/paques.html` |
| Bon été ! | `seasonal/ete.html` |

