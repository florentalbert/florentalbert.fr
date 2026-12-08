# Florent Albert portfolio

Personal portfolio site built with Astro + Tailwind CSS v4 (static, served by nginx on a VPS; CI: Playwright tests on every pull request, Docker image published on every push to `main`, deployed by hand).

Design system and specs: @docs/DESIGN.md
Deployment and Docker image: `docs/DEPLOY.md` (keep it in step with `Dockerfile`, `docs/deploy/nginx.conf` and `tests/image/`).

## Visual references

- `tests/e2e/__screenshots__/`: Playwright baselines, the expected rendering of each page (desktop 1280 px, mobile 390 px).

## Rules

- Tailwind classes and variables first; Tailwind's default scale rather than exact pixel values.
- CSS only in `src/styles/global.css` (imports, 4 `@theme` colors, `prose-ink` utility): no other CSS file, no `<style>` in components, no `@apply`.
- Components built from HyperUI "Neobrutalism" snippets (https://hyperui.dev/components/neobrutalism/), changed as little as possible: colors, focus, and shadow removed on non-interactive elements (see DESIGN.md).
- One HyperUI snippet = one Astro component, with a source comment at the top; variants through props.
- Long text: `@tailwindcss/typography` plugin (`prose prose-ink`).
- Tailwind system fonts: `font-mono` by default, `font-sans` for paragraphs (see DESIGN.md §4).
- Code comments in English, kept to a minimum.
- Spec and Claude Markdown files (`CLAUDE.md`, `docs/*.md`) in English; the site's copy stays in French.
- Commits in English: Conventional Commits prefixed with a gitmoji (`✨ feat(veille): add notes`, `🐛 fix: …`, `📝 docs: …`).
- Do not show modified code in replies: summarize what changed (the user reads the code directly).
- Pinned versions only for GitHub Actions, runners and Docker images: never `latest` or a floating major tag. Actions by commit SHA with the version in a comment (`actions/checkout@<sha> # v7.0.1`), runner `ubuntu-24.04`, nginx image with its exact version, Alpine release and digest (`nginx:1.30.8-alpine3.24-slim@sha256:…`, stable branch only), npm packages with an exact version for Playwright. The Playwright image tag is derived from `@playwright/test` in `package.json` (CI and `npm test`): never hard-code it. Dependabot proposes the updates (`.github/dependabot.yml`).
- Run `npm test` before considering a change done, and `npm run test:image` after a change to `Dockerfile` or `docs/deploy/nginx.conf`. Update the baselines (`npm run test:update`) only for an intended visual change, and check the new images.
