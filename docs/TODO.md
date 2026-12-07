# Remaining work — florentalbert.fr

Status as of 2026-12-07: content reviewed, build OK, `astro check` with no errors. Hosting chosen: a VPS with Coolify. Last full audit (2026-11-25, before the content review): axe 0 violations (5 pages × 1280/390 px), Lighthouse 100/100/100/100.

## 1. Content

- [x] E-mail, photo, CV, GitHub and LinkedIn URLs, tech watch sources.
- [x] Content review of 2026-12-07: hero, expertises, À propos intro and principles, Veille page, footer.
- [x] Mentions légales: personal site, no publisher address (LCEN art. 6-III-2, decision of 2026-12-03); personal data (no cookie, no analytics, server logs, e-mail; log retention not stated).
- [ ] Mentions légales, host phone number: OVH's official legal notice (ovhcloud.com/fr/terms-and-conditions, checked on 2026-12-07) gives the name and address (OVH SAS, 2 rue Kellermann, 59100 Roubaix) but no phone number. The one on the site (+33 9 72 10 10 07, customer service, "1007" from France) only comes from the OVHcloud community forum: confirm it with OVH.
- [ ] Mentions légales: if the VPS is not at OVH, update the host.

## 2. Tests

- [x] Playwright tests (DESIGN.md §13): visual regression, veille content on real and test notes, accessibility, internal links. `docs/screenshots/` replaced by the Playwright baselines (2026-12-07).
- [x] Baselines generated in the Playwright container (Docker, 2026-12-07); `npm test` runs in the container.
- [ ] Test notes build (`tests/fixtures/veille`, `VEILLE_DIR`): trial, keep it or not.
- [x] CI workflow `.github/workflows/ci.yml` (DESIGN.md §13): `astro check` and Playwright tests in the container on every PR and on `main`, report attached on failure.
- [ ] GitHub ruleset on `main` (DESIGN.md §13, "Branch protection"): pull request required, **Tests** check required, no force push.
- [ ] Dependabot for GitHub Actions, the Playwright image and npm (keep the image tag and `@playwright/test` in step).
- [ ] Mockups (`docs/mockups/`): copy outdated, update or delete.

## 3. Deployment (VPS with Coolify)

- [ ] GitHub: create the repository and push.
- [ ] Coolify: deploy the static `dist/` on every push to `main` (nginx config: `docs/deploy/nginx.conf`). CI exists (tests), deployment does not yet.
- [ ] 301 redirects from `http://` and `www.` to `https://florentalbert.fr`, and HTTPS certificate.
- [ ] Once online:
  - [ ] HTTP codes of `/veille` (200), `/veille/` and `/veille.html` (301), `/nope` (404);
  - [ ] share preview with LinkedIn Post Inspector;
  - [ ] structured data with Google's Rich Results Test;
  - [ ] Search Console: register the site and submit `sitemap-index.xml`;
  - [ ] Lighthouse on production.

## 4. To check manually

- [ ] Firefox and Safari (tests done in Chrome only): `text-pretty` in Firefox, `role="list"` with VoiceOver.
- [ ] Real screen readers: NVDA and VoiceOver.
- [ ] Real phone.
- [ ] Paper printing.
- [ ] macOS: badges in `font-semibold` will look less bold than labels in `font-bold` (SF Mono has a 600 weight).
- [ ] Rendering of `font-sans` (paragraphs) on macOS, Windows and Linux: the system font varies from one platform to another.

## 5. Project hygiene

- [ ] First git commit (no commits yet).
- [ ] `npm audit`: 2 "moderate" vulnerabilities in `postcss-selector-parser`, a dependency of `@tailwindcss/typography` used at build time only. No clean fix for now.

## Decisions kept

- No per-note page for the tech watch: the card is the only display of a note (2026-12-02). Notes are added by hand (the RSS sync was removed on 2026-12-07).
- Accessibility, 3 minor points left as is (2026-12-02): long accessible name of tech watch cards and "(nouvel onglet)" in their h2; unnamed `aside` ("Sources que je suis", "En bref"); reading of "2025 — 2026".
- "En conférence" keeps the section h2 size for consistency, even though the screenshot shows it smaller (2026-12-02).
