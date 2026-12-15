# StarMade SkinCreator

[Open the editor](https://initsysrev.net:8007/) · Available in six languages. Your browser processes files and pixels locally. The server delivers the static application files and character assets.

[![GitHub Actions](https://github.com/blackcancer/StarMade-SkinCreator/actions/workflows/validate.yml/badge.svg)](https://github.com/blackcancer/StarMade-SkinCreator/actions/workflows/validate.yml) · [Release](https://github.com/blackcancer/StarMade-SkinCreator/releases/tag/v1.0.1) · [GitHub Packages](https://github.com/blackcancer/StarMade-SkinCreator/pkgs/npm/starmade-skincreator)

## Quick local setup

You need Node.js 24 or later and a StarMade installation with the original blueprints. Run these commands outside the repository. Replace the first path with your installation directory and choose a new output directory.

```sh
npx --yes --package=https://github.com/blackcancer/StarMade-SkinCreator/releases/download/v1.0.1/starmade-skincreator-1.0.1.tgz starmade-skincreator "/path/to/StarMade" skincreator-site
npx --yes http-server -a 127.0.0.1 -p 8007 -c-1 skincreator-site
```

Open the [local editor](http://127.0.0.1:8007/). The first command reads game files without modifying your installation and builds a static site for local use. To switch installations, generate the site in another directory.

The GitHub Packages name is `@blackcancer/starmade-skincreator`. After [configuring npm for GitHub Packages](https://docs.github.com/packages/working-with-a-github-packages-registry/working-with-the-npm-registry), run `npm exec --package=@blackcancer/starmade-skincreator@1.0.1 -- starmade-skincreator "/path/to/StarMade" skincreator-site`. Both packages provide the same command. You can also install a downloaded release archive with `npm install ./starmade-skincreator-1.0.1.tgz`.

SkinCreator is an independent community project. InitSysRev code uses the [MIT license](LICENSE). StarMade and its assets belong to their respective owners. The packages exclude the game, meshes, textures and blueprints. Third-party components retain their own licenses, listed in `notices.txt`. See the [StarMade terms](https://star-made.org/terms/).

## Version 1.0.1

This release uses Node.js 24, StarMade-Decoder 2.5.2 and StarMade-3D 1.4.2. The five painting operations tested ran 12.56 to 44.97 times faster. With a fixed camera, 3D hover speed improved by a factor of 1.09 to 3.52 depending on the scene. Software rendering on the test server still falls short of 60 fps. See the [performance report](reports/optimisation-peinture.md) for test conditions and limitations.

## Version 1.0.0

The [release report](reports/validation-1.0.md) covers the checks and their limits. If you work offline, reconnect and let the update load. Close all editor tabs and reopen the editor to activate the new version. Back up your work as `.skinproj` files before clearing browser data.

In **Exploded view**, editable patterns, shapes, text and stamps follow the limbs during projection. To decorate a sleeve, isolate the arm, adjust the separation and place the object on the visible surface in 3D. Existing objects keep their texture coordinates.

Projects saved in Firefox now retain layers, masks and selections after a browser restart. Older files remain readable. The fix affects internal project and history images. The StarMade skin format is unchanged.

Under **Character**, type a percentage next to the brightness slider. Set it to 0 to isolate emissive pixels. **Lighting controls** also accepts numeric values for exposure, emission intensity, glow and falloff. Scene settings leave exported textures intact.

During fixed-camera playback, SkinCreator reuses the environment lighting and lights the character in real time. Changing the view, resolution or lighting refreshes the environment. Automatic rotation and dynamic shadows still trigger a full render every frame.

- **Help → Getting started** offers two five-step tutorials. Painting covers the flat texture, pencil, shapes and emission. Lighting takes you through the Isanth cargo hold and station room before adjusting the lights and camera. Tutorials use the active project. Open a new tab from File first if you want to experiment separately.
- Each step includes an annotated screenshot. Click **Try it**, use the tool and click **Next**. Click the step name to reopen its instructions or the cross to exit.
- **Character → Playback resolution** adjusts preview resolution during playback and rotation. The default of 100% preserves quality. Try 50% if playback stutters. Paused views and WebM video use full resolution. Texture dimensions stay the same.
- In **Help → Technical report**, choose a topic, review the details and download a JSON file. When reporting an issue, include your browser, device, steps, expected result and actual result. Attach the report if you wish. Nothing is sent automatically. The file has a fixed name and excludes paths, project names, images, user IDs, network addresses and library contents.
- A Web Worker compresses open tabs into a ZIP, even offline. If the browser blocks worker creation, compression runs on the main thread.

The [validation report](reports/validation-1.0.md) describes in-game tests, observed brightness differences, performance and remaining gaps.

## Drawing

- Choose **3D**, **Split** or **2D**. Left-click to draw. Right-drag to rotate the model or move the texture. Shift + right-drag pans the camera. Use the wheel to zoom, R to recenter and H for touch navigation.
- Press B for pencil, E for eraser, I for eyedropper, G for contiguous fill on the active layer, L for line or U for rectangle. Draw shapes in 2D. Zoom in to see the pixel grid. The UV overlay shows the model triangles.
- In 3D, touching the helmet or body selects its texture while keeping the diffuse or emissive channel. Some surfaces share pixels. Hide the helmet to paint the face. Spread the arms to reach the sides.
- Ctrl + Z undoes changes and Ctrl + Y redoes them. Each project keeps up to 40 history steps within a budget of roughly 48 million characters.
- **File → Open** accepts a `.smskin` archive, a `.skinproj` project or a PNG as a new layer. Body textures are 256 × 256 and helmet textures are 128 × 128. Limits are 32 layers per texture and 24 MiB per input file. The decoder applies additional archive limits.
- **File → Save** or Ctrl + S downloads the layered document. IndexedDB stores editor tabs, the active project and their histories, subject to quota. Wait for the session indicator to confirm the write before closing. Local storage also holds the active project's latest draft as a fallback. Browser windows share these data. A conflict prompt lets you keep your version or recover both. Download projects regularly for independent backups.
- **File → Export** merges the visible layers of all four textures into a `.smskin` and preserves extra entries from the imported archive. **PNG** downloads the active texture. Nothing is sent to a game server.

## Collections and offline work · 0.9.9

- In **Tools → Library**, open a card's organization settings to add tags, choose a folder or mark a favorite. JSON export includes pinned projects and saved palettes, brushes and components. Import adds projects and renames duplicate presets. Histories and scenes stay local.
- **Tools → Manage storage** estimates site storage use. Download the projects you want to keep before selecting entries and confirming deletion. The editor keeps a copy of the pre-v2 local draft here before replacing it.
- In **Tools → Uniforms and variants**, set colors, stripes and opacity, then apply the uniform to a body layer. Create a variant and add details on extra layers. Return to the master to propagate changes to open variants. The editor skips variants with modified inherited layers or those that would exceed 32 layers on a texture. You can undo propagation in each variant.
- Import an NPCCreator `npc-project` v1 JSON file and select a character to create a variant. Batch export adds `npc-skins.json` to the ZIP to map IDs to `.smskin` files. The original NPC project stays intact. The PNG contact sheet shows open tabs as model views or body textures in 2D mode.
- On HTTPS or localhost, choose **Tools → Enable offline mode**. Wait for confirmation before disconnecting. If installation fails, free up space or check your connection and retry. The browser caches editor assets and guide illustrations. Return to the same address in the same profile. App installation depends on browser support. Clearing site data removes local saves and the cache.

## Setting up a scene · 0.9.5

1. Under **Character → Lighting**, choose the Isanth cargo hold, Trade Outpost, one of six scenes built from game blocks or studio lighting. Use **Lighting controls** to compare two renders of one pose. Adjust exposure and skin emission. In environments, adjust glow, light falloff and dynamic shadows from the nearest lamp.
2. In **Environment and placement**, open a `.sment` or `.smd3` file up to 24 MiB. The browser decodes the main structure's regions, skipping attached entities and unknown block types. Limits are 2,097,152 decoded positions and 120,000 retained blocks. Imported blueprints use reduced textures and a 17 × 7 × 19 block section around the character.
3. Pick one of the first 100 suggestions or enter the floor's X, Y and Z coordinates. You need an opaque cube with two empty cells above it. Covered areas near lamps rank first. **Orientation** rotates the environment around the model.
4. **Free camera** opens an independent view. Drag to rotate, use arrow keys to move and Page Up or Page Down to change height. **First person** moves the camera to head height. The camera can pass through walls. Esc restores the painting view.
5. Use **Idle**, **Walk** and **Run** to switch animations. **Pose and characters** lets you rotate joints on three axes and freeze up to six copies of the pose and skin. Set their offsets in centimeters. Resuming playback clears manual rotations on the active character.
6. **Saved scenes** stores the environment, any imported blueprint, lighting, camera, pose and copies in IndexedDB. Loading a scene applies it to the active skin and respects locks. The `.skinproj` stores the artwork separately. Back it up before clearing browser data.
7. To export motion, start playback or rotation, open **WebM video** and choose 1 to 30 seconds. Recording uses the view's resolution and requires browser support for WebM.

## Graphics editing · 0.9.0

- In **Painting**, open **Brush editor** to preview size, hardness and height on a sample stroke. Choose materials or wear marks in **Noise**. **Dithering** distributes the two colors using the selected matrix and density.
- For a linear or radial gradient, click **Add color stop**. Choose a color, drag the slider and use × to remove the stop.
- Select text, a filled shape, a pattern or a PNG stamp. Enable **Place object** and click the texture or character. Move, resize and rotate the artwork in the panel before confirming. In 3D, frame the target first. Projection uses the visible surface of the texture you touch. Faces that share pixels still share the result.
- Each object occupies one layer. Use **Layers → Edit object** to resume editing after reopening a project. **Rasterize** removes object settings and lets you paint directly on the layer. Keep a `.skinproj` copy to retain editable objects.
- **UV seam differences** highlights color mismatches between neighboring edges in pink. Deliberate contrasts may also appear. Select the joins you want before clicking **Blend seams**.
- **Layer effects** adds inner or outer outlines, glow, shadow, highlights and color while preserving the source. **Clip to layer below** uses the silhouette of the first paint layer beneath the clipping chain.
- In **Organize layers**, filter by name, color tag, type or visibility. Check paint layers to link them to the active layer and transform the selected area together. A **Reference layer** stays on the atlas and is excluded from 3D rendering and texture exports.

## Workspace and advanced tools

- **File**, **Edit** and **View** group document, clipboard and camera commands. **Painting**, **Selection**, **Layers** and **Character** also open the corresponding settings panel. **Tools** includes the library, history and skin validation. **Settings** and **Help** complete the menu bar.
- Use Left and Right on a menu to switch sections. The right chevron collapses the ribbon. Click a menu to reopen it. Undo and Redo remain available in every section.
- Drawing tools stay on the left. **Painting** provides effects, patterns and gradients. Secondary color, intensity and tolerance controls follow the selected tool. The wand and fill share a tolerance.
- Type values directly for tip size, brush opacity and layer opacity. Enter confirms and Esc restores the previous value. Arrow keys adjust a focused slider.
- On desktop, use the right chevrons to collapse color, texture or layers. On small screens, **Color**, **Texture**, **Layers** and **Tools** stay below the view. Choose a tab at the top to open its controls at the bottom.

In **Settings**, swap panels, enter full screen or customize the eleven tool keys and the recenter shortcut. On desktop, drag a panel's inner edge to resize it. Drag the dotted handle at the top to detach and move it. The arrow docks it again. The browser remembers panel positions and widths. Small screens keep panels docked.

Press **Ctrl + K** to search for a command. Use the star to pin it or the numbered list to assign it to the radial menu opened with **Q**. From the tools, **Tab** toggles the panels. Right-click a layer row or the texture for local actions. In **Settings**, save a named layout and adjust the scale from 80% to 150%.

### Precision and layout

- In **Settings → Workspaces**, choose a layout for 3D painting, pixel art, layers or presentation. Drag a tool along the vertical toolbar to reorder it. Resetting the layout also restores tool order.
- On desktop, drag a panel handle to the left or right to dock it. The center target groups both panels. Switch between tools and layers in the group bar. Drop outside a target to leave the panel floating.
- In **Split**, move the divider with the mouse, touch or arrow keys. Press Enter or double-click to restore equal halves. Small screens stack the views vertically.
- Under **View**, choose 2× to 32× magnification. **UV tracking** centers the active texture on the model area under the pointer in Split view. **Detach 3D view** opens a synchronized window you can move to another display. Allow pop-ups in the browser. Under **Character**, lock framing and pose independently.
- In **Painting**, enable **Rulers and guides**. Drag along a ruler to add or move a guide. Drag outside the texture to remove it. Guides are temporary and specific to each texture. Open **Snapping** to set grid spacing or snap to guides, the center and UV edges. When no other command uses the keyboard, arrow keys move the selection and its contents by one pixel.
- The status bar shows magnification and estimated memory in MiB for layers, masks and histories across open documents. Browser and GPU allocations are outside this estimate.

### Drawing shapes in 2D and Split view

- **Polyline (P)** — Click to place each vertex. The next segment follows the pointer. Backspace removes the last point. Press Enter, click the confirm button or double-click to finish. **Close path** connects three or more vertices back to the start. Esc cancels the path. Finish before switching tools or views. One undo removes the entire path.
- **Ellipse (O)** — Drag between opposite corners of the bounding rectangle. **Circle (C)** and **Polygon (Y)** also have buttons on the vertical toolbar.
- Selecting one of these tools in 3D opens Split view. Draw on the texture to see the shape on the model. The 3D view keeps its ground marker. The dotted background has been removed.
- Hold **Shift** to constrain the shape or **Alt** to draw from the center. For a Bézier curve, place the start, two control points and the end.

### Painting

- Hold **E** to erase temporarily or **Space** to pan. Adjust stroke stabilization and how pen pressure affects size and opacity. Save brushes, import a PNG stamp or compose text to place on the character.
- Open **Palettes** to see recent colors, enter RGB, HSV or HSL values, build harmonies, extract skin colors or exchange JSON palettes. Palette replacement and gamma correction use adjustment layers. Hide them to restore the original colors.
- **Shape** offers square, round and custom tips with adjustable hardness and height. 3D symmetry reflects each point in the character's reference pose. The brush follows shared triangle edges across seams. Check the atlas for overlapping surfaces or islands without a shared edge.
- Fill spreads to neighboring pixels within tolerance. **Replace color** also reaches disconnected areas of the active layer. Tolerance is the maximum difference per channel, including alpha. With **Clone stamp**, right-click or use **Set source** on the active layer, then draw elsewhere.
- Linear and radial gradients use both colors. Make a selection first to limit their reach. Draw circles and regular polygons from the center. Intensity controls noise, lightening and darkening. Desaturation converts the area to grayscale. **Noise** offers grain, brushed metal and woven fabric. Transparent pixels use the drawing color as a base. **Patterns** contains six stamps and three original faction emblems called Fleet, Guild and Alliance.
- **Show unused pixels** darkens pixels whose centers fall outside UV triangles. **Protect outside UVs** restricts strokes to the model surface. Area labels serve as guides and stay out of exported images.
- **Diffuse + emission** applies a stroke to the active layer and the top layer of the other channel on the same body or helmet texture. A hidden or locked target blocks the stroke. To turn artwork into a light source, select an area and choose **Create emission**. This copies the visible diffuse color to a new emissive layer.

### Selections and layers

In the flat view, draw a rectangle or lasso, or click a visible color with the wand. The wand uses paint tolerance. Switch back to the pencil to keep the selection. **Deselect** removes the boundary. The internal clipboard supports copy, cut and paste. Duplicate extracts pixels from the active layer into a new one. Rotation works in quarter turns. Mirroring, scaling and X/Y offsets apply to the selection. Anything transformed beyond the texture gets cropped.

Drag rows to reorder layers. Check the rows to combine with the active layer before grouping or merging. Numbered groups share visibility and have one level. Merging renders the selected layers on transparency and places the result at the highest selected position. Check the result if unselected layers intervene or a blend mode depends on the background.

Put checked layers into a folder. You can nest, collapse or hide folders. The component library lets you reuse a selection on another skin.

Layer lock protects the artwork. Alpha lock preserves transparency. Choose a blend mode or apply **Edit mask** to a selection. Without a selection, the mask starts fully visible. The pencil hides pixels and the eraser reveals them. Click again to leave mask editing. The `.skinproj` stores layers, groups and masks.

Shift adds an area and Alt subtracts it. Ctrl + A selects all, Ctrl + I inverts and Ctrl + D deselects. Set the margin to expand, shrink or outline the selection. In free transform, drag a corner to resize or the top handle to rotate. Shift preserves proportions or snaps rotation to 15° steps. Esc cancels. Project format v2 stores up to 64 named selections across four textures. The editor also imports unversioned projects. Alt-click an eye to isolate a layer and repeat to restore previous visibility.

### Character

With the hand tool, double-click a limb to frame it. Select its UVs, separate the limbs or lower their opacity. Hover over the texture or model in Split view to see the brush footprint on both surfaces. Symmetry also shows the second point in 3D.

In **Character → Lighting**, try the Isanth cargo hold or the room facing the Trade Outpost counter. These blueprint sections use game textures and six nearby lamps. Props, materials and light diffusion are approximate. Walls near the camera are cut away for visibility.

The playback bar steps by 1/30 s. Three local slots store camera views. **Presentation** starts rotation with the panels hidden. Press Esc to return. The transparent 2,048 × 2,048 PNG preserves the lighting and pose while hiding the environment.

Click the cube or one of six fixed views. The wheel zooms toward the pointer. Hide or isolate any of seven parts to reach concealed surfaces. Model bone weights assign body triangles to parts, with approximate boundaries at joints. Try automatic rotation, the eleven environments and brightness control. The animation menu uses StarMade's sequence names. Pause to paint in a pose. Part visibility and lighting affect only the preview.

### Saving and validation

- From **File**, open the home screen to choose a template or recent project. Open variants in editor tabs to compare textures and renders from the same camera. Batch export creates a ZIP with one `.smskin` per tab.
- Direct save reuses the chosen file during the session where supported. Otherwise, the browser downloads the `.skinproj`. Diagnostics in **Tools** list unused pixels, transparency and emission without diffuse color. Diagnostics require WebGL.
- **Add to library** stores a named copy with a thumbnail. **Versions** separately keeps the site's last 30 autosaves in this browser profile after 750 ms of inactivity. Both collections use IndexedDB and depend on available quota. Clearing site data removes them. Download your `.skinproj` regularly.
- **History** restores a session step. **Before / after** compares the active texture with a chosen step. Drag the divider to inspect details.
- **Validate skin** rereads the archive and checks all four textures before download. Every `.smskin` export also runs this check. Use the gamepad button to enforce standard names and omit extra files.

See the [1.0.0 roadmap](reports/roadmap-1.0.md), [54 improvements in 0.8.0](reports/qol-54.md), [acceptance tests for the previous 40 improvements](reports/qol.md) and [compatibility results](reports/recette.md).

## Environment

The main branch uses **Node.js 24** (minimum 24.0.0) and npm 11. With nvm, run `nvm install` and `nvm use` at the repository root. Tests use Chromium through Playwright. The model requires WebGL. The 2D editor also works without WebGL.

Place these three repositories alongside SkinCreator. CI pins the following revisions.

| Repository | Version | Revision |
| --- | --- | --- |
| StarMade-Decoder | 2.5.2 | `b1b8500` |
| StarMade-3D | 1.4.2 | `f160eda` |
| THREE.OgreMaxLoader | 2.0.0-alpha.9 | `5f538b6` |

Build StarMade-Decoder first, then StarMade-3D. Run `npm ci --ignore-scripts` and `npm run build` in each repository. SkinCreator links to their local `dist` directories. The [Node 24 migration results](reports/node24.md) describe the checks.

`STARMADE_DIR` points to the game root containing Default 64 textures, BlockConfig, BlockTypes and the Isanth Type-PNR-25-B and Trade Outpost blueprints. `STARMADE_CHARACTER` overrides `data/models/character` under `STARMADE_DIR`. The default root is `/srv/StarMade`. CI uses StarMade 0.304.7 reference assets from build 20260628_193755. These stay outside Git.

The wide logo combines the vector lettering from `StarMade-NPCCreator/ui/npccreator.svg` with the existing SC cube. The ribbon, palette and panels follow NPCCreator and BlockEditor conventions. Bundled dependency licenses appear in `dist/notices.txt`.

```sh
npm ci --legacy-peer-deps --ignore-scripts
npx playwright install chromium
npm test
npm run test:visual
npm run test:offline
npm run build
```

The [painting and 3D hover benchmarks](reports/optimisation-peinture.md) describe the operations, limitations and reproduction commands.

Run the two longer tests separately to reduce interference. `npm run test:endurance` cycles through document changes, painting, undo and redo for 30 minutes, then reloads eight projects and reads the exported ZIP. `npm run test:performance` measures rendered update rates in three environments at normal and reduced resolutions. It records the configuration in `.tmp/performance.json` and fails if any result falls below 60 fps.

For a full restart test, run `npm run test:desktop` with stable Chrome and Edge and Playwright's Firefox and WebKit installed. On headless Linux, use `xvfb-run -a npm run test:desktop`. Set `CHROME_BIN` and `EDGE_BIN` for nonstandard paths. The test uses a temporary profile per browser and stops the local server before restarting each browser. It writes pixel hashes to `.tmp/desktop-chrome-edge-firefox-webkit.json`. To reproduce an isolated failure, run a single browser, for example `npm run test:desktop -- firefox`. This covers only the selected browser.

Simulate an update with `PREVIOUS_BUILD=/path/to/previous/build npm run test:update`. The test switches versions at the same address, closes the last old tab and checks offline recovery of two documents and their history. In normal use, close all editor windows to activate a newly cached version.

To test all three engines, also install Playwright's Firefox and WebKit with their Linux dependencies, then run `npm run test:engines`. Screenshots go to `.tmp`.

To compare animated renders in the cargo hold and station, run `npm run test:renderers` with a display available to Firefox. On Linux with Xvfb, use `xvfb-run -a npm run test:renderers`. This test requires 3D on all three engines. It compares pixels for the same pose with and without lighting reuse, then checks resolution changes, shadows and rotation.

`npm start` serves a local HTTP preview on port 8007 if available. On the production host, use `npm run test:live`. Instrumented tests use their own local port independently of the public service.

## HTTPS service

The dedicated `deploy/starmade-skincreator.service` unit uses `/etc/starmade-skincreator.conf`, based on `deploy/skincreator.conf`. Its root, `/var/www/starmade-skincreator`, contains only build files. The existing `starmade-3d-preview` certificate covers initsysrev.net. Reload the SkinCreator unit after certificate renewal. Keep Vite off this port while the service runs.

The Playwright suite instruments each application file in `src` with Istanbul and writes `coverage/index.html` and `coverage/coverage-summary.json`. The mandatory per-file threshold is 100% for lines, branches, functions and statements. Build scripts, tests and external dependencies have separate scopes. The HTTPS check tests the production bundle in a fresh Chromium profile without starting the StarMade client.

## Languages and help

The selector offers the same six languages as NPCCreator. The initial language follows the browser with English as the fallback. The choice stays local and leaves the project and history unchanged. Labels and topics follow the same language order in `src/strings.js`, `src/guide.js` and `src/reference.js`. Tests check all six variants.

- **Help → SkinCreator guide** opens 69 illustrated topics. Click a screenshot to enlarge it. Esc closes the zoom first, then the guide.
- **Help → Command reference** opens entries pairing explanations with illustrated topics. Search for several words in any order, ignoring accents. Previous and Next move through results.
- Hover or focus a command with Tab for a tooltip. **F1** opens help for the current command or tool. On touchscreens, use the Help menu and search. Custom shortcuts appear under **Help → Shortcuts**.
- **Try it** activates the featured view, panel or tool. Open and export buttons explicitly describe their actions.

To refresh illustrations after a UI change, run `npm run build`, then `node test/manual-images.js` with Playwright Chromium and WebGL. A fresh profile generates PNGs in `public/manual` and marker coordinates in `src/screens.js`. Rebuild before testing all three engines. The browser loads the screenshot for the current topic.

### Other controls

- Drop a PNG, `.skinproj` or `.smskin` onto the editor to open it. Alt-click samples a color while keeping your drawing tool.
- The pencil in Layers renames the selected layer. Clear the name to restore the automatic label. The `.skinproj` retains custom names.
- Click + beside the color code to save a custom color. Select a saved color and click − to remove it.
- The gamepad exports a standard four-PNG archive without extra files. **Export .smskin** preserves extra entries.

## Native StarMade tests

Run `npm run test:game` with `JAVA_HOME` pointing to a graphics-capable JDK 24, plus Xvfb, xauth and software OpenGL libraries. `STARMADE_HOME` points to the local installation and defaults to `/srv/StarMade`. The test uses the published HTTPS version, writes to `.tmp` and requires no player account.

The test extracts the Chromium export with `FileUtil`, checks four PNGs with `ImageUtil`, creates textures with `PlayerSkin.create` and verifies OpenGL IDs and dimensions. `PlayerSkin.createSkinFile` rewrites the skin. The test compares each PNG byte for byte, reopens the native archive in the editor and checks standard export. The game and graphics assets stay outside the repository.

### Signal-12

Open the [editable project](examples/Signal-12.skinproj) in the editor or select the [ready-to-play skin](examples/Signal-12.smskin) in StarMade. The character's right arm is orange with two white stripes. The left arm is cyan with one stripe. Two helmet marks let you check its orientation independently of the body.

With the same prerequisites as the native test, `npm run test:witness` regenerates the outfit in Chromium using the local build. It checks the examples, three views and four textures after processing by the game. Results go to `.tmp/validation/`. The example files remain untouched.

To check the HTTPS version on port 8007 directly, run `node test/check-witness.js --live`. This check writes its files separately to `.tmp/validation/live/`.

## Reproducing and verifying release 1.0.1

The local fingerprint uses StarMade 0.305.11, build 20261012_094029, with the 1,156-block Isanth Type-PNR-25-B blueprint. For the previous version, see [tag v1.0.0](https://github.com/blackcancer/StarMade-SkinCreator/tree/v1.0.0). To build the main branch with current SDKs, use `npm run build`.

`bash test/reproduce.sh` rebuilds the three linked libraries from their reference Git revisions and compiles the editor in a unique directory under `.tmp/`. It requires local repositories with development dependencies installed, game assets and Python 3. It keeps the directory printed at startup and leaves neighboring repositories unchanged. `python3 test/release.py path/to/dist` checks every filename and file's contents against the [release fingerprint](reports/release.json). Any difference stops the check.

### Safari on macOS

The native test uses Python 3, the macOS driver and a copy of the release build. The Mac needs neither Node nor StarMade. After [enabling WebDriver in Safari](https://developer.apple.com/documentation/safari-developer-tools/macos-enabling-webdriver), run `python3 -B test/safari.py --site path/to/dist` from the repository root. The script verifies the build and serves it only on loopback. The driver must identify Safari on Mac. After both cycles pass, results go to `.tmp/webdriver-safari.json`.

The scenario loads a legacy Signal-12 variant, checks migration, paints in both views, undoes, redoes, restores, opens help and checks both formats. It intercepts download data before the system dialog. The second cycle opens a fresh URL after the local server stops. Separately, `node test/desktop.js webkit` covers browser restart and actual downloads in Playwright WebKit.

## Distribution

[GitHub Actions validation](.github/workflows/validate.yml) pins SDK and NPCCreator reference revisions. For development, install the four neighboring repositories under the names used by the workflow. Build Decoder and then StarMade-3D before installing SkinCreator. CI extracts required files from the verified official archive into a temporary directory.

The npm root stays private to prevent publishing local dependencies. `npm run pack:release` produces both public archives and `SHA256SUMS` in `.tmp/packages`. `STARMADE_DIR=/path/to/StarMade bash packaging/consume.sh` installs each archive in a fresh directory, audits dependencies and tests offline editing. GitHub Packages uses the release archive verified by checksum. The unscoped archive is available directly from the release.
