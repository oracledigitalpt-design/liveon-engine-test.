# LIVEON private Studio
Isolated from the commercial Generic. No deployment performed.

## Cloudflare handoff
1. Create dedicated D1, bind as DB in wrangler.toml, apply schema.sql.
2. Run node build.mjs from studio-private; deploy Worker with generated dist assets.
3. Configure Cloudflare Access for Studio root / and /api/* only. Public /liveon/*, /liveon-assets/*, /order/* and /public/* must remain reachable without login. Set ACCESS_ISSUER and ACCESS_AUD to the actual Access application values.
4. Provision stores with lowercase owner email, unique lowercase slug, approved logo and catalogue. Use parameterized SQL; never accept arbitrary customer uploads. Prices are integer cents or null for quotation. Durations are integer minutes. Keep published=0 until owner explicitly publishes.
5. Verify two distinct owners cannot list or modify each other's stores; verify draft changes are invisible until publication, stale revisions return 409, unauthenticated Studio requests return 401, public catalogues remain reachable, booking duration fits opening hours and commercial links use the correct recipient.

Bookings are requests, not confirmed reservations. No availability calendar, holiday exceptions or overnight intervals. No automated provisioning or rollback UI. Validate real iPhone rendering and image performance before release. Do not modify the Generic campaign route.
