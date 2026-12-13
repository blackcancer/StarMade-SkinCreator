# Recette des 40 améliorations · SkinCreator 0.5.1

Essais du 13 décembre 2026. `npm test` exécute les scénarios Chromium et les contrôles de pixels sur canvas. Le [rapport par fichier](coverage.json) complète les assertions fonctionnelles. Les tests de rendu utilisent SwiftShader. Les noms de scripts renvoient à [test/](../test/).

## Vérifications complémentaires en 0.5.1

Le bilan de la 0.5.0 était trop large aux points 10, 33 et 39. Le bruit générique, les six motifs et l’inversion des deux panneaux couvraient une partie de ces usages. Les contrôles ci-dessous distinguent les fonctions ajoutées depuis.

- **Polyligne**. details.js vérifie l’aperçu sans écriture dans le projet, le retrait du dernier sommet, la validation par Entrée et double-clic, la fermeture du contour, l’abandon, l’annulation du tracé en un geste, le refus sur un calque verrouillé et le tracé sur un masque.
- **Vue 3D**. visual.js et live.js contrôlent la suppression de l’image de fond pointillée sur la vue du personnage. La version 0.5.2 retire aussi le quadrillage au sol qui produisait des artefacts sur WebKit. Les anneaux et la grille de précision de l’atlas restent visibles.
- **Raccourcis**. live.js choisit la polyligne avec P et l’ellipse avec O et les dessine avant de télécharger le skin.

## Peinture

| N° | Fonction | Contrôle effectué |
|---:|---|---|
| 1 | Symétrie gauche-droite | model.js peint sur le torse dans un calque vide. La surface opaque dépasse les 16 pixels d’une empreinte carrée de 4 px. |
| 2 | Pointes | advanced.js vérifie le centre et les coins de la pointe ronde, puis un trait personnalisé. raster.js contrôle la pointe fine de 2 px. |
| 3 | Coutures | raster.js simule deux triangles reliés en 3D. Sur la ligne de contrôle, seuls les pixels 2 à 8 et 24 à 27 sont peints. |
| 4 | Remplissage tolérant | advanced.js remplit deux couleurs voisines. raster.js contrôle qu’un îlot séparé reste intact. |
| 5 | Remplacement global | raster.js compare le même îlot aux tolérances 0 et 1. advanced.js vérifie la couleur obtenue sur une zone distante. |
| 6 | Dégradés | advanced.js compare les extrémités d’un tracé linéaire et d’un tracé radial. |
| 7 | Éclaircir, assombrir, désaturer | advanced.js relève la couleur avant et après chaque outil. |
| 8 | Tampon | advanced.js vérifie l’avertissement sans source, les deux modes de prélèvement, puis la couleur à destination. |
| 9 | Cercle, ellipse et polygone | advanced.js trace chaque forme, vérifie la modification du calque et annule le geste. details.js vérifie les quatre extrémités d’une ellipse de 80 × 40 pixels et son centre intact. |
| 10 | Bruit et matières | advanced.js contrôle le grain sur 5 × 5 pixels. details.js peint sur un calque vide et vérifie que le métal brossé et le textile donnent deux textures distinctes et non uniformes. |

## Modèle et scène

| N° | Fonction | Contrôle effectué |
|---:|---|---|
| 11 | Visibilité par partie | model.js compare deux rendus avec et sans la tête. |
| 12 | Isolation | model.js vérifie une seule partie active à tour de rôle sur les sept. La capture arm.png de visual.js montre un bras isolé. |
| 13 | Vues fixes | model.js vérifie six transformations de caméra distinctes. |
| 14 | Cube | model.js clique sur la face frontale. Le cube suit les transformations des six vues. |
| 15 | Zoom sous le pointeur | model.js mesure le décalage d’un point excentré de l’atlas après zoom, inférieur à deux pixels écran. OrbitControls utilise zoomToCursor en 3D. |
| 16 | Animations | model.js sélectionne la marche, met en pause et quitte la pose bras écartés. visual.js capture une pose de course. |
| 17 | Rotation automatique | model.js démarre et arrête la rotation. La sélection d’une vue fixe rétablit une caméra immobile. |
| 18 | Lumière | model.js parcourt Crépuscule, Studio et Polaire. browser.js actionne le mode nuit. |

## Calques et sélection

| N° | Fonction | Contrôle effectué |
|---:|---|---|
| 19 | Verrous de calque et d’alpha | advanced.js tente de peindre et de couper sur un calque verrouillé. raster.js contrôle l’alpha après effacement. |
| 20 | Glisser-déposer | advanced.js compare la pile entière après déplacement du premier élément en bas. Le dépôt interne n’ouvre pas la zone d’import. |
| 21 | Fusion multiple | advanced.js tente une fusion verrouillée, déverrouille, fusionne deux éléments, vérifie la taille de pile et annule. |
| 22 | Groupes | advanced.js groupe, masque, réaffiche et dissocie. raster.js vérifie les pixels sous un groupe masqué. |
| 23 | Modes de fusion | raster.js mesure les composantes pour multiplication, addition, superposition, écran et mode normal à une unité près. |
| 24 | Rectangle, lasso et baguette | advanced.js vérifie la présence de chaque sélection et le passage du pointeur hors texture. |
| 25 | Presse-papiers et duplication | advanced.js compare le pixel coupé puis collé, et duplique la sélection sur un calque. |
| 26 | Transformations | raster.js suit un pixel bleu après deux miroirs, puis un rectangle 6 × 2 tourné en 2 × 6, agrandi en 4 × 12 et décalé de 2 et 3 pixels. |
| 27 | Masques | advanced.js crée, duplique, peint et retire des masques. raster.js compare les pixels à l’intérieur et à l’extérieur du masque et relit le projet. |

## Textures et archive

| N° | Fonction | Contrôle effectué |
|---:|---|---|
| 28 | Noms des zones UV | visual.js alterne corps et casque dans les six langues. Lecture des six repères du corps dans annotated.png. |
| 29 | Pixels inutilisés | visual.js montre les espaces assombris entre les îlots. browser.js vérifie le libellé anglais sur plusieurs lignes HTML. |
| 30 | Protection UV | model.js clique dans un angle inutilisé de la texture et vérifie que le nombre de pixels peints reste constant. |
| 31 | Génération d’émission | advanced.js vérifie l’ajout de calques à partir des deux canaux. browser.js teste le plafond de 32 calques. |
| 32 | Peinture double | advanced.js peint depuis le canal diffus et compare le PNG émissif avant et après le geste. live.js applique le mode double au modèle et à l’atlas. |
| 33 | Motifs et emblèmes | advanced.js applique les six motifs. details.js choisit les trois emblèmes dans la galerie, vérifie le choix et la modification du calque. visual.js produit motifs.png. |
| 34 | Validation | raster.js rejette une mauvaise taille et un nom non standard en mode jeu. browser.js vérifie les annexes, le mode standard et un export invalide. |

## Atelier

| N° | Fonction | Contrôle effectué |
|---:|---|---|
| 35 | Bibliothèque | workspace.js ajoute, restaure et supprime un projet nommé. Tests d’annulation de transaction, d’échec de suppression et de version corrompue. visual.js capture la miniature. |
| 36 | Versions automatiques | workspace.js insère 32 versions, déclenche une sauvegarde et vérifie la conservation de 30 entrées, la disparition de la plus ancienne et la restauration. |
| 37 | Historique | workspace.js revient à une vignette précédente et vérifie les noms après deux rétablissements successifs. browser.js dépasse 40 modifications. |
| 38 | Avant / après | workspace.js choisit une autre étape et contrôle la limite de découpe au réglage de 30 %. |
| 39 | Panneaux | workspace.js mesure les deux largeurs, inverse, masque, restaure et bascule en plein écran. details.js déplace et rattache chaque panneau. visual.js compare la position et la taille du panneau flottant avant et après rechargement. |
| 40 | Raccourcis | workspace.js essaie un doublon, active le crayon avec Q, contrôle le recentrage personnalisé dans F1 et réinitialise. visual.js vérifie la persistance. |

La commande `npm run test:visual` reconstruit le site puis parcourt les cinq onglets en six langues à 1 024 et 390 px de large. Les captures locales sont produites dans .tmp. La [recette générale et native](recette.md) précise les conditions et les limites des essais.
