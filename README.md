# StarMade SkinCreator

[Éditeur en ligne](https://initsysrev.net:8007/) · Interface française. Le navigateur traite les fichiers et les pixels localement. Le serveur fournit les fichiers statiques de l’application et les ressources du personnage.

## Dessiner

- Choisir **3D**, **Mixte** ou **2D**. Clic gauche pour dessiner. Clic droit pour tourner le modèle ou déplacer la texture. Maj + clic droit déplace la caméra. Molette pour zoomer, R pour recentrer, H pour naviguer au toucher.
- B crayon, E gomme, I pipette, G remplissage contigu du calque actif, L ligne, U rectangle. Les formes sont tracées dans la vue 2D. Le zoom fait apparaître la grille de pixels. Le tracé UV montre les triangles du modèle.
- En 3D, le contact avec le casque ou le corps sélectionne la texture correspondante et conserve le canal diffus ou émissif. Certaines surfaces partagent les mêmes pixels. Masquer le casque pour peindre le visage. La pose bras écartés facilite l’accès aux flancs.
- Ctrl + Z et Ctrl + Y annulent et rétablissent les modifications. L’historique en mémoire conserve jusqu’à 40 étapes, dans la limite de 48 millions de caractères environ.
- **Ouvrir** accepte une archive .smskin, un projet .skinproj ou un PNG comme nouveau calque. Les tailles prises en charge sont 256 × 256 pour le corps et 128 × 128 pour le casque. Limite de 32 calques par texture et 24 Mio par fichier ouvert. Le décodeur applique ses propres limites aux archives.
- **Projet** ou Ctrl + S télécharge le document avec ses calques. Un seul brouillon est enregistré dans le stockage local du navigateur par origine, sous réserve de quota. Deux onglets partagent ce brouillon. La palette personnalisée et l’historique restent temporaires.
- **Exporter** fusionne les calques visibles des quatre textures en .smskin et conserve les entrées annexes de l’archive importée. **PNG** télécharge la texture active. Aucun envoi vers un serveur de jeu.

## Environnement

Node 20.20.2, npm 10, Chromium Playwright, WebGL pour le modèle. Le mode 2D reste accessible sans WebGL. Le build utilise les dépôts voisins THREE.OgreMaxLoader 2.0.0-alpha.9 (5f538b6) et StarMade-Decoder 2.5.0 (969aff6, dist compilé). Le chemin STARMADE_CHARACTER pointe par défaut sur /srv/StarMade/data/models/character. Ressources vérifiées sur StarMade 0.304.7, build 20260628_193755. Elles restent hors Git. Logo adapté de la famille de cubes StarMade-Admin et palette issue de web/style.css. Licences des dépendances intégrées dans dist/notices.txt.

```sh
npm ci --legacy-peer-deps --ignore-scripts
npx playwright install chromium
npm test
npm run build
```

npm start sert une prévisualisation HTTP locale sur le port 8007 si celui-ci est libre. Sur l’hôte de production, utiliser npm run test:live. Les tests instrumentés utilisent leur propre port local et ne dépendent pas du service public.

## Service HTTPS

L’unité dédiée deploy/starmade-skincreator.service utilise /etc/starmade-skincreator.conf, issu de deploy/skincreator.conf. Sa racine /var/www/starmade-skincreator contient uniquement les fichiers du build. Le certificat existant starmade-3d-preview couvre initsysrev.net. Recharger l’unité SkinCreator après renouvellement du certificat. Ne pas lancer le serveur Vite sur ce port en parallèle.

La recette Playwright instrumente chaque fichier applicatif de src avec Istanbul et produit coverage/index.html et coverage/coverage-summary.json. Le seuil bloquant est de 100 % par fichier pour lignes, branches, fonctions et instructions. Le build, les tests et les dépendances externes ont un périmètre distinct. La recette HTTPS contrôle le bundle de production avec un profil Chromium vierge. Elle ne lance pas le client StarMade.
