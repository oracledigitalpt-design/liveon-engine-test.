# LIVEON — Privacy and security release requirements
Status: internal draft, not legal approval.
## Roles
Establishment generally controls customer order/booking purposes; PLUGUZ processes on its instructions where applicable and separately controls its own account/billing purposes. Confirm roles and execute Article 28 agreement before activation.
## Customer notice
Before collecting booking data, disclose actual controller identity/contact, purposes, lawful basis, recipients (hosting and selected messaging channel), retention, transfers/safeguards where applicable, rights and CNPD complaint route. Do not require marketing consent for orders. Do not request health or other sensitive information in notes.
## Acceptable use
No fraud, unlawful content, impersonation, unauthorized images, abusive traffic or unauthorized access. Merchant owns responsibility for accuracy, prices, fulfilment and lawful catalogue rights. Requests are not confirmed bookings. Preserve statutory consumer rights.
## Acceptance
Record authenticated contracting party, exact terms version and UTC acceptance timestamp in D1 before activation; no prechecked consent. Privacy notice is informational. Optional analytics/marketing require separate applicable consent and easy withdrawal. Do not enable optional tracking before consent.
## Data flow
Browser sends booking fields to Worker to prepare message; current order handler does not write booking records to D1. WhatsApp/mailto links contain personal data; do not log URLs, bodies or response payloads. External channel opens only on user action. Verify Cloudflare logging settings and subprocessors. Local storage contains cart/favourites/preferences, not booking contact fields. Verify necessity and disclose retention; provide clear-local-data control.
## Operational controls
Least privilege, Access MFA, owner-scoped queries, revision checks, encrypted transport, restricted production access, backup/restore test, retention/deletion schedule and incident register. Verify hosting locations and international transfer safeguards. Notify controller promptly of breaches; controller assesses CNPD notification within 72 hours where required and communication to affected people where high risk.
## Release blockers
Actual legal identity/contact, retention schedule, finalized merchant agreement and privacy notice, acceptance persistence, Access policy, D1 isolation tests, log review and abuse rate limits. No claim of full GDPR compliance until verified.
References: https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=pt ; https://www.cnpd.pt/organizacoes/areas-tematicas/consentimento/
