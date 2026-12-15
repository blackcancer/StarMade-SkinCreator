# Tracking 54 improvements

The repository baseline was commit 55f3702. The last column lists the 0.8.0 functional scenarios in `test/`. The [acceptance report](recette.md) covers language checks and tests across three browser engines.

| No. | Feature | Test coverage |
|---|---|---|
| 1 | 3D brush tip preview | Chromium · mapping |
| 2 | Mirrored stroke preview | Chromium · mapping |
| 3 | Stroke stabilization | Chromium · gestures and raster |
| 4 | Shift constraints | Chromium · gestures and raster |
| 5 | Draw from the center with Alt | Chromium · gestures and raster |
| 6 | Brush presets | Chromium · brushes |
| 7 | PNG stamps | Chromium · brushes |
| 8 | Text | Chromium · brushes |
| 9 | Bézier curves | Chromium · gestures and raster |
| 10 | Pen pressure | Chromium · gestures and raster |
| 11 | Color history | Chromium · colors and raster |
| 12 | Named palettes and palette exchange | Chromium · colors and raster |
| 13 | Palette extraction | Chromium · colors and raster |
| 14 | RGB, HSV, HSL | Chromium · colors and raster |
| 15 | Color harmonies | Chromium · colors and raster |
| 16 | Corrections and gamma | Chromium · colors and raster |
| 17 | Global palette replacement | Chromium · colors and raster |
| 18 | Shades | Chromium · colors and raster |
| 19 | Double-click to frame a limb | Chromium · mapping |
| 20 | Two-way UV and model tracking | Chromium · mapping |
| 21 | Anatomical selection | Chromium · mapping |
| 22 | Exploded view | Chromium · mapping |
| 23 | Model transparency | Chromium · mapping |
| 24 | Saved camera views | Chromium · studio |
| 25 | Timeline and frame stepping | Chromium · studio |
| 26 | Lighting environments | Chromium · model, interiors and live |
| 27 | Turntable presentation | Chromium · studio |
| 28 | HD renders with transparent backgrounds | Chromium · studio |
| 29 | Nested layer folders | Chromium · folders |
| 30 | Adjustment layers | Chromium · colors and raster |
| 31 | Transform handles | Chromium · regions |
| 32 | Add to and subtract from selections | Chromium · regions |
| 33 | Invert selection | Chromium · regions |
| 34 | Dilation and erosion | Chromium · regions |
| 35 | Inner and outer outlines | Chromium · regions |
| 36 | Named selections | Chromium · regions |
| 37 | Layer isolation | Chromium · regions |
| 38 | Ctrl+K command palette | Chromium · commands |
| 39 | Customizable radial menu | Chromium · commands |
| 40 | Pinned commands | Chromium · commands |
| 41 | Workspaces | Chromium · commands |
| 42 | Focus mode with Tab | Chromium · commands |
| 43 | Temporary tools with E and Space | Chromium · gestures |
| 44 | Context menus | Chromium · commands |
| 45 | 80% to 150% scaling | Chromium · commands |
| 46 | Detailed pointer and selection status | Chromium · regions |
| 47 | Home and recovery | Chromium · documents and browser |
| 48 | Project tabs | Chromium · documents and browser |
| 49 | Compare two skins in 2D and 3D | Chromium · documents and browser |
| 50 | Component library | Chromium · documents and browser |
| 51 | Direct save | Chromium · documents and browser |
| 52 | Conflicts between tabs | Chromium · documents and browser |
| 53 | Batch variant export | Chromium · documents and browser |
| 54 | UV, alpha and emission diagnostics | Chromium · documents and browser |

Pressure tests simulate pen events. Tests also simulate the file picker and direct write stream. The browser tests exercise fallback downloads and concurrent writes across windows.
