# Acceptance tests on December 13, 2026 · SkinCreator 1.0.0-rc.3

The [release candidate validation](validation-1.0.md) covers items 54–63 of the [roadmap](roadmap-1.0.md). Code coverage alone cannot validate a stable release. The [test matrix](qol-54.md) maps 54 improvements to tests. Scenarios for the [previous 40 improvements](qol.md) remain included.

Tests used Playwright 1.63.0 Chromium with SwiftShader on Linux and Node 20.20.2. The mandatory per-file check covered 49 application modules in `src`. The [Istanbul results](coverage.json) show 4,987/4,987 lines, 1,960/1,960 branches, 1,050/1,050 functions and 5,620/5,620 statements.

- Direct mouse painting on PlayerMdl, texture switching on contact, undo and draft restoration, atlas editing, UV overlay, pose, lighting and helmet.
- Pixel checks after filling and erasing, layer management, size limits, saving and recovery, file errors and preservation of an extra archive entry.
- Two simulated startups without WebGL verified 2D fallback. The two context creation errors in the console are expected. Tests also simulated an unreadable draft and a storage quota limit.
- A second run tested the minified bundle at https://initsysrev.net:8007/ with TLS validation, HTTP 200 and a fresh profile. It covered drawing in both views, including a polyline and ellipse on the atlas. SkinDocument under Node reread all four textures from the downloaded `.smskin`. Controls and tabs were checked at 390 × 844. The systemd service was active and enabled at boot. Deployed files matched the build.

The HTTPS test ran from the host. The [isolated multiplayer test](validation-1.0.md#starmade-session-on-december-13-2026) covers one client and one dedicated server. Tests with a second player, a physical phone or an external network remain open.

## Release candidate · 1.0.0-rc.3

- Firefox 155 changed the PNG representation of layers on restart. Project snapshots now remain stable in the migration scenario. The [desktop report](validation-1.0.md#desktop-browsers--100-rc3) describes pixel comparisons and test limits.
- Stable Chrome 159 and Edge 159 on Linux and Playwright Firefox 155 passed the online cycle and the offline cycle with the local server stopped. All three used 3D rendering. The [browser results](desktop-rc3.json) include signatures for the four textures and masked emission.
- Updating the 437 assets from a copy of the public 1.0.0-rc.2 build restored both projects and history offline. The separate offline painting, help and ZIP export test with a worker passed.
- After deployment, the native loader read all four rc.3 textures and re-exported them byte for byte. The HTTPS archive had the same hash as the files retained from the rc.1 game session.
- The rc.2 frame rates remain below target. The rc.3 changes concern project saves. GPU, physical device, Safari and second-player tests and public feedback remain pending.

## Release candidate · 1.0.0-rc.2

- The environment retains depth and reuses lit block colors during fixed-camera animations. The [measurement report](validation-1.0.md) details pixel comparisons and frame rates by environment. Software rendering still misses the target of 60 fps across all scenes.
- Brightness now controls the ambient lights imported with the model and helmet. Tests check zero lighting and all five input/slider pairs. The five pairs stay separate with localized accessible labels at widths of 320, 390, 801 and 1,440 pixels across three engines and six languages. All twelve Character and Lighting controls illustrations and their markers were updated across six languages.
- Migration used a copy of the public 1.0.0-rc.1 build. The new 437-resource cache was checked before closing the old tab. Offline recovery found both documents and verified undo and redo. Offline painting, manual and ZIP export tests passed, as did the visual check of the minified bundle.
- On Linux, nine widths and six languages passed with Chromium 153 and WebKit 26.6 in 3D and Firefox 155 in 2D fallback. A separate animated rendering test ran Firefox in 3D with Xvfb alongside Chromium and WebKit. For both interiors on all three engines, mean per-channel color difference between reused and fully recalculated environments was below 0.001 out of 255.
- The StarMade client and 30-minute endurance tests used rc.1. The new rear-view comparison used the same file as that session. After deployment, `npm run test:game` loaded all four rc.2 textures with PlayerSkin and re-exported them unchanged. The HTTPS file from `test/live.js` matched the in-game test hash. Comparing rc.2 against the rc.1 dedicated server caches and files reproduced the [original report](interop-1.0.json) exactly.

## Release candidate · 1.0.0-rc.1

- Migration from published version 0.9.9 used `PREVIOUS_BUILD=/var/www/starmade-skincreator npm run test:update`. The test waited for full candidate installation and compared the precached page with the build. The 437-resource cache took over when the last tab closed. Two documents recovered offline, including undo and redo history for the active project.
- `test/offline.js` checks dedicated worker startup and body texture bytes after offline ZIP extraction. `test/raster.js` checks data transfer and fallback if a worker is unavailable or fails.
- `test/model.js` and `test/cast.js` measure rendering width during playback, rotation and capture. Pausing and WebM recording restore the original resolution. Frame rate is measured separately.
- The validation document details keyboard, simulated touch and pen checks, guided tutorials and the technical report.

## Collections and recovery · 0.9.9

- **Items 42, 43 and 47.** `test/sessions.js` checks backup of an unversioned draft, restoration of two tabs with independent undo and redo and persistence after closing a tab. It simulates full local storage, an unavailable IndexedDB journal and a failed migration backup. The saved session belongs to the browser profile.
- **Items 44–46.** `test/shelf.js` checks combined filters, persistent organization, JSON exchange, content validation, duplicates, rollback after a failed write and selective cleanup.
- **Items 48–52.** `test/variants.js` checks uniforms, propagation to open variants, retention of added layers, undo and conflicts. It rereads the contact sheet PNG and loads three characters from `StarMade-NPCCreator/examples/projects/delivery.json`. The ZIP contains the mapping for the commander character. NPCCreator v1 lacks a native skin field.
- **Item 53.** `npm run test:offline` caches assets in a fresh Chromium profile, checks the manifest and icons, disconnects, reloads and verifies 3D availability, illustration decoding, painting and `.smskin` readback. The instrumented test passed simulated installation failure and retry. Physical device installation remains untested.

## Immersion · 0.9.5

- **Items 28–30.** `test/ship.js` opens region 0.0.0 of the locally installed Isanth B and an SMENT archive built from that region. It checks suggestions, rejects a position without a floor, accepts a usable one and compares images before and after rotation. Error cases include empty archives, unreadable regions, files over 24 MiB and a synthetic blueprint with four full segments. Support covers the main structure and excludes attached entities and mod definitions.
- **Items 31 and 33–38.** `test/stage.js` compares renders of six custom SkinCreator environments, enables shadows and changes lights. It checks simultaneous comparison, camera movement in the exploration dialog, first-person view and transitions between three model sequences. The camera can pass through scenery. `test/interiors.js` checks geometry, UVs, floor and the colors of six nearby lights in each of eight environments.
- **Item 32.** `test/scenes.js` saves two scenes locally, reloads a custom blueprint position with a character copy and turned head, checks lighting and tests loading with locks, deletion and storage failure. The scene uses the active skin.
- **Items 39–41.** `test/cast.js` checks movement and reset of two joints, independent placement of copies and WebM download after automatic or manual stop. It checks the Chromium recording signature and size and simulates a browser without MediaRecorder. Video frame rate and universal codec support remain unverified.
- Twelve additional pages cover the six environments and controls for placement, scene saving, lighting, exploration, posing and recording. Presentation settings must leave the painting document unchanged.

## Graphics editing · 0.9.0

- **Items 13–18, 21 and 22.** `test/graphics.js` and `test/raster.js` check resulting pixels, brush settings, gradient stops and composited effects. Canceling the brush dialog leaves the project intact.
- **Items 19, 23 and 24.** `test/items.js` places text and shapes on the atlas, projects a pattern and PNG stamp, compares previews at two settings, reloads a project file and moves the pattern. It checks the helmet, the 32-layer limit and invalid projection coordinates. Projection retains the mapping to visible pixels on the texture touched during placement.
- **Item 20.** `test/seams.js` and `test/raster.js` verify that blending reduces flagged pixels, undo restores the document and locking prevents correction. Color differences can flag intentional patterns.
- **Items 25–27.** `test/layer-tools.js` checks that both linked layers change after movement, rotation and free transform. Filtering hides list rows. A reference remains visible in the 2D overlay while the composite texture returns to its original contents.
- Seven new pages cover brushes, dithering, color stops, objects, seams, effects and layer organization. `test/manual.js` checks guide shortcuts and document integrity.

## Usability and precision · 0.8.5

- **Items 1 and 6.** `test/docking.js` moves panels to three targets, switches between both grouped panels, separates them, reorders tools and restores their order. `test/visual.js` also checks floating panel movement and persistence.
- **Items 2–5, 7, 11 and 12.** `test/precision.js` checks four layouts, the divider at two widths and by keyboard, zoom, estimated memory, UV centering, both locks and the 3D window. It opens a real Chromium window, compares images before and after lighting changes, switches to 2D and closes the window. It also simulates blocked pop-ups. No physical dual-monitor test was performed.
- **Items 8 and 9.** `test/rulers.js` creates, moves and deletes guides, checks pointer coordinates against grid and snapping settings and compares the project before and after. Guides are temporary. For **item 10**, `test/regions.js` checks four directions and locked layer protection.
- Memory estimates count RGBA pixels in layers and masks plus two bytes per character in encoded projects and histories. Total process and GPU memory use remain outside this estimate.

## Two blueprint interiors

The StarMade-3D build extracts 1,156 blocks and 13 lights from the Isanth Type-PNR-25-B cargo hold and 960 blocks and 17 lights from the central Trade Outpost trading room. The station position is near the counter beside the central shaft. The engine retains six lights per room. Prop geometry, materials and shadows remain approximate.

The geometry test checks UVs, the floor underfoot, white sources and light colors. The model test compares day and night scenes, return to the studio and document preservation. The HTTPS test measures brightness on part of the torso in each interior at 100% and 10%.

## Drawing, documents and storage

Pressure tests inject pen events. Direct save uses a test picker and stream and checks fallback download. A second window writes to local storage to trigger the conflict alert. Tests include legacy project recovery, nested folders and reading variant archives. Deletion tests target the manual IndexedDB copy separately from automatic save rotation.

## Usability and browsers

Local references are the wide NPCCreator logo and BlockEditor 2.0.1 editor view. The 490 × 112 SC logo uses the StarMade top line and Creator letter shapes. Small screens keep only the cube. The HTTPS test checks logo loading and ten ribbon menus.

- The toolbar follows BlockEditor's text menus and collapsible contextual ribbon. Tests visit every available menu in each language and check the displayed commands, arrow navigation, ribbon reopening and direct access to views, guide, settings and validation.
- With four layers and a custom color at 1,440 × 900, the last row overflowed the panel. After adjusting the color picker's height, the row occupies pixels 818–859 and dragging the first layer to the last position works.
- `test/controls.js` checks reopening a hidden panel, contextual settings, collapsible sections, wand tolerance, entered or corrected values, arrow keys, Esc cancellation and layer opacity restoration.
- `test/engines.js` checks slider and scrollbar styling, keyboard and numeric size input, clicking the opacity track, scrolling to the last controls and returning to the top on tab changes. Horizontal overflow and vertical toolbar bounds were checked in six languages at 320, 390, 768, 801, 820, 961, 1,024, 1,121 and 1,440 px.
- Linux tests used Chromium 153.0.8010.12 and WebKit 26.6 in 3D. Headless Firefox 155.0 used 2D fallback. A second Firefox run with Xvfb and software OpenGL covered the same matrix in 3D. Extra WebKit dependencies were extracted locally in `.tmp`.
- Screenshot review led to fixes for the WebKit language picker, numeric fields at 801 px and floor grid artifacts. The OS may hide idle overlay scrollbars. These checks cover Playwright engines on Linux. Safari and physical devices require separate tests.

## Multilingual interface and usability

- Six translations for each of 473 labels, 69 topics and 148 explanations shared by the guide and tooltips. Checks cover language switching without document changes, saved preference and English fallback. Automation verifies translation presence and interactions. Independent linguistic review remains pending.
- The manual follows NPCCreator conventions in `ui/src/authoringManual.js`, `ui/src/authoringIllustrations.js` and `ui/style.css`. A fresh profile in `test/manual-images.js` generates 414 SkinCreator screenshots. Each has two markers calculated from control dimensions in that language.
- HTTPS checks ran on port 8007 from the production host. All 414 PNG responses returned image/png, status 200 and byte-for-byte matches with the build.
- `test/manual.js` checks F1 on hover, keyboard focus and the active tool, accessible description restoration, tooltip dismissal, zoom, reference, shortcuts and accent-insensitive multiword searches. Browsing help leaves the document intact.
- `test/engines.js` visits each topic at 320 and 1,440 pixels in six languages. It checks PNG decoding, dimensions against SVG markers, language, captions and reader width. The first Firefox run still read the previous image size during rapid topic changes. The reader now creates an image per topic.
- Other checks cover opening with F1, title and content search, empty results, shortcuts, contextual actions, temporary eyedropper, rename and cancellation, favorites after reload and unavailable storage.
- Exports preserving extra files and game-ready exports were compared using an archive with an additional entry.

## Native compatibility

`npm run test:game` used `/srv/StarMade/StarMade.jar` 0.304.7#20260628_193755, a graphics-capable JDK 24 and Xvfb. It ran in an isolated working directory without starting the game service or touching world or player data.

FileUtil extracted the file downloaded after painting in Chromium. ImageUtil recognized all four complete images and confirmed power-of-two dimensions. PlayerSkin.create created four distinct OpenGL textures. Body textures measured 256 × 256 and helmet textures 128 × 128. The LWJGL deprecation warning under Java 24 did not prevent loading.

PlayerSkin.createSkinFile rewrote the archive. Every PNG matched byte for byte. Reopening the native file on the production site and performing another standard export also preserved all four PNGs. This session excluded full in-game rendering and network transfer between players.
