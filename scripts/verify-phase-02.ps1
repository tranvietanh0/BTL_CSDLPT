$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

$files = @(
  'sql/queries/q1-tong-so-du-toan-he-thong.sql',
  'sql/queries/q2-khach-hang-giao-dich-khac-site.sql',
  'sql/queries/q3-top-tai-khoan-giao-dich-nhieu.sql',
  'sql/queries/q4-giao-dich-vuot-nguong-khac-site.sql',
  'sql/queries/q5-doi-soat-lien-site.sql'
)

foreach ($file in $files) {
  Write-Host "===== $file ====="
  docker compose exec -T postgres-hn psql -U postgres -d bank_hn -f "/workspace/$file"
}
