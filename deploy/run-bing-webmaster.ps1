# Open Bing Webmaster + optional API auto-verify for qsfoodmach.com
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $Root

$urls = @(
    "https://www.bing.com/webmasters/",
    "https://search.google.com/search-console?resource_id=sc-domain:qsfoodmach.com",
    "https://qsfoodmach.com/sitemap.xml"
)
foreach ($u in $urls) {
    Start-Process "msedge" $u
    Start-Sleep -Milliseconds 700
}

$envFile = Join-Path $Root "config\bing-webmaster.env"
if (Test-Path $envFile) {
    Write-Host "Found config/bing-webmaster.env — running API auto-verify…"
    node scripts/bing_webmaster_setup.mjs --auto --deploy
    exit $LASTEXITCODE
}

Write-Host @"

Bing Webmaster pages opened in Edge.

Recommended (if qsfoodmach.com is in Google Search Console):
  1. Bing Webmaster → Add site → Import from Google Search Console
  2. Select qsfoodmach.com → Import (auto-verified)

Or API auto (one-time):
  1. Bing Webmaster → Settings → API Access → Generate API Key
  2. Copy config/bing-webmaster.env.example → config/bing-webmaster.env
  3. Set BING_API_KEY=...
  4. .\deploy\run-bing-webmaster.ps1

"@
