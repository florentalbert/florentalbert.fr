Initialize the portfolio in this folder from CLAUDE.md and docs/DESIGN.md.

1. Create a blank Astro project (minimal template), keeping the files already present (CLAUDE.md, docs/, src/styles/global.css).
2. Install Tailwind CSS v4 with the Vite plugin (`tailwindcss` and `@tailwindcss/vite`), as in Tailwind's official guide for Astro, along with `@tailwindcss/typography`. Use the provided src/styles/global.css as is; check that it compiles and that the `prose-ink` utility works.
3. Create the common layout, then the components of section 7 from the listed HyperUI snippets: Header, Badge (with status variant), Button, UnderlineLink, Card (base, featured, clickable), RetroWindow, Footer. Apply the color mapping (section 3) and the focus style (section 8), with no other change to the snippets.
4. Build the Home, Veille, À propos and Mentions légales pages with the mockups' copy, using the Tailwind scales of section 4.
5. Compare each page with the screenshots in docs/screenshots, at 1280 px and 390 px, and list the remaining differences (excluding small size differences due to the Tailwind scale).

For step 3, if you cannot access hyperui.dev, tell me: I will paste the snippets.

Start by presenting your plan (file tree and list of components), then wait for my approval before writing code.
