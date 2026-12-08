# Static site served by nginx, without root. dist/ comes from the CI "Tests" job (built and tested
# there): locally, run `npm run test:image`. See docs/DEPLOY.md.
# -slim: no extra modules (xslt, njs…). Pinned by digest: Dependabot also proposes security rebuilds.
FROM nginx:1.30.8-alpine3.24-slim@sha256:e9eaa7298465eab06d618c51556fdcf3fb5061f9ff40bd28ee898fbd7ee7f900
LABEL org.opencontainers.image.source="https://github.com/florentalbert/florentalbert.fr"
# No user switch (already non-root), pid file in /tmp; temp paths are set in default.conf
RUN sed -i -e '/^user /d' -e 's#^pid .*#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf \
 && rm -rf /usr/share/nginx/html/*
COPY docs/deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
