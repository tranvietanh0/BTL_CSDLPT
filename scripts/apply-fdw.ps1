$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

Get-Content (Join-Path $rootDir 'sql\fdw\hn-fdw.sql') -Raw | docker exec -i bank-site-hn psql -U postgres -d bank_hn
Get-Content (Join-Path $rootDir 'sql\fdw\dn-fdw.sql') -Raw | docker exec -i bank-site-dn psql -U postgres -d bank_dn
Get-Content (Join-Path $rootDir 'sql\fdw\hcm-fdw.sql') -Raw | docker exec -i bank-site-hcm psql -U postgres -d bank_hcm

Write-Host 'FDW da duoc apply cho HN, DN, HCM.'
