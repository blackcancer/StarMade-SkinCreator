export const screens = {
  fr: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 151,
      marks: [
        [16, 29, 13, 13],
        [16, 116, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 105,
      marks: [
        [16, 29, 13, 13],
        [12, 51, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 260,
      marks: [
        [16, 29, 13, 13],
        [12, 227, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 225,
      marks: [
        [105, 28, 108, 32],
        [12, 175, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 526,
      marks: [
        [12, 28, 201, 30],
        [104, 472, 109, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 394,
      height: 318,
      marks: [
        [110, 275, 57, 30],
        [171, 275, 112, 30],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 413,
      marks: [
        [12, 28, 201, 32],
        [153, 365, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 390,
      marks: [
        [12, 28, 201, 32],
        [12, 335, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 414,
      marks: [
        [12, 28, 201, 32],
        [163, 365, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 337,
      marks: [
        [12, 28, 201, 32],
        [104, 283, 109, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 697,
      marks: [
        [12, 28, 201, 32],
        [12, 615, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 133,
      marks: [
        [148, 28, 65, 32],
        [12, 83, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 118,
      marks: [
        [48, 28, 131, 28],
        [12, 64, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 174,
      marks: [
        [12, 28, 98, 32],
        [153, 125, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 29, 98, 32],
        [12, 228, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 243,
      marks: [
        [12, 28, 98, 32],
        [12, 191, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 193,
      marks: [
        [12, 29, 201, 30],
        [12, 141, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 615,
      marks: [
        [98, 28, 115, 32],
        [115, 547, 98, 45],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 178,
      marks: [
        [12, 28, 201, 30],
        [80, 124, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 144,
      marks: [
        [85, 28, 114, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 339,
      marks: [
        [24, 28, 178, 28],
        [24, 288, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 442,
      marks: [
        [80, 28, 133, 32],
        [12, 388, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 288,
      marks: [
        [12, 28, 201, 28],
        [16, 253, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [87, 28, 126, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 184,
      marks: [
        [12, 28, 201, 32],
        [12, 134, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 175,
      marks: [
        [25, 63, 138, 38],
        [322, 75, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 250,
      marks: [
        [12, 28, 201, 28],
        [12, 196, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 262,
      marks: [
        [12, 28, 98, 32],
        [12, 208, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 659,
      height: 187,
      marks: [
        [19, 95, 73, 36],
        [19, 132, 73, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [88, 28, 125, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 371,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [284, 7, 82, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 424,
      marks: [
        [148, 163, 186, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 215,
      height: 46,
      marks: [
        [6, 7, 84, 32],
        [94, 7, 116, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 346,
      height: 46,
      marks: [
        [6, 7, 160, 32],
        [170, 7, 171, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 251,
      height: 46,
      marks: [
        [5, 7, 135, 32],
        [144, 7, 102, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 689,
      height: 82,
      marks: [
        [5, 0, 73, 36],
        [568, 43, 116, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 732,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [534, 7, 192, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 457,
      height: 46,
      marks: [
        [5, 7, 152, 32],
        [282, 7, 170, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 72, 34],
        [15, 102, 78, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 541,
      marks: [
        [69, 57, 116, 32],
        [223, 482, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
  en: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 151,
      marks: [
        [16, 29, 13, 13],
        [16, 116, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 105,
      marks: [
        [16, 29, 13, 13],
        [12, 51, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 260,
      marks: [
        [16, 29, 13, 13],
        [12, 227, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 225,
      marks: [
        [135, 28, 78, 32],
        [12, 175, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 526,
      marks: [
        [12, 28, 201, 30],
        [90, 472, 123, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 354,
      height: 318,
      marks: [
        [110, 275, 50, 30],
        [164, 275, 80, 30],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 413,
      marks: [
        [12, 28, 201, 32],
        [153, 365, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 390,
      marks: [
        [12, 28, 201, 32],
        [12, 335, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 414,
      marks: [
        [12, 28, 201, 32],
        [163, 365, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 337,
      marks: [
        [12, 28, 201, 32],
        [93, 283, 120, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 697,
      marks: [
        [12, 28, 201, 32],
        [12, 615, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 133,
      marks: [
        [148, 28, 65, 32],
        [12, 83, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 118,
      marks: [
        [48, 28, 131, 28],
        [12, 64, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 160,
      marks: [
        [12, 28, 98, 32],
        [153, 112, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 29, 98, 32],
        [12, 228, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 229,
      marks: [
        [12, 28, 98, 32],
        [12, 177, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 193,
      marks: [
        [12, 29, 201, 30],
        [12, 141, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 599,
      marks: [
        [133, 28, 80, 32],
        [115, 532, 98, 45],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 178,
      marks: [
        [12, 28, 201, 30],
        [80, 124, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 145,
      marks: [
        [85, 29, 114, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 339,
      marks: [
        [24, 29, 178, 28],
        [24, 289, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 442,
      marks: [
        [80, 28, 133, 32],
        [12, 388, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 288,
      marks: [
        [12, 28, 201, 28],
        [16, 253, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [80, 28, 133, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 184,
      marks: [
        [12, 28, 201, 32],
        [12, 134, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 175,
      marks: [
        [25, 63, 138, 38],
        [322, 75, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 250,
      marks: [
        [12, 28, 201, 28],
        [12, 196, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 262,
      marks: [
        [12, 28, 98, 32],
        [12, 208, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 645,
      height: 187,
      marks: [
        [19, 95, 73, 36],
        [19, 132, 73, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [80, 28, 133, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 335,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [250, 7, 79, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 424,
      marks: [
        [89, 163, 171, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 170,
      height: 46,
      marks: [
        [6, 7, 79, 32],
        [88, 7, 76, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 299,
      height: 46,
      marks: [
        [5, 7, 129, 32],
        [138, 7, 155, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 185,
      height: 46,
      marks: [
        [5, 7, 98, 32],
        [107, 7, 72, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 570,
      height: 82,
      marks: [
        [5, 0, 53, 36],
        [488, 43, 76, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 722,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [545, 7, 172, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 432,
      height: 46,
      marks: [
        [6, 7, 128, 32],
        [279, 7, 147, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 70, 34],
        [15, 102, 71, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 541,
      marks: [
        [68, 57, 98, 32],
        [223, 482, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
  de: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 151,
      marks: [
        [16, 29, 13, 13],
        [16, 116, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 106,
      marks: [
        [16, 29, 13, 13],
        [12, 52, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 259,
      marks: [
        [16, 29, 13, 13],
        [12, 227, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 225,
      marks: [
        [131, 28, 82, 32],
        [12, 175, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 533,
      marks: [
        [12, 28, 201, 30],
        [80, 479, 133, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 422,
      height: 318,
      marks: [
        [110, 275, 94, 30],
        [208, 275, 103, 30],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 420,
      marks: [
        [12, 28, 201, 32],
        [153, 372, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 397,
      marks: [
        [12, 28, 201, 32],
        [12, 342, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 421,
      marks: [
        [12, 28, 201, 32],
        [163, 372, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 344,
      marks: [
        [12, 28, 201, 32],
        [80, 290, 133, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 704,
      marks: [
        [12, 28, 201, 32],
        [12, 622, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 133,
      marks: [
        [148, 28, 65, 32],
        [12, 83, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 118,
      marks: [
        [48, 28, 131, 28],
        [12, 64, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 160,
      marks: [
        [12, 28, 98, 32],
        [153, 112, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 28, 98, 32],
        [12, 227, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 230,
      marks: [
        [12, 28, 98, 32],
        [12, 177, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 192,
      marks: [
        [12, 28, 201, 30],
        [12, 140, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 596,
      marks: [
        [80, 28, 133, 32],
        [115, 529, 98, 45],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 180,
      marks: [
        [12, 28, 201, 30],
        [80, 126, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 144,
      marks: [
        [85, 28, 114, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 339,
      marks: [
        [24, 28, 178, 28],
        [24, 288, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 442,
      marks: [
        [80, 28, 133, 32],
        [12, 388, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 288,
      marks: [
        [12, 28, 201, 28],
        [16, 253, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [80, 28, 133, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 184,
      marks: [
        [12, 28, 201, 32],
        [12, 134, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 175,
      marks: [
        [25, 63, 138, 38],
        [322, 75, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 250,
      marks: [
        [12, 28, 201, 28],
        [12, 196, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 262,
      marks: [
        [12, 28, 98, 32],
        [12, 208, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 711,
      height: 187,
      marks: [
        [19, 95, 64, 36],
        [19, 132, 64, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [154, 28, 59, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 449,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [342, 7, 101, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 424,
      marks: [
        [78, 163, 181, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 212,
      height: 46,
      marks: [
        [6, 7, 88, 32],
        [97, 7, 109, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 326,
      height: 46,
      marks: [
        [5, 7, 118, 32],
        [127, 7, 193, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 194,
      height: 46,
      marks: [
        [5, 7, 109, 32],
        [119, 7, 70, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 646,
      height: 82,
      marks: [
        [5, 0, 65, 36],
        [531, 43, 109, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 830,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [657, 7, 167, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 433,
      height: 46,
      marks: [
        [5, 7, 99, 32],
        [258, 7, 170, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 57, 34],
        [15, 102, 49, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 541,
      marks: [
        [81, 57, 110, 32],
        [223, 482, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
  es: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 151,
      marks: [
        [16, 29, 13, 13],
        [16, 116, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 105,
      marks: [
        [16, 29, 13, 13],
        [12, 51, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 260,
      marks: [
        [16, 29, 13, 13],
        [12, 227, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 225,
      marks: [
        [98, 28, 115, 32],
        [12, 175, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 526,
      marks: [
        [12, 28, 201, 30],
        [92, 472, 121, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 386,
      height: 318,
      marks: [
        [111, 275, 57, 30],
        [172, 275, 103, 30],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 413,
      marks: [
        [12, 28, 201, 32],
        [153, 365, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 390,
      marks: [
        [12, 28, 201, 32],
        [12, 335, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 414,
      marks: [
        [12, 28, 201, 32],
        [163, 365, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 337,
      marks: [
        [12, 28, 201, 32],
        [90, 283, 123, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 697,
      marks: [
        [12, 28, 201, 32],
        [12, 615, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 133,
      marks: [
        [148, 28, 65, 32],
        [12, 83, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 118,
      marks: [
        [48, 28, 131, 28],
        [12, 64, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 160,
      marks: [
        [12, 28, 98, 32],
        [153, 112, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 28, 98, 32],
        [12, 227, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 230,
      marks: [
        [12, 28, 98, 32],
        [12, 177, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 192,
      marks: [
        [12, 28, 201, 30],
        [12, 140, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 601,
      marks: [
        [110, 28, 103, 32],
        [115, 547, 98, 32],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 178,
      marks: [
        [12, 28, 201, 30],
        [80, 124, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 145,
      marks: [
        [88, 29, 111, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 339,
      marks: [
        [24, 29, 178, 28],
        [24, 289, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 442,
      marks: [
        [87, 28, 126, 32],
        [12, 388, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 288,
      marks: [
        [12, 28, 201, 28],
        [16, 253, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [89, 28, 124, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 184,
      marks: [
        [12, 28, 201, 32],
        [12, 134, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 175,
      marks: [
        [25, 63, 138, 38],
        [322, 75, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 250,
      marks: [
        [12, 28, 201, 28],
        [12, 196, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 262,
      marks: [
        [12, 28, 98, 32],
        [12, 208, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 678,
      height: 187,
      marks: [
        [19, 95, 73, 36],
        [19, 132, 73, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [81, 28, 132, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 364,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [278, 7, 81, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 551,
      marks: [
        [81, 163, 186, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 187,
      height: 46,
      marks: [
        [5, 7, 75, 32],
        [85, 7, 97, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 341,
      height: 46,
      marks: [
        [6, 7, 156, 32],
        [165, 7, 171, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 243,
      height: 46,
      marks: [
        [5, 7, 142, 32],
        [151, 7, 86, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 641,
      height: 82,
      marks: [
        [5, 0, 79, 36],
        [539, 43, 97, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 663,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [501, 7, 156, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 490,
      height: 46,
      marks: [
        [5, 7, 152, 32],
        [332, 7, 153, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 64, 34],
        [15, 102, 93, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 541,
      marks: [
        [70, 57, 98, 32],
        [223, 482, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
  ru: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 150,
      marks: [
        [16, 28, 13, 13],
        [16, 115, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 105,
      marks: [
        [16, 28, 13, 13],
        [12, 51, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 259,
      marks: [
        [16, 28, 13, 13],
        [12, 227, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 226,
      marks: [
        [127, 29, 86, 32],
        [12, 176, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 545,
      marks: [
        [12, 28, 201, 30],
        [80, 491, 133, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 388,
      height: 318,
      marks: [
        [111, 275, 87, 30],
        [201, 275, 76, 30],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 432,
      marks: [
        [12, 28, 201, 32],
        [153, 384, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 408,
      marks: [
        [12, 28, 201, 32],
        [12, 354, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 433,
      marks: [
        [12, 28, 201, 32],
        [163, 384, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 356,
      marks: [
        [12, 28, 201, 32],
        [81, 302, 132, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 716,
      marks: [
        [12, 28, 201, 32],
        [12, 634, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 134,
      marks: [
        [148, 29, 65, 32],
        [12, 84, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 119,
      marks: [
        [48, 29, 131, 28],
        [12, 65, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 174,
      marks: [
        [12, 28, 98, 45],
        [153, 125, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 29, 98, 32],
        [12, 228, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 243,
      marks: [
        [12, 28, 98, 32],
        [12, 191, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 193,
      marks: [
        [12, 29, 201, 30],
        [12, 141, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 615,
      marks: [
        [103, 28, 110, 32],
        [115, 547, 98, 45],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 178,
      marks: [
        [12, 28, 201, 30],
        [80, 124, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 144,
      marks: [
        [87, 28, 112, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 339,
      marks: [
        [24, 28, 178, 28],
        [24, 288, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 442,
      marks: [
        [80, 28, 133, 32],
        [12, 388, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 288,
      marks: [
        [12, 28, 201, 28],
        [16, 253, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [80, 28, 133, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 184,
      marks: [
        [12, 28, 201, 32],
        [12, 134, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 175,
      marks: [
        [25, 63, 138, 38],
        [322, 75, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 250,
      marks: [
        [12, 28, 201, 28],
        [12, 196, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 262,
      marks: [
        [12, 28, 98, 32],
        [12, 208, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 658,
      height: 187,
      marks: [
        [19, 95, 88, 36],
        [19, 132, 88, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [95, 28, 118, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 454,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [342, 7, 107, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 551,
      marks: [
        [84, 163, 188, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 235,
      height: 46,
      marks: [
        [5, 7, 103, 32],
        [113, 7, 117, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 292,
      height: 46,
      marks: [
        [6, 7, 108, 32],
        [118, 7, 168, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 261,
      height: 46,
      marks: [
        [5, 7, 146, 32],
        [155, 7, 100, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 729,
      height: 82,
      marks: [
        [5, 0, 67, 36],
        [607, 43, 117, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 813,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [636, 7, 172, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 457,
      height: 46,
      marks: [
        [6, 7, 113, 32],
        [288, 7, 163, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 90, 34],
        [15, 102, 50, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 541,
      marks: [
        [69, 57, 116, 32],
        [223, 482, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
  ja: {
    split: {
      width: 800,
      height: 578,
      marks: [
        [0, 0, 396, 578],
        [430, 117, 345, 345],
      ],
      labels: ["3D", "2D"],
    },
    hand: {
      width: 218,
      height: 76,
      marks: [
        [46, 28, 36, 31],
        [136, 28, 36, 31],
      ],
      labels: ["Réduire", "Agrandir"],
    },
    pick: {
      width: 278,
      height: 289,
      marks: [
        [13, 28, 253, 165],
        [63, 235, 167, 32],
      ],
      labels: ["Couleur", "Code hexadécimal"],
    },
    emit: {
      width: 278,
      height: 145,
      marks: [
        [141, 28, 120, 31],
        [144, 74, 123, 48],
      ],
      labels: ["Casque", "Émission"],
    },
    pen: {
      width: 278,
      height: 177,
      marks: [
        [238, 28, 28, 28],
        [13, 126, 109, 28],
      ],
      labels: ["Ajouter un calque", "Opacité du calque"],
    },
    flat: {
      width: 226,
      height: 151,
      marks: [
        [16, 29, 13, 13],
        [16, 116, 13, 13],
      ],
      labels: ["Symétrie 3D", "Noms des zones UV"],
    },
    showSeams: {
      width: 226,
      height: 105,
      marks: [
        [16, 29, 13, 13],
        [12, 51, 201, 32],
      ],
      labels: ["Écarts aux coutures UV", "Harmoniser les coutures"],
    },
    snapOptions: {
      width: 226,
      height: 261,
      marks: [
        [16, 29, 13, 13],
        [12, 229, 201, 32],
      ],
      labels: ["Règles et guides", "Effacer les guides"],
    },
    paintTab: {
      width: 226,
      height: 229,
      marks: [
        [133, 28, 80, 32],
        [12, 179, 201, 28],
      ],
      labels: ["Forme", "Hauteur"],
    },
    brushBank: {
      width: 226,
      height: 535,
      marks: [
        [12, 28, 201, 30],
        [85, 481, 128, 32],
      ],
      labels: ["Nom de la brosse", "Pression du stylet"],
    },
    openColors: {
      width: 670,
      height: 481,
      marks: [
        [97, 55, 229, 38],
        [344, 417, 309, 34],
      ],
      labels: ["Code hexadécimal", "Appliquer la palette"],
    },
    ellipse: {
      width: 282,
      height: 298,
      marks: [
        [9, 28, 38, 38],
        [9, 238, 38, 38],
      ],
      labels: ["Ligne", "Rectangle"],
    },
    polyline: {
      width: 316,
      height: 320,
      marks: [
        [110, 275, 40, 32],
        [154, 275, 52, 32],
      ],
      labels: ["Valider", "Relier au départ"],
    },
    fill: {
      width: 226,
      height: 422,
      marks: [
        [12, 28, 201, 32],
        [153, 374, 60, 26],
      ],
      labels: ["Outil", "Tolérance"],
    },
    cloneTool: {
      width: 226,
      height: 399,
      marks: [
        [12, 28, 201, 32],
        [12, 344, 201, 32],
      ],
      labels: ["Outil", "Définir la source"],
    },
    gradientTool: {
      width: 226,
      height: 423,
      marks: [
        [12, 28, 201, 32],
        [163, 374, 50, 27],
      ],
      labels: ["Outil", "Seconde couleur"],
    },
    noiseTool: {
      width: 226,
      height: 346,
      marks: [
        [12, 28, 201, 32],
        [97, 292, 116, 32],
      ],
      labels: ["Outil", "Matière"],
    },
    patternTool: {
      width: 226,
      height: 708,
      marks: [
        [12, 28, 201, 32],
        [12, 626, 201, 60],
      ],
      labels: ["Outil", "Emblèmes de faction"],
    },
    placeItem: {
      width: 270,
      height: 519,
      marks: [
        [123, 260, 130, 38],
        [123, 343, 130, 38],
      ],
      labels: ["Largeur", "Angle"],
    },
    matrix: {
      width: 226,
      height: 135,
      marks: [
        [148, 28, 65, 32],
        [12, 85, 201, 28],
      ],
      labels: ["Matrice", "Densité"],
    },
    addStop: {
      width: 226,
      height: 118,
      marks: [
        [48, 28, 131, 28],
        [12, 64, 201, 32],
      ],
      labels: ["Position", "Ajouter une étape"],
    },
    tipEditor: {
      width: 380,
      height: 349,
      marks: [
        [139, 181, 220, 28],
        [139, 257, 220, 28],
      ],
      labels: ["Taille", "Hauteur"],
    },
    selectTab: {
      width: 226,
      height: 160,
      marks: [
        [12, 28, 98, 32],
        [153, 112, 60, 26],
      ],
      labels: ["Rectangle", "Tolérance"],
    },
    lasso: {
      width: 226,
      height: 282,
      marks: [
        [115, 28, 98, 32],
        [12, 227, 201, 32],
      ],
      labels: ["Miroir X", "Déplacer"],
    },
    areaBank: {
      width: 226,
      height: 231,
      marks: [
        [12, 28, 98, 32],
        [12, 179, 201, 30],
      ],
      labels: ["Dilater", "Nom de la sélection"],
    },
    partsLibrary: {
      width: 226,
      height: 192,
      marks: [
        [12, 28, 201, 30],
        [12, 140, 98, 32],
      ],
      labels: ["Nom du composant", "Charger"],
    },
    layersTabButton: {
      width: 226,
      height: 606,
      marks: [
        [109, 28, 104, 32],
        [115, 551, 98, 32],
      ],
      labels: ["Fusion", "Fusionner"],
    },
    organize: {
      width: 226,
      height: 178,
      marks: [
        [12, 28, 201, 30],
        [80, 124, 133, 32],
      ],
      labels: ["Filtrer par nom", "Filtrer par type"],
    },
    effects: {
      width: 226,
      height: 144,
      marks: [
        [85, 28, 114, 32],
        [31, 109, 13, 13],
      ],
      labels: ["Contour", "Ombre portée"],
    },
    addCorrection: {
      width: 226,
      height: 347,
      marks: [
        [24, 28, 178, 28],
        [24, 296, 178, 28],
      ],
      labels: ["Teinte", "Gamma"],
    },
    lockCamera: {
      width: 226,
      height: 93,
      marks: [
        [16, 29, 13, 13],
        [16, 58, 13, 13],
      ],
      labels: ["Verrouiller la caméra", "Verrouiller la pose"],
    },
    sceneTab: {
      width: 226,
      height: 452,
      marks: [
        [80, 28, 133, 32],
        [12, 398, 201, 32],
      ],
      labels: ["Éclairage", "Animation"],
    },
    interiors: {
      width: 226,
      height: 123,
      marks: [
        [12, 28, 201, 28],
        [12, 69, 201, 32],
      ],
      labels: ["Orientation", "Importer un blueprint"],
    },
    sceneBank: {
      width: 226,
      height: 118,
      marks: [
        [12, 28, 201, 30],
        [12, 64, 201, 32],
      ],
      labels: ["Nom de la scène", "Enregistrer la scène"],
    },
    lightSettings: {
      width: 226,
      height: 294,
      marks: [
        [12, 28, 201, 28],
        [16, 259, 13, 13],
      ],
      labels: ["Exposition", "Ombres dynamiques"],
    },
    rig: {
      width: 226,
      height: 372,
      marks: [
        [80, 28, 133, 32],
        [12, 318, 201, 32],
      ],
      labels: ["Articulation", "Ajouter une copie figée"],
    },
    motion: {
      width: 226,
      height: 125,
      marks: [
        [12, 28, 201, 28],
        [12, 71, 98, 32],
      ],
      labels: ["Durée (s)", "Enregistrer"],
    },
    separation: {
      width: 226,
      height: 188,
      marks: [
        [12, 28, 201, 32],
        [12, 138, 201, 28],
      ],
      labels: ["Sélectionner les UV", "Opacité 3D"],
    },
    cockpit: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    hangar: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    corridor: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    engine: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    space: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    alert: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    isanth: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    outpost: {
      width: 980,
      height: 942,
      marks: [
        [927, 85, 36, 31],
        [927, 119, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    explore: {
      width: 500,
      height: 689,
      marks: [
        [29, 502, 13, 13],
        [253, 519, 223, 34],
      ],
      labels: ["Première personne", "Avancer"],
    },
    cameraSlot: {
      width: 226,
      height: 210,
      marks: [
        [12, 28, 201, 32],
        [12, 166, 201, 32],
      ],
      labels: ["Caméra", "Rendu PNG transparent"],
    },
    toolsTab: {
      width: 226,
      height: 256,
      marks: [
        [12, 28, 201, 32],
        [12, 202, 201, 32],
      ],
      labels: ["Bibliothèque", "Vérifier le skin"],
    },
    library: {
      width: 920,
      height: 181,
      marks: [
        [25, 66, 138, 38],
        [322, 78, 13, 13],
      ],
      labels: ["Rechercher", "Favoris"],
    },
    wardrobe: {
      width: 226,
      height: 252,
      marks: [
        [12, 28, 201, 28],
        [12, 198, 201, 32],
      ],
      labels: ["Grade", "Actualiser les variantes"],
    },
    storagePanel: {
      width: 226,
      height: 264,
      marks: [
        [12, 28, 98, 32],
        [12, 210, 201, 32],
      ],
      labels: ["Versions", "Gérer le stockage"],
    },
    installOffline: {
      width: 226,
      height: 116,
      marks: [
        [12, 28, 201, 32],
        [12, 62, 201, 32],
      ],
      labels: ["Gérer le stockage", "Activer le mode hors ligne"],
    },
    auditSkin: {
      width: 432,
      height: 187,
      marks: [
        [19, 95, 84, 36],
        [19, 132, 84, 36],
      ],
      labels: ["Corps", "Casque"],
    },
    prefsTab: {
      width: 226,
      height: 150,
      marks: [
        [12, 28, 201, 32],
        [12, 96, 201, 32],
      ],
      labels: ["Plein écran", "Réinitialiser la disposition"],
    },
    shortcuts: {
      width: 226,
      height: 456,
      marks: [
        [176, 28, 37, 24],
        [12, 424, 201, 32],
      ],
      labels: ["Crayon", "Réinitialiser les touches"],
    },
    layouts: {
      width: 226,
      height: 243,
      marks: [
        [80, 28, 133, 32],
        [12, 189, 98, 32],
      ],
      labels: ["Échelle de l’interface", "Charger"],
    },
    commandButton: {
      width: 500,
      height: 713,
      marks: [
        [15, 15, 434, 38],
        [443, 138, 36, 34],
      ],
      labels: ["Rechercher une commande", "Épingler"],
    },
    editTab: {
      width: 387,
      height: 46,
      marks: [
        [5, 7, 37, 32],
        [286, 7, 96, 32],
      ],
      labels: ["Annuler", "Coller"],
    },
    home: {
      width: 620,
      height: 551,
      marks: [
        [109, 163, 123, 32],
        [313, 195, 291, 34],
      ],
      labels: ["Modèle de départ", "Versions"],
    },
    open: {
      width: 154,
      height: 46,
      marks: [
        [5, 7, 70, 32],
        [79, 7, 70, 32],
      ],
      labels: ["Ouvrir", "Enregistrer"],
    },
    game: {
      width: 335,
      height: 46,
      marks: [
        [5, 7, 161, 32],
        [170, 7, 159, 32],
      ],
      labels: ["Export pour le jeu", "Exporter"],
    },
    newTab: {
      width: 193,
      height: 46,
      marks: [
        [5, 7, 109, 32],
        [118, 7, 70, 32],
      ],
      labels: ["Nouvel onglet", "Nouveau"],
    },
    fileTab: {
      width: 564,
      height: 82,
      marks: [
        [5, 0, 83, 36],
        [489, 43, 70, 32],
      ],
      labels: ["Fichier", "Enregistrer"],
    },
    viewTab: {
      width: 662,
      height: 46,
      marks: [
        [5, 7, 62, 32],
        [499, 7, 158, 32],
      ],
      labels: ["3D", "Tracé UV sur la texture"],
    },
    magnifier: {
      width: 401,
      height: 46,
      marks: [
        [5, 7, 106, 32],
        [230, 7, 166, 32],
      ],
      labels: ["Loupe", "Détacher la vue 3D"],
    },
    reset: {
      width: 128,
      height: 115,
      marks: [
        [46, 28, 36, 31],
        [46, 62, 36, 31],
      ],
      labels: ["Éclairage de nuit", "Recentrer"],
    },
    tutorial: {
      width: 621,
      height: 148,
      marks: [
        [15, 68, 70, 34],
        [15, 102, 44, 34],
      ],
      labels: ["Peinture", "Éclairage"],
    },
    support: {
      width: 440,
      height: 519,
      marks: [
        [61, 57, 110, 32],
        [223, 460, 193, 34],
      ],
      labels: ["Sujet", "Enregistrer"],
    },
  },
};
