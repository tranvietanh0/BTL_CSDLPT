$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

docker compose exec -T postgres-hn psql -U postgres -d bank_hn -f /workspace/sql/fdw/hn-fdw.sql
docker compose exec -T postgres-dn psql -U postgres -d bank_dn -f /workspace/sql/fdw/dn-fdw.sql
docker compose exec -T postgres-hcm psql -U postgres -d bank_hcm -f /workspace/sql/fdw/hcm-fdw.sql

Write-Host 'FDW da duoc apply cho HN, DN, HCM.'
