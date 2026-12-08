# Run daily SEO once per calendar day (skip if already completed).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Today = Get-Date -Format "yyyy-MM-dd"
$Marker = Join-Path $Root "data\daily_seo_last_run.txt"

if ((Test-Path $Marker) -and ((Get-Content $Marker -Raw).Trim() -eq $Today)) {
    Write-Host "[$Today] Daily SEO already done, skip."
    exit 0
}

Set-Location $Root
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Root "deploy\schedule-daily-seo.ps1")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

New-Item -ItemType Directory -Path (Split-Path $Marker) -Force | Out-Null
Set-Content -Path $Marker -Value $Today -NoNewline -Encoding utf8
Write-Host "[$Today] Daily SEO completed."
