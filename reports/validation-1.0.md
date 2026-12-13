# StarMade SkinCreator 1.0.0 · Livraison du 13 décembre 2026

La version publiée sur [le port 8007](https://initsysrev.net:8007/) succède directement à la 1.0.0-rc.3. Les résultats des versions précédentes sont conservés ci-dessous avec leurs conditions de mesure.

## Changements et migration

La vue éclatée déplaçait les membres pour le rendu et le pinceau, tandis que les objets modifiables étaient projetés sur le personnage assemblé. La projection utilise désormais le même déplacement après animation que le modèle affiché. Les projets existants conservent leurs objets enregistrés et leurs coordonnées UV.

Dans [le scénario de régression](../test/projected.js), la rc.3 ne permettait pas d’appliquer un rectangle de 20 × 20 sur la manche gauche isolée à 100 % de séparation. Avec la correction, le pixel UV (47, 155) correspond au centre (128, 128) de la projection et devient opaque. Résultat identique dans Chrome et Edge stables, Chromium, Firefox et WebKit sous Linux sur le même fichier `app.js` que la version livrée. L’empreinte SHA-256 de ce fichier est `2a696f032eee25a882981ac8eab64fa9c3d93c0ff48c72809b33bab0a8718948`.

La migration de la rc.3 publiée vers la 1.0.0 a été vérifiée sur une origine locale. Les 437 entrées du nouveau cache sont disponibles hors connexion. Les deux onglets et le projet actif ont été retrouvés. L’annulation et le rétablissement ont restitué les états attendus. L’[empreinte de livraison](release.json) couvre les chemins et le contenu du site complet.

## Contrôles de livraison

La suite `npm test` de la 1.0.0 s’est terminée avec le code 0. Le [rapport de couverture](coverage.json) donne 4 990 lignes, 1 960 branches, 1 050 fonctions et 5 622 instructions couvertes à 100 % par fichier sur les 49 modules de `src/`. Le test de pose attend la disparition des notifications avant de comparer les captures à l’identique. Le test du raccourci de gomme mesure la durée de l’appui bref dans la page et exige moins de 300 ms. La recette de la passerelle utilise le fichier d’exemple `delivery.json` de NPCCreator.

Les 437 fichiers de la distribution correspondent au répertoire publié. Le 13 décembre 2026, la page d’accueil HTTPS a affiché `v1.0.0`. Les contenus de `app.js`, `index.html` et `worker.js` reçus sur le port 8007 sont identiques aux fichiers de livraison.

## Limites de qualification

- Les périphériques physiques et Safari sur macOS restent non qualifiés. Les essais WebKit sous Linux et les gestes simulés sont détaillés séparément.
- Les 60 images par seconde ne sont pas garanties. Les mesures sur le rendu logiciel de cette machine sont sous le seuil. Le contrôle de performance reste en échec.
- La réception par le serveur dédié a été vérifiée sur la rc.1. La vue depuis un second client et la comparaison en jeu dans les deux intérieurs restent ouvertes. Aucun retour externe supplémentaire n’est présumé.

## Contrôles de la feuille de route

| Point | Recette reproductible | Limite de la preuve |
| --- | --- | --- |
| 54 | `npm run test:game` fait l’aller-retour de quatre PNG avec StarMade 0.304.7 et contrôle les textures OpenGL. | Chargement sur le personnage et transfert sur serveur dédié confirmés. La vue depuis un second client reste à vérifier. |
| 55 | `test/live.js` mesure la lumière sur le torse dans la soute et la station. `test/model.js` compare le rendu et le retour au studio. | Dos comparé en extérieur spatial. La comparaison en partie dans les deux intérieurs reste à faire. |
| 56 | `test:offline` vérifie le démarrage du worker de compression sans réseau et la relecture du ZIP. `test:performance` mesure la cadence en studio, dans l’Isanth et la station. | Mesure des mises à jour rendues par le navigateur, sans mesure de présentation physique à l’écran. |
| 57 | `test:endurance` ouvre huit projets dont un à 32 calques sur le corps. Chaque cycle change d’onglet, peint, annule, rétablit et attend la sauvegarde. Les documents sont comparés après rechargement puis les huit archives sont relues. | Une seule session automatisée ne couvre pas toutes les limites du stockage. |
| 58 | `test/inputs.js` applique un contact tactile et deux pressions de stylet (25 % et 90 %) via Chromium. Il compare le nombre de pixels peints et leur opacité. | Périphériques physiques à valider. |
| 59 | `test/accessibility.js` vérifie les noms accessibles des dialogues dans les six langues, le contraste de trois couleurs de texte sur quatre fonds, la navigation dans le ruban, le focus et son retour après Échap. `test/manual.js` vérifie les infobulles et les descriptions accessibles. | Ces contrôles ciblés ne certifient pas l’ensemble des critères WCAG. |
| 60 | Contrôle des six colonnes des libellés, des rubriques et des consignes. Comparaison avec les termes communs Help, Language, Text et Helmet de NPCCreator. En russe, le menu d’aide reprend désormais Помощь. La majuscule initiale du libellé espagnol Casco est conservée. | Une relecture en contexte par des locuteurs de chaque langue reste utile. |
| 61 | `test/support.js` parcourt dix étapes en deux parcours, rouvre l’illustration, change de langue et contrôle la sélection des deux décors. `test/manual.js` vérifie les images et les deux repères de chaque fiche. | Les gestes effectués par l’utilisateur pendant les parcours modifient le projet ouvert. |
| 62 | `test/support.js` vérifie le nom fixe du fichier JSON, les dix champs autorisés, la concordance avec l’aperçu et la libération de l’URL. Les tests exercent aussi le repli 2D et l’affichage compact. | Le partage reste volontaire. Aucun rapport n’est envoyé automatiquement. |
| 63 | Recette publique sur HTTPS, collecte des retours par les canaux habituels, reproduction et correction avant décision. | Aucun retour d’utilisateur externe ne peut être présumé. |

## Essai dans StarMade du 13 décembre 2026

Essai sur la version 1.0.0-rc.1. Le [lanceur Linux](https://github.com/StarMade-Community/StarMade-Launcher-v4/releases/tag/v4.2.26) 4.2.26 a démarré une copie isolée de StarMade 0.304.7, build 20260628_193755. Empreinte SHA-256 de l’AppImage vérifiée avant lancement `33f48c770cd9e31a38e7da5ab7c592762a1bc676863507758783d3445fb3f2b8`. Environnement Java 21, Xvfb, llvmpipe, 1 024 × 768 et textures Default 64. Le client et le serveur dédié communiquaient uniquement par boucle locale dans un espace réseau privé. Les mondes et les comptes de production sont restés à part.

1. Conserver le fichier issu de `test/live.js` sur la candidate HTTPS. Dans la copie du jeu, choisir ce fichier renommé `SkinCreator.smskin` sous **Options → General → Path to player skin → Browse**. Enregistrer et relancer.
2. En solo, le client a chargé les quatre textures du joueur de test. Le serveur intégré a signalé `NoSuchFileException: SkinTest_skin_upload_tmp.zip` dans `SkinManager.updateServer:264` après la fin annoncée du transfert. La cause reste inconnue. La présence du fichier dans le cache du client ne prouve pas sa réception par ce serveur.
3. Démarrer un serveur dédié dans un autre répertoire et se connecter au port 4242. Le serveur a terminé le transfert et extrait les quatre PNG. Le client a reçu la notification de changement de texture. Pour reproduire la vérification, passer les quatre archives et le dossier extrait à la commande suivante.

```sh
node test/received.js "$export_smskin" "$cache_solo" "$cache_multijoueur" "$archive_serveur" "$dossier_png_serveur"
```

[Résultat de la comparaison](interop-1.0.json) · Les deux caches du client et le fichier du serveur dédié sont identiques aux 40 512 octets de l’export. Les quatre PNG du serveur sont identiques aux entrées correspondantes. Le contrôle échoue dès la première différence. Un seul client était connecté.

4. Comparer la capture sans interface prise en partie à la troisième personne avec le même fichier rouvert dans SkinCreator. Choisir **Dos**, masquer le casque et sélectionner **Extérieur spatial**. À 64 % de zoom, le motif cyan part du bord gauche du dos et s’incurve vers la droite aux mêmes endroits sur les deux vues. La combinaison reste plus claire dans SkinCreator, même avec la luminosité à 10 %. La pose des bras et les sources lumineuses diffèrent. Cette comparaison confirme l’orientation du motif dorsal, sans certifier la fidélité des teintes ni les autres surfaces.

## Recette sur appareil et en partie

1. Noter la version de SkinCreator, du navigateur, du système et du jeu. Partir d’un profil vierge et d’une copie du projet. Télécharger un `.skinproj` avant tout test de récupération.
2. Sur Chrome, Firefox, Edge et Safari, ouvrir un projet ancien et vérifier calques, transparence, émission et masque. Modifier la copie, annuler, rétablir, recharger puis exporter. Activer le mode hors connexion, couper le réseau et refaire le cycle. Vérifier également l’aide, le clavier et la lecture d’une infobulle.
3. Avec souris, écran tactile, tablette et stylet, tracer sur la texture et sur le modèle. Vérifier que le trait suit le point de contact et s’arrête au relâchement. Tester le réglage de pression, le défilement, le zoom et la reprise après une interruption.
4. Sur une partie de test, importer le `.smskin` avec des motifs asymétriques sur les bras et le casque. Observer les deux côtés en marche et au repos, casque affiché puis masqué. Faire confirmer l’apparence par un second client après reconnexion.
5. Avec le même skin, rapprocher la pose, l’orientation, le cadrage et les lumières dans les deux applications. Comparer les captures dans la soute Isanth Type-PNR-25-B et la salle centrale de Trade Outpost. Noter les écarts de placement, d’UV, d’émission et de teinte.
6. Sur un poste équipé d’un GPU, consigner le moteur graphique indiqué dans `.tmp/performance.json`, la taille de rendu et les résultats des trois scènes. Refaire le test sans autre charge graphique. Conserver les échecs au rapport.

## Retour de test

Indiquer l’appareil, la version, les étapes de reproduction, le résultat attendu, le résultat constaté, la fréquence et une éventuelle perte de données. Le fichier proposé par **Aide → Rapport technique** est facultatif. Pour chaque anomalie, associer la correction à un test et refaire le scénario sur le navigateur concerné. Reporter la publication stable si une anomalie critique, bloquante ou causant une perte de projet reste ouverte.

## Observations du 13 décembre 2026

- Le test d’endurance a réalisé **703 cycles** en 1 810 483 ms, vérifications finales comprises. Les sept piles de huit calques et celle de 32 calques ont survécu au rechargement. Les huit documents sérialisés étaient inchangés et les huit archives contenaient chacune quatre fichiers. L’estimation de mémoire des documents est passée de 44,1 Mio après 32 cycles à 78,4 Mio après 320 cycles et 78,9 Mio à la fin. Elle ne mesure pas la mémoire totale du navigateur. Les réglages de résolution d’animation ont été ajoutés pendant cet essai de peinture à plat. Le rechargement final a utilisé le build comprenant ces réglages.
- Pour la mise à jour, la 0.9.9 a cédé la place à la 1.0.0-rc.1 après mise en cache des 437 ressources. Le test vérifie les octets de la page, les deux onglets et le rétablissement du projet. Une coupure avant la fin du téléchargement laisse la version antérieure utilisable.
- Le test sans réseau a lancé le worker de compression, téléchargé le ZIP, extrait le fichier .smskin puis comparé la texture diffuse du corps à celle de l’export individuel. Les essais de mise en page ont réussi dans Chromium 153, Firefox 155 et WebKit 26.6 sur Linux. Firefox utilise la 2D sans affichage et la 3D avec Xvfb.

## Cadence mesurée le 13 décembre 2026 · 1.0.0-rc.1

**Seuil non atteint.** L’essai bloquant `node test/performance.js` a rendu le code 1. Essai sur le build minifié sans autre recette graphique simultanée, avec Chromium 153.0.8010.12 sous Linux, huit processeurs logiques Haswell et rendu logiciel SwiftShader. Fenêtre de 1 280 × 800, animation StandWalkN, préchauffage de 1,5 seconde par scène puis mesure sur dix secondes. Les [mesures brutes](performance.json) contiennent les durées, le nombre d’intervalles et le 95e centile du temps entre mises à jour.

| Rendu pendant la lecture | Studio (images/s) | Isanth (images/s) | Trade Outpost (images/s) |
| --- | ---: | ---: | ---: |
| 100 % · 720 × 642 | 18,78 | 3,49 | 5,59 |
| 50 % · 360 × 321 | 49,45 | 10,61 | 15,48 |
| 33 % · 237 × 211 | 53,40 | 16,74 | 23,84 |

Réduire la résolution d’aperçu accélère l’animation sur ce système. La marge par rapport aux 60 images par seconde reste importante dans les intérieurs. La performance sur GPU physique demeure inconnue.

## Animation à caméra fixe · 1.0.0-rc.2

Une fois les blocs éclairés et avant de dessiner le personnage, le moteur conserve leur couleur dans une texture de la taille de l’aperçu. Aux images suivantes, il redessine la géométrie des blocs avec cette couleur. Le plan de coupe et la profondeur restent actifs. Les personnages, leurs éclairages, les halos et les ombres au sol sont dessinés séparément. La texture est libérée à la pause et invalidée lors d’un changement de vue, de décor, de réglage ou de résolution. La rotation automatique et les ombres dynamiques utilisent le rendu complet.

Le test de référence `test/backdrop.js` a d’abord échoué sur la rc.1 qui ne réutilisait aucune image. Dans chaque intérieur, il contrôle une copie sur six images, une variation de la pose et un écart moyen inférieur à 0,5 par canal RGBA sur 255 avec le rendu intégral de la même pose. Il contrôle aussi le renouvellement de la texture après un réglage et un redimensionnement, l’absence de copie en rotation et avec ombres dynamiques et l’absence d’erreur WebGL.

**Seuil non atteint.** Le 13 décembre 2026, `npm run test:performance` a rendu le code 1. Les [mesures avant la correction des lumières ambiantes](performance-rc2-initial.json) ont été prises avec le même script, le même moteur logiciel, la même fenêtre et le même processeur que la [rc.1](performance.json). La charge de l’hôte partagé peut varier. Le studio ne bénéficie pas du cache et sa cadence varie aussi entre les deux essais.

| Rendu pendant la lecture | Studio (images/s) | Isanth (images/s) | Trade Outpost (images/s) |
| --- | ---: | ---: | ---: |
| 100 % · 720 × 642 | 29,17 | 14,43 | 16,40 |
| 50 % · 360 × 321 | 54,36 | 30,93 | 34,58 |
| 33 % · 237 × 211 | 59,23 | 40,82 | 45,56 |

Le [build final déployé](performance-rc2.json) a été remesuré avec `node test/performance.js`, seul test graphique actif. Le contrôle a de nouveau rendu le code 1. Les deux intérieurs progressent par rapport à la rc.1 aux trois résolutions. Les résultats du studio fluctuent en fonction de la charge.

| Rendu pendant la lecture | Studio (images/s) | Isanth (images/s) | Trade Outpost (images/s) |
| --- | ---: | ---: | ---: |
| 100 % · 720 × 642 | 24,06 | 9,35 | 14,16 |
| 50 % · 360 × 321 | 34,77 | 26,80 | 36,17 |
| 33 % · 237 × 211 | 58,30 | 44,80 | 45,41 |

## Comparaison de l’éclairage · 1.0.0-rc.2

Les scènes OgreMax du corps et du casque importaient chacune une lumière ambiante indépendante du curseur. L’abaissement du minimum à zéro laissait une moyenne RVB de 73,91 sur 255 en studio, même en coupant l’émission. Après correction, `test/darkness.js` relève 0 à luminosité nulle, 9,33 à 1 %, 46,88 à 10 % et 144,84 à 100 % sur une zone de 16 × 16 pixels au centre du dos au repos dans Chromium. La mesure à 100 % avant correction était également de 144,84. Le test vérifie les valeurs croissantes et la correspondance dans les deux sens entre les cinq champs numériques et leurs curseurs.

La capture prise dans StarMade avec l’export de la rc.1 a été rapprochée d’une nouvelle vue du même fichier dans la rc.2, en 1 024 × 768. Dans **Personnage**, choisir **Dos**, masquer le casque, sélectionner **Extérieur spatial** et réduire le zoom à 64 %. Saisir une luminosité de 5 % et une intensité d’émission de 191 %, avec l’exposition à 100 %. Ces valeurs ont été ajustées pour cette capture. Les sources de lumière, la pose et le fond diffèrent.

| Zone | En partie | rc.1 à 10 % de luminosité et 100 % d’émission | rc.2 avec les réglages ci-dessus |
| --- | --- | --- | --- |
| Tissu sous le motif, moyenne RVB arrondie | 24, 24, 24 | 79, 80, 81 | 24, 24, 26 |
| Cyan dominant du tracé | 81, 211, 255 | 57, 173, 255 | 70, 211, 255 |

Le carré de tissu mesure 16 × 16 pixels et commence en (502, 509) dans le jeu et (502, 367) dans les aperçus. Le motif reste légèrement différent sur le canal rouge. Une seule vue ne permet pas de généraliser ces réglages aux autres scènes.

## Navigateurs de bureau · 1.0.0-rc.3

Essais du 13 décembre 2026 sur Ubuntu 25.10 avec Xvfb et rendu logiciel. Le test ouvre chaque navigateur dans son propre profil temporaire. Chrome et Edge proviennent des dépôts stables Linux de leurs éditeurs. Les index InRelease ont été vérifiés avec les clés de signature publiées par chaque éditeur, puis les empreintes des index Packages et des paquets ont été contrôlées avant extraction locale. Aucun paquet installé sur le système.

| Navigateur | Distribution | SHA-256 du paquet .deb |
| --- | --- | --- |
| Google Chrome 159.0.8154.58 | google-chrome-stable | `5ab9d93f3a84a2b1d9b5f40ef0561a5f67a242c073988054654f97ba2fa98e9a` |
| Microsoft Edge 159.0.4402.55 | microsoft-edge-stable | `8795ce60b8125b5d9c8d8a9a2e87553f9fee923de8231ff2eacba2f423f214bb` |
| Firefox 155.0 | Playwright, build 1543 | Sans objet |

Le scénario `test/desktop.js` crée un exemple synthétique conforme à la structure non versionnée du commit `62a9de3` (0.1.0). Le projet contient quatre textures, un coin transparent et un cinquième calque masqué à 35 % d’opacité. Le premier cycle se déroule avec le serveur en service. Le second active le cache puis ferme le navigateur et arrête le serveur. Le test exige une connexion refusée sur le port local avant de redémarrer le navigateur avec le même profil et de retrouver le projet migré. Le port 8007 reste indépendant de cet essai.

Pour chaque cycle, le test peint sur le modèle, annule et rétablit, peint sur l’atlas, recharge la page, ouvre l’aide illustrée avec F1 et vérifie l’enregistrement puis la réouverture des deux formats. Il compare chaque texture du .smskin aux pixels RGBA du calque visible. Une étape supplémentaire masque la moitié droite de l’émission du corps et vérifie séparément le calque original, le masque du projet et le rendu aplati.

### Correction Firefox

Sur la rc.2, deux essais Firefox ont échoué sur l’égalité stricte du projet au redémarrage. Les cinq images décodées n’avaient aucun pixel différent. Dans chaque PNG généré par le navigateur, les octets du bloc auxiliaire `deBG` de 16 octets situé juste avant `IEND` changeaient entre lancements. Le test conserve l’égalité stricte. La rc.3 retire ce bloc lors de la sérialisation des calques, des masques et des sélections nommées du projet. Les archives source et les PNG exportés pour le jeu suivent leur chemin habituel. Le test raster vérifie également la conservation d’un bloc auxiliaire de type différent et de même longueur.

### Résultats de la rc.3

Les trois navigateurs ont terminé les deux cycles, avec comparaison stricte du projet avant et après redémarrage. Les [empreintes SHA-256 et positions des clics](desktop-rc3.json) concordent en ligne et hors ligne dans chaque navigateur. Aucun profil de test conservé. Les contrôles sont automatisés sur affichage virtuel. Ils ne couvrent ni Safari ni les périphériques physiques.

Le centre de l’atlas de 582 pixels de large, placé à l’abscisse 431,5, est à 722,5 pixels CSS. Chrome et Edge ont transmis cette abscisse et Firefox a transmis 722. Le clic est tombé sur la colonne 128 dans les deux premiers navigateurs et 127 dans Firefox. Le test vérifie les 16 pixels du pinceau selon les coordonnées reçues. En répétant à (723, 503), les trois navigateurs donnent la même empreinte pour la texture du corps après peinture 3D et 2D. Le masque et les autres cartes sont également identiques.

## Repères visuels et essai à deux clients du 13 décembre 2026

L’essai à deux clients de la rc.3 a utilisé le skin exporté lors du contrôle HTTPS. Le premier joueur a rejoint le serveur privé sur la boucle locale. Pendant le chargement du monde, le superviseur a arrêté la session à 1 343 012 Kio de mémoire disponible, sous le seuil de 1 350 000 Kio. Le client observateur n’a pas démarré. Ce résultat laisse ouverte la validation à deux joueurs du point 54.

Pour la prochaine comparaison, le [skin Signal-12](../examples/Signal-12.smskin) fournit des motifs de contrôle distincts. Son empreinte SHA-256 est `1c6dab844335b38a950d3e12af9c9cefd0b2ba969591bf602ef570b14ce4aab5`. Le générateur utilise les coordonnées UV du modèle pour dessiner les quatre cartes en couleurs unies et projeter les repères sur les triangles. Le [projet](../examples/Signal-12.skinproj) permet d’inspecter chaque carte séparément.

| Vue dans l’éditeur | À gauche de l’image | À droite de l’image |
| --- | --- | --- |
| Face | Bras orange à deux bandes, trait cyan du casque | Bras cyan à une bande, trait orange du casque |
| Dos | Bras cyan à une bande, trait orange du casque | Bras orange à deux bandes, trait cyan du casque |
| Dos sans casque | Même bras cyan, trait absent | Même bras orange, trait absent |

Pour reprendre les points 54 et 55, sélectionner Signal-12 sur le premier client et garder le second sans copie locale du skin. Vérifier la réception des quatre PNG, puis relever les trois vues depuis le second client dans la soute de l’Isanth et dans la salle centrale de la station. Comparer également la position des chevrons lumineux sur le torse et le dos. Conserver les conditions d’éclairage et la distance de prise de vue avec les captures.

### Résultats de Signal-12 dans l’éditeur et les classes du jeu

La commande `npm run test:witness` a validé les trois vues dans Chromium sur la compilation locale. Un contrôle négatif séparé a soumis chaque capture aux deux autres jeux de repères. Les six substitutions ont été rejetées. Les pixels des quatre cartes correspondent aux deux exemples. Avec le JDK 24 graphique et Xvfb, PlayerSkin a créé quatre textures OpenGL distinctes, deux de 256 × 256 et deux de 128 × 128. Les quatre PNG réarchivés par StarMade sont identiques octet pour octet à ceux de l’export.

La reconstruction locale du 13 décembre à 17 h 53 UTC diffère de la candidate servie pour `app.js` et `worker.js`. Les bibliothèques liées sont en cours de développement et les fichiers compilés de StarMade-Decoder ont changé depuis le déploiement. Aucun redéploiement effectué à partir de cette compilation.

Après une première expiration de 90 secondes en attendant le chargement de la page, `node test/check-witness.js --live` a réussi sur https://initsysrev.net:8007/ avec le générateur chargé après initialisation de l’éditeur. Les trois captures, le projet et le skin sont identiques octet pour octet à ceux du test local. Les quatre textures du skin HTTPS ont également passé le contrôle OpenGL et la comparaison après réexport natif. Ces résultats portent sur Signal-12 et ne certifient pas l’équivalence de toutes les fonctions des deux compilations.

## Reproduction et contrôle WebKit du 13 décembre 2026

Les 437 fichiers du site publié ont été comparés par `diff -qr` à une reconstruction indépendante de la rc.3. Les sources de StarMade-Decoder (`969aff6`), StarMade-3D (`cf572ca`) et THREE.OgreMaxLoader (`5f538b6`) proviennent des révisions extraites par [le script de reproduction](../test/reproduce.sh). L’empreinte SHA-256 de la liste des chemins et empreintes de fichiers est `7a7c3f100e886741fc028396d17bc0a883a52b671b085dee686fee68fbb3d718`. La reconstruction est identique. Le contrôle a rejeté le dossier de développement de 437 fichiers dont les deux scripts différaient.

WebKit 26.6 de Playwright sous Linux a réussi les deux cycles du test de bureau sur la reconstruction vérifiée et sur la compilation de développement. Après fermeture du navigateur et arrêt du serveur, la connexion au port local a été refusée. Le profil temporaire a ensuite permis de rouvrir le projet, modifier les textures, annuler, rétablir, recharger, consulter l’aide avec F1 et exporter puis relire les deux formats. Les [résultats WebKit](webkit-rc3.json) concordent en ligne et hors ligne. Le clic à coordonnées entières et le masque d’émission donnent les mêmes empreintes que [Chrome, Edge et Firefox](desktop-rc3.json). La chaîne d’identification de WebKit mentionne Safari et Macintosh, mais l’exécutable a tourné sous Linux.

Le point 58 reste non qualifié sur matériel physique, indisponible pour cette campagne. Les résultats des entrées simulées sont conservés séparément. Aucun Mac ni service Safari distant configuré n’était accessible dans l’environnement de cette recette.

### Recette WebDriver

Le [scénario pour Safari](../test/safari.py) vérifie d’abord la plateforme et l’empreinte du site. L’exécution par défaut sous Linux s’arrête avec `Native Safari requires macOS and safaridriver`. Le parcours commun a été contrôlé avec l’option explicite Firefox 155, geckodriver 0.37.1 et Xvfb sur la reconstruction de référence. Les [empreintes du projet et de l’archive](webdriver-firefox-rc3.json) concordent en ligne et sans serveur dans cette session.

Deux écarts rencontrés pendant la mise au point sont à distinguer du résultat Safari, encore inconnu.

- Les quatre PNG du jeu conservent le bloc Firefox `deBG` que le format de projet retire. Pour Firefox uniquement, le test vérifie la position, la taille et la somme de contrôle du bloc, puis compare les fichiers avec ce bloc réinséré. Les deux archives complètes de la même session sont aussi comparées par SHA-256.
- La commande WebDriver `/refresh` a abouti à une erreur de connexion sous Firefox après arrêt du serveur. La cause reste à établir. La réouverture depuis une page vierge sur une URL inédite a réussi après vérification de la fermeture du port. Le rechargement normal par `location.reload()` a également réussi en ligne et sans serveur, avec remplacement du document, contrôle du service worker hors connexion et comparaison stricte du projet restauré. Le rechargement via `/refresh` reste non validé hors connexion. Le contrôle indépendant de redémarrage complet dans Playwright reste en place.
