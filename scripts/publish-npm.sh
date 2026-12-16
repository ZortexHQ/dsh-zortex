#!/usr/bin/env bash
set -euo pipefail

# One-command npm publish + registry/npmmirror propagation verifier for dsh-zortex.
# Prevents the npm 0.0.0-stage placeholder and stale registry.npmmirror.com bugs
# documented by awesome-dsh-plugin.

PKG_NAME="dsh-zortex"
VERSION="$(node -p "JSON.parse(require('fs').readFileSync('package.json','utf8')).version")"

echo "==> Checking npm authentication..."
if ! npm whoami >/dev/null 2>&1; then
  echo "You are not logged in to npm. Opening interactive login..."
  npm login --registry=https://registry.npmjs.org/
fi

echo "==> Running full local verification..."
npm run verify

echo "==> Packing and publishing ${PKG_NAME}@${VERSION} (public)..."
npm publish --access public --registry=https://registry.npmjs.org/

echo "==> Verifying registry.npmjs.org dist-tags.latest and tarball reachability..."
for attempt in 1 2 3 4 5 6; do
  META="$(curl -fsSL "https://registry.npmjs.org/${PKG_NAME}" || true)"
  LATEST="$(printf '%s' "$META" | node -e "const m=JSON.parse(require('fs').readFileSync(0,'utf8')||'{}'); console.log(m['dist-tags']?.latest || '')")"
  TARBALL="$(printf '%s' "$META" | ZORTEX_RELEASE_VERSION="$VERSION" node -e "const m=JSON.parse(require('fs').readFileSync(0,'utf8')||'{}'); console.log(m.versions?.[process.env.ZORTEX_RELEASE_VERSION]?.dist?.tarball || '')")"
  if [ "$LATEST" = "$VERSION" ] && [ -n "$TARBALL" ] && curl -fsSI "$TARBALL" >/dev/null 2>&1; then
    echo "PASS: registry.npmjs.org latest=${LATEST} and tarball downloadable."
    break
  fi
  if [ "$attempt" -eq 6 ]; then
    echo "ERROR: ${PKG_NAME}@${VERSION} did not become downloadable on npmjs.org (latest=${LATEST})." >&2
    exit 1
  fi
  echo "Waiting for npm propagation (attempt ${attempt}/6, latest=${LATEST})..."
  sleep 5
done

echo "==> Triggering registry.npmmirror.com sync (prevents stale 0.0.0-stage for CN users)..."
curl -fsS -X PUT "https://registry.npmmirror.com/${PKG_NAME}/sync" >/dev/null || true
echo "Done. awesome-dsh-plugin probe-npm will pick up ${PKG_NAME}@${VERSION} on its next refresh."
