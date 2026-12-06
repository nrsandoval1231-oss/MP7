# Browser quality gate

From the repository root, run `npm ci`, `npm run build`, and `npm --prefix quality ci`. Then run `cd quality`, `npx playwright install chromium`, and `npm test`.

Both lockfiles are committed. CI runs the built site at 375px and 1440px. Axe checks are automated coverage, not full accessibility certification. Screenshots are local review evidence, not approved visual baselines. Add reviewed screenshot comparisons and keyboard/booking journeys after design approval. Public CI must not publish screenshots, traces, or HTML reports. Use synthetic content only in public CI.
