#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -f "${ROOT_DIR}/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${ROOT_DIR}/.env.local"
  set +a
fi

required_variables=(AILB_ADMIN_USERNAME AILB_ADMIN_PASSWORD AILB_JWT_SECRET)
for variable_name in "${required_variables[@]}"; do
  if [[ -z "${!variable_name:-}" ]]; then
    echo "Missing required environment variable: ${variable_name}" >&2
    exit 1
  fi
done

if (( ${#AILB_JWT_SECRET} < 32 )); then
  echo "AILB_JWT_SECRET must contain at least 32 characters." >&2
  exit 1
fi

cd "${ROOT_DIR}/backend"
mvn spring-boot:run -Dspring-boot.run.profiles=local
