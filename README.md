# StarMade SkinCreator

[Éditeur en ligne](https://initsysrev.net:8007/) · Interface en six langues. Le navigateur traite les fichiers et les pixels localement. Le serveur fournit les fichiers statiques de l’application et les ressources du personnage.

[![GitHub Actions](https://github.com/blackcancer/StarMade-SkinCreator/actions/workflows/validate.yml/badge.svg)](https://github.com/blackcancer/StarMade-SkinCreator/actions/workflows/validate.yml) · [Release](https://github.com/blackcancer/StarMade-SkinCreator/releases/tag/v1.0.1) · [GitHub Packages](https://github.com/blackcancer/StarMade-SkinCreator/pkgs/npm/starmade-skincreator)

## Installation locale rapide

Node.js 24 ou supérieur est requis. Avec une installation de StarMade contenant les plans d’origine, lancez ces commandes dans un dossier de travail hors du dépôt. Adaptez le premier chemin à votre installation. Le dossier de sortie doit être nouveau.

```sh
npx --yes --package=https://github.com/blackcancer/StarMade-SkinCreator/releases/download/v1.0.1/starmade-skincreator-1.0.1.tgz starmade-skincreator "/chemin/vers/StarMade" skincreator-site
npx --yes http-server -a 127.0.0.1 -p 8007 -c-1 skincreator-site
```

Ouvrez [l’éditeur local](http://127.0.0.1:8007/). Le premier programme lit les fichiers du jeu sans modifier l’installation. Il crée un site statique pour votre usage local. Pour changer d’installation, générez le site dans un autre dossier.

Sur GitHub Packages, le nom est `@blackcancer/starmade-skincreator`. Après [configuration de npm pour GitHub Packages](https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-npm-registry), utilisez `npm exec --package=@blackcancer/starmade-skincreator@1.0.1 -- starmade-skincreator "/chemin/vers/StarMade" skincreator-site`. Les deux paquets proposent la même commande. Les archives de la Release peuvent aussi être installées avec `npm install ./starmade-skincreator-1.0.1.tgz`.

Projet communautaire indépendant. Le code d’InitSysRev est sous [licence MIT](LICENSE). StarMade et ses ressources appartiennent à leurs titulaires respectifs. Le jeu, ses maillages, ses textures et ses plans ne sont pas redistribués dans les paquets. Les composants tiers restent soumis à leurs propres licences, reprises dans `notices.txt`. Voir les [conditions de StarMade](https://star-made.org/terms/).

## Version 1.0.1

Cette version adopte Node.js 24, StarMade-Decoder 2.5.2 et StarMade-3D 1.4.2. Les cinq opérations de peinture mesurées sont de 12,56 à 44,97 fois plus rapides. Le survol 3D à caméra fixe gagne un facteur de 1,09 à 3,52 selon la scène. Le seuil de 60 images/s reste hors de portée en rendu logiciel sur le serveur de test. Consultez le [rapport de performance](reports/optimisation-peinture.md) pour les conditions et les limites des mesures.

## Version 1.0.0

La [note de livraison](reports/validation-1.0.md) détaille les contrôles effectués et les limites de qualification. En mode hors ligne, reconnectez-vous et fermez les onglets de l’éditeur après chargement de la mise à jour. Rouvrez l’éditeur pour activer la nouvelle version. Conservez une copie de vos créations au format `.skinproj` avant tout effacement des données du navigateur.

En **vue éclatée**, les motifs, formes, textes et tampons modifiables suivent désormais la position des membres au moment de la projection. Pour décorer une manche, isolez le bras, réglez la séparation puis placez l’objet sur la zone visible en 3D. Les objets déjà enregistrés conservent leurs coordonnées de texture.

Les projets enregistrés dans Firefox conservent une représentation stable des calques, masques et sélections après fermeture du navigateur. Les anciens fichiers restent lisibles. Cette correction concerne les images internes du projet et de l’historique. Elle ne modifie pas le format des skins StarMade.

Dans **Personnage**, saisissez le pourcentage à côté du curseur de luminosité. La valeur 0 permet d’isoler les pixels émissifs du personnage. **Réglages de lumière** permet aussi de saisir l’exposition, l’intensité de l’émission, le halo et l’atténuation. Les réglages de la scène laissent les textures exportées intactes.

Pendant la lecture d’une animation à caméra fixe, SkinCreator réutilise l’éclairage du décor. Le personnage reste éclairé en temps réel. Un changement de vue, de résolution ou de lumière actualise le décor. La rotation automatique et les ombres dynamiques conservent le calcul complet à chaque image.

- **Aide → Premiers pas** propose deux parcours de cinq étapes. Choisissez Peinture pour découvrir la texture à plat, le crayon, les formes et l’émission. Éclairage vous emmène dans la soute de l’Isanth et la salle de la station avant de régler la lumière et la caméra. Vous travaillez sur le projet actif. Pour essayer sans le modifier, ouvrez d’abord un nouvel onglet dans le menu Fichier.
- Chaque étape affiche une capture annotée. Cliquez sur **Essayer**, utilisez l’outil dans l’éditeur et avancez avec **Suivant**. Le nom de l’étape rouvre la fiche. La croix quitte le parcours.
- **Personnage → Résolution en mouvement** ajuste la définition de l’aperçu pendant la lecture et la rotation. La valeur initiale de 100 % préserve la qualité. Essayez 50 % si l’animation saccade. La pause et la vidéo WebM utilisent la pleine résolution. Les textures conservent leurs dimensions d’origine.
- **Aide → Rapport technique** permet de choisir un sujet, relire les informations et télécharger un fichier JSON. Pour un retour utile, précisez le navigateur et l’appareil, les étapes, le résultat attendu et le résultat observé. Joignez le rapport si vous le souhaitez. Aucun envoi automatique. Le fichier porte un nom fixe et ne contient ni chemin, nom de projet, image, identifiant utilisateur, adresse réseau ou contenu de la bibliothèque.
- La compression du ZIP des onglets ouverts utilise un Web Worker, y compris hors connexion. Si le navigateur empêche sa création, la compression se fait sur le thread principal.

Le [rapport de validation](reports/validation-1.0.md) détaille les essais en partie, les différences de luminosité observées, les performances et les limites de qualification.

## Dessiner

- Choisir **3D**, **Mixte** ou **2D**. Clic gauche pour dessiner. Clic droit pour tourner le modèle ou déplacer la texture. Maj + clic droit déplace la caméra. Molette pour zoomer, R pour recentrer, H pour naviguer au toucher.
- B crayon, E gomme, I pipette, G remplissage contigu du calque actif, L ligne, U rectangle. Les formes sont tracées dans la vue 2D. Le zoom fait apparaître la grille de pixels. Le tracé UV montre les triangles du modèle.
- En 3D, le contact avec le casque ou le corps sélectionne la texture correspondante et conserve le canal diffus ou émissif. Certaines surfaces partagent les mêmes pixels. Masquer le casque pour peindre le visage. La pose bras écartés facilite l’accès aux flancs.
- Ctrl + Z et Ctrl + Y annulent et rétablissent les modifications. L’historique de chaque projet conserve jusqu’à 40 étapes, dans la limite de 48 millions de caractères environ.
- **Fichier → Ouvrir** accepte une archive .smskin, un projet .skinproj ou un PNG comme nouveau calque. Les tailles prises en charge sont 256 × 256 pour le corps et 128 × 128 pour le casque. Limite de 32 calques par texture et 24 Mio par fichier ouvert. Le décodeur applique ses propres limites aux archives.
- **Fichier → Enregistrer** ou Ctrl + S télécharge le document avec ses calques. Les onglets de l’éditeur, le projet actif et leurs historiques sont conservés dans IndexedDB, sous réserve de quota. Avant de fermer, attendez que l’indicateur de session confirme l’écriture. Le dernier brouillon du projet actif sert aussi de secours dans le stockage local. Les fenêtres du navigateur partagent ces données. En cas de conflit, une alerte permet de garder sa version ou de récupérer les deux. Téléchargez régulièrement vos projets pour les conserver indépendamment du navigateur.
- **Fichier → Exporter** fusionne les calques visibles des quatre textures en .smskin et conserve les entrées annexes de l’archive importée. **PNG** télécharge la texture active. Aucun envoi vers un serveur de jeu.

## Collections et travail hors connexion · 0.9.9

- Dans **Outils → Bibliothèque**, ouvrez le classement d’une fiche pour ajouter des étiquettes, choisir un dossier ou marquer un favori. L’export JSON regroupe les projets épinglés et les palettes, brosses et composants enregistrés. L’import ajoute les projets et renomme les préréglages en double. Les historiques et scènes restent locaux.
- **Outils → Gérer le stockage** donne une estimation de l’espace utilisé par le site. Téléchargez les projets à garder avant de cocher les entrées à effacer et de confirmer. L’éditeur y conserve une copie du brouillon local antérieur au format v2 avant de le remplacer.
- Dans **Outils → Uniformes et variantes**, réglez les couleurs, les galons et l’opacité, puis appliquez l’uniforme sur un calque du corps. Créez une variante et ajoutez vos détails personnels sur des calques supplémentaires. Revenez au maître pour propager les modifications aux variantes ouvertes. Une variante dont les calques hérités ont changé ou qui dépasserait 32 calques sur une texture est ignorée. Vous pouvez annuler la propagation dans chaque variante.
- Importez un projet JSON de NPCCreator au format `npc-project` v1 et choisissez un personnage pour lui créer une variante. L’export groupé ajoute `npc-skins.json` au ZIP pour associer les identifiants aux fichiers `.smskin`. Le projet NPC d’origine reste intact. La planche PNG regroupe les onglets ouverts avec une vue du modèle ou la texture du corps en mode 2D.
- Sur HTTPS ou localhost, choisissez **Outils → Activer le mode hors ligne**. Attendez la confirmation avant de couper le réseau. Si l’installation échoue, libérez de l’espace ou vérifiez la connexion puis réessayez. Le navigateur met en cache les ressources de l’éditeur et les illustrations du guide. Utilisez ensuite la même adresse dans le même profil. L’installation comme application dépend du navigateur. Effacer les données du site supprime les sauvegardes locales et le cache.

## Mise en scène · 0.9.5

1. Dans **Personnage → Éclairage**, sélectionnez la soute d’Isanth, Trade Outpost, un des six décors composés avec les blocs du jeu ou un éclairage de studio. **Réglages de lumière** permet de comparer deux rendus de la même pose. Réglez l’exposition et l’émission du skin. Dans les décors, ajustez le halo, la décroissance de la lumière et les ombres dynamiques de la lampe la plus proche.
2. Dans **Décor et placement**, ouvrez un fichier `.sment` ou `.smd3` de 24 Mio maximum. Le navigateur décode les régions de la structure principale. Il ignore les entités attachées et les types de blocs inconnus. Les plans sont limités à 2 097 152 positions décodées et 120 000 blocs retenus. Le rendu utilise un extrait de 17 × 7 × 19 blocs autour du personnage et des textures réduites pour les plans importés.
3. Choisissez une des 100 premières suggestions ou saisissez les coordonnées X, Y, Z du sol. Un bloc cubique opaque avec deux cases libres au-dessus est requis. Les zones couvertes près des lampes sont prioritaires. Le réglage **Orientation** fait tourner le décor autour du modèle.
4. **Caméra libre** ouvre une vue indépendante. Glissez pour tourner, utilisez les flèches pour naviguer et les touches de page pour monter ou descendre. **Première personne** place la caméra à hauteur de tête. La caméra traverse les parois. Échap revient au cadrage de peinture.
5. Les raccourcis **Repos**, **Marche** et **Course** enchaînent les animations du modèle. **Pose et personnages** permet de tourner les articulations sur trois axes et de figer jusqu’à six copies de la pose et du skin. Décalez ces copies en centimètres. La reprise de la lecture efface les rotations manuelles du personnage actif.
6. **Scènes enregistrées** conserve dans IndexedDB le décor, le blueprint importé si utilisé, les réglages de lumière, la caméra, la pose et les copies. Le rechargement les applique au skin actif et respecte les verrous. Le fichier `.skinproj` conserve le dessin séparément. Pensez à sauvegarder ce fichier avant d’effacer les données du navigateur.
7. Pour exporter la vue animée, lancez la lecture ou la rotation, ouvrez **Vidéo WebM** et choisissez une durée de 1 à 30 secondes. L’enregistrement utilise la définition de la vue et requiert la prise en charge de WebM par le navigateur.

## Édition graphique · 0.9.0

- Dans **Peinture**, ouvrez **Éditeur de brosse** pour régler la taille, la dureté et la hauteur sur un trait témoin. Avec **Bruit**, choisissez la matière ou les marques d’usure. **Tramage** répartit les deux couleurs selon la matrice et la densité choisies.
- Avec un dégradé linéaire ou radial, cliquez sur **Ajouter une étape**. Choisissez sa couleur, déplacez son curseur et utilisez × pour la retirer.
- Sélectionnez un texte, une forme pleine, un motif ou un tampon PNG, activez **Placer un objet**, puis cliquez sur la texture ou le personnage. Le panneau permet de déplacer, redimensionner et tourner le dessin avant validation. En 3D, cadrez d’abord la zone à couvrir. La projection utilise la surface visible de la texture touchée. Les pixels partagés entre plusieurs faces restent communs.
- Chaque objet occupe un calque. **Calques → Modifier l’objet** permet de le reprendre après réouverture du projet. **Pixelliser** permet de peindre directement sur ce calque et retire ses paramètres d’objet. Conservez une copie du fichier `.skinproj` pour garder les objets éditables.
- **Écarts aux coutures UV** indique en rose les différences de couleur entre bords voisins. Isolez les raccords voulus avec une sélection avant de cliquer sur **Harmoniser les coutures**. Les contrastes volontaires peuvent aussi être signalés.
- **Effets du calque** ajoute contour intérieur ou extérieur, lueur, ombre, reflet et couleur sans modifier la source. **Écrêter sur le calque inférieur** utilise la silhouette du premier calque de dessin sous la chaîne d’écrêtage.
- Dans **Organiser les calques**, filtrez par nom, étiquette de couleur, type ou visibilité. Cochez les calques de peinture à lier au calque actif pour transformer ensemble la zone sélectionnée. Utilisez **Calque de référence** pour garder un dessin sur l’atlas sans l’inclure dans le rendu 3D ou les textures exportées.

## Atelier et outils avancés

- **Fichier**, **Édition** et **Vue** regroupent les commandes du document, du presse-papiers et de la caméra. **Peinture**, **Sélection**, **Calques** et **Personnage** ouvrent aussi le panneau de réglages associé. **Outils** donne accès à la bibliothèque, à l’historique et à la vérification du skin. **Paramètres** et **Aide** complètent la barre.
- Utilisez les flèches gauche et droite sur un menu pour changer de rubrique. Le chevron à droite replie le ruban. Cliquez sur un menu pour le rouvrir. Annuler et Rétablir restent accessibles dans toutes les rubriques du ruban.
- Les outils de dessin restent à gauche. Les boutons de **Peinture** donnent accès aux effets, motifs et dégradés. Les réglages de couleur secondaire, d’intensité et de tolérance suivent l’outil choisi. La baguette et le remplissage partagent la même tolérance.
- La taille de la pointe, l’opacité du pinceau et celle du calque acceptent la saisie directe. Entrée valide la valeur, Échap rétablit la précédente. Les flèches du clavier permettent de régler un curseur sélectionné.
- Sur ordinateur, les chevrons à droite replient la couleur, la texture ou les calques. Sur petit écran, les raccourcis **Couleur**, **Texture**, **Calques** et **Outils** restent sous la vue. Choisissez un onglet en haut pour ouvrir ses commandes en bas.

Dans **Paramètres**, inversez les panneaux, passez en plein écran ou personnalisez les onze touches d’outils et celle du recentrage. Sur ordinateur, faites glisser le bord interne d’un panneau pour le redimensionner. La poignée en pointillés au sommet permet de détacher et de déplacer chaque panneau. La flèche le rattache. Le navigateur mémorise les positions et les largeurs. Les panneaux restent intégrés sur les petits écrans.

**Ctrl + K** recherche une commande. Utilisez l’étoile pour l’épingler et la liste numérotée pour la placer dans le menu radial ouvert avec **Q**. Depuis les outils, **Tab** masque ou réaffiche les panneaux. Le clic droit ouvre les actions locales sur une ligne de calque ou sur la texture. Avec **Paramètres**, enregistrez une disposition sous un nom et ajustez l’échelle de 80 à 150 %.

### Précision et espace de travail

- Dans **Paramètres → Espaces de travail**, appliquez une disposition pour la peinture 3D, le pixel art, les calques ou la présentation. Glissez un outil dans la barre verticale pour changer sa position. Le bouton de réinitialisation de la disposition rétablit aussi l’ordre d’origine.
- Sur ordinateur, faites glisser la poignée d’un panneau vers la gauche ou la droite pour l’ancrer. La cible centrale regroupe les deux panneaux. Basculez entre les outils et les calques dans la barre du groupe. Déposez le panneau hors cible pour le laisser flotter.
- En **Mixte**, déplacez la séparation à la souris, au toucher ou avec les flèches du clavier. Entrée ou un double-clic rétablit le partage à parts égales. Les deux vues se superposent verticalement sur petit écran.
- Dans **Vue**, choisissez un grossissement de ×2 à ×32. **Suivi UV** centre la texture active sur la zone du modèle survolée dans la vue mixte. **Détacher la vue 3D** ouvre une fenêtre synchronisée que vous pouvez déplacer sur un autre écran. Le navigateur doit autoriser son ouverture. **Personnage** permet de verrouiller indépendamment le cadrage et la pose.
- Dans **Peinture**, activez **Règles et guides**. Glissez le long d’une règle pour ajouter ou déplacer un guide. Pour le retirer, sortez de la texture pendant le geste. Les guides sont temporaires et propres à chaque texture. Ouvrez **Magnétisme** pour régler le pas de la grille ou viser les guides, le centre et les bords UV. Les flèches déplacent la sélection et son contenu d’un pixel lorsque le clavier ne sert pas à une autre commande.
- La barre d’état indique le grossissement et une estimation en MiB des calques, masques et historiques des documents ouverts. Cette valeur ne mesure ni les allocations du navigateur ni celles du GPU.

### Tracer des formes en 2D et en vue mixte

- **Polyligne (P)**. Placez les sommets par clics successifs. Le segment suivant suit le pointeur. Retour arrière retire le dernier point. Validez avec Entrée, le bouton Valider ou un double-clic. **Relier au départ** ferme le contour à partir de trois sommets. Échap abandonne le tracé. Validez avant de changer d’outil ou de vue. Une seule annulation retire le tracé complet.
- **Ellipse (O)**. Faites glisser le pointeur entre deux coins opposés du rectangle dans lequel inscrire l’ellipse. Les outils **Cercle (C)** et **Polygone (Y)** ont également leur bouton dans la barre verticale.
- En mode 3D, choisir un de ces outils ouvre la vue mixte. Dessinez sur la texture pour voir la forme sur le modèle. La vue 3D conserve le repère au sol et le fond pointillé a été retiré.

- Maintenez **Maj** pour contraindre le tracé et **Alt** pour partir du centre. Pour une courbe de Bézier, posez le départ, les deux points de contrôle et l’arrivée.

### Peinture

- Maintenez **E** pour gommer temporairement ou **Espace** pour déplacer la vue. Réglez la stabilisation du trait et l’action de la pression du stylet sur la taille et l’opacité. Enregistrez vos brosses, importez un tampon PNG ou composez un texte à poser sur le personnage.
- Ouvrez **Palettes** pour retrouver les couleurs récentes, saisir des valeurs RVB, HSV ou HSL, composer des harmonies, extraire des couleurs depuis le skin ou échanger des palettes JSON. Le remplacement de palette et les corrections de gamma utilisent des calques de réglage. Vous pouvez les masquer pour retrouver les couleurs d’origine.

- **Forme** propose une pointe carrée, ronde ou personnalisée avec dureté et hauteur réglables. La symétrie 3D réfléchit chaque point dans la pose de référence du personnage. Le pinceau suit les bords communs des triangles aux coutures. Sur les surfaces superposées ou les îlots sans bord commun, vérifiez le résultat sur l’atlas.
- Le remplissage s’étend aux pixels voisins dans la tolérance choisie. **Remplacer la couleur** atteint aussi les zones séparées du calque actif. La tolérance est l’écart maximal par composante, transparence comprise. Avec **Tampon**, choisissez une source dans ce calque au clic droit ou avec **Définir la source**, puis dessinez ailleurs.
- Les dégradés linéaire et radial utilisent les deux couleurs. Délimitez d’abord une sélection pour limiter leur étendue. Tracez un cercle ou un polygone régulier depuis son centre. Le curseur d’intensité règle le bruit, l’éclaircissement et l’assombrissement. La désaturation convertit la zone en niveaux de gris. Dans **Bruit**, choisissez Grain, Métal brossé ou Textile tissé. Sur les pixels transparents, la couleur de dessin sert de base. La galerie **Motifs** propose six tampons et trois emblèmes originaux de faction, Flotte, Guilde et Alliance.
- **Voir les pixels inutilisés** assombrit les pixels dont le centre tombe hors des triangles UV. **Protéger hors UV** limite les coups de pinceau à la surface du modèle. Les noms des zones servent de repères et restent séparés de l’image exportée.
- **Diffuse + émission** applique le même geste au calque actif et au calque supérieur de l’autre canal du corps ou du casque. Un calque masqué ou verrouillé bloque le geste. Pour créer une lumière à partir du dessin, sélectionnez une zone puis utilisez **Créer une émission**. La couleur diffuse visible est copiée sur un nouveau calque émissif.

### Sélection et calques

Dans la vue à plat, délimitez un rectangle ou un lasso, ou cliquez avec la baguette sur une couleur visible. Celle-ci suit la tolérance de peinture. Revenez au crayon en gardant la sélection. **Désélectionner** enlève la limite. Le presse-papiers interne permet de copier, couper et coller. Dupliquer extrait les pixels du calque actif vers un nouveau calque. La rotation se fait par quarts de tour. Les miroirs, le changement d’échelle et les décalages X et Y s’appliquent à la sélection. Une transformation partiellement hors de la texture est rognée.

Glissez les lignes pour réordonner les calques. Cochez les lignes à associer au calque actif avant de grouper ou fusionner. Les groupes numérotés ont une visibilité commune et un seul niveau. La fusion rend les calques choisis sur fond transparent et place le résultat à la position du plus haut. Vérifiez le rendu lorsque des calques non sélectionnés se trouvent entre eux ou qu’un mode de fusion dépend du fond.

Regroupez plusieurs calques cochés dans un dossier. Les dossiers peuvent être imbriqués, repliés ou masqués. La bibliothèque de composants permet de réutiliser une sélection sur un autre skin.

Le verrou du calque protège le dessin. Le verrou alpha conserve la transparence. Choisissez un mode de fusion ou utilisez **Modifier le masque** sur une sélection. Sans sélection, le masque commence entièrement visible. Le crayon masque les pixels, la gomme les révèle. Cliquez à nouveau pour quitter le masque. Les données de calques, groupes et masques sont conservées dans le projet .skinproj.

Maj ajoute une zone et Alt la soustrait. Ctrl+A sélectionne tout, Ctrl+I inverse la sélection et Ctrl+D la retire. Réglez la marge pour agrandir, réduire ou tracer un contour. En transformation libre, tirez un coin pour redimensionner ou la poignée supérieure pour tourner. Maj conserve les proportions ou impose des pas de 15°. Échap annule le geste. Le projet v2 conserve jusqu’à 64 sélections nommées réparties sur les quatre textures et importe aussi les projets sans version. Alt + clic sur un œil isole le calque et rétablit les visibilités précédentes au second clic.

### Personnage

Avec la main, double-cliquez sur un membre pour le cadrer. Sélectionnez ses UV, écartez les membres ou diminuez leur opacité. Survolez la texture et le modèle dans la vue mixte pour voir l’empreinte sur les deux surfaces. La symétrie affiche aussi le second point en 3D.

Dans **Personnage → Éclairage**, essayez la soute de l’Isanth ou la salle de Trade Outpost devant le comptoir. Ces extraits des blueprints utilisent les textures du jeu et les six lampes proches du personnage. Les accessoires, les matériaux et la diffusion de la lumière sont approximatifs. Les murs proches de la caméra sont coupés pour dégager la vue.

La barre de lecture avance par pas de 1/30 s. Trois emplacements locaux conservent les cadrages. **Présentation** lance une rotation sans panneaux, Échap restaure la vue. Le PNG transparent de 2 048 × 2 048 conserve l’éclairage et la pose en masquant le décor.

Cliquez sur le cube ou sur une des six vues fixes. La molette zoome vers le pointeur. Masquez ou isolez une des sept parties pour accéder aux surfaces cachées. Les triangles du corps sont répartis selon les poids des os du modèle, avec des limites approximatives aux articulations. Essayez la rotation automatique, l’un des onze environnements et le réglage de luminosité. Le menu des animations reprend les noms des séquences du modèle StarMade. Mettez la lecture en pause pour dessiner dans une pose. La visibilité des parties et l’éclairage affectent l’aperçu uniquement.

### Sauvegarde et vérification

- Dans **Fichier**, ouvrez l’accueil pour choisir un modèle ou retrouver un projet récent. Ouvrez plusieurs variantes dans les onglets de l’éditeur pour comparer les textures et les rendus depuis la même caméra. L’export groupé produit un ZIP contenant un .smskin par onglet.
- La commande d’écriture directe réutilise le fichier choisi pendant la session si le navigateur le permet. Sinon, elle télécharge le .skinproj. Dans **Outils**, le diagnostic détaille les pixels inutilisés, les transparences et les émissions sans couleur diffuse. Il nécessite WebGL.

- **Ajouter à la bibliothèque** conserve une copie nommée du projet avec miniature. **Versions** conserve séparément les 30 derniers enregistrements automatiques du site dans ce profil de navigateur, après 750 ms de pause. Ces deux collections utilisent IndexedDB et dépendent du quota disponible. Effacer les données du site les supprime. Téléchargez régulièrement votre .skinproj.
- **Historique** permet de restaurer une étape de la session. **Avant / après** compare la texture active avec celle d’une étape de votre choix. Faites glisser la séparation pour inspecter les détails.
- **Vérifier le skin** relit l’archive et contrôle les quatre textures avant téléchargement. Chaque export .smskin passe aussi par ce contrôle. Utilisez la manette pour imposer les noms standards et omettre les fichiers annexes.

Voir la [feuille de route vers la 1.0.0](reports/roadmap-1.0.md), les [54 améliorations de la 0.8.0](reports/qol-54.md), la [recette détaillée des 40 améliorations précédentes](reports/qol.md) et les [résultats de compatibilité](reports/recette.md).

## Environnement

La branche principale utilise **Node.js 24** (version minimale 24.0.0) et npm 11. Avec nvm, lancez `nvm install` puis `nvm use` à la racine du dépôt. Les tests utilisent Chromium via Playwright. Le modèle nécessite WebGL. Le mode 2D reste accessible sans WebGL.

Placez les trois dépôts voisins au même niveau que SkinCreator. La CI utilise les révisions suivantes.

| Dépôt | Version | Révision |
| --- | --- | --- |
| StarMade-Decoder | 2.5.2 | `b1b8500` |
| StarMade-3D | 1.4.2 | `f160eda` |
| THREE.OgreMaxLoader | 2.0.0-alpha.9 | `5f538b6` |

Compilez d’abord StarMade-Decoder puis StarMade-3D avec `npm ci --ignore-scripts` et `npm run build` dans chacun de ces deux dépôts. SkinCreator utilise leurs répertoires `dist` par des liens locaux. Les [résultats de la migration Node 24](reports/node24.md) détaillent les contrôles réalisés.

STARMADE_DIR désigne la racine du jeu contenant les textures Default 64, BlockConfig, BlockTypes et les blueprints Isanth Type-PNR-25-B et Trade Outpost. STARMADE_CHARACTER permet de remplacer le chemin data/models/character sous STARMADE_DIR. La racine par défaut est /srv/StarMade. La CI utilise les ressources de référence de StarMade 0.304.7, build 20260628_193755. Elles restent hors Git. Logo long construit à partir du lettrage vectoriel de StarMade-NPCCreator/ui/npccreator.svg et du cube SC existant. Le ruban, la palette et les panneaux reprennent les conventions de NPCCreator et BlockEditor. Licences des dépendances intégrées dans dist/notices.txt.

```sh
npm ci --legacy-peer-deps --ignore-scripts
npx playwright install chromium
npm test
npm run test:visual
npm run test:offline
npm run build
```

Les [comparaisons de peinture et de survol 3D](reports/optimisation-peinture.md) décrivent les opérations mesurées, leurs limites et les commandes de reproduction.

Deux essais plus longs complètent la recette. `npm run test:endurance` enchaîne pendant 30 minutes les changements de document, la peinture, l’annulation et le rétablissement avant de recharger les huit projets et de lire le ZIP exporté. `npm run test:performance` mesure la fréquence des mises à jour rendues dans trois environnements en résolution normale et réduite. Il enregistre la configuration dans `.tmp/performance.json` et échoue si une mesure est sous 60 images par seconde. Exécuter ces commandes séparément pour limiter les interférences de charge.

Pour vérifier le redémarrage complet, exécutez `npm run test:desktop` sur un poste disposant de Chrome stable, Edge stable, Firefox et WebKit de Playwright. Sous Linux sans écran, utilisez `xvfb-run -a npm run test:desktop`. Les variables `CHROME_BIN` et `EDGE_BIN` permettent de désigner les exécutables hors des chemins habituels. Le test ouvre un profil temporaire par navigateur et ferme le serveur local avant de redémarrer chaque navigateur. Il écrit les empreintes des pixels dans `.tmp/desktop-chrome-edge-firefox-webkit.json`. Pour reproduire un échec isolé, utilisez par exemple `npm run test:desktop -- firefox`. Un essai individuel couvre uniquement le navigateur choisi.

Pour simuler une mise à jour, indiquez le dossier du build précédent avec `PREVIOUS_BUILD=/chemin/vers/le/build/précédent npm run test:update`. Le test change de version à adresse constante, ferme le dernier onglet de l’ancienne version et contrôle la reprise des deux documents et de l’historique sans réseau. En usage courant, fermez toutes les fenêtres de l’éditeur pour que le navigateur puisse activer la nouvelle version mise en cache.

Pour contrôler les trois moteurs, installez aussi les navigateurs Firefox et WebKit de Playwright avec leurs dépendances Linux, puis exécutez `npm run test:engines`. Les captures de chaque moteur sont produites dans .tmp.

Pour comparer les rendus animés dans la soute et la station, lancez `npm run test:renderers` avec un affichage disponible pour Firefox. Sur un serveur Linux doté de Xvfb, utilisez `xvfb-run -a npm run test:renderers`. Ce test exige la 3D sur les trois moteurs. Il compare les pixels de la même pose avec et sans réutilisation de l’éclairage, puis vérifie le changement de résolution, les ombres et la rotation.

npm start sert une prévisualisation HTTP locale sur le port 8007 si celui-ci est libre. Sur l’hôte de production, utiliser npm run test:live. Les tests instrumentés utilisent leur propre port local et ne dépendent pas du service public.

## Service HTTPS

L’unité dédiée deploy/starmade-skincreator.service utilise /etc/starmade-skincreator.conf, issu de deploy/skincreator.conf. Sa racine /var/www/starmade-skincreator contient uniquement les fichiers du build. Le certificat existant starmade-3d-preview couvre initsysrev.net. Recharger l’unité SkinCreator après renouvellement du certificat. Ne pas lancer le serveur Vite sur ce port en parallèle.

La recette Playwright instrumente chaque fichier applicatif de src avec Istanbul et produit coverage/index.html et coverage/coverage-summary.json. Le seuil bloquant est de 100 % par fichier pour lignes, branches, fonctions et instructions. Le build, les tests et les dépendances externes ont un périmètre distinct. La recette HTTPS contrôle le bundle de production avec un profil Chromium vierge. Elle ne lance pas le client StarMade.

## Langues et aide

Le sélecteur reprend les six langues de NPCCreator. Le navigateur fournit la langue initiale, avec repli en anglais. Le choix reste local et ne touche ni au projet ni à son historique. Les libellés et les rubriques suivent le même ordre de langues dans src/strings.js, src/guide.js et src/reference.js. Les tests contrôlent la présence des six variantes.

- **Aide → Guide de SkinCreator** ouvre les 69 rubriques illustrées. Cliquez sur une capture pour l’agrandir. Échap ferme d’abord le zoom, puis le guide.
- **Aide → Référence des commandes** ouvre les fiches des commandes. Chaque fiche associe une explication à une rubrique illustrée. Recherchez plusieurs mots, dans l’ordre de votre choix et sans accents. Les boutons Précédent et Suivant parcourent les résultats.
- Survolez une commande ou placez-y le focus avec Tab pour lire son infobulle. **F1** ouvre l’aide de la commande ou de l’outil courant. Sur écran tactile, utilisez le menu Aide et la recherche. Les raccourcis personnalisés figurent dans **Aide → Raccourcis**.
- **Essayer** active la vue, le panneau ou l’outil présenté. Les boutons d’ouverture et d’export indiquent explicitement leur action.

Pour actualiser les illustrations après une modification de l’interface, lancez `npm run build`, puis `node test/manual-images.js` avec Chromium Playwright et WebGL. Un profil vierge produit les PNG dans `public/manual` et les coordonnées des repères dans `src/screens.js`. Relancez le build avant la recette des trois moteurs. Le navigateur charge la capture de la rubrique consultée.

### Autres commandes
- Déposer un PNG, un .skinproj ou un .smskin sur l’éditeur ouvre le fichier. Alt + clic prélève une couleur en conservant l’outil de dessin.
- Le crayon du panneau Calques renomme la sélection. Un nom vide rétablit le libellé automatique. Les noms personnalisés sont enregistrés dans le .skinproj.
- Le bouton + près du code couleur mémorise une couleur personnalisée. Sélectionner une couleur mémorisée puis utiliser − pour la retirer.
- La manette exporte une archive standard de quatre PNG sans fichiers annexes. La commande **Exporter .smskin** conserve les entrées supplémentaires.

## Recette native StarMade

Exécuter `npm run test:game` avec JAVA_HOME pointant vers un JDK 24 graphique, Xvfb, xauth et les bibliothèques OpenGL logicielles. STARMADE_HOME désigne l’installation locale, par défaut /srv/StarMade. Ce test utilise la version HTTPS publiée, écrit dans .tmp et ne nécessite aucun compte de joueur.

La recette extrait l’export Chromium avec FileUtil, vérifie les quatre PNG avec ImageUtil, crée les textures avec PlayerSkin.create et contrôle leurs identifiants et dimensions OpenGL. PlayerSkin.createSkinFile réécrit le skin. Le test compare les octets de chaque PNG, rouvre l’archive native dans l’éditeur et vérifie l’export standard. Le jeu et les ressources graphiques restent hors du dépôt.

### Signal-12

Ouvrir le [projet modifiable](examples/Signal-12.skinproj) dans l’éditeur ou sélectionner le [skin prêt à jouer](examples/Signal-12.smskin) dans StarMade. Le bras droit du personnage est orange avec deux bandes blanches. Le gauche est cyan avec une seule bande. Les deux traits du casque permettent de contrôler son orientation indépendamment du corps.

Avec les mêmes prérequis que la recette native, `npm run test:witness` régénère la tenue dans Chromium sur la compilation locale, vérifie les exemples, les trois vues et les quatre textures après passage dans le jeu. Les résultats se trouvent dans `.tmp/validation/`. Les fichiers d’exemple restent inchangés.

Pour vérifier directement la version HTTPS sur le port 8007, lancer `node test/check-witness.js --live`. Les fichiers de ce contrôle sont séparés dans `.tmp/validation/live/`.

## Reproduire et contrôler la version publiée 1.0.1

L’empreinte locale utilise StarMade 0.305.11, build 20261012_094029, avec le plan Isanth Type-PNR-25-B de 1 156 blocs. Pour la version précédente, consultez le [tag v1.0.0](https://github.com/blackcancer/StarMade-SkinCreator/tree/v1.0.0). Pour compiler la branche principale avec les SDK actuels, utilisez `npm run build`.

`bash test/reproduce.sh` reconstruit les trois bibliothèques liées à partir de leurs révisions Git de référence et compile l’éditeur dans un dossier unique sous `.tmp/`. La commande requiert les dépôts locaux avec leurs dépendances de développement installées, les ressources du jeu et Python 3. Elle conserve le dossier affiché au démarrage. Aucun dépôt voisin n’est modifié. `python3 test/release.py chemin/vers/dist` contrôle les noms et le contenu de tous les fichiers par rapport à [l’empreinte de la version publiée](reports/release.json). Une différence arrête le contrôle.

### Safari sur macOS

La recette native utilise Python 3, le pilote fourni par macOS et une copie de la version publiée. Elle ne requiert ni Node ni StarMade sur le Mac. Depuis la racine du dépôt, après [activation de WebDriver dans Safari](https://developer.apple.com/documentation/safari-developer-tools/macos-enabling-webdriver), la commande est `python3 -B test/safari.py --site chemin/vers/dist`. Elle vérifie la compilation puis sert le site uniquement sur la boucle locale. Le pilote doit annoncer Safari sur Mac. Le résultat est écrit dans `.tmp/webdriver-safari.json` après réussite des deux cycles.

Le scénario charge une variante de Signal-12 au format historique, contrôle la migration, peint sur les deux vues, annule, rétablit, restaure, consulte l’aide et vérifie les deux formats. Il intercepte les données préparées pour le téléchargement avant la boîte de dialogue du système. Le deuxième cycle ouvre une URL inédite après arrêt du serveur local. La commande `node test/desktop.js webkit` couvre séparément le redémarrage du navigateur et les fichiers effectivement téléchargés dans WebKit Playwright.

## Distribution

Les révisions Git des SDK et du projet NPCCreator de référence sont fixées dans [la validation GitHub Actions](.github/workflows/validate.yml). Pour le développement, installez les quatre dépôts voisins sous les noms utilisés par le workflow. Compilez Decoder puis StarMade-3D avant l’installation de SkinCreator. La CI extrait les fichiers nécessaires de l’archive officielle vérifiée dans un répertoire temporaire.

La racine npm reste privée pour éviter d’envoyer les dépendances locales. `npm run pack:release` produit les deux archives publiques et `SHA256SUMS` dans `.tmp/packages`. `STARMADE_DIR=/chemin/vers/StarMade bash packaging/consume.sh` installe chaque archive dans un dossier neuf, audite les dépendances et vérifie l’éditeur hors connexion. La publication sur GitHub Packages utilise l’archive vérifiée par son empreinte dans la Release. L’archive sans préfixe est téléchargeable directement depuis la Release.
