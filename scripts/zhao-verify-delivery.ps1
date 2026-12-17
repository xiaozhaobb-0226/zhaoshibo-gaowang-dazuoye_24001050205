# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
[CmdletBinding()]
param([string]$zhaoDestination = (Join-Path ([Environment]::GetFolderPath('Desktop')) '24001050205-赵士渤'))
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoDesktop = [IO.Path]::GetFullPath($zhaoDestination)
$zhaoAllowed = @((Join-Path ([Environment]::GetFolderPath('Desktop')) '24001050205-赵士渤'), (Join-Path ([Environment]::GetFolderPath('Desktop')) '大麦网\高级网页设计\24001050205-赵士渤')) | ForEach-Object { [IO.Path]::GetFullPath($_) }
if ($zhaoDesktop -notin $zhaoAllowed) { throw '只能核验本人指定的交付目录' }
$zhaoManifest = Get-Content -LiteralPath (Join-Path $zhaoDesktop 'delivery-manifest.json') -Encoding UTF8 -Raw | ConvertFrom-Json
$zhaoChecks = [Collections.Generic.List[string]]::new()
function zhaoPass([bool]$zhaoOk, [string]$zhaoText) { if (!$zhaoOk) { throw $zhaoText }; $zhaoChecks.Add($zhaoText); Write-Output ('PASS ' + $zhaoText) }
zhaoPass ($zhaoManifest.zhaoFiles.Count -eq 9) 'Nine source/material deliverables including publication record'
if ($zhaoManifest.zhaoReportsIncluded) {
    zhaoPass ($zhaoManifest.zhaoReportFiles.Count -gt 0) 'Existing reports inventoried without replacement; no content certification'
    foreach ($zhaoReport in $zhaoManifest.zhaoReportFiles) {
        $zhaoReportPath = [IO.Path]::GetFullPath((Join-Path $zhaoDesktop $zhaoReport.zhaoName))
        zhaoPass ($zhaoReportPath.StartsWith([IO.Path]::GetFullPath($zhaoDesktop) + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) 'Report path stays in requested delivery directory'
        zhaoPass ((Test-Path -LiteralPath $zhaoReportPath -PathType Leaf) -and (Get-Item -LiteralPath $zhaoReportPath).Length -eq $zhaoReport.zhaoBytes -and (Get-FileHash -LiteralPath $zhaoReportPath -Algorithm SHA256).Hash -eq $zhaoReport.zhaoSha256) ('Report matches verified bytes and SHA256: ' + $zhaoReport.zhaoName)
    }
}
if ($zhaoManifest.zhaoPersonalVideoIncluded) {
    foreach ($zhaoVideo in $zhaoManifest.zhaoPersonalVideoFiles) {
        $zhaoVideoPath = [IO.Path]::GetFullPath((Join-Path $zhaoDesktop $zhaoVideo.zhaoName))
        zhaoPass ($zhaoVideoPath.StartsWith([IO.Path]::GetFullPath($zhaoDesktop) + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) 'Video path stays in delivery directory'
        zhaoPass ((Test-Path -LiteralPath $zhaoVideoPath -PathType Leaf) -and (Get-Item -LiteralPath $zhaoVideoPath).Length -eq $zhaoVideo.zhaoBytes -and (Get-FileHash -LiteralPath $zhaoVideoPath -Algorithm SHA256).Hash -eq $zhaoVideo.zhaoSha256) ('Existing video hash: ' + $zhaoVideo.zhaoName)
    }
}
foreach ($zhaoFile in $zhaoManifest.zhaoFiles) {
    if ([IO.Path]::GetFileName($zhaoFile.zhaoName) -ne $zhaoFile.zhaoName) { throw 'Unsafe manifest path' }
    $zhaoPath = Join-Path $zhaoDesktop $zhaoFile.zhaoName
    zhaoPass ((Get-Item -LiteralPath $zhaoPath).Length -eq $zhaoFile.zhaoBytes -and (Get-FileHash -LiteralPath $zhaoPath -Algorithm SHA256).Hash -eq $zhaoFile.zhaoSha256) ('Exact delivered bytes/hash: ' + $zhaoFile.zhaoName)
}
$zhaoZip = Join-Path $zhaoDesktop '24001050205-赵士渤.zip'
zhaoPass ((Get-Item -LiteralPath $zhaoZip).Length -lt 50000000) 'Strict decimal 50MB limit passed'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zhaoArchive = [IO.Compression.ZipFile]::OpenRead($zhaoZip)
try {
    $zhaoNames = @($zhaoArchive.Entries | ForEach-Object {$_.FullName})
    $zhaoOriginalAssets = Get-Content -LiteralPath (Join-Path $zhaoRoot 'backend/java/data/zhao-original-assets.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    $zhaoRealCovers = Get-Content -LiteralPath (Join-Path $zhaoRoot 'backend/java/data/zhao-real-covers.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    zhaoPass ($zhaoOriginalAssets.zhaoFiles.Count -eq 71 -and @($zhaoOriginalAssets.zhaoFiles | Where-Object { $zhaoNames -notcontains $_.zhaoPath -or (Get-FileHash -LiteralPath (Join-Path $zhaoRoot $_.zhaoPath) -Algorithm SHA256).Hash -ne $_.zhaoSha256 }).Count -eq 0) 'All 71 original assets retained with original SHA256'
    zhaoPass ($zhaoRealCovers.zhaoRecords.Count -eq 12 -and @($zhaoRealCovers.zhaoRecords | Where-Object { $zhaoNames -notcontains ('assests/images/' + $_.zhaoPatch.zhaoImage) -or (Get-FileHash -LiteralPath (Join-Path $zhaoRoot ('assests/images/' + $_.zhaoPatch.zhaoImage)) -Algorithm SHA256).Hash -ne $_.zhaoSha256 }).Count -eq 0) 'All twelve new source-backed covers retained'
    zhaoPass (@($zhaoNames | Where-Object {$_ -match '(?:^|/)(?:node_modules|target|storage|\.git)(?:/|$)|(?:^|/)\.env(?:\.java\.properties)?$|(?:^|/)project-report|\.(?:docx|pdf)$'}).Count -eq 0) 'Runtime secrets and excluded reports absent'
    $zhaoSecrets = [Collections.Generic.List[string]]::new()
    foreach ($zhaoPrivateFile in @('.env','.env.java.properties')) {
        foreach ($zhaoLine in [IO.File]::ReadAllLines((Join-Path $zhaoRoot $zhaoPrivateFile), [Text.Encoding]::UTF8)) {
            if ($zhaoLine -match '^\s*[^#=]*(?:password|secret|key|token)[^=]*=(.+)$') {
                $zhaoValue=$Matches[1].Trim().Trim('"').Trim("'"); if ($zhaoValue.Length -ge 8) { $zhaoSecrets.Add($zhaoValue); $zhaoSecrets.Add(($zhaoValue -replace '\\([\\:= ])','$1')) }
            }
        }
    }
    $zhaoPrivateAccounts = Get-Content -LiteralPath (Join-Path $zhaoRoot 'backend/java/storage/acceptance/zhao-progress.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    foreach ($zhaoAccount in $zhaoPrivateAccounts.zhaoAccounts) { $zhaoSecrets.Add($zhaoAccount.zhaoPassword) }
    foreach ($zhaoEntry in $zhaoArchive.Entries) {
        $zhaoSource = Join-Path $zhaoRoot $zhaoEntry.FullName
        $zhaoSha=[Security.Cryptography.SHA256]::Create(); $zhaoStream=$zhaoEntry.Open()
        try { $zhaoHash=[BitConverter]::ToString($zhaoSha.ComputeHash($zhaoStream)).Replace('-','') } finally { $zhaoStream.Dispose(); $zhaoSha.Dispose() }
        if (!(Test-Path -LiteralPath $zhaoSource -PathType Leaf) -or $zhaoHash -ne (Get-FileHash -LiteralPath $zhaoSource -Algorithm SHA256).Hash) { throw 'Delivered archive differs from current source' }
        if ([IO.Path]::GetExtension($zhaoEntry.FullName) -in @('.md','.js','.json','.html','.css','.java','.xml','.sql','.properties','.ps1','.py','.example')) {
            $zhaoReader=[IO.StreamReader]::new($zhaoEntry.Open(),[Text.Encoding]::UTF8)
            try { $zhaoText=$zhaoReader.ReadToEnd(); foreach($zhaoSecret in $zhaoSecrets){if($zhaoText.Contains($zhaoSecret)){throw 'Private local value found; do not publish'}} } finally {$zhaoReader.Dispose()}
        }
    }
    zhaoPass $true 'Every delivered ZIP entry matches current source SHA256'
    zhaoPass $true 'No exact current local configuration secrets or twelve acceptance passwords in ZIP'
    $zhaoSqlSource = Join-Path $zhaoRoot 'backend/java/database/zhao-submission.sql'
    zhaoPass ((Get-FileHash -LiteralPath (Join-Path $zhaoDesktop '24001050205-赵士渤.sql') -Algorithm SHA256).Hash -eq (Get-FileHash -LiteralPath $zhaoSqlSource -Algorithm SHA256).Hash) 'School-named SQL is the tested safe full-table export'
    zhaoPass ($zhaoNames -contains 'README.md' -and $zhaoNames -contains 'agents.md') 'Required project instructions exist at source archive root'
    zhaoPass ($zhaoNames -contains 'docs/responsive-evidence/zhao-results.json' -and $zhaoNames -contains 'docs/responsive-layout.md' -and $zhaoNames -contains 'scripts/zhao-responsive-check.js') 'Current responsive code, validation summary and reproduction instructions included'
} finally { $zhaoArchive.Dispose() }
$zhaoEvidence = if ($env:ZHAO_EVIDENCE_DIR) { [IO.Path]::GetFullPath($env:ZHAO_EVIDENCE_DIR) } else { Join-Path $zhaoRoot 'docs/unification-evidence/completion/delivery' }
[IO.Directory]::CreateDirectory($zhaoEvidence) | Out-Null
$zhaoResult=[ordered]@{zhaoMeta=[ordered]@{zhaoAuthor='赵士渤';zhaoStudentId='24001050205';zhaoDate='2026-12-17'};zhaoPassed=$true;zhaoChecks=@($zhaoChecks.ToArray());zhaoSourceBytes=(Get-Item -LiteralPath $zhaoZip).Length;zhaoSourceSha256=(Get-FileHash -LiteralPath $zhaoZip -Algorithm SHA256).Hash.ToLowerInvariant();zhaoScope='Actual desktop files and current source byte/secret comparison; no business writes, model calls or remote upload. Evidence is generated after package creation.'}
[IO.File]::WriteAllText((Join-Path $zhaoEvidence 'zhao-results.json'),($zhaoResult|ConvertTo-Json -Depth 8)+"`n",[Text.UTF8Encoding]::new($false))
