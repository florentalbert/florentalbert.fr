#!/usr/bin/env bash
# Local check of the Docker image: build the site and the image, run it, run smoke.sh.
set -eu
cd "$(dirname "$0")/../.."
ENGINE=${CONTAINER:-docker}
npm run build
"$ENGINE" build -t florentalbert.fr:local .
"$ENGINE" rm -f florentalbert-smoke >/dev/null 2>&1 || true
"$ENGINE" run -d --rm --name florentalbert-smoke -p 8080:80 florentalbert.fr:local >/dev/null
trap '"$ENGINE" stop florentalbert-smoke >/dev/null' EXIT
sleep 1
tests/image/smoke.sh http://localhost:8080
