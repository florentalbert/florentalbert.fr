#!/usr/bin/env bash
# HTTP checks of the nginx image (docs/deploy/nginx.conf). Usage: smoke.sh http://localhost:8080 [container]
set -u
BASE=${1:?base URL}
failures=0

check() { # path, expected "status location" (location may be empty)
  local got
  got=$(curl -s -o /dev/null --path-as-is -w '%{http_code} %header{location}' "$BASE$1")
  if [ "$got" = "$2" ]; then echo "ok   $1 → $got"; else echo "FAIL $1 → '$got', expected '$2'"; failures=$((failures + 1)); fi
}

header() { # path, header line expected (case-insensitive, exact value)
  if curl -s -D - -o /dev/null "$BASE$1" | tr -d '\r' | grep -qix "$2"; then echo "ok   $1 has '$2'"
  else echo "FAIL $1 lacks '$2'"; failures=$((failures + 1)); fi
}

check / "200 "
check /veille "200 "
check /a-propos "200 "
check /rss.xml "200 "
check /veille/ "301 /veille"
check /veille.html "301 /veille"
check /index.html "301 /"
check /index "301 /"
check /404.html "301 /404"
check /404 "404 "
check /page-inexistante "404 "
check /50x.html "301 /50x"
check /50x "404 "

# No redirect to another host
check //evil.com/x.html "404 "
check '/\evil.com.html' "404 "
check /%5Cevil.com/ "404 "
check /%2F%2Fevil.com "404 "
check /%2f/evil.com/ "404 "

for path in / /page-inexistante; do
  header "$path" "Content-Security-Policy: default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  header "$path" "X-Content-Type-Options: nosniff"
  header "$path" "Referrer-Policy: strict-origin-when-cross-origin"
  header "$path" "X-Frame-Options: DENY"
  header "$path" "Cache-Control: no-cache"
  header "$path" "Server: nginx"
done

if curl -s -D - -o /dev/null -H 'Accept-Encoding: gzip' "$BASE/rss.xml" | tr -d '\r' | grep -qix 'Content-Encoding: gzip'; then echo "ok   /rss.xml gzipped"
else echo "FAIL /rss.xml not gzipped"; failures=$((failures + 1)); fi

# Optional: container name, to check the process user (never root)
if [ -n "${2:-}" ]; then
  users=$("${CONTAINER:-docker}" exec "$2" ps -o user=)
  if echo "$users" | grep -qx 'root'; then echo "FAIL a process runs as root"; failures=$((failures + 1)); else echo "ok   no process runs as root"; fi
fi

echo "$failures failure(s)"
[ "$failures" -eq 0 ]
