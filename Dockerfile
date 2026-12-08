# Static site served by nginx. dist/ comes from the CI "Tests" job (built and tested there):
# locally, run `npm run test:image`. See docs/DESIGN.md §12.
# -slim: no extra modules (xslt, njs…). Pinned by digest: Dependabot also proposes security rebuilds.
FROM nginx:1.30.8-alpine3.24-slim@sha256:e9eaa7298465eab06d618c51556fdcf3fb5061f9ff40bd28ee898fbd7ee7f900
LABEL org.opencontainers.image.source="https://github.com/florentalbert/florentalbert.fr"
RUN rm -rf /usr/share/nginx/html/*
COPY docs/deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
