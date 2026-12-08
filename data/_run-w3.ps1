Set-Location D:\QSfoodmach
$env:I18N_CACHE_PATH='D:\QSfoodmach\data\i18n-cache-w3.json'
node scripts/localize-articles.mjs --langs hu,vie,tr,ben,id,km,ms,my,uk *>&1 | Tee-Object -FilePath data\i18n-w3.log
'W3_DONE' | Out-File data\i18n-w3.log -Append
