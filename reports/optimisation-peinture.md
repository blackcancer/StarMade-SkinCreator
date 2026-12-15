# Painting and 3D preview — December 15, 2026

Local comparison against SkinCreator commit `9d02755`. Both versions use Node.js 24.24.0, Chromium 153.0.8010.12, StarMade-Decoder 2.5.2, StarMade-3D 1.4.2 and StarMade 0.305.11 assets. The [detailed measurements](paint-performance.json) cover pixel operations, model hover and animation frame rate separately. The results do not establish an overall 1,000× speedup.

## Operations on a 256 × 256 pixel texture

Each row shows the median of nine measurements after two warm-up runs. The test alternates version order on the same page, reads the image after each operation and checks every RGBA byte for equality. Timings include readback and exclude the comparison. The operations use brush and mask data. Scene rendering, history and saving are measured separately or fall outside the scope of these timings.

| Operation | Before | After | Speedup |
| --- | ---: | ---: | ---: |
| Contiguous fill mask across the entire texture | 51.6 ms | 3.6 ms | 14.33× |
| Global replacement mask, tolerance 255 | 54.5 ms | 2.8 ms | 19.46× |
| Mask dilation, 32-pixel radius | 74.1 ms | 5.9 ms | 12.56× |
| 256-entry palette applied to 64 source colors | 162.3 ms | 4.3 ms | 37.74× |
| 80-point stroke inside a selection in one event | 355.3 ms | 7.9 ms | 44.97× |

The brush retains all intermediate points and composites the result once per event. Short strokes therefore benefit less. Color correction reuses the result for each source color within a pass, then applies each pixel's mask and opacity. A photograph with thousands of distinct colors benefits less from reuse.

## 3D brush hover

Both versions use the same front view, fixed camera, 1,280 × 800 window and 720 × 642 canvas with SwiftShader software rendering. Each scene gets one warm-up pass followed by five alternating nine-point passes per version. The test verifies UV coordinates and sampled colors, then measures the median of 45 events per version, waiting for WebGL completion by reading a pixel.

| Scene | Before | After | Speedup |
| --- | ---: | ---: | ---: |
| Studio | 26.5 ms | 24.4 ms | 1.09× |
| Isanth cargo hold | 194.9 ms | 55.3 ms | 3.52× |
| Trade Outpost room | 177.6 ms | 63.1 ms | 2.81× |

Vertex calculations are shared while the pose remains unchanged. With a fixed camera, brush movement reuses environment lighting. The regression test checks brush movement, cache refresh after a lighting change and the difference from a full render. Rotation and dynamic shadows retain full rendering.

## Animation and the 60 fps threshold

**SwiftShader missed the threshold.** The standard test returned exit code 1 for both versions. The table shows nine results from successive runs in frames per second. On eight logical processors, the one-minute load average was 2.32 at the start of the baseline run and 9.51 at the start of the modified run. These server measurements alone cannot establish whether the code caused a gain or loss.

| Scene | 100% before → after | 50% before → after | 33% before → after |
| --- | ---: | ---: | ---: |
| Studio | 40.85 → 24.90 | 49.13 → 59.91 | 58.21 → 59.70 |
| Isanth | 18.75 → 10.77 | 25.73 → 46.12 | 31.43 → 59.50 |
| Trade Outpost | 19.01 → 23.65 | 30.35 → 51.61 | 34.34 → 58.60 |

To reduce load effects, a second test at 100% alternated the two versions over four rounds per scene, with one second of warm-up and four seconds of measurement per run. Median frame rates rose from 24.71 to 27.85 fps in the studio, 12.24 to 13.19 in the Isanth and 21.10 to 22.16 in Trade Outpost. The threshold remains 60 fps.

## Functional checks

`npm test` passed the [mandatory per-file threshold](coverage-peinture.json) across 49 modules. All 5,048 lines and 1,981 branches were covered. `node test/check-witness.js` checks Signal-12 markers from the front, back and without the helmet. The export matched the reference example. The StarMade 0.305.11 classes returned all four textures byte for byte. These checks used neither a physical GPU nor a second client.

## Reproducing the measurements

Follow the [repository prerequisites](../README.md#environment). From the repository root in Bash, use the same browser and run graphics tests sequentially. The baseline revision must be present in Git history.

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

Painting and hover results go to `.tmp/bench-paint.json` and `.tmp/bench-hover.json`. Alternating runs go to `.tmp/bench-animation.json`. Each version writes its frame rates to its own `.tmp/performance.json`. The frame rate script exits with code 1 if any configuration falls below 60 fps.
