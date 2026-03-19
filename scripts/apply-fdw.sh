#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

cat "$ROOT_DIR/sql/fdw/hn-fdw.sql" | docker exec -i bank-site-hn psql -U postgres -d bank_hn
cat "$ROOT_DIR/sql/fdw/dn-fdw.sql" | docker exec -i bank-site-dn psql -U postgres -d bank_dn
cat "$ROOT_DIR/sql/fdw/hcm-fdw.sql" | docker exec -i bank-site-hcm psql -U postgres -d bank_hcm

echo "FDW da duoc apply cho HN, DN, HCM."
