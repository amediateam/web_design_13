# STACKER V2 — App Router architecture
## V1 acceptance
Run 49716252796: 5/5 unit tests, 20/20 browser tests, build 798ms. Vite baseline accepted locally. Original parity/source HOLD.
Artifact 16961114130 independently inspected: 30 HTTP records, 20 SHA-256 metadata entries, 8 pages, 10 JS responses (624865 bytes), 10 map 404. Archive hash in evidence/v1-acceptance.json. Hashes attest recorded responses only; raw historical bodies unavailable.
## V2 implementation
Separate apps/next project; original Vite files unchanged. Explicit eight App Router pages, root server layout, server page compositions, client islands for interactive navigation, demo tabs and pricing. Local components migrated from our V1 independent code; no original proprietary source. Neutral visual design and synthetic data remain. Unknown billing and real services remain HOLD.
Next 16.3 range chosen for Turbopack; resolved versions and lockfile produced by CI, not committed yet. The app is manually constructed; create-next-app was not run. See https://nextjs.org/docs/app/getting-started/installation and https://nextjs.org/docs/app/api-reference/turbopack.
## Public architecture
Next.js static chunk paths and Turbopack filename observed; original exact Next version, server/client boundaries, module identities and module-to-module dependencies not established. New bounded audit records public route links, sitemap candidates, page/chunk edges and syntactic signals; no source copying or execution. No claims of full coverage. Candidate module markers, if any, are not original component names.
## Acceptance
V2 build, browser, parity and new architecture audit pending CI. Original pixel parity, API contract, annual billing, exact source tree and original module graph HOLD. No deployment.

## Measured architecture (run 49716669470)
Artifact 16962765116: 19/19 HTTP 200, all 19 hashes match V1 corresponding historical records. Eight sitemap routes, 66 page/chunk edges, 56 distinct route links, eight shared chunks, Home-only 17jpd2d-trcaj.js and Pricing-only 34kfukjlfan9a.js. Eight Flight markers, nine Turbopack-marker chunks, 172 distinct heuristic numeric candidates, zero literal import candidates and no source map directives. Original module graph remains HOLD. Six solution pages share the same coarse structural counts; this supports our own common view, not exact original component identity.
## Regression
Run 49716669370: Vite 5/5 unit, 20/20 browser, build 771 ms. All historical code/config unchanged, only README and V1 documentation updated. Next build and unit steps successful; browser final logs pending at evidence snapshot. See evidence/acceptance-v2.json.

## Final V2 local acceptance
Run 49716669470 / job 153149970847 completed successfully. Next.js 16.5.2, React and React DOM 19.3.1 resolved; Turbopack compile 1909 ms; 5/5 unit and 28/28 browser, zero skipped or flaky. Artifact 16962596440 contains JSON results, four Next manifests and a 71-package lockfile (hashes in acceptance register). All eight expected user routes in app-path-routes-manifest. Lockfile remains in CI evidence, not checked into repository; dependency ranges are not frozen. V2 local acceptance PASS for implementation commit e3abb7808d18a3aa7bf08719f32b2464cb3b549c. Subsequent commits are evidence/docs only. Original component/module identity, interaction and visual parity, APIs and yearly billing HOLD. No deployment.
