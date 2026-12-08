# Register Windows Task Scheduler: daily SEO at 04:00-06:00 + run on logon if not yet done today.
# Run once: .\deploy\register-daily-seo-task.ps1

$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Guard = Join-Path $Root "deploy\run-daily-seo-guard.ps1"
$Action = New-ScheduledTaskAction -Execute "powershell.exe" `
    -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$Guard`"" `
    -WorkingDirectory $Root

$TriggerDaily = New-ScheduledTaskTrigger -Daily -At "4:00AM"
$TriggerDaily.RandomDelay = "PT2H"

$TriggerLogon = New-ScheduledTaskTrigger -AtLogOn

$Settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -MultipleInstances IgnoreNew

$Principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited

Register-ScheduledTask -TaskName "QSfoodmach-Daily-SEO" `
    -Action $Action -Trigger @($TriggerDaily, $TriggerLogon) `
    -Settings $Settings -Principal $Principal -Force

Write-Host "Registered: QSfoodmach-Daily-SEO" -ForegroundColor Green
Write-Host "  - Daily 04:00-06:00 (random delay up to 2h)" -ForegroundColor Cyan
Write-Host "  - At logon if not yet run today" -ForegroundColor Cyan
Write-Host "  - StartWhenAvailable if PC was off during window" -ForegroundColor Cyan
Write-Host "Test: .\deploy\run-daily-seo-guard.ps1" -ForegroundColor Yellow
