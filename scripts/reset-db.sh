#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

docker compose down -v --remove-orphans
docker compose up -d postgres-hn postgres-dn postgres-hcm

for service in postgres-hn postgres-dn postgres-hcm; do
  echo "Cho ${service} healthy..."
  until [ "$(docker inspect -f '{{.State.Health.Status}}' "bank-site-${service#postgres-}")" = "healthy" ]; do
    sleep 2
  done
done

"$ROOT_DIR/scripts/apply-fdw.sh"
docker compose up -d app

echo "He thong DB da reset, seed va apply FDW xong."
