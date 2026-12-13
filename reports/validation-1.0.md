# Recette de la version candidate 1.0.0-rc.1

La version candidate sert à recueillir les retours sur le port 8007. La décision de publier une version stable reste ouverte. Les preuves obtenues dans un navigateur automatisé, avec les classes du jeu ou sous affichage virtuel ne suffisent pas à certifier les usages sur matériel physique.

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

Le [lanceur Linux](https://github.com/StarMade-Community/StarMade-Launcher-v4/releases/tag/v4.2.26) 4.2.26 a démarré une copie isolée de StarMade 0.304.7, build 20260628_193755. Empreinte SHA-256 de l’AppImage vérifiée avant lancement `33f48c770cd9e31a38e7da5ab7c592762a1bc676863507758783d3445fb3f2b8`. Environnement Java 21, Xvfb, llvmpipe, 1 024 × 768 et textures Default 64. Le client et le serveur dédié communiquaient uniquement par boucle locale dans un espace réseau privé. Les mondes et les comptes de production sont restés à part.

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

## Cadence mesurée le 13 décembre 2026

**Seuil non atteint.** L’essai bloquant `node test/performance.js` a rendu le code 1. Essai sur le build minifié sans autre recette graphique simultanée, avec Chromium 153.0.8010.12 sous Linux, huit processeurs logiques Haswell et rendu logiciel SwiftShader. Fenêtre de 1 280 × 800, animation StandWalkN, préchauffage de 1,5 seconde par scène puis mesure sur dix secondes. Les [mesures brutes](performance.json) contiennent les durées, le nombre d’intervalles et le 95e centile du temps entre mises à jour.

| Rendu pendant la lecture | Studio (images/s) | Isanth (images/s) | Trade Outpost (images/s) |
| --- | ---: | ---: | ---: |
| 100 % · 720 × 642 | 18,78 | 3,49 | 5,59 |
| 50 % · 360 × 321 | 49,45 | 10,61 | 15,48 |
| 33 % · 237 × 211 | 53,40 | 16,74 | 23,84 |

Réduire la résolution d’aperçu accélère l’animation sur ce système. La marge par rapport aux 60 images par seconde reste importante dans les intérieurs. La performance sur GPU physique demeure inconnue.
