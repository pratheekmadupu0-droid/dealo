param(
  [string]$OutputDir = ".\backups"
)

if (-not $env:DATABASE_URL) {
  Write-Error "DATABASE_URL environment variable is not set."
  exit 1
}

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $OutputDir "dealo_pg_$timestamp.dump"

Write-Host "Creating compressed PostgreSQL backup at $backupFile ..."
pg_dump --format=custom --no-owner --no-privileges --dbname="$env:DATABASE_URL" --file="$backupFile"

if ($LASTEXITCODE -ne 0) {
  Write-Error "pg_dump failed with exit code $LASTEXITCODE"
  exit $LASTEXITCODE
}

Write-Host "Backup completed successfully: $backupFile"
