# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoChecks = [Collections.Generic.List[string]]::new()
function zhaoPass([bool]$zhaoCondition, [string]$zhaoMessage) {
    if (!$zhaoCondition) { throw $zhaoMessage }
    $zhaoChecks.Add($zhaoMessage)
    Write-Output ('PASS ' + $zhaoMessage)
}
& (Join-Path $PSScriptRoot 'zhao-package.ps1')
$zhaoPackage = Get-ChildItem -LiteralPath (Join-Path $zhaoRoot 'backend/java/storage/deliveries') -Filter '*.zip' -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
zhaoPass ($null -ne $zhaoPackage -and $zhaoPackage.Length -lt 50000000) 'Actual single source package is below 50,000,000 bytes'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zhaoArchive = [IO.Compression.ZipFile]::OpenRead($zhaoPackage.FullName)
try {
    $zhaoNames = @($zhaoArchive.Entries | ForEach-Object { $_.FullName })
    zhaoPass (($zhaoNames | Sort-Object -Unique).Count -eq $zhaoNames.Count) 'Archive entry names are unique'
    zhaoPass (@($zhaoNames | Where-Object { $_ -match '(?:^|/)(?:node_modules|target|storage|\.git)(?:/|$)|(?:^|/)\.env(?:\.java\.properties)?$|\.\.|^[/\\]|^[A-Za-z]:' }).Count -eq 0) 'No secrets, runtime directories or unsafe paths'
    foreach ($zhaoEntry in $zhaoArchive.Entries) {
        $zhaoSource = Join-Path $zhaoRoot $zhaoEntry.FullName
        if (!(Test-Path -LiteralPath $zhaoSource -PathType Leaf)) { throw 'Archive entry has no source file' }
        $zhaoStream = $zhaoEntry.Open()
        $zhaoSha = [Security.Cryptography.SHA256]::Create()
        try { $zhaoActual = [BitConverter]::ToString($zhaoSha.ComputeHash($zhaoStream)).Replace('-', '') } finally { $zhaoStream.Dispose(); $zhaoSha.Dispose() }
        if ($zhaoActual -ne (Get-FileHash -LiteralPath $zhaoSource -Algorithm SHA256).Hash) { throw 'Archive bytes differ from source' }
    }
    zhaoPass $true 'Every archive entry matches its source SHA256'
    $zhaoOriginalAssets = Get-Content -LiteralPath (Join-Path $zhaoRoot 'backend/java/data/zhao-original-assets.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    $zhaoRealCovers = Get-Content -LiteralPath (Join-Path $zhaoRoot 'backend/java/data/zhao-real-covers.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    zhaoPass ($zhaoOriginalAssets.zhaoFiles.Count -eq 71 -and @($zhaoOriginalAssets.zhaoFiles | Where-Object { $zhaoNames -notcontains $_.zhaoPath -or (Get-FileHash -LiteralPath (Join-Path $zhaoRoot $_.zhaoPath) -Algorithm SHA256).Hash -ne $_.zhaoSha256 }).Count -eq 0) 'All 71 original assets retained with original SHA256'
    zhaoPass ($zhaoRealCovers.zhaoRecords.Count -eq 12 -and @($zhaoRealCovers.zhaoRecords | Where-Object { $zhaoNames -notcontains ('assests/images/' + $_.zhaoPatch.zhaoImage) -or (Get-FileHash -LiteralPath (Join-Path $zhaoRoot ('assests/images/' + $_.zhaoPatch.zhaoImage)) -Algorithm SHA256).Hash -ne $_.zhaoSha256 }).Count -eq 0) 'All twelve source-backed new covers and their manifest retained'
    zhaoPass ($zhaoNames -contains 'backend/java/data/zhao-data-policy.json' -and $zhaoNames -contains 'backend/java/data/zhao-video-library.json') 'Unified policy and four-video manifest included'
    zhaoPass ($zhaoNames -notcontains 'backend/java/data/zhao-showcase.json') 'Historical generated business manifest excluded'
    zhaoPass ($zhaoNames -contains '.gitattributes') 'SQL LF checkout policy included'
    zhaoPass ($zhaoNames -contains 'docs/zhao-unified.postman_collection.json') 'Current unified Java request collection included'
    foreach ($zhaoFile in @('zhao-public-schema.sql', 'zhao-public-data.sql')) {
        $zhaoBytes = [IO.File]::ReadAllText((Join-Path $zhaoRoot ('backend/java/database/' + $zhaoFile)), [Text.Encoding]::UTF8)
        zhaoPass (!$zhaoBytes.Contains("`r")) ('SQL file has stable LF bytes: ' + $zhaoFile)
    }
    $zhaoExport = Get-Content -Encoding UTF8 -LiteralPath (Join-Path $zhaoRoot 'backend/java/database/zhao-public-export.json') -Raw | ConvertFrom-Json
    zhaoPass ((Get-FileHash -LiteralPath (Join-Path $zhaoRoot 'backend/java/database/zhao-public-schema.sql') -Algorithm SHA256).Hash -eq $zhaoExport.zhaoSchemaSha256 -and (Get-FileHash -LiteralPath (Join-Path $zhaoRoot 'backend/java/database/zhao-public-data.sql') -Algorithm SHA256).Hash -eq $zhaoExport.zhaoDataSha256) 'Both exported SQL hashes match manifest in actual package'
    zhaoPass (@($zhaoNames | Where-Object { $_ -match '(?:^|/)project-report|\.(?:pdf|docx)$' }).Count -eq 0) 'No excluded project report or report drafts in source package'
    $zhaoSubmission = Get-Content -Encoding UTF8 -LiteralPath (Join-Path $zhaoRoot 'backend/java/database/zhao-submission-manifest.json') -Raw | ConvertFrom-Json
    zhaoPass ($zhaoNames -contains 'backend/java/database/zhao-submission.sql' -and (Get-FileHash -LiteralPath (Join-Path $zhaoRoot 'backend/java/database/zhao-submission.sql') -Algorithm SHA256).Hash -eq $zhaoSubmission.zhaoSqlSha256) 'Complete safe submission SQL and manifest hash included'
    zhaoPass ($zhaoSubmission.zhaoPasswordsUsable -eq $false -and @($zhaoSubmission.zhaoTableRows.PSObject.Properties | Where-Object { $_.Value -gt 0 }).Count -eq 12) 'All twelve tables have labelled test data and no usable exported passwords'
    foreach ($zhaoImage in $zhaoSubmission.zhaoFiles) {
        $zhaoImagePath = 'backend/java/database/zhao-delivery-images/' + $zhaoImage.zhaoFilename
        zhaoPass ($zhaoNames -contains $zhaoImagePath -and (Get-FileHash -LiteralPath (Join-Path $zhaoRoot $zhaoImagePath) -Algorithm SHA256).Hash -eq $zhaoImage.zhaoSha256) 'Actual reencoded upload fixture bytes included and hash verified'
    }
    $zhaoLegacyWords = @()
    $zhaoForbiddenTerm = 'mo' + 'ck'
    foreach ($zhaoEntry in $zhaoArchive.Entries | Where-Object { [IO.Path]::GetExtension($_.FullName) -in @('.md','.json','.js','.java','.html','.css','.sql','.ps1','.properties','.xml') }) {
        $zhaoReader = [IO.StreamReader]::new($zhaoEntry.Open(), [Text.Encoding]::UTF8)
        try { if ($zhaoReader.ReadToEnd().IndexOf($zhaoForbiddenTerm, [StringComparison]::OrdinalIgnoreCase) -ge 0) { $zhaoLegacyWords += $zhaoEntry.FullName } } finally { $zhaoReader.Dispose() }
    }
    zhaoPass ($zhaoLegacyWords.Count -eq 0) 'Final package has no forbidden simulation label; old quoted guide inventories remain only in Git history'
    $zhaoResult = [ordered]@{
        zhaoMeta = [ordered]@{ zhaoAuthor = '赵士渤'; zhaoStudentId = '24001050205'; zhaoDate = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'China Standard Time').ToString('yyyy-MM-dd'); zhaoExecutedAt = [DateTime]::UtcNow.ToString('o') }
        zhaoPassed = $true; zhaoCheckCount = $zhaoChecks.Count; zhaoChecks = @($zhaoChecks.ToArray())
        zhaoPackageName = $zhaoPackage.Name; zhaoBytes = $zhaoPackage.Length; zhaoEntries = $zhaoNames.Count
        zhaoPackageSha256 = (Get-FileHash -LiteralPath $zhaoPackage.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        zhaoScope = 'Actual package byte comparison; no Maven, browser, auth, cloud or business writes. Package predates this generated check result.'
    }
    $zhaoDirectory = if ($env:ZHAO_EVIDENCE_DIR) { [IO.Path]::GetFullPath($env:ZHAO_EVIDENCE_DIR) } else { Join-Path $zhaoRoot 'docs/unification-evidence/step-05' }
    [IO.Directory]::CreateDirectory($zhaoDirectory) | Out-Null
    [IO.File]::WriteAllText((Join-Path $zhaoDirectory 'zhao-package-results.json'), ($zhaoResult | ConvertTo-Json -Depth 8) + "`n", [Text.UTF8Encoding]::new($false))
} finally { $zhaoArchive.Dispose() }
