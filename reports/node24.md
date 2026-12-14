# Migration vers Node.js 24 — 15 décembre 2026

Contrôles locaux sous Linux avec Node.js 24.24.0, npm 11.21.3 et les ressources de StarMade 0.305.11 (build 20261012_094029). La validation GitHub conserve son jeu de données de référence 0.304.7.

- Les deux SDK ont été reconstruits à partir des révisions de la CI, StarMade-Decoder 2.5.2 (`b1b8500`) et StarMade-3D 1.4.2 (`f160eda`). Après installation propre, les 437 fichiers produits par `npm run build` sont identiques à ceux obtenus avec les SDK locaux, où Decoder dispose aussi du module natif LZ4.
- `npm run pack:release` a généré les deux archives avec `engines.node` à `>=24.0.0`. Pour chacune, `packaging/consume.sh` a vérifié la somme SHA-256, l’installation, la génération du site, la peinture hors ligne, l’aide, l’export et le ZIP. Les deux audits npm des dépendances de production ont signalé zéro vulnérabilité.
- `node test/check-witness.js` a vérifié les repères de Signal-12 de face, de dos et sans casque, puis les quatre textures OpenGL avec le JDK graphique 24 et les classes du jeu. Après réexport, les quatre PNG sont identiques octet par octet. Ce contrôle ne couvre pas une session multijoueur.
- Actionlint a validé les deux workflows localement.
- `npm test` a réussi sous Chromium avec le seuil bloquant de 100 % par fichier sur les 49 modules de `src/`. Le [rapport par fichier](coverage.json) concorde avec le nouveau relevé pour chaque métrique (4 990 lignes, 1 960 branches, 1 050 fonctions et 5 622 instructions).
