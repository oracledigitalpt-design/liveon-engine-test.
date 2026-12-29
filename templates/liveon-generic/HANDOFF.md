# Generic niche asset integration
- Branch: generic-niche-assets-20261228
- Parent asset checkpoint: a400ede91b3bc724d766f4c630125af41ceb2263
- Baseline: main 8ffa467614b7ba6f6335691d8cb8637e4333886d
- Scope: only Generic template and preview; no existing customer site, engine, or deployment workflow changed.
- Reusable inventory: asset-library/generic/manifest.json. {"fashion":5,"barber":3,"beauty":23,"food":23,"automotive":0,"universal":0}. All assets use pinned URLs; six public store media cutouts copied into LIVEON.
- Pending categories have explicit placeholders, never unrelated images. Pricing remains zero in the illustrative template.
- QA: repository source paths enumerated; sample visual checks; catalog ID and URL uniqueness checked. Browser QA and alpha audit of every asset still required; no production approval.
- Publication: isolated branch; main and published Pages unchanged. Do not trigger heavy portfolio build solely for this Generic change.
- Next: acquire approved neutral automotive imagery and missing fashion/barber categories; verify in isolated browser preview before promotion.

## Segregation audit — 2026-12-28
- Verified all 54 source paths at pinned remote revisions; no missing paths or duplicate Git blobs.
- Introduced exact URL ownership whitelist and category validation for every catalog item and image rendering; wrong-niche URLs are rejected and use neutral placeholder only. Storage is now isolated by project path and niche; unconfigured items cannot enter the bag. Corrected choripan category to Sanduíches.
- Re-run `node asset-library/generic/audit-niches.mjs` for static regression checks. Full visual/alpha/browser QA remains open. Isolated branch only; no Pages deployment.

- Individual visual classification completed for all 54 catalog images. No wrong-niche images found; corrected sandwich category confirmed visually. Some food and fashion recuts retain edge artifacts; beauty editorial images retain intentional background. Classification pass does not imply alpha or production approval.
- Static QA: 746 assertions passed, 0 failures; browser JavaScript syntax parsed successfully; remote source paths 54/54. Published Pages remains unchanged.

## User-provided sheets — 2026-12-29
- 81 new individual WebP files from nine original sheets, preserved in asset-library/generic/uploads/20261229.
- 135 total catalog references, seven isolated profiles. Added sport profile; split haircuts across barber and beauty; flagged streetwear graphics. No new engine or deployment.
- Exact source URLs pinned to asset commit 5c931a378ba1bf071210dc9408e8587e291e8614. Original checksums verified; alpha quality remains provisional; illustrative helmet finish, not safety certification.
- Run node asset-library/generic/audit-niches.mjs; browser QA and publication still pending.

## Second user-provided batch — 2026-12-29
- Preserved two original sheets and 18 individual WebP files in asset-library/generic/uploads/20261229-02.
- Automotive / Veículos: nine; Fashion / Calças: nine. Total 153 catalog references. Existing categories and seven profiles unchanged. Illustrative car styling; no claimed vehicle make/model or paint specification.
- Original checksums and exact URL ownership verified. Source asset commit 4968c386779250982606a9399b258aa738b2288e. Alpha edge quality provisional; browser QA and publication pending.
