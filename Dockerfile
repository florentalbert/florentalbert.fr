# Static site served by nginx. dist/ comes from the CI "Tests" job (built and tested there):
# locally, run `npm run build` first. See docs/DESIGN.md §12.
FROM nginx:1.30.8-alpine3.24
LABEL org.opencontainers.image.source="https://github.com/florentalbert/florentalbert.fr"
COPY docs/deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html/
