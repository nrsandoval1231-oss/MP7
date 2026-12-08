# Environment contract
## Local
Node 22.23.4, npm ci, npm run dev. For verification: npm run validate; npm test; npm run build; npm --prefix quality ci; from quality run npx playwright install chromium and npm test. Use synthetic non-personal data only.
## Protected preview (target, not provisioned)
Cloudflare Pages static build with access control covering every reachable preview hostname and asset endpoint, including direct provider URLs and branch aliases. Verify unauthenticated denial, authenticated access, and absence of alternate public routes before sharing. Noindex is defense in depth, not access control. Disable live integrations; use simulation without real personal/payment information. Never commit private customer content to public source or publish it via public Actions reports, logs, artifacts or builds.
## Production (target, not provisioned)
Separate approved deployment target, client-controlled domain, HTTPS, approved brand/content, tested managed scheduling/registration/payment/waiver flows, production-specific configuration and rollback. No production secrets in static output. Release requires explicit owner authorization for exact revision and verified provider/configuration. Merge does not authorize deployment.
## CI
Public standard GitHub-hosted runners; read-only tokens, immutable action pins, committed locks, bounded execution. Browser evidence is public-safe placeholder only. Before introducing customer content, disable public screenshot/report/trace uploads or prove their contents safe. No auto-deployment workflow.

## Optional local presentation overlay
The default source and build use neutral demonstration content. An approved local presentation may be supplied with `MP7_PRIVATE_CONTENT_DIR`, an absolute directory outside Git working trees. That directory contains `content.json` and an `assets/` directory. Private builds write to the overlay's `build/` directory, and private mode is rejected in CI.

The supported JSON objects are:

- `brand` with optional `name`, `tagline`, `footer`, `faithStatement` and `lockup`.
- `hero` with required `title`, `image` and `alt` for private builds. Optional keys are `eyebrow`, `line`, `description`, `position`, `shield`, `shieldAlt`, `stripImages`, `equipmentImages`, `ladderImage`, `panelTexture`, `apparelImage`, `serviceDescriptions` and `serviceImages`. The two equipment images are WR then DB. Service descriptions and images follow the five homepage card positions in order: Sessions, Camps, Coaching, Book Training and Shop. Older overlays may still contain a sixth entry, which the homepage skips. Omit equipment images for the approved photo-free position cards. The legacy strip image list accepts four entries.
- `fonts` with optional `display` and `body`. Supply licensed files and retain their notices in private storage.
- `pages` with optional images for `programs`, `camps`, `book`, `about`, `coaching`, `shop` and the legacy `tryouts` key. The current site shows no Tryouts page.
- `portraitPositions` optionally enables portrait framing for a page image that supports it using a CSS object position.
- `business` with optional `contact` and `trainingRates`. Contact accepts `name`, `role`, `phone`, `email` and `locality`. Training rates contain a `private` list and a `team` list of `label` and `amount` pairs. Include the billing wording supplied with each amount. The optional business information renders in private reviews; public CI continues to build with placeholders.

Asset fields use local `/filename` paths under `assets/`. Keep the overlay, private output and review evidence outside public source and public CI.

For private browser checks, set `MP7_PRIVATE_EVIDENCE_DIR` to an absolute directory outside Git working trees. Review the browser-check instructions for loopback preview and evidence controls. These options provide local separation, not hosting access control or a sandbox.
## Acceptance
Local and CI build checks, current-head browser tests, access control probes for preview, independent verification, approved release record. See the [release checklist](RELEASE.md) for remaining business information, integration checks, and deployment and rollback preparation.
