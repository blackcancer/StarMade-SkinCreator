# Recette du 13 décembre 2026 · SkinCreator 0.5.1

La [matrice de recette](qol.md) relie les 40 évolutions à leurs contrôles.

Chromium Playwright 1.63.0 avec SwiftShader sous Linux, Node 20.20.2. Contrôle bloquant par fichier sur les quinze modules applicatifs de src. Le [résultat Istanbul](coverage.json) donne 1 743/1 743 lignes, 639/639 branches, 369/369 fonctions et 1 965/1 965 instructions.

- Peinture directe à la souris sur PlayerMdl, changement de texture au contact, annulation et rétablissement du brouillon, édition de l’atlas, tracé UV, pose, lumière et casque.
- Vérification des pixels après remplissage puis gomme, gestion des calques, test des limites de taille, sauvegarde et reprise, erreurs de fichiers, conservation d’une entrée auxiliaire d’archive.
- Deux démarrages sans WebGL simulés pour vérifier le repli 2D. Les deux erreurs de création de contexte sont attendues dans la console. Brouillon illisible et quota de stockage simulés.
- Seconde recette sur le bundle minifié servi depuis https://initsysrev.net:8007/ avec validation TLS, HTTP 200, profil vierge, dessin dans les deux vues avec polyligne et ellipse sur l’atlas et relecture des quatre textures du téléchargement .smskin par SkinDocument sous Node. Contrôle des commandes et des onglets à 390 × 844. Service systemd actif et activé au démarrage. Comparaison des fichiers déployés et du build sans différence.

La recette HTTPS a été effectuée depuis l’hôte. Aucun essai multijoueur, sur téléphone physique ou depuis un réseau tiers.

## Interface multilingue et confort

- Six traductions pour chacun des 218 libellés et des neuf rubriques. Contrôle du changement de langue sans mutation du document, du choix mémorisé et du repli en anglais. La vérification automatique porte sur la présence des traductions et les interactions. Pas de relecture linguistique indépendante.
- Ouverture par F1, recherche par titre et contenu, recherche sans accent, état sans résultat, raccourcis et action contextuelle. Test de la pipette temporaire, du renommage et de son annulation, des favoris au rechargement et du stockage indisponible.
- Comparaison de l’export avec pièces annexes et de l’export pour le jeu sur une archive contenant une entrée supplémentaire.

## Compatibilité native

Test npm run test:game avec /srv/StarMade/StarMade.jar 0.304.7#20260628_193755, JDK graphique 24 et Xvfb. Exécution dans un dossier de travail isolé, sans démarrer le service de jeu ni toucher au monde ou aux données des joueurs.

Le fichier téléchargé après peinture dans Chromium est extrait par FileUtil. ImageUtil reconnaît les quatre images sans troncature et confirme leurs dimensions en puissances de deux. Le chargeur PlayerSkin.create crée quatre textures OpenGL distinctes. Les dimensions lues sur les textures du corps sont 256 × 256 et celles du casque 128 × 128. L’avertissement de dépréciation LWJGL sous Java 24 n’empêche pas le chargement.

PlayerSkin.createSkinFile réécrit l’archive. Chaque PNG est identique octet par octet. La réouverture de ce fichier natif sur le site en production et le nouvel export standard conservent aussi ces quatre PNG. La session ne vérifie ni le rendu dans une partie complète ni le transfert réseau d’un joueur à un autre.
