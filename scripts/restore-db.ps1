param(
  [Parameter(Mandatory=$true)]
  [string]$BackupFile
)

if (-not $env:DATABASE_URL) {
  Write-Error "DATABASE_URL environment variable is not set."
  exit 1
}

if (-not (Test-Path $BackupFile)) {
  Write-Error "Backup file not found: $BackupFile"
  exit 1
}

Write-Host "Restoring PostgreSQL backup from $BackupFile ..."
pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$env:DATABASE_URL" "$BackupFile"

if ($LASTEXITCODE -ne 0) {
  Write-Error "pg_restore failed with exit code $LASTEXITCODE"
  exit $LASTEXITCODE
}

Write-Host "Restore completed successfully."
