#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

for file in \
  sql/queries/q1-tong-so-du-toan-he-thong.sql \
  sql/queries/q2-khach-hang-giao-dich-khac-site.sql \
  sql/queries/q3-top-tai-khoan-giao-dich-nhieu.sql \
  sql/queries/q4-giao-dich-vuot-nguong-khac-site.sql \
  sql/queries/q5-doi-soat-lien-site.sql
do
  echo "===== ${file} ====="
  MSYS_NO_PATHCONV=1 docker compose exec -T postgres-hn psql -U postgres -d bank_hn -f "/workspace/${file}"
done
