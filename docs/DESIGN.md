# Portfolio Florent Albert — Design spec

Source of truth for the design. The Playwright baselines (`tests/e2e/__screenshots__/`) are the **visual reference**. The code builds this look with **Tailwind CSS v4**, its classes and variables, and **HyperUI components**.

Sizes follow Tailwind's default scale (section 4), never exact pixel values.

In case of conflict: this document > Playwright baselines. The site's text is the reference for the copy.

---

## 1. Direction

- **Monochrome neobrutalist** style, built from HyperUI's "Neobrutalism" components: https://hyperui.dev/components/neobrutalism/
- Crisp 2 px borders, hard offset shadows (no blur), cream background, near-black ink.
- **Shadow is a signal**: it marks what is interactive (buttons, clickable cards) and the page's focal point (the photo). Nothing else has one.
- **One shape per content type**: cards for what can be clicked, dotted-line lists for career history and principles, plain text for the rest. No "everything in cards".
- The **dotted lines** (separators) echo the photo's dithering algorithm. They are the site's visual signature.
- A single color: the availability green.

## 2. Principle: Tailwind first, CSS as a last resort

Order of preference, from most to least desirable:

1. **Default Tailwind class** (`text-4xl`, `py-20`, `max-w-6xl`, `font-mono`, `text-balance`…).
2. **Class generated from a project theme variable** (`bg-paper`, `text-ink`…).
3. **Arbitrary value or property** (`shadow-[4px_4px_0_0]`, `[image-rendering:pixelated]`): only when nothing else exists, or when it comes from a HyperUI snippet.
4. **Hand-written CSS**: only in `src/styles/global.css`, already provided and complete. No other CSS file, no `<style>` in Astro components, no `@apply`.

Do not add a theme variable for a value the default scale already covers, even approximately.

## 3. Stack

- **Astro** + **Tailwind CSS v4**, installed with the Vite plugin `@tailwindcss/vite` (official method for Astro).
- **@tailwindcss/typography** for long-form content (section 5).
- **HyperUI is not a dependency**: it is a collection of HTML + Tailwind v4 snippets to copy and paste. Rules:
  - Start from the original HyperUI snippet and **change it as little as possible**: colors (mapping below), focus (section 8) and shadow, removed where the element is not interactive (section 4).
  - Each snippet lives in **one Astro component** (`src/components/`). Pages use the components, never the long class strings directly.
  - At the top of each component derived from HyperUI, a one-line comment states the source, in the frontmatter so it does not end up in the HTML: `// HyperUI: neobrutalism/buttons #2 Pressed`.
  - Variants go through Astro props (`variant="primary"`), not through classes added from the page.

### `src/styles/global.css` (provided)

It contains only:
- the import of Tailwind and the typography plugin;
- the project's 4 colors in `@theme`: `paper`, `ink`, `fill`, `available`;
- a `prose-ink` color theme for the typography plugin (`@utility`).

The font is **not** redefined: Tailwind's default `font-mono` stack is already a system monospace font stack. Nothing to download.

### HyperUI color mapping

| In the HyperUI snippet | Replace with |
|---|---|
| `bg-white` | `bg-paper` |
| `border-black`, `text-black`, `shadow-black`, `bg-black`, `after:bg-black` | `border-ink`, `text-ink`, `shadow-ink`, `bg-ink`, `after:bg-ink` |
| `text-white`, `hover:text-white` | `text-paper`, `hover:text-paper` |
| `bg-yellow-200`, `hover:bg-yellow-200` | `bg-fill`, `hover:bg-fill` |
| `bg-green-600` (status dot) | `bg-available` |
| `dark:*` classes | Remove (no dark theme for now) |

On an ink background (footer), invert: `bg-ink text-paper border-paper shadow-paper`.

## 4. Scales (default Tailwind classes)

### Text

| Element | Mobile | Desktop (`md:`) |
|---|---|---|
| h1 | `text-4xl` | `text-6xl` |
| Section h2 | `text-3xl` | `text-5xl` |
| Featured card h3 | `text-2xl` | `text-4xl` |
| Card, block, list row h3 | `text-xl` | `text-2xl` |
| Role under the name | `text-lg` | `text-2xl` |
| Lead paragraph | `text-base` | `text-lg` |
| Card, block, list row text | `text-sm` | `text-base` |
| Navigation, footer | `text-sm` | `text-sm` |
| Labels (dates, badges, title bars) | `text-xs font-bold uppercase` | same |

- Headings: `font-bold leading-tight text-balance`, except veille card titles in `text-pretty` (`text-balance` broke them at half width). Paragraphs: `text-pretty`.
- Accepted deviations from the table above (current rendering approved on 2026-12-02):
  - dates in the experience timeline in `text-sm font-bold uppercase` (more readable than `text-xs` next to a `Row`);
  - "En bref" values (`dd`) in `font-sans`, while `setup.txt` stays mono (text file window);
  - "Sources que je suis" heading in `font-bold` at base size (aside heading), different from the "En bref" label;
  - mobile footer copyright line in `text-xs`, to fit on one line;
  - space below section h2s varies with the content: `mb-10` before a list or blocks, `mb-6` before a paragraph, `gap-5` in "En conférence".
- **Two system families**: `font-mono` (default on `body`) for headings, labels, navigation, buttons and short data; `font-sans` for paragraphs (lead paragraph, card and list texts, prose, footer tagline). Nothing to download.
- HyperUI snippets keep their own sizes and weights (`font-semibold`…). With a system font lacking a 600 weight, the browser renders bold: this is acceptable.
- Uppercase text: always via `uppercase`, never hard-coded in the HTML.

### Spacing and layout

- Content container: `mx-auto max-w-6xl px-4 md:px-8`. Backgrounds (footer) stay full width; only the content is constrained.
- Section: `py-12 md:py-20`. Hero: `py-10 md:py-18`.
- Breakpoints: `md` for typography, lists (`Row`), block grids and the footer; **`lg` for two-column layouts** (full-screen hero with photo, Veille notes + sources, À propos intro + "En bref" and talks + setup). Between `md` and `lg` (tablet), these blocks are stacked.
- No border-radius.

### Separators and shadows

| Element | Classes |
|---|---|
| Section separator (bottom of header, between sections), edge to edge | `border-t-2 border-dashed border-ink` (or `border-b-2`) |
| Inner line, within the content width (`Row` lines, `Feature` blocks, "En bref", "Sources", `setup.txt` lines) | `border-t border-dashed border-ink` (1 px) |
| Footer rule | `border-t-2 border-dashed border-paper` |
| Button / clickable card / featured card shadow | `shadow-[4px_4px_0_0] shadow-ink` |
| Photo window shadow (focal point) | `shadow-[4px_4px_0_0,8px_8px_0_0] shadow-ink` |
| Badges, non-clickable cards, other windows | no shadow (border only) |

Rule: **2 px = section, 1 px = content**. A 2 px line always announces a new section; on mobile, this is what distinguishes sections from list items.

These shadows are arbitrary values taken from HyperUI. Leave a margin to the right and bottom of shadowed elements (`me-1 mb-1` to `me-3 mb-3`) so the shadow is not clipped.

## 5. Long-form content: typography plugin

- Use `prose prose-ink` for any long text block: Mentions légales page, intro paragraphs of the À propos page.
- Size: `prose md:prose-lg` (`prose` already includes the base size: `prose-base` is unnecessary).
- Adapt to the visual identity with element modifiers, not CSS: `prose-hr:border-dashed` (1 px inner line), `prose-a:decoration-2`, `prose-headings:font-bold`… These modifiers are grouped in the `Prose.astro` component, used for all long blocks.
- `max-w-none` where the text must fill the full width of its container.
- `not-prose` to isolate a component (badge, card…) placed inside a `prose` block.
- Do not use `prose` for the interface (hero, cards, navigation, footer): component classes are enough.

## 6. Structure

Shared layout (`src/layouts/BaseLayout.astro`):

```html
<body class="flex min-h-dvh flex-col bg-paper font-mono text-ink antialiased">
  <header>…</header>
  <main class="flex-1"><slot /></main>
  <footer>…</footer>
</body>
```

- Footer sticks to the bottom: free space on a short page appears above the footer, never below it.
- A single `<h1>` per page. `lang="fr"`.
- "Aller au contenu" skip link as the first element of `body`, visible on focus, pointing to `<main id="contenu">`.

## 7. Components

| Component | Starting HyperUI snippet | Adaptations |
|---|---|---|
| **Header / Nav** | Tabs #1 "Base" | Container: `border-b-2 border-dashed border-ink` (instead of solid). "FA" logo on the left: `bg-ink text-paper size-16` block, overlapping the dotted line (`-mb-0.5`). **Veille** and **À propos** links only: no anchors, no hamburger, including on mobile. Active tab: `aria-current="page"` + `border-2 border-ink bg-fill`. Inactive: `border-2 border-transparent hover:bg-ink hover:text-paper`. `<a>` links, not `role="tab"`. |
| **Badge** | Badges #1 "Base" | `bg-paper`, **no shadow**. For "Cœur de métier" and talk names. No decorative numbers. |
| **Status badge** | Badges #2 "Base with status" | `size-2 bg-available` dot + "Disponible pour une mission via Shodo" ("Disponible via Shodo" in "En bref" and the share image), **no shadow**. |
| **Button** | Buttons #2 "Pressed" | Primary: `bg-fill`. Secondary: `bg-paper`. Footer variant: `bg-ink text-paper border-paper shadow-paper`. Original hover kept (`hover:translate-1 hover:shadow-none`). |
| **Underlined link** | Buttons #4 "Underlined" | Colors adapted. Secondary actions: "Voir mon CV", "Le détail dans mon CV", "Ma veille technique", "Le dépôt sur GitHub" (external: `ExternalMark`). No "→" arrow. |
| **Card** | Cards #1 "Base" | Reserved for clickable content (veille notes): the whole card is a link, shadow, `hover:bg-fill`. A non-clickable card has neither shadow nor `hover:*`. |
| **Featured card** | Cards #2 "Base stacked" | `bg-fill`, full width, **a single shadow level** (`shadow-[4px_4px_0_0]`). Remove `hover:translate-3 hover:shadow-none` (non-clickable card). Only for the AI expertise. |
| **Retro window** | Cards #4 "Retro window" | `bg-fill` title bar: file name + two squares. **Two uses only**: the photo (`florent-albert.png`, `raised` prop: the only shadowed window) and `setup.txt` (no shadow). |
| **List row** (`Row`) | — | `li` on a 1 px dotted line, label and content aligned on the baseline (`items-baseline`). Experience: `narrow` (date on 1/5, `md:grid-cols-5`). "Comment je travaille": title on 1/4. No final line: the section separator closes the list. |
| **Block** (`Feature`) | — | Title + paragraph under a 1 px dotted line, no border or shadow. For secondary areas of expertise. |
| **Pagination** | Buttons #2 "Pressed" (no neobrutalist pagination) | `nav` + list: "« ‹" (first, previous), "Page N sur M", "N / M" on mobile (`aria-current`, `bg-fill`, no shadow; screen readers always hear the long form), "› »" (next, last). Symbols `aria-hidden` + `sr-only` label, `size-11` squares. Unavailable destination: `<a role="link" aria-disabled="true">` without `href` (out of tab order), border and text `ink/40`, no shadow or `hover:*`. Hidden if there is only one page. |
| **Footer** | — (no HyperUI equivalent) | `bg-ink text-paper`. Desktop: h2 "Une mission, un projet ?", tagline, e-mail button (footer variant); dotted rule; "© 2026 Florent Albert", "Nantes", "Auto-hébergé, codé avec Claude Code"; GitHub, LinkedIn, Mentions légales links. **Compact mobile**: no tagline (`hidden md:block`), smaller h2, copyright on one line. |

## 8. Keyboard focus (intentional deviation from HyperUI)

HyperUI uses `focus:ring-2 focus:ring-yellow-300 focus:outline-0`. On a cream background, the yellow ring has too little contrast. Replace it everywhere with:

```
focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink
```

(`outline-paper` in the footer).

## 9. Pages

### Home (`/`)

Photo: `public/florent-albert.png`, a 456 × 548 px crop at 1:1 scale (displayed as is: `<figure>` at `w-117` = 456 px of image + 4 px of border + 8 px of shadow margin, sharp `pixelated` rendering) of the original `docs/photo/florent-albert-source.png` (527 × 854, 3-color indexed PNG: transparent, paper, ink). After any photo change: `npm run og`.

1. **Hero**: on desktop, fills the first screen below the header, content **aligned to the bottom** (`<Section hero fullscreen>`: `lg:min-h-[min(calc(100svh-4rem),48rem)] lg:justify-end`, from `lg` like the photo: one screen, capped at 48rem so it does not stretch on a large monitor, `svh` to avoid jumps caused by the mobile address bar); natural height below `lg`. h1 "Florent Albert", role "Développeur fullstack" / "Agentic AI Engineer" on two lines (`lang="en"` on the second) followed by the status badge, lead paragraph, a single primary action ("Me contacter" button → `#contact`) and the CV as an underlined link. GitHub and LinkedIn are in the footer. Photo in the shadowed retro window on the right, aligned to the top, text aligned to the bottom (`items-end`); `<figure>` with the credit in a `<figcaption>` below the window (`text-xs`): "Photo ©ObjectifPro/RemyChautard". **Photo shown from `lg`** (`hidden lg:block w-117`), hidden below.
2. **Expertises**: featured card (AI, "Cœur de métier" badge), then 4 blocks (`Feature`: Modernisation de legacy, Architecture et DDD, Produit et métier, Leadership technique) in a 2 × 2 grid on desktop (`md:grid-cols-2`).
3. **Expériences**: timeline as a list (`Row`: date on the left; company, "via …", one sentence on the right), then underlined links "Le détail dans mon CV" and "Ma veille technique".
4. Footer.

### Veille (`/veille`)

Intro (h1, sentence, "Flux RSS" button), list of notes as clickable cards (date, title, summary — **no topic tags for now**; the card opens the original article in a new tab, "↗" arrow after the title), "Sources que je suis" block under a dotted line on the right (below on mobile). No page per note: the card is the only display of a note. The summary is optional: without one, the card shows only the date and title. A note is published (page and RSS feed) only if it has a date, a title and an `http(s)` URL; filter in `getNotes()` (`@utils/veille`). Notes with the same date: tie broken by id. **No note yet**: instead of the list, a plain paragraph under a 1 px dotted line (mirroring "Sources que je suis"): "Les premières notes arrivent bientôt. Le flux RSS les annoncera dès leur publication."

RSS feed `/rss.xml` (`@astrojs/rss`, `src/pages/rss.xml.ts`): all notes, most recent first, title without HTML, link to the list page containing the note (anchor = id), `guid` = note id (stable). Autodiscovery link in the `<head>` of `BaseLayout`.

Paginated list (`src/pages/veille/[...page].astro`, Astro's `paginate()`): `NOTES_PER_PAGE` notes per page (`@consts`, 10 by default), page 1 at `/veille`, then `/veille/2`, `/veille/3`… `Pagination` component below the list, in the notes column; "Sources que je suis" on every page. From page 2 onward, title and description suffixed with "(page N)". The header's "Veille" tab stays active on sub-pages.

### À propos (`/a-propos`)

Intro (h1, two paragraphs in `Prose`) + "En bref" block under a dotted line (`dl`); "Comment je travaille" (`Row` list: title / text, no numbers); "En conférence" (text + badges) + `setup.txt` window ("Mon setup" heading and separator visible below `lg`, when the two blocks are stacked); "Hors du code" (h2 + paragraph).

"Ce site, construit avec Claude Code" (h2, paragraph, underlined link to the public repository, opened in a new tab) sits before "Hors du code": the site's own harness (CLAUDE.md, design spec, Playwright tests, CI) as a proof of the method.

### Mentions légales (`/mentions-legales`)

`prose prose-ink` block, same layout. Personal site published on a non-professional basis: no publisher address (LCEN art. 6-III-2, the host has the publisher's details).

## 10. Technical rules

- Components in `src/components/`, organized by role:
  - `site/`: shared structure (Header, Footer, Section);
  - `ui/`: inline elements (badges, buttons, links);
  - `blocks/`: content blocks, one per shape (cards, `Row`, `Feature`, retro window, `Prose`).
- Layout in `src/layouts/`, CSS only in `src/styles/global.css` (provided).
- Content data (lists) in the frontmatter of the page that displays it, typed by an interface declared in the same place. Exception: veille notes form an Astro collection (`src/content.config.ts`, one Markdown file per note in `src/content/veille/`, the file name serves as id), read by the page and the RSS feed via `@utils/veille`.
- Imports via the `tsconfig.json` aliases (`@components/*`, `@layouts/*`, `@utils/*`, `@styles/*`, `@consts`, `@seo`), never relative paths.
- **Dithered image**: lossless PNG, served from `public/`; do **not** go through a lossy WebP/AVIF conversion (`astro:assets` → force `format="png"` if used). `[image-rendering:pixelated]`, explicit `width`/`height`, `fetchpriority="high"`, alt text. The photo is mirrored in the image file, not in CSS.
- **Accessibility**: clickable areas ≥ 44 px tall on mobile (`min-h-11`); on desktop (mouse), `md:min-h-0` is allowed if the target is at least 24 px including spacing (WCAG 2.5.8), visible focus (section 8), `aria-label` on the logo ("FA, accueil"), sufficient contrast.
- **External links** (another site): `target="_blank"` + `rel="noopener"` (`rel="me noopener"` for GitHub and LinkedIn), underlined label in a `<span>` and `ExternalMark` component next to it: visible "↗" arrow (`aria-hidden`) + "(nouvel onglet)" for screen readers. Not for `mailto:` or the site's own pages. The CV (PDF) also opens in a new tab (`newTab`: `target="_blank"` + `rel="noopener"`, no `download` attribute), but without a visible arrow: "nouvel onglet" is only announced to screen readers. "→" arrows remain forbidden: "↗" is a functional indicator, not a decorative one.
- Code comments **in English**, kept to a minimum (except the HyperUI source comment).
- When a component is modified, do not copy the code into the response: summarize the changes.

## 11. Content to replace

Nothing left (content reviewed on 2026-12-07).

## 12. SEO and deployment

- Shared `<head>` in `BaseLayout`: canonical (except 404 as `noindex`), Open Graph (`profile` on the home page), share image `public/og-image.png` (1200 × 630), icons, `theme-color`, JSON-LD per page (shared data in `src/seo.ts`).
- Share image and icons generated from `docs/og/` (`npm run og`): main text within the central 630 px square, 40 px from the edges.
- Deployment: OVH VPS-1 (decision of 2026-12-07). **Nothing is built on the server**: on every push to `main`, the CI (§13) tests the site, then the **Image** job puts the tested `dist/` (`site` artifact of the **Tests** job) into a Docker image (`Dockerfile`: nginx `-slim`, pinned by tag and digest, + `docs/deploy/nginx.conf`), checks it over HTTP (`tests/image/smoke.sh`); on `main` only, the **Publish** job (the only one allowed to write to GHCR) pushes that same tested image, never rebuilt, with two tags: `main` (latest tested version, the one the server runs) and the commit SHA (for rollbacks). The run summary gives the commit and the image digest: deploying `image@sha256:…` guarantees the exact build, since tags can be moved.
- **Deploying is manual** (decision of 2026-12-07): once the run on `main` is green, redeploy on the server, which pulls the image currently tagged `main`. Rollback: run the image tagged with an older commit SHA, then go back to `main` for the next version.
- The container runs **without root** (decision of 2026-12-07, after the security review): user 101, port 8080, read-only filesystem with a size-limited `/tmp`, no capabilities. Image, run command, reverse proxy requirements, deployment, rollback and troubleshooting: **[DEPLOY.md](DEPLOY.md)**.
- Veille: notes are added by hand, one Markdown file per note in `src/content/veille/` (`date`, `title`, `summary`, `url`); the folder keeps a `.gitkeep` while it is empty.
- URLs without trailing slash (`trailingSlash: 'never'`, `build.format: 'file'`). Server config: `docs/deploy/nginx.conf`, copied into the image.
- HTTP security (nginx, security review of 2026-12-07): no redirect to another host (paths starting with `//` or `/\`, raw or encoded → 404); headers on every response: CSP `default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` (the site has no script and inline `<style>` only: adding a script, an external resource or a form means updating the CSP), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Cache-Control: no-cache` (unhashed file names), `server_tokens off`. HSTS is set by the reverse proxy, which terminates TLS. Details: [DEPLOY.md §6](DEPLOY.md#6-http-behaviour).

## 13. Tests

Playwright (`npm test`, `playwright.config.ts`, `tests/e2e/`), run in the official Playwright container (Docker, or Podman with `CONTAINER=podman`), against two builds served by `astro preview`: the real site (port 4400) and a build with fixed test notes (`VEILLE_DIR=tests/fixtures/veille`, `dist-fixtures/`, port 4401).

- **Visual regression**: full-page screenshots at 1280 and 390 px of `/`, `/a-propos`, `/mentions-legales` and the 404, compared with the baselines in `tests/e2e/__screenshots__/`. `/veille` changes with every note: its screenshots (pages 1 and 2) use the test notes only.
- **Veille content**, on the real notes and on the test notes: one card per published note, in order, 10 per page, article opened in a new tab; RSS feed with one item per note, linked to the right page.
- **Accessibility**: axe, no violation, on every page of both builds.
- **Internal links**: every internal link returns 200.
- Baselines depend on the system fonts: they are generated in the container (`npm run test:update`), the same one as the CI. `npm run test:local` runs on the host browser, for debugging only: its screenshots do not match the baselines.

### CI

`.github/workflows/ci.yml`, on every pull request and every push to `main`: **Tests**, in the Playwright container (`npm ci`, `npm run check`, `npx playwright test`); then **Image** builds the nginx image from the tested build and runs `tests/image/smoke.sh` against it (redirects, 404, no redirect to another host, security headers, gzip); on `main` only, **Publish** pushes the tested image to GHCR (§12). **Tests** and **Image** are the test jobs (required checks); **Publish** runs after the merge. Runs on pull requests are cancelled by a newer push, never those on `main`. On failure, the Playwright report and the screenshot diffs are attached to the run (`playwright-report` artifact, 14 days). Versions pinned (actions by commit SHA, `ubuntu-24.04`); the Playwright image tag is read from `@playwright/test` in `package.json` (a first job, **Playwright version**, in CI; `node -p` in the `npm test` script), so the image and the test runner can never drift apart.

### Image scan

`.github/workflows/image-scan.yml`, every Monday and on demand (Actions › Image scan › Run workflow): Trivy scans the published image (GHCR, tag `main`) and reports `HIGH` and `CRITICAL` vulnerabilities that have a fix in Security › Code scanning. Separate from the CI on purpose: a new CVE never blocks a pull request. Trivy runs from its official image, pinned by digest in `.github/trivy/Dockerfile`, not from `trivy-action` (its tags were hijacked in March 2026), in a job without write access; only the **Report** job can write to code scanning.

### Dependabot

`.github/dependabot.yml`, every Monday, 7-day cooldown (a release must be a week old before it is proposed):

- npm: one PR for Playwright (`@playwright/test` and `playwright-core`), one for all other minor and patch updates, one per major update;
- Docker: the nginx image of the `Dockerfile`, patches and digest rebuilds only (minor versions ignored: odd minors are nginx mainline; move to the next stable branch, e.g. 1.32, by hand), and the Trivy image of the weekly scan;
- GitHub Actions: one PR for all actions (commit SHA + version comment updated).

A Playwright update brings a new Chromium: if the **Tests** check fails on screenshots only, check the diffs in the `playwright-report` artifact, then on the Dependabot branch: `npm ci && npm run test:update`, check the new images, commit and push.

### Branch protection

GitHub › Settings › Rules › Rulesets › New branch ruleset, target: default branch (`main`), enforcement active, no bypass:

- Require a pull request before merging (0 approval: solo project);
- Require status checks to pass: **Tests** and **Image** (a check appears in the list once the workflow has run at least once), with "Require branches to be up to date before merging";
- Block force pushes; restrict deletions.

Consequence: no more direct push to `main`, every change goes through a pull request whose **Tests** check is green.
