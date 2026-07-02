# QSfoodmach — Vercel 部署
# 用法: .\deploy\deploy-vercel.ps1          # 预览
#       .\deploy\deploy-vercel.ps1 -Prod    # 生产

param(
    [switch]$Prod,
    [switch]$SkipEnv
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $Root

Write-Host "==> QSfoodmach Vercel deploy ($Root)" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js not found."
}

Write-Host "`n==> Check Vercel login" -ForegroundColor Yellow
$whoami = npx vercel whoami 2>&1 | Out-String
if ($LASTEXITCODE -ne 0 -or $whoami -match "No existing credentials|not valid|login") {
    Write-Host "Run: npx vercel login" -ForegroundColor Red
    throw "Vercel login required"
}
Write-Host "  Logged in as: $($whoami.Trim())" -ForegroundColor Green

Write-Host "`n==> npm install" -ForegroundColor Yellow
npm install --omit=dev

$envFile = Join-Path $Root "config\chat.env"
if (-not $SkipEnv -and (Test-Path $envFile)) {
    $hasUpstash = Select-String -Path $envFile -Pattern '^\s*UPSTASH_REDIS_REST_URL=' -Quiet
    if (-not $hasUpstash) {
        Write-Host "`n[WARN] config/chat.env missing UPSTASH_REDIS_REST_URL" -ForegroundColor Red
    }

    Write-Host "`n==> Sync env vars to Vercel (from config/chat.env)" -ForegroundColor Yellow
    $targets = @("production", "preview", "development")
    Get-Content $envFile -Encoding UTF8 | ForEach-Object {
        $line = $_.Trim()
        if (-not $line -or $line.StartsWith("#")) { return }
        $eq = $line.IndexOf("=")
        if ($eq -lt 1) { return }
        $key = $line.Substring(0, $eq).Trim()
        $val = $line.Substring($eq + 1).Trim()
        if (-not $key) { return }
        foreach ($t in $targets) {
            Write-Host "  env add $key ($t)"
            $val | npx vercel env add $key $t --force 2>&1 | Out-Null
        }
    }
} elseif (-not $SkipEnv) {
    Write-Host "`n[WARN] config/chat.env not found, skipping env sync" -ForegroundColor Yellow
}

$vercelArgs = @("vercel", "--yes")
if ($Prod) { $vercelArgs += "--prod" }

Write-Host "`n==> npx $($vercelArgs -join ' ')" -ForegroundColor Green
& npx @vercelArgs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "`nDone. Bind domain in Vercel: Project -> Settings -> Domains -> qsfoodmach.com" -ForegroundColor Green
