# StarMade SkinCreator 1.0.0 · December 13, 2026 release

The release on [port 8007](https://initsysrev.net:8007/) directly followed 1.0.0-rc.3. Earlier results appear below with their measurement conditions.

## Changes and migration

Exploded view moved limbs for rendering and brush strokes while projecting editable objects onto the assembled character. Projection now applies the same post-animation displacement as the displayed model. Existing projects retain saved objects and UV coordinates.

In the [regression scenario](../test/projected.js), rc.3 could not apply a 20 × 20 rectangle to the isolated left sleeve at 100% separation. With the fix, UV pixel (47, 155) maps to projection center (128, 128) and becomes opaque. Stable Chrome and Edge, Chromium, Firefox and WebKit on Linux gave identical results using the released `app.js` file. Its SHA-256 hash is `2a696f032eee25a882981ac8eab64fa9c3d93c0ff48c72809b33bab0a8718948`.

Migration from published rc.3 to 1.0.0 was verified on a local origin. All 437 new cache entries were available offline. Both tabs and the active project returned. Undo and redo restored the expected states. The [release fingerprint](release.json) covers all site paths and file contents.

## Release checks

The 1.0.0 `npm test` suite exited with code 0. The [coverage report](coverage.json) shows 100% per-file coverage across 49 modules in `src/`, with 4,990 lines, 1,960 branches, 1,050 functions and 5,622 statements. The pose test waits for notifications to disappear before checking screenshots for exact equality. The eraser shortcut test measures the short keypress within the page and requires less than 300 ms. The integration test uses NPCCreator's `delivery.json` example.

All 437 distribution files matched the published directory. On December 13, 2026, the HTTPS home page displayed `v1.0.0`. The contents of `app.js`, `index.html` and `worker.js` received on port 8007 matched the release files.

## Validation limits

- Physical devices and Safari on macOS remain unverified. Linux WebKit tests and simulated gestures are documented separately.
- The performance check still fails. Software rendering on this machine fell below the target, so 60 fps cannot be guaranteed.
- The dedicated server received the skin in rc.1. The view from a second client and in-game comparisons in both interiors remain open. No additional external feedback is assumed.

## Roadmap checks

| Item | Reproducible test | Evidence limits |
| --- | --- | --- |
| 54 | `npm run test:game` round-trips four PNGs through StarMade 0.304.7 and checks OpenGL textures. | Character loading and dedicated server transfer were confirmed. A second client's view remains unverified. |
| 55 | `test/live.js` measures torso lighting in the cargo hold and station. `test/model.js` compares rendering and the return to studio lighting. | The rear view was compared in outer space. In-game comparisons in both interiors remain pending. |
| 56 | `test:offline` checks offline compression worker startup and ZIP readback. `test:performance` measures frame rates in the studio, Isanth and station. | The results count browser-rendered updates. Actual presentation on a physical display was unmeasured. |
| 57 | `test:endurance` opens eight projects, including one with 32 body layers. Each cycle switches tabs, paints, undoes, redoes and waits for a save. Documents are compared after reload and all eight archives are reread. | One automated session cannot cover all storage limits. |
| 58 | `test/inputs.js` sends a touch contact and two pen pressures (25% and 90%) through Chromium. It compares painted pixel counts and opacity. | Physical device checks remain pending. |
| 59 | `test/accessibility.js` checks accessible dialog names in six languages, the contrast of three text colors on four backgrounds, ribbon navigation, focus and focus restoration after Esc. `test/manual.js` checks tooltips and accessible descriptions. | These targeted checks cannot establish full WCAG compliance. |
| 60 | Checks cover six columns of labels, topics and instructions and compare common NPCCreator terms Help, Language, Text and Helmet. The Russian Help menu now uses Помощь. Spanish Casco retains its initial capital. | In-context review by speakers of each language would still be useful. |
| 61 | `test/support.js` covers ten steps in two tutorials, reopens the illustration, changes language and checks selection of both environments. `test/manual.js` checks images and both markers on each page. | User actions during tutorials change the open project. |
| 62 | `test/support.js` checks the fixed JSON filename, ten allowed fields, agreement with the preview and URL release. Tests also cover 2D fallback and compact display. | Sharing is optional. No report is sent automatically. |
| 63 | Public HTTPS testing, feedback through the usual channels, reproduction and fixes before the release decision. | External user feedback cannot be assumed. |

## StarMade session on December 13, 2026

This test used 1.0.0-rc.1. The [Linux launcher](https://github.com/StarMade-Community/StarMade-Launcher-v4/releases/tag/v4.2.26) 4.2.26 started an isolated copy of StarMade 0.304.7, build 20260628_193755. The AppImage SHA-256 hash verified before launch was `33f48c770cd9e31a38e7da5ab7c592762a1bc676863507758783d3445fb3f2b8`. The setup used Java 21, Xvfb, llvmpipe, 1,024 × 768 and Default 64 textures. The client and dedicated server communicated only over loopback in a private network namespace. Production worlds and accounts stayed separate.

1. Keep the output of `test/live.js` from the HTTPS candidate. In the game copy, rename the file `SkinCreator.smskin` and select it under **Options → General → Path to player skin → Browse**. Save and restart.
2. In single-player mode the client loaded all four test player textures. The integrated server reported `NoSuchFileException: SkinTest_skin_upload_tmp.zip` in `SkinManager.updateServer:264` after announcing transfer completion. The cause remains unknown. The file's presence in the client cache cannot establish receipt by that server.
3. Start a dedicated server in another directory and connect to port 4242. The server completed the transfer and extracted all four PNGs. The client received a texture change notification. To repeat the check, pass the four archives and extracted directory to this command.

   ```sh
   node test/received.js "$export_smskin" "$single_player_cache" "$multiplayer_cache" "$server_archive" "$server_png_directory"
   ```

   The [comparison results](interop-1.0.json) show that both client caches and the dedicated server file matched all 40,512 bytes of the export. The four server PNGs matched their entries. The check fails at the first difference. Only one client was connected.

4. Compare a third-person in-game screenshot with the interface hidden against the same file reopened in SkinCreator. Choose **Back**, hide the helmet and select **Space exterior**. At 64% zoom, the cyan pattern starts at the left edge of the back and curves right at the same locations in both views. The suit remains brighter in SkinCreator even at 10% brightness. Arm pose and light sources differ. This comparison confirms the back pattern's orientation. Color accuracy and other surfaces remain unverified.

## Device and in-game test procedure

1. Record SkinCreator, browser, OS and game versions. Start with a fresh profile and a project copy. Download a `.skinproj` before recovery tests.
2. In Chrome, Firefox, Edge and Safari, open an older project and check layers, transparency, emission and mask. Edit the copy, undo, redo, reload and export. Enable offline mode, disconnect and repeat. Also check help, keyboard controls and a tooltip.
3. With a mouse, touchscreen, tablet and pen, draw on the texture and model. Verify that strokes follow contact and stop on release. Test pressure settings, scrolling, zooming and recovery after interruption.
4. In a test session, import a `.smskin` with asymmetric arm and helmet patterns. Inspect both sides while walking and idle, with the helmet visible and hidden. Have a second client confirm the appearance after reconnecting.
5. Using the same skin, match pose, orientation, framing and lights as closely as possible in both applications. Compare screenshots in the Isanth Type-PNR-25-B cargo hold and central Trade Outpost room. Record placement, UV, emission and color differences.
6. On a GPU-equipped machine, record the renderer listed in `.tmp/performance.json`, render size and results for all three scenes. Repeat without other graphics workloads. Retain failures in the report.

## Test feedback

Include device, version, reproduction steps, expected and actual results, frequency and any data loss. The file from **Help → Technical report** is optional. Pair each fix with a test and repeat the scenario in the affected browser. Postpone stable release if a critical issue, blocker or project loss defect remains open.

## Observations on December 13, 2026

- The endurance test completed **703 cycles** in 1,810,483 ms including final checks. Seven eight-layer stacks and one 32-layer stack survived reload. All eight serialized documents were unchanged and each of the eight archives contained four files. Estimated document memory rose from 44.1 MiB after 32 cycles to 78.4 MiB after 320 cycles and 78.9 MiB at the end. This estimate excludes other browser memory. Animation resolution controls were added during this flat painting test. The final reload used the build containing those controls.
- Version 1.0.0-rc.1 replaced 0.9.9 after caching all 437 resources. The update test checks page bytes, both tabs and project redo. Interrupting the download before completion leaves the earlier version usable.
- The offline test started the compression worker, downloaded the ZIP, extracted the `.smskin` and compared the diffuse body texture with the individual export. Layout tests passed on Linux in Chromium 153, Firefox 155 and WebKit 26.6. Firefox uses 2D headless and 3D with Xvfb.

## Frame rates on December 13, 2026 · 1.0.0-rc.1

**Below threshold.** The mandatory `node test/performance.js` check exited with code 1. The minified build ran alone without concurrent graphics tests in Chromium 153.0.8010.12 on Linux with eight logical Haswell processors and SwiftShader software rendering. The test used a 1,280 × 800 window and StandWalkN animation, with 1.5 seconds of warm-up per scene followed by ten seconds of measurement. The [raw measurements](performance.json) include durations, interval counts and the 95th percentile of time between updates.

| Playback resolution | Studio (fps) | Isanth (fps) | Trade Outpost (fps) |
| --- | ---: | ---: | ---: |
| 100% · 720 × 642 | 18.78 | 3.49 | 5.59 |
| 50% · 360 × 321 | 49.45 | 10.61 | 15.48 |
| 33% · 237 × 211 | 53.40 | 16.74 | 23.84 |

Lowering preview resolution speeds up animation on this system. Both interiors remain well below 60 fps. Physical GPU performance is unknown.

## Fixed-camera animation · 1.0.0-rc.2

After lighting the blocks and before drawing the character, the engine stores block colors in a preview-sized texture. Subsequent frames redraw block geometry with these colors. Clipping and depth remain active. Characters, their lighting, halos and ground shadows render separately. Pausing releases the texture. Changing the view, environment, settings or resolution invalidates it. Automatic rotation and dynamic shadows use full rendering.

The reference test `test/backdrop.js` initially failed on rc.1, which reused no images. In each interior it checks for one copy over six frames, a pose change and a mean difference below 0.5 per RGBA channel out of 255 compared with a full render of the same pose. It also checks texture refresh after settings changes and resizing, absence of copying during rotation or dynamic shadows and absence of WebGL errors.

**Below threshold.** On December 13, 2026, `npm run test:performance` exited with code 1. The [measurements before the ambient light fix](performance-rc2-initial.json) used the same script, software renderer, window and processor as [rc.1](performance.json). Shared host load can vary. Studio rendering bypasses the cache and its frame rate also varied between runs.

| Playback resolution | Studio (fps) | Isanth (fps) | Trade Outpost (fps) |
| --- | ---: | ---: | ---: |
| 100% · 720 × 642 | 29.17 | 14.43 | 16.40 |
| 50% · 360 × 321 | 54.36 | 30.93 | 34.58 |
| 33% · 237 × 211 | 59.23 | 40.82 | 45.56 |

The [final deployed build](performance-rc2.json) was measured again using `node test/performance.js` as the only active graphics test. The check again exited with code 1. Both interiors improved over rc.1 at all three resolutions. Studio results fluctuate with load.

| Playback resolution | Studio (fps) | Isanth (fps) | Trade Outpost (fps) |
| --- | ---: | ---: | ---: |
| 100% · 720 × 642 | 24.06 | 9.35 | 14.16 |
| 50% · 360 × 321 | 34.77 | 26.80 | 36.17 |
| 33% · 237 × 211 | 58.30 | 44.80 | 45.41 |

## Lighting comparison · 1.0.0-rc.2

The body and helmet OgreMax scenes each imported ambient light independent of the slider. Lowering the minimum to zero left a mean RGB value of 73.91 out of 255 in the studio even with emission disabled. After the fix, `test/darkness.js` measured 0 at zero brightness, 9.33 at 1%, 46.88 at 10% and 144.84 at 100% in a 16 × 16 pixel area at the center of the idle character's back in Chromium. The original 100% measurement was also 144.84. The test checks increasing values and two-way synchronization between five numeric inputs and their sliders.

The StarMade screenshot taken with the rc.1 export was compared with a fresh rc.2 view of the same file at 1,024 × 768. In **Character**, select **Back**, hide the helmet, choose **Space exterior** and zoom out to 64%. Set brightness to 5%, emission intensity to 191% and exposure to 100%. These values were tuned for this screenshot. Light sources, pose and background differ.

| Area | In game | rc.1 at 10% brightness and 100% emission | rc.2 with the settings above |
| --- | --- | --- | --- |
| Fabric below the pattern, rounded mean RGB | 24, 24, 24 | 79, 80, 81 | 24, 24, 26 |
| Dominant cyan in the line | 81, 211, 255 | 57, 173, 255 | 70, 211, 255 |

The 16 × 16 pixel fabric sample starts at (502, 509) in game and (502, 367) in the previews. The pattern still differs slightly in the red channel. One view is insufficient to generalize these settings to other scenes.

## Desktop browsers · 1.0.0-rc.3

Tests ran on December 13, 2026 on Ubuntu 25.10 with Xvfb and software rendering. Each browser used its own temporary profile. Chrome and Edge came from their vendors' stable Linux repositories. The InRelease indexes were checked against each vendor's published signing keys. The Packages index and package hashes were then verified before local extraction. No packages were installed system-wide.

| Browser | Distribution | .deb package SHA-256 |
| --- | --- | --- |
| Google Chrome 159.0.8154.58 | google-chrome-stable | `5ab9d93f3a84a2b1d9b5f40ef0561a5f67a242c073988054654f97ba2fa98e9a` |
| Microsoft Edge 159.0.4402.55 | microsoft-edge-stable | `8795ce60b8125b5d9c8d8a9a2e87553f9fee923de8231ff2eacba2f423f214bb` |
| Firefox 155.0 | Playwright, build 1543 | N/A |

`test/desktop.js` creates a synthetic example matching the unversioned structure from commit `62a9de3` (0.1.0). The project contains four textures, a transparent corner and a hidden fifth layer at 35% opacity. The first cycle runs with the server online. The second enables caching, closes the browser and stops the server. The test requires a refused connection on the local port before restarting the browser with the same profile and recovering the migrated project. Port 8007 remains independent of this test.

Each cycle paints on the model, undoes and redoes, paints on the atlas, reloads the page, opens illustrated help with F1 and verifies saving and reopening both formats. It compares each `.smskin` texture against the visible layer's RGBA pixels. An extra step masks the right half of body emission and separately verifies the original layer, project mask and flattened render.

### Firefox fix

On rc.2, two Firefox runs failed strict project equality after restart. All five decoded images had identical pixels. In every browser-generated PNG, the bytes of a 16-byte ancillary `deBG` chunk immediately before `IEND` changed between launches. The test retains strict equality. Version rc.3 strips this chunk when serializing project layers, masks and named selections. Source archives and game PNG exports follow their usual processing paths. The raster test also verifies preservation of a different ancillary chunk of the same length.

### Results for rc.3

All three browsers completed both cycles with strict project comparison before and after restart. The [SHA-256 hashes and click positions](desktop-rc3.json) match online and offline in each browser. No test profiles were retained. These automated checks ran on a virtual display and excluded Safari and physical devices.

The 582-pixel-wide atlas starts at x = 431.5, placing its center at 722.5 CSS pixels. Chrome and Edge sent that coordinate while Firefox sent 722. The click landed in column 128 in the first two browsers and 127 in Firefox. The test checks all 16 brush pixels using the coordinates received. Repeating at (723, 503) produced the same body texture hash in all three browsers after 3D and 2D painting. The mask and other maps also matched.

## Visual markers and two-client attempt on December 13, 2026

The rc.3 two-client attempt used the skin exported during HTTPS testing. The first player joined the private loopback server. While the world loaded, the supervisor stopped the session at 1,343,012 KiB of available memory, below the 1,350,000 KiB threshold. The observer client never started. Two-player validation for item 54 remains open.

For the next comparison, the [Signal-12 skin](../examples/Signal-12.smskin) provides distinct test patterns. Its SHA-256 hash is `1c6dab844335b38a950d3e12af9c9cefd0b2ba969591bf602ef570b14ce4aab5`. The generator uses model UV coordinates to draw four solid-color maps and project markers onto triangles. The [project](../examples/Signal-12.skinproj) lets you inspect each map separately.

| Editor view | Left side of image | Right side of image |
| --- | --- | --- |
| Front | Orange arm with two stripes, cyan helmet mark | Cyan arm with one stripe, orange helmet mark |
| Back | Cyan arm with one stripe, orange helmet mark | Orange arm with two stripes, cyan helmet mark |
| Back without helmet | Same cyan arm, no mark | Same orange arm, no mark |

To resume items 54 and 55, select Signal-12 on the first client and keep the second client free of any local copy of the skin. Verify receipt of all four PNGs, then capture the three views from the second client in the Isanth cargo hold and central station room. Also compare the positions of the glowing chevrons on the chest and back. Record lighting conditions and camera distance with the screenshots.

### Signal-12 results in the editor and game classes

`npm run test:witness` validated three views in Chromium on the local build. A separate negative check submitted each screenshot to the other two sets of markers. All six substitutions were rejected. Pixels in the four maps matched both examples. With a graphics-capable JDK 24 and Xvfb, PlayerSkin created four distinct OpenGL textures, two at 256 × 256 and two at 128 × 128. All four PNGs repackaged by StarMade matched the export byte for byte.

The local rebuild on December 13 at 17:53 UTC differed from the served candidate in `app.js` and `worker.js`. The linked libraries were under development and compiled StarMade-Decoder files had changed since deployment. This build was never redeployed.

After an initial 90-second page load timeout, `node test/check-witness.js --live` passed on https://initsysrev.net:8007/ with the generator loaded after editor initialization. All three screenshots, the project and the skin matched the local test byte for byte. The four HTTPS skin textures also passed OpenGL checks and comparison after native re-export. These results cover Signal-12 only. They cannot establish equivalence of every feature in both builds.

## Reproduction and WebKit checks on December 13, 2026

`diff -qr` compared all 437 published site files against an independent rebuild of rc.3. StarMade-Decoder (`969aff6`), StarMade-3D (`cf572ca`) and THREE.OgreMaxLoader (`5f538b6`) sources came from the revisions extracted by the [reproduction script](../test/reproduce.sh) at the time. The SHA-256 hash of the list of paths and file hashes was `7a7c3f100e886741fc028396d17bc0a883a52b671b085dee686fee68fbb3d718`. The rebuild matched exactly. The check rejected the 437-file development directory containing two differing scripts.

Playwright WebKit 26.6 on Linux passed both desktop cycles on the verified rebuild and the development build. After browser shutdown and server stop, the local port refused connections. The temporary profile then allowed reopening the project, editing textures, undoing, redoing, reloading, opening F1 help and exporting and rereading both formats. The [WebKit results](webkit-rc3.json) matched online and offline. The integer-coordinate click and emission mask produced the same hashes as [Chrome, Edge and Firefox](desktop-rc3.json). WebKit's user agent mentions Safari and Macintosh. The executable ran on Linux.

Item 58 remains unverified on physical hardware, which was unavailable for this campaign. Simulated input results are recorded separately. The test environment had access to neither a Mac nor a configured remote Safari service.

### WebDriver tests

The [Safari scenario](../test/safari.py) first checks the platform and site fingerprint. The default run on Linux stops with `Native Safari requires macOS and safaridriver`. The shared procedure was checked on the reference rebuild with the explicit Firefox option, Firefox 155, geckodriver 0.37.1 and Xvfb. The [project and archive hashes](webdriver-firefox-rc3.json) matched online and with the server stopped during this session.

Two issues arose during development. The Safari result remains unknown.

- The four game PNGs retain the Firefox `deBG` chunk that the project format removes. For Firefox only, the test verifies the chunk's position, size and checksum, then compares files with the chunk reinserted. It also compares SHA-256 hashes of both complete archives from the same session.
- The WebDriver `/refresh` command produced a Firefox connection error after server shutdown. The cause remains unknown. Opening a fresh URL from a blank page succeeded after verifying port closure. Normal reload via `location.reload()` also succeeded online and with the server stopped, including document replacement, offline service worker checks and strict comparison of the restored project. Offline `/refresh` remains unverified. The independent full restart check in Playwright remains in place.
