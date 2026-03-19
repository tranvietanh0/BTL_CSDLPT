#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

docker compose down -v --remove-orphans
docker compose up -d postgres-hn postgres-dn postgres-hcm

declare -A databases=(
  [postgres-hn]=bank_hn
  [postgres-dn]=bank_dn
  [postgres-hcm]=bank_hcm
)

for service in postgres-hn postgres-dn postgres-hcm; do
  echo "Cho ${service} healthy..."
  start_time=$(date +%s)
  until docker compose exec -T "$service" pg_isready -U postgres -d "${databases[$service]}" >/dev/null 2>&1; do
    if [ $(( $(date +%s) - start_time )) -gt 120 ]; then
      echo "Het thoi gian cho ${service} healthy. Hay kiem tra: docker compose logs ${service}" >&2
      exit 1
    fi
    sleep 2
  done
done

"$ROOT_DIR/scripts/apply-fdw.sh"
docker compose up -d app

echo "He thong DB da reset, seed va apply FDW xong."
