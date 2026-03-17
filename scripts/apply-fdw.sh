#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

MSYS_NO_PATHCONV=1 docker compose exec -T postgres-hn psql -U postgres -d bank_hn -f /workspace/sql/fdw/hn-fdw.sql
MSYS_NO_PATHCONV=1 docker compose exec -T postgres-dn psql -U postgres -d bank_dn -f /workspace/sql/fdw/dn-fdw.sql
MSYS_NO_PATHCONV=1 docker compose exec -T postgres-hcm psql -U postgres -d bank_hcm -f /workspace/sql/fdw/hcm-fdw.sql

echo "FDW da duoc apply cho HN, DN, HCM."
