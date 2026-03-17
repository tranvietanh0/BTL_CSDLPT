$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

docker compose down -v --remove-orphans
docker compose up -d postgres-hn postgres-dn postgres-hcm

$services = @('hn', 'dn', 'hcm')

foreach ($service in $services) {
  $container = "bank-site-$service"
  Write-Host "Cho $container healthy..."

  do {
    Start-Sleep -Seconds 2
    $status = docker inspect -f '{{.State.Health.Status}}' $container
  } while ($status.Trim() -ne 'healthy')
}

powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'apply-fdw.ps1')
docker compose up -d app

Write-Host 'He thong DB da reset, seed va apply FDW xong.'
