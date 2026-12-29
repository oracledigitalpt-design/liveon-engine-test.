# LIVEON Connect — handoff

Feature branch `feature/liveon-connect` in Webcutz and liveon-engine-test. Production branches remain unchanged until integration QA. No new paid service. Existing Workers and two D1 databases only.

- CRM-first: admin chooses the existing customer's LIVEON workspace; commercial Client ID is reused. 
- LIVEON-first: admin activates the workspace and assigns a stable commercial ID, then reserves BIANA or WEBCUTZ if required. The CRM registration proves ownership using the same email and password as the existing Studio account and reuses the reserved Client ID. The normal fiscal fields and payment/access rules remain in force.
- Previously separate accounts: explicit admin association preserves the issued LIVEON canonical ID if present. Historical CRM identifiers remain internal for financial continuity. No automatic merging by email.
- Optional connection: administrator associates services by matching duration; standalone products work without the connector. CRM remains authoritative for availability; overlapping pending and confirmed bookings block the slot. Integrated requests are pending, deduplicated and written atomically. WhatsApp/email links remain available; no automatic message sending.
- Shared DB bindings: CRM worker LIVEON_DB = existing liveon-studio-db; Studio CRM_DB = existing webcutz. Registry and request tables are initialized by the application. No manual per-client Cloudflare setup.
- Validation performed in this session: 7 bridge checks and 5 admin/ID checks with mocked D1; 9 SQLite claim/booking tests; JavaScript syntax and LIVEON template transform checked. Full TypeScript/Vite build, real D1 deployment, two-tenant production tests, iOS browser and privacy/retention review still required before activation for real customers.
- Known limitation: service price edits are not synchronized across products; review prices on activation. CRM registration remains separate from Studio unless the admin reserves the upgrade. Existing historical financial IDs are not rewritten.
- Deploy safely: validate CRM build and both product hosts; deploy shared CRM code with binding, then deploy Studio branch with binding; test standalone and connected flows using synthetic data, confirm/cancel/rebook, suspension and reactivation, one ID and no duplicate. Do not publish actual customer data until passed.
