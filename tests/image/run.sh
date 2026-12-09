#!/usr/bin/env bash
# Local check of the Docker image: build the site and the image, run it with the production
# hardening flags (docs/DEPLOY.md), then run smoke.sh.
set -eu
cd "$(dirname "$0")/../.."
ENGINE=${CONTAINER:-docker}
npm run build
"$ENGINE" build -t florentalbert.fr:local .
"$ENGINE" rm -f florentalbert-smoke >/dev/null 2>&1 || true
"$ENGINE" run -d --rm --name florentalbert-smoke \
  --read-only --tmpfs /tmp:size=16m --cap-drop ALL --security-opt no-new-privileges \
  --memory 128m --pids-limit 100 \
  --log-driver json-file --log-opt max-size=10m --log-opt max-file=3 \
  -p 127.0.0.1:8080:8080 florentalbert.fr:local >/dev/null
trap '"$ENGINE" stop florentalbert-smoke >/dev/null' EXIT
sleep 1
tests/image/smoke.sh http://localhost:8080 florentalbert-smoke
