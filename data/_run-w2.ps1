Set-Location D:\QSfoodmach
$env:I18N_CACHE_PATH='D:\QSfoodmach\data\i18n-cache-w2.json'
node scripts/localize-articles.mjs --langs el,nl,pl,bul,est,dan,fin,cs,rom,swe *>&1 | Tee-Object -FilePath data\i18n-w2.log
'W2_DONE' | Out-File data\i18n-w2.log -Append
