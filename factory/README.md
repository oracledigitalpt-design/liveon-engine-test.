# LIVEON reusable factory (experimental)
Frozen source snapshot from the current pilot: reference/experience.html, catalog.html, pages.yml. Original asset sources and segmentation/build recipe remain in repository. Run node factory/build.mjs factory/example.json factory-output to generate HTML from scene/product arrays. This is a partial configurator: editorial copy, headings, CTA, theme and scene-specific CSS still require customization in the generated HTML. Supply food/ and catalog-assets/ from the reference workflow; never ship missing images. The example is illustrative, not a real restaurant.

## Release gate
Check alpha edges against white and colored backgrounds; preload/decode all assets; verify first product persists after intro; one gesture per action; sound cannot gate playback; no clipping or text collisions at 375,390,430,768,1280,1440 widths; cart quantities, red count, replay and keyboard/touch controls; stable white catalog; PWA launch and foreground refresh on actual iPhone; verify deployment URL and revision. Capture desktop/mobile screenshots and record failures. No production homologation until Gustavo approves visual result. Do not send orders to real businesses without authorization.

## Reuse order
Existing engines > configure > brand-specific assets and editorial direction > isolated preview > QA > approval. Preserve 60/30/10, Bodoni/DM Sans where appropriate, tactile feedback without blocking animation, and permanent URL. Never assume a successful commit is a successful deployment.
