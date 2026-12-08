# florentalbert.fr

Portfolio of Florent Albert, fullstack developer and Agentic AI Engineer in Nantes.

![Home page](docs/readme-home.png)

Static site built with [Astro](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com), from [HyperUI](https://hyperui.dev/components/neobrutalism/) neobrutalism components.

## Commands

Node version: see `.nvmrc`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # astro check
npm run build    # static site in dist/
npm run og       # share image and icons (needs Chrome)
npm test         # Playwright in its Docker container: visual regression, veille content, accessibility
npm run test:update   # new screenshot baselines (intended visual change only)
npm run test:image    # Docker image: build, run hardened, HTTP checks (redirects, headers, no root)
```

## Docs

- [Design spec](docs/DESIGN.md)
- [Deployment](docs/DEPLOY.md): Docker image, running it, reverse proxy, updates
- [Remaining work](docs/TODO.md)

## License

The code is under the [MIT License](LICENSE). UI components are adapted from [HyperUI](https://github.com/markmead/hyperui) (MIT).

The content is **not** covered by this license, all rights reserved:

- the site's texts (copy in `src/`) and the CV (`public/cv-florent-albert.pdf`);
- the photo and every image derived from it (`public/*.png`, `public/favicon.ico`, `docs/photo/`, `docs/readme-home.png`, `tests/e2e/__screenshots__/`): photo ©ObjectifPro/RemyChautard.
