# Deployment — florentalbert.fr

How the site goes from a merged pull request to the server, what the Docker image contains, how to run it safely, and how to maintain it. Design decisions are summarized in [DESIGN.md §12](DESIGN.md#12-seo-and-deployment); this document is the operational reference.

## 1. Overview

```
pull request ──► Tests ──► Image (build + HTTP checks)                                nothing published
merge to main ─► Tests ──► Image (build + HTTP checks) ──► Publish ──► GHCR ──► server (by hand)
```

- **Nothing is built on the server.** The site is built once, in the CI **Tests** job, and the Playwright tests run against that exact build (`dist/`).
- The **Image** job puts that tested `dist/` into an nginx image and checks it over HTTP (`tests/image/smoke.sh`), on every pull request and on `main`. **Tests** and **Image** are the two test jobs, required to merge.
- On `main` only, the **Publish** job receives the tested image itself (saved by **Image**, never rebuilt) and pushes it to GitHub Container Registry (GHCR). It is the only job with write access to GHCR (`packages: write`), and it runs no repository code:
  - `ghcr.io/florentalbert/florentalbert.fr:main`: the latest tested version;
  - `ghcr.io/florentalbert/florentalbert.fr:<commit SHA>`: one tag per commit, for rollbacks.
- The run summary on GitHub gives the commit and the image **digest** (`…@sha256:…`). Tags can be moved by anyone with write access to the package; a digest cannot: deploy by digest when you want the guarantee of running exactly what was tested.
- **Deployment is manual** (decision of 2026-12-07): the server pulls and restarts the image by hand.

## 2. The image

| | |
|---|---|
| Base | `nginx:1.30.9-alpine3.24-slim`, pinned by digest in the `Dockerfile` |
| Why `-slim` | no optional modules (xslt, njs, geoip, image filter) and fewer packages: fewer CVEs and less attack surface |
| Content | the site (`dist/` → `/usr/share/nginx/html/`) and `docs/deploy/nginx.conf` (→ `/etc/nginx/conf.d/default.conf`); the default nginx pages are removed |
| Not inside | source code, `.git`, `node_modules`, tests, docs, secrets: `.dockerignore` denies everything except `dist/` and the nginx config |
| User | `101:101` (`nginx`), never root |
| Port | `8080` (`EXPOSE 8080`) |
| Healthcheck | `wget -q --spider http://127.0.0.1:8080/` every 30 s |
| Label | `org.opencontainers.image.source` links the package to the repository on GitHub |
| Size | about 9 MB compressed; the site layer is about 1.2 MB, so an update only downloads that layer |

The `Dockerfile` expects `dist/` to exist: run `npm run build` first (or `npm run test:image`, which does everything).

## 3. Runtime security model

The container is built to run with the least privileges possible. Each measure is independent: if one is missing, the others still apply.

| Measure | How | Why |
|---|---|---|
| No root | `USER 101:101`; the `user` directive is removed from `nginx.conf` | an nginx flaw would give an attacker an unprivileged user inside the container, not root |
| Port 8080 | `listen 8080` | ports below 1024 need a capability; 8080 needs none |
| Read-only filesystem | `--read-only` | nothing in the image can be modified, not even the site's files |
| Writable files in `/tmp` only | pid file and temp paths moved to `/tmp` (`Dockerfile`, top of `nginx.conf`); `--tmpfs /tmp:size=16m` | nginx needs a few writable files; a size-limited, in-memory `/tmp` is the only writable place |
| No capabilities | `--cap-drop ALL` | a non-root nginx on port 8080 needs no Linux capability |
| No privilege escalation | `--security-opt no-new-privileges` | setuid binaries cannot give root back |
| Resource limits | `--memory 128m --pids-limit 100` | a flood or a bug cannot exhaust the server; nginx uses a few MB |
| Local port only | `-p 127.0.0.1:8080:8080` | the container is reachable through the reverse proxy only, never directly from the internet |
| Bounded logs | `--log-driver json-file --log-opt max-size=10m --log-opt max-file=3` | access logs hold IP addresses (personal data): at most about 30 MB are kept, the oldest lines are deleted (see below) |

Logs go to the container's standard output and error (`docker logs`), as in the official image.

**Log retention.** The legal notice (`/mentions-legales`) states that server logs are "conservés pour une durée limitée". By default, Docker keeps a container's logs without any limit: the rotation options above are therefore required, not optional. They bound the logs by size (3 files of 10 MB, the oldest deleted first), which at this site's traffic means a few months at most. For a strict time limit (e.g. 6 months), send the logs to the host's journal instead (`--log-driver journald`) and set `MaxRetentionSec=6month` in `/etc/systemd/journald.conf`. The reverse proxy keeps its own access logs: they need the same limit (§5).

The startup message `10-listen-on-ipv6-by-default.sh: info: can not modify /etc/nginx/conf.d/default.conf (read-only file system?)` is expected: the official entrypoint tries to add an IPv6 `listen`, which is not needed behind the reverse proxy.

## 4. Running the container

Reference command, the same one the CI and `npm run test:image` use:

```sh
docker run -d --name florentalbert.fr --restart unless-stopped \
  --read-only --tmpfs /tmp:size=16m \
  --cap-drop ALL --security-opt no-new-privileges \
  --memory 128m --pids-limit 100 \
  --log-driver json-file --log-opt max-size=10m --log-opt max-file=3 \
  -p 127.0.0.1:8080:8080 \
  ghcr.io/florentalbert/florentalbert.fr:main
```

Docker Compose equivalent:

```yaml
services:
  site:
    image: ghcr.io/florentalbert/florentalbert.fr:main # or …@sha256:<digest>
    restart: unless-stopped
    read_only: true
    tmpfs:
      - /tmp:size=16m
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    mem_limit: 128m
    pids_limit: 100
    logging:
      driver: json-file
      options:
        max-size: 10m
        max-file: "3"
    ports:
      - 127.0.0.1:8080:8080
```

If the reverse proxy runs in a container on the same Docker network, drop `ports` and point the proxy to `site:8080`.

## 5. Reverse proxy requirements

The reverse proxy terminates HTTPS and forwards to the container. It must:

- forward to port **8080** of the container (not 80);
- redirect `http://` and `https://www.florentalbert.fr` to `https://florentalbert.fr` with a permanent redirect: 301 or 308 (Traefik answers 301 to `GET` and 308 to other methods, `curl -I` included);
- add **HSTS**, since it is the one serving HTTPS: `Strict-Transport-Security: max-age=31536000` (add `includeSubDomains` only if every subdomain is served over HTTPS);
- not decode the request path. Merging duplicate slashes (`//` → `/`) is fine: Traefik does it by default (`sanitizePath`, to keep enabled). `//evil.com/x.html` then gives a 301 to `/evil.com/x`, on this site, instead of nginx's 404: `smoke.sh` run against production reports that single, harmless failure;
- not add the security headers below a second time: nginx already sends them on every response;
- limit the retention of its own access logs (IP addresses), like the container's (§3, "Log retention").

## 6. HTTP behaviour

Defined in `docs/deploy/nginx.conf`, checked by `tests/image/smoke.sh`.

### URLs

| Request | Response |
|---|---|
| `/`, `/veille`, `/veille/2`, `/a-propos`… | 200 (served from `index.html`, `veille.html`, `veille/2.html`…) |
| `/veille/`, `/veille.html`, `/index.html`, `/index` | 301 to the clean URL (`/veille`, `/`); relative `Location` (`absolute_redirect off`) |
| unknown URL, `/404` | 404 with the site's 404 page |
| path starting with `//` or `/\`, raw or encoded (`%2F`, `%5C`) | 404: these paths would otherwise turn into redirects to another site (open redirect, fixed after the security review of 2026-12-07) |
| `..` in the path | 400 |
| methods other than `GET` and `HEAD` | 405 |

### Headers on every response

| Header | Value | Purpose |
|---|---|---|
| `Content-Security-Policy` | `default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` | only the site's own images and styles load; no script, no form, no framing. `connect-src 'self'` is not used by the site: it lets Lighthouse fetch `robots.txt` from the page |
| `X-Content-Type-Options` | `nosniff` | browsers trust the declared content type |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | other sites only see the domain, not the full URL |
| `X-Frame-Options` | `DENY` | no framing, for older browsers (`frame-ancestors` for current ones) |
| `Cache-Control` | `no-cache` | file names are not hashed: browsers revalidate (ETag, `Last-Modified`, 304), so a deployment is visible at once |
| `Server` | `nginx` | no version (`server_tokens off`) |

Compression: gzip for HTML, CSS, XML (RSS feed, sitemaps) and SVG, with `Vary: Accept-Encoding`.

**Maintaining the CSP.** The site currently has no script (only `application/ld+json` data blocks, which browsers do not run) and only inline `<style>` (Astro's `inlineStylesheets`). Adding a script, an external resource (font, image, analytics) or a form means updating the CSP in `nginx.conf` and in `smoke.sh`; otherwise the browser blocks it and logs a "Content Security Policy" error in the console.

## 7. Deploying

1. Merge the pull request; wait for the CI run on `main` to be green.
2. Open the run summary (Actions › the run › Summary): it gives the commit and the digest.
3. On the server, pull and restart:
   - by tag: `docker pull ghcr.io/florentalbert/florentalbert.fr:main`, then recreate the container;
   - by digest (recommended): use `ghcr.io/florentalbert/florentalbert.fr@sha256:<digest>` as the image.
4. Check: `curl -sI https://florentalbert.fr/` (200, headers above), and `docker inspect -f '{{.State.Health.Status}}' florentalbert.fr` (`healthy`).

To read the digest of a tag without the run summary: `docker buildx imagetools inspect ghcr.io/florentalbert/florentalbert.fr:main`.

**Rollback:** run the image of an older commit (`…:<commit SHA>`, or its digest from that run's summary), then go back to `:main` with the next deployment.

**GHCR visibility:** the package must be public (GitHub › Packages › florentalbert.fr › Package settings › Change visibility) for the server to pull without credentials. Otherwise, log in on the server with a token that only has `read:packages`.

## 8. Updating

- **nginx patches and security rebuilds:** Dependabot proposes a pull request (tag and digest in the `Dockerfile`). The **Image** job checks the new image; merge when green.
- **Vulnerability alerts:** the weekly **Image scan** workflow reports serious flaws that have a fix in Security › Code scanning. The fix usually comes with the next nginx rebuild (Dependabot pull request, delayed by the 7-day cooldown; update the digest by hand if urgent). Merge, redeploy (§7): the alert closes itself at the next scan. The scan covers the image tagged `main` on GHCR: if the server was not redeployed, it may run an older one. GitHub disables scheduled workflows after 60 days without activity in the repository: re-enable it in the Actions tab.
- **Next stable branch** (1.32, 1.34…: even minors; odd minors are nginx's mainline, ignored by Dependabot): by hand. Update the tag and the digest in the `Dockerfile` (`docker buildx imagetools inspect nginx:<tag>` gives the digest), run `npm run test:image`, open a pull request.
- **Changing `nginx.conf` or the `Dockerfile`:** run `npm run test:image`; add a case to `smoke.sh` for any new behaviour.

## 9. Testing

- `npm run test:image`: builds the site and the image, runs it with the reference flags (§4), then `tests/image/smoke.sh`.
- `tests/image/smoke.sh <base URL> [container]` checks, with curl only:
  - status codes and redirects of §6, including the open redirect cases;
  - the security headers, on a page and on the 404;
  - gzip on the RSS feed;
  - with a container name: that no process in the container runs as root.
- CI: the **Image** job runs the same checks on every pull request; it is a required check of the `main` ruleset, next to **Tests**. **Publish** is not a check: it only runs after the merge.

## 10. Troubleshooting

| Symptom | Likely cause |
|---|---|
| `open() "/tmp/nginx.pid" failed (30: Read-only file system)` or `mkdir() "/tmp/client_temp" failed` | `--read-only` without `--tmpfs /tmp` |
| `bind() to 0.0.0.0:80 failed (13: Permission denied)` | an old `nginx.conf` with `listen 80`: the container is not root |
| The reverse proxy answers 502 | it targets port 80 instead of 8080, or the container is not on its network |
| Every page returns 404 | `dist/` was empty when the image was built (run `npm run build` first) |
| Health status `unhealthy` | nginx is not answering on 8080 inside the container: see `docker logs` |
| Styles or a new script blocked, "Content Security Policy" in the console | the CSP does not allow it: see §6 |
| `docker logs` grows without limit, disk filling up | the container was started without the `--log-opt` rotation options (§4) |
