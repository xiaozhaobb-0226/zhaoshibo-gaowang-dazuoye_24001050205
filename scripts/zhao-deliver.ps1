# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
[CmdletBinding()]
param([string]$zhaoDestination = (Join-Path ([Environment]::GetFolderPath('Desktop')) '24001050205-赵士渤'))
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoTarget = [IO.Path]::GetFullPath($zhaoDestination)
$zhaoAllowed = @((Join-Path ([Environment]::GetFolderPath('Desktop')) '24001050205-赵士渤'), (Join-Path ([Environment]::GetFolderPath('Desktop')) '大麦网\高级网页设计\24001050205-赵士渤')) | ForEach-Object { [IO.Path]::GetFullPath($_) }
if ($zhaoTarget -notin $zhaoAllowed) { throw '仅允许用户已指定的两个交付目录，不移动或删除其他目录。' }
$zhaoRequired = @('backend/java/database/zhao-submission.sql', 'backend/java/database/zhao-submission-manifest.json', 'docs/submission-guide.md')
foreach ($zhaoFile in $zhaoRequired) { if (!(Test-Path -LiteralPath (Join-Path $zhaoRoot $zhaoFile) -PathType Leaf)) { throw "缺少已验证交付物：$zhaoFile" } }
& (Join-Path $PSScriptRoot 'zhao-package.ps1')
$zhaoPackage = Get-ChildItem -LiteralPath (Join-Path $zhaoRoot 'backend/java/storage/deliveries') -Filter '*.zip' -File | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if ($zhaoPackage.Length -ge 50000000) { throw '源码包必须小于50,000,000字节。' }
[IO.Directory]::CreateDirectory($zhaoTarget) | Out-Null
$zhaoMap = [ordered]@{
    '24001050205-赵士渤.zip' = $zhaoPackage.FullName
    '24001050205-赵士渤-prompt.md' = (Join-Path $zhaoRoot '24001050205-zhaoshibo-prompt.md')
    '24001050205-赵士渤-interface.md' = (Join-Path $zhaoRoot '24001050205-zhaoshibo-interface.md')
    '24001050205-赵士渤-database.md' = (Join-Path $zhaoRoot '24001050205-zhaoshibo-database.md')
    '24001050205-赵士渤.sql' = (Join-Path $zhaoRoot 'backend/java/database/zhao-submission.sql')
    'README.md' = (Join-Path $zhaoRoot 'README.md')
    'agents.md' = (Join-Path $zhaoRoot 'agents.md')
    'submission-guide.md' = (Join-Path $zhaoRoot 'docs/submission-guide.md')
    'publication-sync.md' = (Join-Path $zhaoRoot 'docs/publication-sync.md')
}
foreach ($zhaoName in $zhaoMap.Keys) {
    $zhaoFile = Join-Path $zhaoTarget $zhaoName
    if (Test-Path -LiteralPath $zhaoFile) {
        if ((Get-FileHash -LiteralPath $zhaoFile -Algorithm SHA256).Hash -eq (Get-FileHash -LiteralPath $zhaoMap[$zhaoName] -Algorithm SHA256).Hash) { continue }
        $zhaoBackup = Join-Path $zhaoRoot ('backend/java/storage/deliveries/replaced-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '-' + $zhaoName)
        Copy-Item -LiteralPath $zhaoFile -Destination $zhaoBackup -ErrorAction Stop
    }
    Copy-Item -LiteralPath $zhaoMap[$zhaoName] -Destination $zhaoFile -ErrorAction Stop
}
$zhaoChecks = @()
foreach ($zhaoName in $zhaoMap.Keys) {
    $zhaoItem = Get-Item -LiteralPath (Join-Path $zhaoTarget $zhaoName)
    $zhaoChecks += [ordered]@{ zhaoName = $zhaoName; zhaoBytes = $zhaoItem.Length; zhaoSha256 = (Get-FileHash -LiteralPath $zhaoItem.FullName -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$zhaoReports = @()
$zhaoVideos = @()
foreach ($zhaoExisting in Get-ChildItem -LiteralPath $zhaoTarget -Recurse -File | Where-Object { $_.Extension -in @('.docx', '.pdf', '.mp4') }) {
    $zhaoRecord = [ordered]@{ zhaoName=$zhaoExisting.FullName.Substring($zhaoTarget.Length + 1).Replace('\', '/'); zhaoBytes=$zhaoExisting.Length; zhaoSha256=(Get-FileHash -LiteralPath $zhaoExisting.FullName -Algorithm SHA256).Hash.ToLowerInvariant() }
    if ($zhaoExisting.Extension -eq '.mp4') { $zhaoVideos += $zhaoRecord } else { $zhaoReports += $zhaoRecord }
}
$zhaoResult = [ordered]@{ zhaoMeta = [ordered]@{ zhaoAuthor='赵士渤'; zhaoStudentId='24001050205'; zhaoDate='2026-12-17' }; zhaoFiles=$zhaoChecks; zhaoReportsAndPersonalVideoIncluded=($zhaoReports.Count -gt 0 -and $zhaoVideos.Count -gt 0); zhaoOriginalProjectUnmoved=$true; zhaoReportFiles=$zhaoReports; zhaoReportsIncluded=($zhaoReports.Count -gt 0); zhaoPersonalVideoFiles=$zhaoVideos; zhaoPersonalVideoIncluded=($zhaoVideos.Count -gt 0); zhaoReportPdfIncluded=(@($zhaoReports | Where-Object { $_.zhaoName.EndsWith('.pdf') }).Count -gt 0); zhaoExistingMediaScope='Existing reports and videos are inventoried by bytes/hash only, not replaced or certified for content, duration or formatting.' }
[IO.File]::WriteAllText((Join-Path $zhaoTarget 'delivery-manifest.json'), ($zhaoResult | ConvertTo-Json -Depth 8) + "`n", [Text.UTF8Encoding]::new($false))
Write-Output ('Delivered ' + $zhaoMap.Count + ' files; source bytes=' + $zhaoPackage.Length + '; location=' + $zhaoTarget)
