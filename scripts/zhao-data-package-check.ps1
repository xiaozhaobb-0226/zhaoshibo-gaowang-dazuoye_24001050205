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
zhaoPass ($null -ne $zhaoPackage -and $zhaoPackage.Length -lt 50MB) 'Actual single source package is below 50 MiB'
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
    zhaoPass (@($zhaoNames | Where-Object { $_.StartsWith('assests/') }).Count -eq 71) 'All 71 original assets are included'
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
