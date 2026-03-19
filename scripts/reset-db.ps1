$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

docker compose down -v --remove-orphans
docker compose up -d postgres-hn postgres-dn postgres-hcm

$services = @(
  @{ Name = 'postgres-hn'; Database = 'bank_hn' },
  @{ Name = 'postgres-dn'; Database = 'bank_dn' },
  @{ Name = 'postgres-hcm'; Database = 'bank_hcm' }
)

foreach ($service in $services) {
  Write-Host "Cho $($service.Name) healthy..."
  $deadline = (Get-Date).AddMinutes(2)

  do {
    Start-Sleep -Seconds 2
    $containerIdOutput = docker compose ps -q $service.Name
    $containerId = if ($null -eq $containerIdOutput) { '' } else { "$containerIdOutput".Trim() }

    if (-not $containerId) {
      $status = ''
    } else {
      $status = (docker inspect -f '{{.State.Health.Status}}' $containerId).Trim()
    }

    if ((Get-Date) -gt $deadline) {
      throw "Hết thời gian chờ $($service.Name) healthy. Hãy kiểm tra 'docker compose logs $($service.Name)'."
    }
  } while ($status -ne 'healthy')
}

powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'apply-fdw.ps1')
docker compose up -d app

Write-Host 'He thong DB da reset, seed va apply FDW xong.'
