# LacagemArt — XTHINKMESTRE / REBORN
- Objective: rebuild the existing 3D commercial preview, retaining actual user-supplied helmet, motorcycle and wheel assets and preserving other LIVEON demos.
- Repository: oracledigitalpt-design/liveon-engine-test.; branch demo/lacagemart-reborn; path previews/lacagemart.
- Parent verified checkpoint: 5e2f6b254b34fe0cc6f4c54df7f135dd72f3074b.
- Protected baseline: demo/lacagemart-custom, main and existing public preview; no changes outside this path.
- Source: index.html and atelier.js. Assets: original motorcycle-helmet.glb, sport-motorcycle-v1-lod0.glb, wheel.glb; Roda .glb retained. Asset license not independently verified. Real models serve as visual heroes; no invented business imagery or contacts.
- Build: static ES modules using Three.js 0.169.0 via jsDelivr; serve directory via python -m http.server 8000. No secrets or new paid services.
- Milestone: retrieved main published baseline (cinematic three-model sequence, critically damped spring, gesture-driven audio, bottom view and replay); adapted that sequence into the new isolated atelier, with skip/replay, texture preservation versus uniform lacquer, stable labels and responsive camera framing. Redesigned pearl-white responsive editorial atelier; model loading, camera transitions, raycast material selection, per-product local edits, finishes, intensity, compare/reset, sound after gesture, configuration summary, local export and screenshot export implemented in source.
- QA: source not yet executed against actual models; browser runtime and visual QA required at 375/390/430/768/1280/1440. Direct container DNS to GitHub and jsDelivr failed. Material names are derived from actual meshes at runtime; semantic paint-zone/texture masking and decal/interior coverage not verified. No generated companion assets integrated.
- Next: run actual browser QA with all models and controls, validate material mapping/texture behavior, produce original visual assets where required, review screenshots, verify licensing, then isolate publication and check live revision. No production homologation.
- Published URL (existing, not updated by this commit): https://oracledigitalpt-design.github.io/liveon-engine-test./lacagemart/
- Update: 2026-12-27.

- Isolated QA suite: previews/lacagemart/qa.mjs and .github/workflows/lacagemart-qa.yml; runs only on demo/lacagemart-reborn, no deploy. Test execution and artifacts pending verification. Use pinned Three.js and Playwright installed by CI.

- Binary GLB JSON metadata inspected through GitHub: helmet 11 materials incl. liner and decal, motorcycle 11 material definitions across nine meshes, wheel one material. Added real semantic labels, reversible original decal visibility, texture safeguards, and credits. Helmet metadata CC BY 4.0, motorcycle CC0 1.0; wheel license unknown. Asset manifest added.
- QA run 52171444978 failed during browser installation, not application runtime: ubuntu-latest resolved to unsupported Ubuntu 26.04 for Playwright 1.51.1. Pin runner Ubuntu 24.04 and rerun. No screenshots yet.

- Corrected actual motorcycle GLB compression compatibility: EXT_meshopt_compression and KHR_texture_basisu require MeshoptDecoder and KTX2Loader; both wired to pinned Three.js 0.169.0. QA intercept serves WASM with correct MIME. Finish selection overrides roughness/metalness maps; canvas capture preserves drawing buffer. Await latest QA results before publication.