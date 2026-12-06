# Browser quality gate

From repository root: npm ci; npm run build; npm --prefix quality ci; npm --prefix quality exec -- playwright install chromium (run from quality directory if needed); npm --prefix quality test.
The quality toolchain is separate from production dependencies. Commit its generated lockfile before permanent qualification. CI smoke tests run against the built static site at 375px and 1440px. Axe checks are automated coverage, not full accessibility certification. Screenshots are review evidence, not approved visual baselines. After design approval, add reviewed screenshot comparison baselines and keyboard/booking journeys. Never upload customer or athlete imagery or private screenshots to public CI artifacts.
