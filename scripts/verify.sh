#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -f "${ROOT_DIR}/backend/mvnw" ]]; then
  (cd "${ROOT_DIR}/backend" && ./mvnw test)
elif command -v mvn >/dev/null 2>&1; then
  (cd "${ROOT_DIR}/backend" && mvn test)
else
  echo "Skipping backend tests: Maven is not installed and backend/mvnw is not configured." >&2
fi

if [[ -f "${ROOT_DIR}/frontend/package.json" ]]; then
  if [[ ! -d "${ROOT_DIR}/frontend/node_modules" ]]; then
    echo "Skipping frontend checks: frontend/node_modules is missing. Run npm install first." >&2
  else
    (cd "${ROOT_DIR}/frontend" && npm run typecheck && npm run lint && npm test && npm run build)
  fi
fi
