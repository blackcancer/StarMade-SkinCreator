# Recette du 13 décembre 2026 · SkinCreator 0.7.0

La [matrice de recette](qol.md) relie les 40 évolutions à leurs contrôles.

Chromium Playwright 1.63.0 avec SwiftShader sous Linux, Node 20.20.2. Contrôle bloquant par fichier sur les vingt modules applicatifs de src. Le [résultat Istanbul](coverage.json) donne 1 969/1 969 lignes, 730/730 branches, 424/424 fonctions et 2 236/2 236 instructions.

- Peinture directe à la souris sur PlayerMdl, changement de texture au contact, annulation et rétablissement du brouillon, édition de l’atlas, tracé UV, pose, lumière et casque.
- Vérification des pixels après remplissage puis gomme, gestion des calques, test des limites de taille, sauvegarde et reprise, erreurs de fichiers, conservation d’une entrée auxiliaire d’archive.
- Deux démarrages sans WebGL simulés pour vérifier le repli 2D. Les deux erreurs de création de contexte sont attendues dans la console. Brouillon illisible et quota de stockage simulés.
- Seconde recette sur le bundle minifié servi depuis https://initsysrev.net:8007/ avec validation TLS, HTTP 200, profil vierge, dessin dans les deux vues avec polyligne et ellipse sur l’atlas et relecture des quatre textures du téléchargement .smskin par SkinDocument sous Node. Contrôle des commandes et des onglets à 390 × 844. Service systemd actif et activé au démarrage. Comparaison des fichiers déployés et du build sans différence.

La recette HTTPS a été effectuée depuis l’hôte. Aucun essai multijoueur, sur téléphone physique ou depuis un réseau tiers.

## Ergonomie et navigateurs

Les références locales sont le logo long de NPCCreator et la vue de l’éditeur BlockEditor 2.0.1. Le logo SC de 490 × 112 reprend la ligne supérieure StarMade et les formes de lettres de Creator. Le petit écran conserve le cube seul. Le test HTTPS contrôle le chargement du logo et les dix menus du ruban.

- La barre reprend les menus textuels et le ruban contextuel repliable de BlockEditor. Les tests parcourent chaque menu disponible dans chaque langue et contrôlent le groupe de commandes affiché. Ils vérifient la navigation par flèches, la réouverture du ruban et les accès directs à la vue, au guide, aux réglages et à la validation.
- Avec quatre calques et une couleur personnalisée à 1 440 × 900, la dernière ligne dépassait du panneau. Après adaptation de la hauteur du sélecteur de couleur, la ligne occupe les pixels 818 à 859 et le déplacement du premier calque en dernière position fonctionne.
- `test/controls.js` vérifie la réouverture d’un panneau masqué, les réglages contextuels, les sections repliables, la tolérance de la baguette, les valeurs saisies ou corrigées, les flèches du clavier, l’annulation par Échap et la restauration de l’opacité du calque.
- `test/engines.js` vérifie le thème des curseurs et du défilement, le réglage de la taille au clavier et par saisie, le clic sur la piste d’opacité, le défilement jusqu’aux dernières commandes et le retour en haut lors d’un changement d’onglet. Contrôle du débordement horizontal et des limites verticales de la barre d’outils en six langues à 320, 390, 768, 801, 820, 961, 1 024, 1 121 et 1 440 px.
- Tests Linux avec Chromium 153.0.8010.12 et WebKit 26.6 en 3D. Firefox 155.0 utilise le repli 2D en mode sans affichage. Un second essai Firefox avec affichage virtuel Xvfb et rendu OpenGL logiciel a couvert la même matrice en 3D. Les dépendances supplémentaires de WebKit ont été extraites localement dans .tmp.
- La relecture des captures a conduit à corriger le sélecteur de langue sous WebKit, les champs numériques à 801 px et les artefacts du quadrillage au sol. Le système peut masquer les barres superposées au repos. Les vérifications portent sur les moteurs Playwright sous Linux et ne constituent pas une recette sur Safari ou sur appareils physiques.

## Interface multilingue et confort

- Six traductions pour chacun des 240 libellés, des 27 rubriques et des 62 explications partagées entre guide et infobulles. Contrôle du changement de langue sans mutation du document, du choix mémorisé et du repli en anglais. La vérification automatique porte sur la présence des traductions et les interactions. Pas de relecture linguistique indépendante.
- Le manuel suit les conventions de NPCCreator dans `ui/src/authoringManual.js`, `ui/src/authoringIllustrations.js` et `ui/style.css`. Les 162 captures de SkinCreator sont produites avec le profil vierge de `test/manual-images.js`. Chaque capture comporte deux repères calculés à partir des dimensions des commandes de la langue concernée.
- Contrôle HTTPS du port 8007 depuis l’hôte de production. Les 162 réponses PNG ont le type image/png, le statut 200 et le même contenu octet par octet que le build.
- `test/manual.js` vérifie F1 au survol, au clavier et depuis l’outil actif, la restauration de la description accessible, la fermeture des bulles, le zoom, la référence, les raccourcis et les recherches de plusieurs mots sans accents. Le document reste inchangé pendant la consultation.
- `test/engines.js` parcourt chaque rubrique à 320 et 1 440 pixels dans les six langues. Il vérifie le décodage du PNG, ses dimensions par rapport aux repères SVG, la langue, les légendes et la largeur du lecteur. Le premier essai Firefox lisait encore la taille de l’image précédente pendant un changement rapide de rubrique. Le lecteur crée désormais une image par rubrique.
- Ouverture par F1, recherche par titre et contenu, état sans résultat, raccourcis et action contextuelle. Test de la pipette temporaire, du renommage et de son annulation, des favoris au rechargement et du stockage indisponible.
- Comparaison de l’export avec pièces annexes et de l’export pour le jeu sur une archive contenant une entrée supplémentaire.

## Compatibilité native

Test npm run test:game avec /srv/StarMade/StarMade.jar 0.304.7#20260628_193755, JDK graphique 24 et Xvfb. Exécution dans un dossier de travail isolé, sans démarrer le service de jeu ni toucher au monde ou aux données des joueurs.

Le fichier téléchargé après peinture dans Chromium est extrait par FileUtil. ImageUtil reconnaît les quatre images sans troncature et confirme leurs dimensions en puissances de deux. Le chargeur PlayerSkin.create crée quatre textures OpenGL distinctes. Les dimensions lues sur les textures du corps sont 256 × 256 et celles du casque 128 × 128. L’avertissement de dépréciation LWJGL sous Java 24 n’empêche pas le chargement.

PlayerSkin.createSkinFile réécrit l’archive. Chaque PNG est identique octet par octet. La réouverture de ce fichier natif sur le site en production et le nouvel export standard conservent aussi ces quatre PNG. La session ne vérifie ni le rendu dans une partie complète ni le transfert réseau d’un joueur à un autre.
