# Environment contract
## Local
Node 22.22.0, npm ci, npm run dev. For verification: npm run validate; npm test; npm run build; npm --prefix quality ci; from quality run npx playwright install chromium and npm test. Use synthetic non-personal data only.
## Protected preview (target, not provisioned)
Cloudflare Pages static build with access control covering every reachable preview hostname and asset endpoint, including direct provider URLs and branch aliases. Verify unauthenticated denial, authenticated access, and absence of alternate public routes before sharing. Noindex is defense in depth, not access control. Disable live integrations; use simulation without real personal/payment information. Never commit private customer content to public source or publish it via public Actions reports, logs, artifacts or builds.
## Production (target, not provisioned)
Separate approved deployment target, client-controlled domain, HTTPS, approved brand/content, tested managed scheduling/registration/payment/waiver flows, production-specific configuration and rollback. No production secrets in static output. Release requires explicit owner authorization for exact revision and verified provider/configuration. Merge does not authorize deployment.
## CI
Public standard GitHub-hosted runners; read-only tokens, immutable action pins, committed locks, bounded execution. Browser evidence is public-safe placeholder only. Before introducing customer content, disable public screenshot/report/trace uploads or prove their contents safe. No auto-deployment workflow.
## Acceptance
Local and CI build checks, current-head browser tests, access control probes for preview, independent verification, approved release record. Hosting remains blocked until provider access and configuration are verified.
