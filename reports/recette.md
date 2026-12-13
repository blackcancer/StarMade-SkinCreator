# Recette du 13 décembre 2026 · SkinCreator 1.0.0-rc.3

Les points 54 à 63 de la [feuille de route](roadmap-1.0.md) font l’objet de la [validation de la candidate](validation-1.0.md). La couverture du code ne vaut pas validation de la version stable. La [matrice de recette](qol-54.md) relie les 54 améliorations aux tests. Les scénarios des [40 évolutions précédentes](qol.md) restent inclus.

Chromium Playwright 1.63.0 avec SwiftShader sous Linux, Node 20.20.2. Contrôle bloquant par fichier sur les 49 modules applicatifs de src. Le [résultat Istanbul](coverage.json) donne 4 987/4 987 lignes, 1 960/1 960 branches, 1 050/1 050 fonctions et 5 620/5 620 instructions.

- Peinture directe à la souris sur PlayerMdl, changement de texture au contact, annulation et rétablissement du brouillon, édition de l’atlas, tracé UV, pose, lumière et casque.
- Vérification des pixels après remplissage puis gomme, gestion des calques, test des limites de taille, sauvegarde et reprise, erreurs de fichiers, conservation d’une entrée auxiliaire d’archive.
- Deux démarrages sans WebGL simulés pour vérifier le repli 2D. Les deux erreurs de création de contexte sont attendues dans la console. Brouillon illisible et quota de stockage simulés.
- Seconde recette sur le bundle minifié servi depuis https://initsysrev.net:8007/ avec validation TLS, HTTP 200, profil vierge, dessin dans les deux vues avec polyligne et ellipse sur l’atlas et relecture des quatre textures du téléchargement .smskin par SkinDocument sous Node. Contrôle des commandes et des onglets à 390 × 844. Service systemd actif et activé au démarrage. Comparaison des fichiers déployés et du build sans différence.

La recette HTTPS a été effectuée depuis l’hôte. Le [test multijoueur isolé](validation-1.0.md#essai-dans-starmade-du-13-décembre-2026) couvre un client et un serveur dédié. Les essais avec un second joueur, sur téléphone physique ou depuis un réseau tiers restent ouverts.

## Version candidate · 1.0.0-rc.3

- Firefox 155 changeait la représentation PNG des calques au redémarrage. Les instantanés du projet sont désormais stables dans le scénario de migration. La [recette de bureau](validation-1.0.md#navigateurs-de-bureau--100-rc3) détaille les comparaisons des pixels et les limites des essais.
- Chrome stable 159 et Edge stable 159 sous Linux, ainsi que Firefox 155 de Playwright, ont réussi le cycle en ligne et le cycle hors ligne avec le serveur local arrêté. Rendu 3D actif dans les trois cas. Les [résultats par navigateur](desktop-rc3.json) incluent les signatures des quatre textures et de l’émission masquée.
- La mise à jour des 437 ressources depuis la copie du build public 1.0.0-rc.2 a restauré les deux projets et l’historique hors connexion. Le test distinct de peinture, aide et export ZIP hors réseau avec worker a réussi.
- Test de production après déploiement. Le chargeur natif a lu les quatre textures de la rc.3, puis les a réexportées octet pour octet. La comparaison de l’archive HTTPS avec les fichiers conservés de la partie rc.1 donne la même empreinte.
- Les mesures de cadence de la rc.2 restent sous le seuil. La rc.3 modifie les sauvegardes de projet. Les essais sur GPU, sur appareils physiques, dans Safari et avec un second joueur ainsi que les retours du public restent à obtenir.

## Version candidate · 1.0.0-rc.2

- Le décor conserve sa profondeur et réutilise la couleur des blocs éclairés pendant les animations à caméra fixe. Le [rapport des mesures](validation-1.0.md) détaille les comparaisons de pixels et les cadences par environnement. Le seuil de 60 images par seconde sur toutes les scènes reste non atteint en rendu logiciel.
- Le réglage de luminosité pilote désormais les lumières ambiantes importées du modèle et du casque. Le test vérifie l’extinction et les cinq paires de champs et curseurs. Les cinq paires restent séparées, avec les libellés accessibles traduits, aux largeurs de 320, 390, 801 et 1 440 pixels sur les trois moteurs dans les six langues. Les douze illustrations des fiches Personnage et Réglages de lumière et leurs repères sont actualisés dans les six langues.
- Migration depuis la copie du build public 1.0.0-rc.1. Le nouveau cache de 437 ressources a été contrôlé avant fermeture de l’ancien onglet. Le test de reprise hors connexion retrouve les deux documents et vérifie l’annulation et le rétablissement. Les tests de peinture, de manuel et d’export ZIP hors ligne ainsi que le contrôle visuel sur le bundle minifié ont réussi.
- Sous Linux, la matrice de neuf largeurs et six langues a réussi avec Chromium 153 et WebKit 26.6 en 3D et Firefox 155 en repli 2D. Le test distinct de rendu animé a exercé Firefox en 3D avec Xvfb ainsi que Chromium et WebKit. Pour les deux intérieurs, l’écart moyen de couleur par canal entre le décor réutilisé et le recalcul complet est inférieur à 0,001 sur 255 sur ces trois moteurs.
- Les essais dans le client StarMade et la session d’endurance de 30 minutes ont porté sur la rc.1. La nouvelle comparaison du dos utilise le même fichier que cette partie. Après le déploiement, la commande `npm run test:game` a chargé les quatre textures de la rc.2 avec PlayerSkin et les a réexportées sans différence. Le fichier obtenu par `test/live.js` sur HTTPS a la même empreinte que celui du test en partie. La comparaison de la rc.2 avec les caches et fichiers du serveur dédié de la rc.1 donne exactement le [rapport initial](interop-1.0.json).

## Version candidate · 1.0.0-rc.1

- Migration de la version publiée 0.9.9 avec `PREVIOUS_BUILD=/var/www/starmade-skincreator npm run test:update`. Attente de l’installation complète de la candidate et comparaison de la page précachée avec le build. Le cache de 437 ressources a pris le relais après la fermeture du dernier onglet. Deux documents sont restaurés sans réseau, y compris l’historique d’annulation et de rétablissement du projet actif.
- `test/offline.js` vérifie le démarrage du worker dédié et les octets de la texture du corps après extraction du ZIP hors connexion. `test/raster.js` vérifie le transfert des données et le repli en cas de worker absent ou défaillant.
- `test/model.js` et `test/cast.js` mesurent la largeur de rendu lors de la lecture, de la rotation et de la capture. La pause et le WebM restaurent la résolution d’origine. La mesure de cadence reste un contrôle distinct.
- Les contrôles du clavier, du tactile et du stylet simulés, des parcours guidés et du rapport technique sont détaillés dans le document de validation.

## Collections et reprise · 0.9.9

- Points 42, 43 et 47. `test/sessions.js` vérifie la copie du brouillon sans numéro de version, la restauration de deux onglets avec annulation et rétablissement indépendants, puis la fermeture persistante. Il simule un stockage local saturé, un journal IndexedDB indisponible et un échec de copie de migration. La session enregistrée dépend du profil du navigateur.
- Points 44 à 46. `test/shelf.js` contrôle les filtres cumulés, la persistance du classement, les échanges JSON, la validation des contenus, les doublons, le retour arrière après échec d’écriture et le nettoyage sélectif.
- Points 48 à 52. `test/variants.js` vérifie l’uniforme, la propagation vers les variantes ouvertes, le maintien des calques ajoutés, l’annulation et les conflits. Il relit le PNG de la planche et charge les trois personnages de `StarMade-NPCCreator/examples/projects/delivery.json`. Le ZIP contient la correspondance avec le personnage commander. NPCCreator v1 ne fournit pas de champ de skin natif.
- Point 53. `npm run test:offline` met en cache les ressources depuis un profil Chromium vierge, contrôle le manifeste et les icônes, coupe le réseau, recharge puis vérifie la 3D disponible, le décodage d’une illustration, la peinture et la relecture du fichier .smskin. La simulation d’un échec d’installation puis d’une nouvelle tentative passe dans le test instrumenté. L’installation sur appareil physique reste à tester.

## Immersion · 0.9.5

- Points 28 à 30. `test/ship.js` ouvre la région 0.0.0 de l’Isanth B installée sur cet hôte puis une archive SMENT construite avec cette même région. Il vérifie les suggestions, refuse une position sans sol, accepte une position praticable et compare les images avant et après rotation. Les erreurs incluent les archives vides, les régions illisibles, le dépassement de 24 Mio et un plan synthétique de quatre segments pleins. La prise en charge porte sur la structure principale. Les entités attachées et les définitions de mods ne sont pas restituées.
- Points 31 et 33 à 38. `test/stage.js` compare les rendus des six décors composés pour SkinCreator, active les ombres et modifie les lumières. Il teste la comparaison simultanée, le déplacement de la caméra dans le dialogue de visite, la première personne et les transitions entre les trois séquences du modèle. La visite permet de traverser le décor. `test/interiors.js` vérifie la géométrie, les UV, le sol et les couleurs des six sources proches dans chacun des huit décors.
- Point 32. `test/scenes.js` enregistre localement deux scènes, recharge une position du blueprint personnel avec copie du personnage et tête tournée, contrôle les réglages lumineux, teste le chargement avec verrous, la suppression et une panne de stockage. La scène utilise le skin actif.
- Points 39 à 41. `test/cast.js` vérifie les mouvements de deux articulations et leur remise à zéro, le placement indépendant des copies et le téléchargement WebM automatique ou arrêté manuellement. Il contrôle la signature et la taille de l’enregistrement Chromium et simule un navigateur dépourvu de MediaRecorder. Pas de certification de cadence vidéo ou de prise en charge universelle des codecs.
- Les douze pages supplémentaires comprennent les six décors et les commandes de placement, sauvegarde de scène, éclairage, visite, pose et enregistrement. Les réglages de présentation ne doivent pas modifier le document de peinture.

## Édition graphique · 0.9.0

- Les points 13 à 18, 21 et 22 sont testés dans `test/graphics.js` et `test/raster.js`. Les contrôles portent sur les pixels obtenus, les réglages de la brosse, les étapes du dégradé et les effets après composition. L’annulation du dialogue de brosse laisse le projet intact.
- Les points 19, 23 et 24 sont vérifiés dans `test/items.js`. Le parcours place du texte et des formes sur l’atlas, projette un motif et un tampon PNG, compare l’aperçu à deux réglages, recharge un fichier de projet et modifie la position du motif. Vérification du casque, de la limite de 32 calques et des coordonnées de projection invalides. La projection conserve la correspondance avec les pixels visibles de la texture touchée au placement.
- Le point 20 est testé dans `test/seams.js` et `test/raster.js`. Une harmonisation réduit le nombre de pixels signalés, l’annulation restaure le document et le verrouillage interdit la correction. La détection repose sur les écarts de couleur et peut signaler un motif intentionnel.
- Les points 25 à 27 sont vérifiés dans `test/layer-tools.js`. Les deux calques liés changent après déplacement, rotation et transformation libre. Le filtrage masque les lignes de la liste. Une référence reste visible sur la surcouche 2D et la texture composée retrouve son contenu initial.
- Sept pages supplémentaires présentent la brosse, le tramage, les étapes de couleur, les objets, les coutures, les effets et l’organisation des calques. `test/manual.js` vérifie les raccourcis du guide et l’intégrité du document.

## Ergonomie et précision · 0.8.5

- Les points 1 et 6 sont testés dans `test/docking.js`. Le parcours déplace les panneaux sur les trois cibles, bascule entre les deux contenus du groupe, sépare le groupe, réordonne les outils et restaure leur ordre. Le déplacement flottant et sa persistance sont aussi contrôlés dans `test/visual.js`.
- Les points 2 à 5, 7, 11 et 12 sont couverts par `test/precision.js`. Les contrôles portent sur les quatre dispositions, la séparation sur deux largeurs et au clavier, le zoom et la mémoire estimée, le centrage des UV, les deux verrous et la fenêtre 3D. Le test ouvre une vraie fenêtre Chromium, compare les images avant et après le changement de lumière, passe en 2D et ferme la fenêtre. Il simule aussi un refus des fenêtres contextuelles. Aucune manipulation avec deux moniteurs physiques.
- Les points 8 et 9 sont testés dans `test/rulers.js` par des gestes de création, déplacement et suppression, par les coordonnées du pointeur selon la grille et les aimants, puis par comparaison du projet avant et après. Les guides sont temporaires. Le point 10 est testé dans `test/regions.js` avec les quatre directions et la protection du calque verrouillé.
- L’estimation de mémoire compte les pixels RGBA des calques et masques, puis deux octets par caractère des projets et historiques encodés. Elle ne permet pas de mesurer la consommation totale du processus ni celle du GPU.

## Deux intérieurs issus des blueprints

Le build avec StarMade-3D extrait 1 156 blocs et 13 éclairages dans la soute de l’Isanth Type-PNR-25-B, puis 960 blocs et 17 éclairages dans la salle commerciale centrale de Trade Outpost. Le point de pose de la station se trouve près du comptoir, à côté du puits central. Le moteur conserve six sources lumineuses par salle. La géométrie des accessoires, les matériaux et les ombres restent approximatifs.

Le test de géométrie contrôle les UV, le sol sous les pieds, les sources blanches et les teintes des éclairages. Le test du modèle compare les scènes de jour et de nuit, le retour au studio et la conservation du document. La recette HTTPS mesure la luminosité d’une zone du torse dans chaque intérieur à 100 % et à 10 %.

## Dessin, documents et stockage

Les tests de pression injectent des événements de stylet. L’écriture directe utilise un sélecteur et un flux de test, avec vérification du téléchargement de secours. Une deuxième fenêtre écrit dans le stockage local pour contrôler l’alerte de conflit. Les essais incluent la reprise des anciens projets, les dossiers imbriqués et la relecture des archives de variantes. Les tests de suppression ciblent la copie manuelle dans IndexedDB pour distinguer cette opération de la rotation des sauvegardes.

## Ergonomie et navigateurs

Les références locales sont le logo long de NPCCreator et la vue de l’éditeur BlockEditor 2.0.1. Le logo SC de 490 × 112 reprend la ligne supérieure StarMade et les formes de lettres de Creator. Le petit écran conserve le cube seul. Le test HTTPS contrôle le chargement du logo et les dix menus du ruban.

- La barre reprend les menus textuels et le ruban contextuel repliable de BlockEditor. Les tests parcourent chaque menu disponible dans chaque langue et contrôlent le groupe de commandes affiché. Ils vérifient la navigation par flèches, la réouverture du ruban et les accès directs à la vue, au guide, aux réglages et à la validation.
- Avec quatre calques et une couleur personnalisée à 1 440 × 900, la dernière ligne dépassait du panneau. Après adaptation de la hauteur du sélecteur de couleur, la ligne occupe les pixels 818 à 859 et le déplacement du premier calque en dernière position fonctionne.
- `test/controls.js` vérifie la réouverture d’un panneau masqué, les réglages contextuels, les sections repliables, la tolérance de la baguette, les valeurs saisies ou corrigées, les flèches du clavier, l’annulation par Échap et la restauration de l’opacité du calque.
- `test/engines.js` vérifie le thème des curseurs et du défilement, le réglage de la taille au clavier et par saisie, le clic sur la piste d’opacité, le défilement jusqu’aux dernières commandes et le retour en haut lors d’un changement d’onglet. Contrôle du débordement horizontal et des limites verticales de la barre d’outils en six langues à 320, 390, 768, 801, 820, 961, 1 024, 1 121 et 1 440 px.
- Tests Linux avec Chromium 153.0.8010.12 et WebKit 26.6 en 3D. Firefox 155.0 utilise le repli 2D en mode sans affichage. Un second essai Firefox avec affichage virtuel Xvfb et rendu OpenGL logiciel a couvert la même matrice en 3D. Les dépendances supplémentaires de WebKit ont été extraites localement dans .tmp.
- La relecture des captures a conduit à corriger le sélecteur de langue sous WebKit, les champs numériques à 801 px et les artefacts du quadrillage au sol. Le système peut masquer les barres superposées au repos. Les vérifications portent sur les moteurs Playwright sous Linux et ne constituent pas une recette sur Safari ou sur appareils physiques.

## Interface multilingue et confort

- Six traductions pour chacun des 473 libellés, des 69 rubriques et des 148 explications partagées entre guide et infobulles. Contrôle du changement de langue sans mutation du document, du choix mémorisé et du repli en anglais. La vérification automatique porte sur la présence des traductions et les interactions. Pas de relecture linguistique indépendante.
- Le manuel suit les conventions de NPCCreator dans `ui/src/authoringManual.js`, `ui/src/authoringIllustrations.js` et `ui/style.css`. Les 414 captures de SkinCreator sont produites avec le profil vierge de `test/manual-images.js`. Chaque capture comporte deux repères calculés à partir des dimensions des commandes de la langue concernée.
- Contrôle HTTPS du port 8007 depuis l’hôte de production. Les 414 réponses PNG ont le type image/png, le statut 200 et le même contenu octet par octet que le build.
- `test/manual.js` vérifie F1 au survol, au clavier et depuis l’outil actif, la restauration de la description accessible, la fermeture des bulles, le zoom, la référence, les raccourcis et les recherches de plusieurs mots sans accents. Le document reste inchangé pendant la consultation.
- `test/engines.js` parcourt chaque rubrique à 320 et 1 440 pixels dans les six langues. Il vérifie le décodage du PNG, ses dimensions par rapport aux repères SVG, la langue, les légendes et la largeur du lecteur. Le premier essai Firefox lisait encore la taille de l’image précédente pendant un changement rapide de rubrique. Le lecteur crée désormais une image par rubrique.
- Ouverture par F1, recherche par titre et contenu, état sans résultat, raccourcis et action contextuelle. Test de la pipette temporaire, du renommage et de son annulation, des favoris au rechargement et du stockage indisponible.
- Comparaison de l’export avec pièces annexes et de l’export pour le jeu sur une archive contenant une entrée supplémentaire.

## Compatibilité native

Test npm run test:game avec /srv/StarMade/StarMade.jar 0.304.7#20260628_193755, JDK graphique 24 et Xvfb. Exécution dans un dossier de travail isolé, sans démarrer le service de jeu ni toucher au monde ou aux données des joueurs.

Le fichier téléchargé après peinture dans Chromium est extrait par FileUtil. ImageUtil reconnaît les quatre images sans troncature et confirme leurs dimensions en puissances de deux. Le chargeur PlayerSkin.create crée quatre textures OpenGL distinctes. Les dimensions lues sur les textures du corps sont 256 × 256 et celles du casque 128 × 128. L’avertissement de dépréciation LWJGL sous Java 24 n’empêche pas le chargement.

PlayerSkin.createSkinFile réécrit l’archive. Chaque PNG est identique octet par octet. La réouverture de ce fichier natif sur le site en production et le nouvel export standard conservent aussi ces quatre PNG. La session ne vérifie ni le rendu dans une partie complète ni le transfert réseau d’un joueur à un autre.
