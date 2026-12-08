Set-Location D:\QSfoodmach
$env:I18N_CACHE_PATH='D:\QSfoodmach\data\i18n-cache-w1.json'
node scripts/localize-articles.mjs --langs jp,kor,fra,spa,th,ara,ru,pt,de,it *>&1 | Tee-Object -FilePath data\i18n-w1.log
'W1_DONE' | Out-File data\i18n-w1.log -Append
