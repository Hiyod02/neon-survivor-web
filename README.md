# NEON SURVIVOR — V2.5

Jeu d'action et de survie 100 % web (HTML5, Canvas, JavaScript), sans dépendance ni asset externe : tous les dessins et les sons sont générés dans le navigateur.

## Jouer

Ouvrez `index.html` dans un navigateur récent (ou hébergez les fichiers sur n'importe quel serveur statique). Aucune installation, aucun compte.

- **ZQSD / flèches** : se déplacer (souris pour viser sur ordinateur, joysticks virtuels sur tactile).
- **Échap** : pause. Les armes tirent automatiquement vers la cible.
- **Boutique** : dépensez les pièces ◎ dans des skins. **Progression** : compétences permanentes, missions quotidiennes et permanentes, statistiques de carrière.

## Contenu de la V2.5

- **5 nouveaux skins** dans la boutique : OMBRE, GIVRE, SAMOURAÏ, MÉCHA, PHÉNIX (9 skins au total, compteur de collection).
- **4 nouveaux ennemis** :
  - **ŒIL** (niveau 7) : tireur d'élite, verrouille sa cible avec un rayon rouge puis tire un projectile rapide.
  - **PORTEUR** (niveau 10) : son aura protège les ennemis proches (−40 % de dégâts subis).
  - **BÉLIER** (niveau 13) : s'immobilise, vise, puis charge en ligne droite.
  - **ÉCLATEUR** (niveau 15) : projette des éclats dans toutes les directions en mourant.
- **Bestiaire** étendu à 14 fiches, nouvelle mission permanente « GRAND BESTIAIRE », 4 nouvelles missions quotidiennes.

## Historique

- **V2.0** : jeu de base (5 armes et évolutions, boss, biomes, skins, sons).
- **V2.1** : Dardeurs, Détonateurs, Parasites, Invocateurs, boss à phases par biome.
- **V2.2** : arbre de compétences, missions quotidiennes et permanentes, économie de pièces, statistiques.
- **V2.3** : biomes vivants (mécaniques, obstacles destructibles, ambiance), événements aléatoires.
- **V2.4** : confort (secousse, flashs, taille d'interface), statistiques détaillées de partie et de carrière, aide aux nouveaux joueurs, équilibrage.
- **V2.5** : nouveaux skins et nouveaux ennemis, bestiaire et missions à jour.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Écrans, HUD et structure de la page. |
| `style.css` | Habillage et mise en page. |
| `game.js` | Logique et rendu du jeu. |
| `meta.js` | Compétences, missions et calculs de progression. |
| `skins.js` | Dessin des personnages (joueur et ennemis). |
| `biomes.js` | Décors des 6 biomes. |
| `world.js` | Règles des biomes, obstacles et événements. |
| `audio.js` | Musique et effets sonores procéduraux. |

## Sauvegardes

La progression est enregistrée dans le stockage local du navigateur (`neonSurvivor.*`). Les sauvegardes des versions précédentes (V2.0 à V2.4) restent lisibles : les nouvelles données prennent leur valeur par défaut sans rien effacer.
