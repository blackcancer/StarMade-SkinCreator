# Acceptance tests for 40 improvements · SkinCreator 0.5.1

Tests ran on December 13, 2026. `npm test` runs Chromium scenarios and canvas pixel checks. The [per-file report](coverage.json) complements functional assertions. Rendering tests use SwiftShader. Script names refer to [test/](../test/).

## Additional checks in 0.5.1

The 0.5.0 assessment overstated coverage of items 10, 33 and 39. Generic noise, six patterns and swapping panels covered only part of those use cases. The following checks distinguish the features added since then.

- **Polyline** — details.js checks preview without project changes, removal of the last vertex, confirmation with Enter and double-click, closing a path, cancellation, single-step undo, rejection on locked layers and drawing on a mask.
- **3D view** — visual.js and live.js verify removal of the dotted character background. Version 0.5.2 also removes the floor grid that caused WebKit artifacts. The rings and the atlas precision grid remain visible.
- **Shortcuts** — live.js selects polyline with P and ellipse with O, then draws both before downloading the skin.

## Painting

| No. | Feature | Check performed |
|---:|---|---|
| 1 | Left-right symmetry | model.js paints the torso on an empty layer. The opaque area exceeds the 16 pixels of a 4 px square tip. |
| 2 | Brush tips | advanced.js checks the center and corners of a round tip, then a custom stroke. raster.js checks the fine 2 px tip. |
| 3 | Seams | raster.js simulates two triangles joined in 3D. Only pixels 2–8 and 24–27 on the sample line receive paint. |
| 4 | Fill tolerance | advanced.js fills two similar colors. raster.js checks that a separate island remains intact. |
| 5 | Global replacement | raster.js compares the same island at tolerances 0 and 1. advanced.js checks the resulting color in a distant area. |
| 6 | Gradients | advanced.js compares endpoints of linear and radial strokes. |
| 7 | Lighten, darken and desaturate | advanced.js samples color before and after each tool. |
| 8 | Clone stamp | advanced.js checks the missing-source warning, both sampling modes and the destination color. |
| 9 | Circle, ellipse and polygon | advanced.js draws each shape, checks the layer change and undoes the stroke. details.js checks all four extremes of an 80 × 40 pixel ellipse and its untouched center. |
| 10 | Noise and materials | advanced.js checks grain over 5 × 5 pixels. details.js paints on an empty layer and verifies that brushed metal and fabric produce distinct, nonuniform textures. |

## Model and scene

| No. | Feature | Check performed |
|---:|---|---|
| 11 | Per-part visibility | model.js compares renders with and without the head. |
| 12 | Isolation | model.js activates each of seven parts individually. The arm.png screenshot from visual.js shows an isolated arm. |
| 13 | Fixed views | model.js checks six distinct camera transforms. |
| 14 | Cube | model.js clicks the front face. The cube follows all six view transforms. |
| 15 | Zoom to pointer | model.js measures less than two screen pixels of drift for an off-center atlas point after zooming. OrbitControls uses zoomToCursor in 3D. |
| 16 | Animations | model.js selects walking, pauses and leaves the arms-out pose. visual.js captures a running pose. |
| 17 | Automatic rotation | model.js starts and stops rotation. Selecting a fixed view restores a stationary camera. |
| 18 | Lighting | model.js cycles through Dusk, Studio and Polar. browser.js activates night mode. |

## Layers and selections

| No. | Feature | Check performed |
|---:|---|---|
| 19 | Layer and alpha locks | advanced.js attempts to paint and cut on a locked layer. raster.js checks alpha after erasing. |
| 20 | Drag and drop | advanced.js compares the entire stack after moving the first item to the bottom. Internal drops keep the import area closed. |
| 21 | Multi-layer merge | advanced.js attempts a locked merge, unlocks, merges two items, checks stack size and undoes. |
| 22 | Groups | advanced.js groups, hides, shows and ungroups. raster.js checks pixels beneath a hidden group. |
| 23 | Blend modes | raster.js measures channels for multiply, add, overlay, screen and normal within one unit. |
| 24 | Rectangle, lasso and wand | advanced.js checks each selection and pointer movement outside the texture. |
| 25 | Clipboard and duplication | advanced.js compares a pixel after cutting and pasting, then duplicates the selection onto a layer. |
| 26 | Transforms | raster.js tracks a blue pixel through two reflections, then a 6 × 2 rectangle rotated to 2 × 6, scaled to 4 × 12 and offset by 2 and 3 pixels. |
| 27 | Masks | advanced.js creates, duplicates, paints and removes masks. raster.js compares pixels inside and outside the mask and reloads the project. |

## Textures and archive

| No. | Feature | Check performed |
|---:|---|---|
| 28 | UV area names | visual.js switches between body and helmet in six languages. All six body markers were read in annotated.png. |
| 29 | Unused pixels | visual.js shows darkened gaps between islands. browser.js checks the English label across multiple HTML lines. |
| 30 | UV protection | model.js clicks an unused texture corner and verifies that the painted pixel count stays constant. |
| 31 | Emission generation | advanced.js checks layer creation from both channels. browser.js tests the 32-layer limit. |
| 32 | Dual painting | advanced.js paints from the diffuse channel and compares the emissive PNG before and after the stroke. live.js uses dual mode on the model and atlas. |
| 33 | Patterns and emblems | advanced.js applies six patterns. details.js selects three emblems from the gallery and checks both selection and layer changes. visual.js produces motifs.png. |
| 34 | Validation | raster.js rejects an incorrect size and nonstandard name in game mode. browser.js checks extra files, standard mode and an invalid export. |

## Workspace

| No. | Feature | Check performed |
|---:|---|---|
| 35 | Library | workspace.js adds, restores and removes a named project. Tests include transaction cancellation, deletion failure and a corrupt version. visual.js captures the thumbnail. |
| 36 | Automatic versions | workspace.js inserts 32 versions, triggers a save and checks retention of 30 entries, removal of the oldest and restoration. |
| 37 | History | workspace.js returns to an earlier thumbnail and checks names after two consecutive redos. browser.js makes over 40 changes. |
| 38 | Before / after | workspace.js chooses another step and checks the clipping boundary at 30%. |
| 39 | Panels | workspace.js measures both widths, swaps, hides, restores and toggles full screen. details.js moves and docks each panel. visual.js compares floating panel position and size before and after reload. |
| 40 | Shortcuts | workspace.js tries a duplicate, activates the pencil with Q, checks the custom recenter key in F1 and resets. visual.js verifies persistence. |

`npm run test:visual` rebuilds the site and visits five tabs in six languages at widths of 1,024 and 390 px. Local screenshots go to `.tmp`. The [general and native acceptance report](recette.md) describes the test conditions and limits.
