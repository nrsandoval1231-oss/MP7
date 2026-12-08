# MP7 release status

## Approved demonstration candidate

The owner approved the visual design, media, assets and brand implementation. The seven current routes share the approved design. Coaching and Shop show unconfirmed offerings as pending. Sessions uses the established `/programs/` route. The homepage uses the restored stadium hero and five service cards. Book Training and Camps use local simulations with synthetic choices. Approved artwork and review evidence remain outside Git and public CI.

The owner approved the updated homepage receiver glove and defensive back cleat artwork after reviewing it in the local build. The two images are stored in the private presentation overlay. The private build also shows the supplied training rates and contact details. The public build uses neutral demo content.

## Final QA

Production launch requirements are tracked in [RELEASE.md](RELEASE.md). The QA baseline was `82672115e0c668373491f63375180e2210673c16`. Release preparation changed documentation only.

The private review build at `5e9abf230db1a269e9681c438827f00224fd5829` showed the supplied rates and contact details. The final artwork was checked at 320, 375, 960 and 1440 pixels. Both assets loaded from the Windows launcher's embedded package when tested with PowerShell.

- The pinned Chromium suite passed 95 checks on the private preview. A separate 320px run passed 36 repeated receiver and defensive-back booking and camp checks.
- All eight routes loaded at 320, 375, 851, 960 and 1440px. Automated accessibility scans at 375 and 1440px passed on all routes. The browser suite also verified keyboard navigation, focus, reduced motion and the absence of storage or network side effects from the demo actions.
- Titles, descriptions, English language metadata, a single primary heading, all internal links and fragments, and `noindex,nofollow` were verified across the preview. Production search configuration depends on the approved domain and page copy.
- Synthetic Chromium performance at 375px used three cold runs per route, 150 ms network latency, 1.6 Mbps download and 4× CPU slowdown against loopback. Route median LCP ranged from 0.72 to 2.12 seconds. The highest route median cumulative layout shift was 0.0018. Median transfer sizes ranged from 381 to 786 KiB. Hosted staging and real-user metrics remain outstanding.
- Astra independently verified neutral and private builds for all eight routes at 375 and 1440px, including bookings, camp previews, keyboard and reduced-motion behavior, and supplemental accessibility checks on Coaching, Shop and Tryouts. The independent local run used Node 24.22.3. The repository's release checks use Node 22.23.4 on standard GitHub-hosted runners.

## Release gates

The visual approval covers the reviewed design. Live business details, approved providers, production search configuration, verified hosting and domain access, rollback and exact-revision deployment authorization remain open. The [release checklist](RELEASE.md) details each requirement.
