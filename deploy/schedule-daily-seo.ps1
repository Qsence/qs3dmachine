# Daily SEO: generate article, rebuild pages, deploy to Vercel, save to git
# Registered in Windows Task Scheduler (daily 06:00)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $Root

node scripts/daily-seo-ops.mjs --deploy
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$date = Get-Date -Format "yyyy-MM-dd"
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
git add articles/ assets/articles/generated/ data/ news*.html index.html sitemap.xml 2>&1 | Out-Null
$staged = git diff --staged --name-only
if ($staged) {
  git commit -m "chore: daily SEO update $date" 2>&1 | Out-Null
}
$ErrorActionPreference = $prevEap
