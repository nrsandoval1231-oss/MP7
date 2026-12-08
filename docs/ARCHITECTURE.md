# Architecture

Static Astro + TypeScript; native CSS first, minimal client JavaScript. The seven routes cover Home, Sessions, Book Training, Camps, About, Coaching and Shop. Sessions uses the established `/programs/` URL. About includes contact status. Coaching and Shop have pending details. Managed booking and camp registration, parent waiver and payment; provider qualification must prove capacity enforcement, consent linkage, confirmations, calendar sync, refunds and mobile accessibility. No custom scheduler, accounts, database or athlete data persistence.

Local development -> protected preview -> approved production. No public preview or live payment until authorized. Separate demo and production content; fail closed when production content or integrations are missing. No tracking personal information. Use a coach-editable provider/CMS only after qualification. Static hosting target: Cloudflare Pages, not provisioned.

Acceptance: keyboard navigation, responsive 375px layout, visible booking CTA, no unapproved claims, no real data in demo, reproducible build, later mobile performance/accessibility audits and end-to-end provider tests.
