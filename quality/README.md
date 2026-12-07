# Browser quality gate

From the repository root, run `npm ci`, `npm run build`, and `npm --prefix quality ci`. Then run `cd quality`, `npx playwright install chromium`, and `npm test`.

The suite checks all five routes at 320px, 375px, 768px, 982px, and 1440px, navigation and noindex metadata, simulated WR/DB booking and camp flows, keyboard access, reduced motion, configured font loading, and the absence of storage or network side effects during simulated actions. Axe checks are automated coverage, not full accessibility certification. Screenshots are local review evidence, not approved visual baselines.

Both lockfiles are committed. Public CI uses synthetic content only and must not publish screenshots, traces, or HTML reports. For an externally built site, set `MP7_BASE_URL` to its HTTP loopback preview URL; this skips the suite's preview server. Any external preview URL, external evidence setting or private content setting activates private-safe mode: supply `MP7_PRIVATE_EVIDENCE_DIR` as an absolute directory outside all Git repositories. These runs reject CI, place reports/results in separate external directories, and disable screenshots and traces. Keep that evidence directory private. A default run with none of these settings uses the native public-safe preview and local evidence paths.
