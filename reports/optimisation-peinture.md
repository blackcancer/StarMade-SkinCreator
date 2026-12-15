# Peinture et aperçu 3D — 15 décembre 2026

Comparaison locale avec le commit `9d02755` de SkinCreator. Les deux versions utilisent Node.js 24.24.0, Chromium 153.0.8010.12, StarMade-Decoder 2.5.2, StarMade-3D 1.4.2 et les ressources de StarMade 0.305.11. Les [mesures détaillées](paint-performance.json) distinguent le travail sur les pixels, le survol du modèle et la cadence d’animation. Aucun facteur global de 1 000 n’est établi.

## Opérations sur une texture de 256 × 256 pixels

Chaque ligne donne la médiane de neuf mesures après deux passages de chauffe. Le test alterne l’ordre des versions dans la même page, lit l’image après chaque opération et vérifie que tous les octets RGBA sont identiques. Les durées incluent cette lecture et excluent la comparaison. Les opérations portent sur les données du pinceau et du masque. Le rendu de la scène, l’historique et l’enregistrement sont mesurés séparément ou hors périmètre.

| Opération | Avant | Après | Accélération |
| --- | ---: | ---: | ---: |
| Masque de remplissage contigu sur toute la texture | 51,6 ms | 3,6 ms | 14,33× |
| Masque de remplacement global, tolérance 255 | 54,5 ms | 2,8 ms | 19,46× |
| Dilatation du masque, rayon de 32 pixels | 74,1 ms | 5,9 ms | 12,56× |
| Palette de 256 entrées sur 64 couleurs sources | 162,3 ms | 4,3 ms | 37,74× |
| Trait de 80 points sous sélection dans un seul événement | 355,3 ms | 7,9 ms | 44,97× |

Le pinceau conserve tous les points intermédiaires et compose une seule fois le résultat de chaque événement. Les gains sont donc plus faibles pour un geste court. La correction de couleur réutilise le résultat par couleur source pendant une passe et applique ensuite le masque et l’opacité propres à chaque pixel. Une photo comportant des milliers de couleurs distinctes profite moins de cette réutilisation.

## Survol du pinceau en 3D

Même vue de face, caméra fixe, fenêtre de 1 280 × 800 et canevas de 720 × 642 en rendu logiciel SwiftShader. Chaque scène utilise un premier parcours de chauffe puis cinq parcours alternés de neuf points dans chaque version. Le test vérifie les coordonnées UV et les couleurs lues, puis mesure la médiane des 45 événements par version, en attendant le résultat WebGL avec une lecture de pixel.

| Scène | Avant | Après | Accélération |
| --- | ---: | ---: | ---: |
| Studio | 26,5 ms | 24,4 ms | 1,09× |
| Soute de l’Isanth | 194,9 ms | 55,3 ms | 3,52× |
| Salle du Trade Outpost | 177,6 ms | 63,1 ms | 2,81× |

Les calculs de sommets sont partagés tant que la pose reste inchangée. À caméra fixe, les déplacements du pinceau réutilisent l’éclairage du décor. Le test de régression vérifie le déplacement du pinceau, le renouvellement du cache après une modification de lumière et l’écart avec un rendu complet. La rotation et les ombres dynamiques conservent le rendu complet.

## Animation et seuil de 60 images/s

**Seuil non atteint sur SwiftShader.** Le test standard a rendu le code 1 pour chaque version. Voici les neuf résultats des passages successifs en images par seconde. La charge moyenne sur une minute était de 2,32 au démarrage de la référence et de 9,51 au démarrage de la version modifiée, pour huit processeurs logiques. Ces mesures décrivent les séances réalisées sur le serveur et ne suffisent pas à attribuer un gain ou une perte au code.

| Scène | 100 % avant → après | 50 % avant → après | 33 % avant → après |
| --- | ---: | ---: | ---: |
| Studio | 40,85 → 24,90 | 49,13 → 59,91 | 58,21 → 59,70 |
| Isanth | 18,75 → 10,77 | 25,73 → 46,12 | 31,43 → 59,50 |
| Trade Outpost | 19,01 → 23,65 | 30,35 → 51,61 | 34,34 → 58,60 |

Pour limiter l’effet de la charge, un second essai à 100 % alterne les deux versions sur quatre passages par scène, avec une seconde de chauffe et quatre secondes de mesure par passage. Les médianes passent de 24,71 à 27,85 images/s dans le studio, de 12,24 à 13,19 dans l’Isanth et de 21,10 à 22,16 dans le Trade Outpost. Le seuil de 60 images/s reste inchangé.

## Contrôles fonctionnels

La suite `npm test` réussit avec le [seuil bloquant par fichier](coverage-peinture.json) sur les 49 modules. Les 5 048 lignes et 1 981 branches sont couvertes. Le contrôle `node test/check-witness.js` vérifie les repères de Signal-12 de face, de dos et sans casque. Le fichier exporté est identique à l’exemple de référence. Les quatre textures sont restituées à l’octet près par les classes de StarMade 0.305.11. Aucun GPU physique ni second client ne sont intervenus.

## Reproduire les mesures

Avec les [prérequis du dépôt](../README.md#environnement), depuis sa racine dans un shell Bash, conserver le même navigateur et exécuter les essais graphiques successivement. Le comparatif nécessite la présence de la révision de référence dans l’historique Git.

```bash
mkdir -p .tmp
ref=$(mktemp -d "$PWD/.tmp/reference.XXXXXXXX")
git archive 9d02755 src public test packaging build.js package.json blueprints.js locations.js buffer.js | tar -xf - -C "$ref"
ln -s "$PWD/node_modules" "$ref/node_modules"
(cd "$ref" && npm run build)
npm run build
node test/bench-paint.js 9d02755
node test/bench-hover.js "$ref/dist"
node test/bench-animation.js "$ref/dist"
(cd "$ref" && node test/performance.js)
node test/performance.js
```

Les résultats de peinture et de survol sont dans `.tmp/bench-paint.json` et `.tmp/bench-hover.json`. Les essais alternés sont enregistrés dans `.tmp/bench-animation.json`. Chaque version écrit sa cadence dans son propre `.tmp/performance.json`. Le script de cadence rend le code 1 si une configuration passe sous 60 images/s.
