# Migration to Node.js 24 — December 15, 2026

Local checks ran on Linux with Node.js 24.24.0, npm 11.21.3 and StarMade 0.305.11 assets (build 20261012_094029). GitHub validation retains its 0.304.7 reference dataset.

- Both SDKs were rebuilt from the CI revisions of StarMade-Decoder 2.5.2 (`b1b8500`) and StarMade-3D 1.4.2 (`f160eda`). After a clean install, all 437 files produced by `npm run build` matched those built with the local SDKs, where Decoder also has the native LZ4 module.
- `npm run pack:release` generated both archives with `engines.node` set to `>=24.0.0`. For each archive, `packaging/consume.sh` verified the SHA-256 checksum, installation, site generation, offline painting, help, export and ZIP. Both npm audits of production dependencies reported zero vulnerabilities.
- `node test/check-witness.js` checked Signal-12 markers from the front, back and without the helmet, then checked all four OpenGL textures with a graphics-capable JDK 24 and the game classes. All four PNGs matched byte for byte after re-export. This check excludes multiplayer sessions.
- Actionlint validated both workflows locally.
- `npm test` passed in Chromium with the mandatory 100% per-file threshold across all 49 modules in `src/`. The [per-file report](coverage.json) matches the new measurements for every metric (4,990 lines, 1,960 branches, 1,050 functions and 5,622 statements).
