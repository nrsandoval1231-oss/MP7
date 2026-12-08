# MP7 production preparation

## Current functionality

| Area | In the reviewed build | Required for production |
| --- | --- | --- |
| Home, Programs and About | Responsive pages, position paths and contact status | Confirm service descriptions, coverage area, facility addresses, staff and public contact details |
| Book Training | Wide receiver and defensive back selections, sample formats and a local summary. The private build can show supplied training rates | Confirm session eligibility, availability, duration, capacities, rate effective date and billing unit, supervision, and refund or cancellation terms. Qualify an owner-approved scheduler and its confirmation and calendar flows before enabling online booking |
| Camps | A local preview of position and camp format | Confirm dates, venues, age requirements, staffing, capacity, equipment, pricing and cancellation terms. Qualify automated capacity enforcement, registration and confirmations |
| Coaching, Shop and Tryouts | Review pages and pending details. The Shop grid shows illustrative categories | Confirm coaching plans and delivery, apparel catalog, stock, prices, sizing, tax, shipping and returns, and tryout dates, locations, age or eligibility rules and evaluation process |
| Contact, payments and consent | The private build can show supplied phone and email links. The forms remain simulations | Confirm the contact destination for publication. Approve privacy, parent consent, waiver, retention and refund policies. Use approved managed providers for personal data, payment and waivers |

The session and camp controls update the page without submitting information. They create no reservations, registrations or payments. The current output is suitable for a protected demonstration build.

## Prepare a protected deployment candidate

1. Fetch the merged revision and run the local checks in [README](../README.md) and the completed GitHub-hosted CI for that revision.
2. Build with Node 22.23.4, the committed lockfile and the approved private presentation overlay described in [ENVIRONMENTS.md](ENVIRONMENTS.md). Run `npm ci`, then `MP7_PRIVATE_CONTENT_DIR=/absolute/path/to/approved-overlay npm run build`. Review and checksum the static output under the overlay's `build/` directory. Keep the input and output in owner-approved private storage.
3. Use the approved Cloudflare Pages account or an owner-approved replacement. Configure authentication for the preview hostname, the provider-assigned hostname, branch aliases and asset URLs before uploading anything private. Verify anonymous denial and authorized access independently, then test the expected redirects, all eight routes, equipment and lockup assets, mobile navigation, keyboard access and demo controls.
4. Record the source revision, artifact digest, deployment ID, configured domain and authentication checks with the owner. Use a separate production target and confirm who can deploy or roll back.

## Production launch gates

- Verify the owner-controlled hosting account and domain, DNS changes, HTTPS, redirects, contact and ownership details, rights for media and fonts, and cost approval if the selected service requires it.
- Replace demonstration copy and pending states with confirmed business information. Verify booking and registration providers in their test modes, including full-capacity handling, confirmation delivery, parent consent and waivers, refunds, calendar synchronization, failure recovery and keyboard accessibility. Keep credentials in the provider or server configuration outside the static site.
- The reviewed build uses unique page titles, page descriptions, English document language and `noindex,nofollow`. Once the live domain and approved page copy are known, prepare page-specific search descriptions, canonical URLs, a sitemap, crawl rules and indexability on the production build. Keep protected previews non-indexable. Verify mobile performance against a hosted staging instance and measure real-user data after launch.
- Agree on the previous safe deployment or a controlled holding page, rollback owner, rollback procedure and rollback triggers. Verify access to the provider's rollback controls before a release. If live checkout or booking misbehaves, pause the provider intake, revert to the safe deployment, then retest each journey and inform the owner.
- Obtain explicit approval for the exact production revision and verified target before publishing. Record the final smoke checks after publication.
