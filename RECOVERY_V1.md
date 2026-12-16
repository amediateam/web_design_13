# V1 — public content discovery and independent reconstruction
## Findings
Eight public marketing routes observed (see evidence/routes.json). Direct local HTTP failed DNS. Web-rendered content exposed headings, links, three home use-case controls and billing period controls, but no raw HTML, script URLs, bundle bytes or source maps. robots.txt and sitemap.xml unavailable via the web reader. React/Vite in the original remains a hypothesis; this lab deliberately uses React/Vite as requested.
## Scope
Independent code with paraphrased copy, synthetic demo records, neutral visual identity, no third-party media or original source reproduction. No authentication, payment, real data sync, external API calls or credentials. Exact component identifiers, dependencies, environment variables, lazy boundaries, API schemas and visual parity remain HOLD. Source map count and original module count verified: zero; not a claim of absence.
## Audit method
Bounded public GETs to the eight observed pages, robots and sitemap; script/link references, same-origin JS imports, standard source map comments/headers and adjacent .map candidate. No guessed directories, login, evasion or private endpoints. Audit records status/type/size/hash and map metadata, not raw bodies or source contents. Stop on 401/403/429; do not claim successful retrieval from HTML fallback. Results remain NOT_RUN until CI evidence.
## Acceptance
Local routes: implemented, runtime HOLD until tests execute. Unit/browser/build: NOT_RUN at commit. Original pixel/behavior parity: HOLD. Original JS mapping: HOLD. No public deployment.
## Sources
Public route URLs recorded in evidence/routes.json. Pricing page observed monthly 79/179/349 USD; annual rates unknown.

## Actual first CI results (supersedes initial NOT_RUN)
Run 49716084959 / artifact 16961114130: 30 requests, 8 HTML 200, robots and sitemap 200, 10 JS 200 totaling 624865 bytes, all 10 adjacent maps 404. Next.js paths on all eight pages and a Turbopack-named runtime. Vite is only the requested local lab architecture. No original module IDs recovered. Five unit tests passed and Vite build passed. Playwright installation failed because ubuntu-latest resolved to unsupported Ubuntu 26.04; pin Ubuntu 24.04 and retest without repeating original-site discovery. Public discovery now manual only. No exact parity claim.

## Final local V1 acceptance
Run 49716252796, job 153148584045: 5/5 unit, 20/20 browser, Vite build 798 ms. Local baseline PASS; original parity and source HOLD. See evidence/v1-acceptance.json.
