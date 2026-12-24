# Remaining work — florentalbert.fr

Status as of 2026-12-24: content reviewed, Playwright tests and CI green on every pull request (axe included), `main` protected, security review done, Docker image published on GHCR (first publication on 2026-12-08, package public). Hosting chosen: an OVH VPS-1, deployment by hand; site online at https://florentalbert.fr, tech watch notes included. Last Lighthouse audit: 2026-12-24, on production (100/100/100/100).

## 1. Content

- [x] E-mail, photo, CV, GitHub and LinkedIn URLs, tech watch sources.
- [x] Content review of 2026-12-07: hero, expertises, À propos intro and principles, Veille page, footer.
- [x] Mentions légales: personal site, no publisher address (LCEN art. 6-III-2, decision of 2026-12-03); personal data (no cookie, no analytics, server logs, e-mail; log retention not stated; security service receiving suspicious IP addresses named, 2026-12-24).
- [x] Mentions légales, host: OVH SAS (the VPS is at OVH), 2 rue Kellermann, 59100 Roubaix, +33 9 72 10 10 07. Phone confirmed on 2026-12-07 in the RIPE database (organisation ORG-OS3-RIPE, holder of OVH's AS16276) and in OVH's RDAP record for ovh.com.

## 2. Tests

- [x] Playwright tests (DESIGN.md §13): visual regression, veille content on real and test notes, accessibility, internal links. `docs/screenshots/` replaced by the Playwright baselines (2026-12-07).
- [x] Baselines generated in the Playwright container (Docker, 2026-12-07); `npm test` runs in the container.
- [x] CI workflow `.github/workflows/ci.yml` (DESIGN.md §13): `astro check` and Playwright tests in the container on every PR and on `main`, report attached on failure.
- [x] GitHub ruleset on `main` (DESIGN.md §13, "Branch protection"): pull request required, **Tests** check required, no force push (2026-12-07).
- [x] GitHub ruleset: **Image** added to the required checks (2026-12-08).
- [x] Dependabot (`.github/dependabot.yml`, DESIGN.md §13): npm, Docker and GitHub Actions, weekly; the Playwright image follows `@playwright/test`.
- [ ] Dependabot PR #3, TypeScript 6 → 7 (major): **Tests** fails at `npm ci`, most likely because `@astrojs/check` 0.9.12 only accepts TypeScript 5 or 6. Waiting for a compatible release.
- [x] Dependabot PR #7, `actions/download-artifact` 7.0.0 → 8.0.2: merged (2026-12-08).
- [x] Weekly Trivy scan of the published image (`.github/workflows/image-scan.yml`, DESIGN.md §13), non-blocking, report in Security › Code scanning (2026-12-24).
- [x] First **Image scan** run (2026-12-24): 3 BusyBox CVEs (9 alerts), fixed in Alpine, waiting for the next nginx image rebuild.

## 3. Deployment (OVH VPS-1)

- [x] GitHub repository `florentalbert/florentalbert.fr` (public), pushed on 2026-12-07.
- [x] Image pipeline (DESIGN.md §12, DEPLOY.md): tested `dist/` → Docker image (pinned nginx) → GHCR, tags `main` and commit SHA, on every push to `main`; jobs **Tests**, **Image**, **Publish**. First publication green on 2026-12-08.
- [x] (checked on the server on 2026-12-24: hardening flags and log rotation in place, on the site and on the proxy) VPS-1: run the `main` image with the reference command (`docs/DEPLOY.md` §4), reverse proxy to port 8080 with HTTPS certificate, HSTS and permanent redirects (301 or 308) from `http://` and `www.` to `https://florentalbert.fr` (§5). GHCR package already public (anonymous pull checked on 2026-12-08). Limit the retention of the reverse proxy's access logs too (`docs/DEPLOY.md` §5).
- [x] Container log rotation (`--log-opt max-size=10m --log-opt max-file=3`, `docs/DEPLOY.md` §3): the legal notice promises a limited retention of server logs (2026-12-08).
- [x] Contact e-mail `contact@florentalbert.fr` tested (2026-12-08).
- [ ] Uptime monitoring, from **outside** the VPS (a check hosted on the VPS cannot report the VPS being down): `https://florentalbert.fr` every few minutes, certificate expiry, alert by e-mail. Options: a hosted service with a free tier (UptimeRobot, Better Stack…), or a self-hosted Uptime Kuma on another machine.
- [ ] Later, maybe: automate the deployment.
- [x] Security review of the image and CI (2026-12-07): open redirect fixed, security headers, `-slim` image pinned by digest, `persist-credentials: false`, image digest in the run summary; HTTP checks in CI (`tests/image/smoke.sh`).
- [x] nginx without root (security review, point 4): user 101, port 8080, read-only filesystem; documented in `docs/DEPLOY.md` (2026-12-08).
- [ ] Once online:
  - [x] through the reverse proxy: `tests/image/smoke.sh https://florentalbert.fr` (codes, redirects, headers), plus HSTS and the `http://` / `www.` redirects (2026-12-24; one harmless failure on `//`, explained in `docs/DEPLOY.md` §5);
  - [x] share preview with LinkedIn Post Inspector (2026-12-24): image, title, description and canonical URL correct;
  - [x] structured data with Google's Rich Results Test (2026-12-24): valid `ProfilePage` on `/`; nothing detected on `/a-propos` and `/veille`, as expected (`AboutPage` and `Blog` have no rich result);
  - [ ] Search Console: register the site and submit `sitemap-index.xml`;
  - [x] Lighthouse 13.9.1 on production (2026-12-24), `/`, `/veille`, `/a-propos`, `/mentions-legales`, mobile and desktop: performance, accessibility and best practices 100, SEO 92. The only SEO failure is a false positive: the CSP (`default-src 'none'`, no `connect-src`) stops Lighthouse from fetching `robots.txt`, which is valid;
  - [x] `connect-src 'self'` added to the CSP (2026-12-24) to clear that false positive;
  - [x] Lighthouse again after the deployment (2026-12-24): 100 everywhere, SEO included.

## 4. To check manually

- [x] Firefox (2026-12-24).
- [ ] Real screen readers: NVDA and VoiceOver.
- [x] Real phone (2026-12-24).

## 5. Project hygiene

- [ ] `npm audit`: 7 vulnerabilities on 2026-12-24 (2 high, 5 moderate), in dependencies of `astro` (`svgo`, `css-select`, `css-what`, `domutils`) and of `@tailwindcss/typography` (`postcss-selector-parser`): build tools, absent from the image. No clean fix for now: `npm audit fix --force` would downgrade Astro to 5.x.

## Decisions kept

- Tech watch notes: the summary is optional, notes without one are fine as they are (2026-12-24).
- Test notes build (`tests/fixtures/veille`, `VEILLE_DIR`) kept for now (2026-12-07). HTML mockups deleted, replaced by the Playwright baselines (2026-12-07).
- No per-note page for the tech watch: the card is the only display of a note (2026-12-02). Notes are added by hand (the RSS sync was removed on 2026-12-07).
- Accessibility, 3 minor points left as is (2026-12-02): long accessible name of tech watch cards and "(nouvel onglet)" in their h2; unnamed `aside` ("Sources que je suis", "En bref"); reading of "2025 — 2026".
- "En conférence" keeps the section h2 size for consistency, even though the screenshot shows it smaller (2026-12-02).
