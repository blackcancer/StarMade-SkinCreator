# Recette du 13 décembre 2026

Chromium Playwright 1.63.0 avec SwiftShader sous Linux, Node 20.20.2. Contrôle bloquant par fichier sur les cinq modules applicatifs de src. Le [résultat Istanbul](coverage.json) donne 606/606 lignes, 221/221 branches, 129/129 fonctions et 687/687 instructions.

- Peinture directe à la souris sur PlayerMdl, changement de texture au contact, annulation et rétablissement du brouillon, édition de l’atlas, tracé UV, pose, lumière et casque.
- Vérification des pixels après remplissage puis gomme, gestion des calques, test des limites de taille, sauvegarde et reprise, erreurs de fichiers, conservation d’une entrée auxiliaire d’archive.
- Deux démarrages sans WebGL simulés pour vérifier le repli 2D. Les deux erreurs de création de contexte sont attendues dans la console. Brouillon illisible et quota de stockage simulés.
- Seconde recette sur le bundle minifié servi depuis https://initsysrev.net:8007/ avec validation TLS, HTTP 200, profil vierge, dessin dans les deux vues et relecture des quatre textures du téléchargement .smskin par SkinDocument sous Node. Contrôle des commandes et des onglets à 390 × 844. Service systemd actif et activé au démarrage. Comparaison des fichiers déployés et du build sans différence.

La recette HTTPS a été effectuée depuis l’hôte. Aucun essai dans le client du jeu, sur téléphone physique ou depuis un réseau tiers.
