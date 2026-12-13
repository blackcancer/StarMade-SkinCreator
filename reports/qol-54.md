# Suivi des 54 améliorations

Référence initiale du dépôt 55f3702. La dernière colonne indique les scénarios fonctionnels de la version 0.8.0 dans test/. Le contrôle multilingue et les essais sur trois moteurs sont détaillés dans la [recette](recette.md).

| N° | Fonction | État |
|---|---|---|
| 1 | Aperçu de la pointe en 3D | Chromium · mapping |
| 2 | Aperçu du reflet symétrique | Chromium · mapping |
| 3 | Stabilisation des traits | Chromium · gestures et raster |
| 4 | Contraintes Maj | Chromium · gestures et raster |
| 5 | Dessin depuis le centre avec Alt | Chromium · gestures et raster |
| 6 | Préréglages de brosse | Chromium · brushes |
| 7 | Tampons PNG | Chromium · brushes |
| 8 | Texte | Chromium · brushes |
| 9 | Courbes de Bézier | Chromium · gestures et raster |
| 10 | Pression du stylet | Chromium · gestures et raster |
| 11 | Historique des couleurs | Chromium · colors et raster |
| 12 | Palettes nommées et échange | Chromium · colors et raster |
| 13 | Extraction de palette | Chromium · colors et raster |
| 14 | RGB, HSV, HSL | Chromium · colors et raster |
| 15 | Harmonies | Chromium · colors et raster |
| 16 | Corrections et gamma | Chromium · colors et raster |
| 17 | Remplacement global de palette | Chromium · colors et raster |
| 18 | Nuances | Chromium · colors et raster |
| 19 | Cadrage du membre au double-clic | Chromium · mapping |
| 20 | Repérage UV vers modèle et retour | Chromium · mapping |
| 21 | Sélection anatomique | Chromium · mapping |
| 22 | Vue éclatée | Chromium · mapping |
| 23 | Transparence du modèle | Chromium · mapping |
| 24 | Caméras enregistrées | Chromium · studio |
| 25 | Timeline et pas par image | Chromium · studio |
| 26 | Environnements lumineux | Chromium · model, interiors et live |
| 27 | Présentation tournante | Chromium · studio |
| 28 | Rendus HD sur fond transparent | Chromium · studio |
| 29 | Dossiers de calques imbriqués | Chromium · folders |
| 30 | Calques de réglage | Chromium · colors et raster |
| 31 | Poignées de transformation | Chromium · regions |
| 32 | Addition et soustraction de sélections | Chromium · regions |
| 33 | Inversion de sélection | Chromium · regions |
| 34 | Dilatation et érosion | Chromium · regions |
| 35 | Contour intérieur et extérieur | Chromium · regions |
| 36 | Sélections nommées | Chromium · regions |
| 37 | Isolation du calque | Chromium · regions |
| 38 | Palette Ctrl+K | Chromium · commands |
| 39 | Menu radial personnalisable | Chromium · commands |
| 40 | Commandes épinglées | Chromium · commands |
| 41 | Espaces de travail | Chromium · commands |
| 42 | Concentration Tab | Chromium · commands |
| 43 | Outils temporaires E et Espace | Chromium · gestures |
| 44 | Menus contextuels | Chromium · commands |
| 45 | Échelle 80 à 150 % | Chromium · commands |
| 46 | État détaillé du pointeur et de la sélection | Chromium · regions |
| 47 | Accueil et récupération | Chromium · documents et browser |
| 48 | Onglets de projets | Chromium · documents et browser |
| 49 | Comparaison de deux skins 2D et 3D | Chromium · documents et browser |
| 50 | Bibliothèque de composants | Chromium · documents et browser |
| 51 | Sauvegarde directe | Chromium · documents et browser |
| 52 | Conflits entre onglets | Chromium · documents et browser |
| 53 | Export de variantes par lots | Chromium · documents et browser |
| 54 | Diagnostic des UV, de l’alpha et de l’émission | Chromium · documents et browser |

Les essais de pression utilisent des événements de stylet simulés. Le sélecteur de fichier et le flux d’écriture directe sont simulés. Le téléchargement de secours et les écritures concurrentes entre fenêtres sont testés dans le navigateur.
