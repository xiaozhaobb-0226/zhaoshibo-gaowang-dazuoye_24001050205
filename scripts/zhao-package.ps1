# 姓名：赵士渤；学号：24001050205；时间：2026-12-15
param([ValidateSet('web', 'design')][string]$zhaoCourse = 'web')
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoDirectory = Join-Path $zhaoRoot 'backend/java/storage/deliveries'
[IO.Directory]::CreateDirectory($zhaoDirectory) | Out-Null
$zhaoTarget = Join-Path $zhaoDirectory ("24001050205-zhaoshibo-$zhaoCourse-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip')
$zhaoMap = [ordered]@{}
function zhaoAddTree([string]$zhaoRelative) {
    $zhaoFolder = Join-Path $zhaoRoot $zhaoRelative
    if (!(Test-Path -LiteralPath $zhaoFolder)) { throw "Missing directory: $zhaoRelative" }
    Get-ChildItem -LiteralPath $zhaoFolder -Recurse -File | ForEach-Object {
        $zhaoEntry = $_.FullName.Substring($zhaoRoot.Length + 1).Replace('\', '/')
        $zhaoMap[$zhaoEntry] = $_.FullName
    }
}
Get-ChildItem -LiteralPath $zhaoRoot -Filter '*.html' -File | ForEach-Object { $zhaoMap[$_.Name] = $_.FullName }
foreach ($zhaoFolder in @('admin', 'css', 'js', 'assests', 'backend/java/src', 'backend/java/database', 'docs/visual-upgrade-evidence/final', 'docs/media-library-evidence')) { zhaoAddTree $zhaoFolder }
if ($zhaoCourse -eq 'design') { zhaoAddTree 'docs/references' }
foreach ($zhaoFile in @('agents.md', '.env.java.example', '.env.example', 'backend/java/pom.xml', 'scripts/zhao-setup-java.ps1', 'scripts/zhao-start-java.ps1', 'scripts/zhao-export-public.js', 'scripts/zhao-package.ps1', 'scripts/zhao-damai-utils.js', 'scripts/zhao-visual-check.js', 'scripts/zhao-account-check.js', 'scripts/zhao-java-browser-check.js', 'scripts/zhao-java-evidence-check.js', 'docs/java-api.md', 'docs/java-database.md', 'docs/java-web-guide.md', 'docs/damai-data.md', 'docs/showcase.md', 'docs/dual-course-audit.md', 'docs/visual-upgrade.md', 'docs/project-report.md', 'docs/defense-runbook.md', 'docs/delivery-readme.md', '24001050205-zhaoshibo-prompt.md')) {
    $zhaoPath = Join-Path $zhaoRoot $zhaoFile
    if (!(Test-Path -LiteralPath $zhaoPath)) { throw "Missing required file: $zhaoFile" }
    $zhaoMap[$zhaoFile] = $zhaoPath
}
$zhaoMap['README.md'] = Join-Path $zhaoRoot 'docs/delivery-readme.md'
$zhaoMap['.gitignore'] = Join-Path $zhaoRoot '.gitignore'
$zhaoMap['scripts/zhao-build-report.js'] = Join-Path $zhaoRoot 'scripts/zhao-build-report.js'
$zhaoMap['backend/java/data/zhao-damai-public.json'] = Join-Path $zhaoRoot 'backend/java/data/zhao-damai-public.json'
foreach ($zhaoFile in @('backend/java/data/zhao-media-library.json', 'scripts/zhao-import-media-library.js', 'scripts/zhao-prepare-media-library.js', 'scripts/zhao-media-library-check.js', 'docs/media-library.md', 'docs/workbench-guide.md', 'docs/carousel-controls.md', 'scripts/zhao-carousel-check.js')) {
    $zhaoMap[$zhaoFile] = Join-Path $zhaoRoot $zhaoFile
}
$zhaoMap['24001050205-zhaoshibo-interface.md'] = Join-Path $zhaoRoot 'docs/java-api.md'
$zhaoMap['24001050205-zhaoshibo-database.md'] = Join-Path $zhaoRoot 'docs/java-database.md'
$zhaoPrivateValues = [Collections.Generic.List[string]]::new()
foreach ($zhaoPrivateFile in @('.env.java.properties', '.env')) {
    foreach ($zhaoLine in [IO.File]::ReadAllLines((Join-Path $zhaoRoot $zhaoPrivateFile), [Text.Encoding]::UTF8)) {
        if ($zhaoLine -match '^(?:spring.datasource.password|spring.data.redis.password|zhao.jwt-secret|zhao.bootstrap.password|ZHAO_AI_API_KEY)=(.+)$') {
            $zhaoValue = $Matches[1].Trim().Trim('"').Trim("'")
            if ($zhaoValue.Length -ge 8) { $zhaoPrivateValues.Add($zhaoValue); $zhaoPrivateValues.Add(($zhaoValue -replace '\\([\:= ])', '$1')) }
        }
    }
}
foreach ($zhaoEntry in @($zhaoMap.Keys)) {
    if ($zhaoEntry -match '(?:^|/)(?:node_modules|target|storage|.git)(?:/|$)' -or $zhaoEntry -match '(?:^|/).env(?:.java.properties)?$' -or $zhaoEntry -match '.(?:log|mp4.tmp)$') { throw "Unsafe entry: $zhaoEntry" }
    $zhaoExtension = [IO.Path]::GetExtension($zhaoEntry)
    if ($zhaoExtension -in @('.html', '.js', '.css', '.json', '.md', '.sql', '.java', '.xml', '.properties', '.ps1', '.example')) {
        $zhaoText = [IO.File]::ReadAllText($zhaoMap[$zhaoEntry], [Text.Encoding]::UTF8)
        foreach ($zhaoSecret in $zhaoPrivateValues) { if ($zhaoText.Contains($zhaoSecret)) { throw "Sensitive value detected in $zhaoEntry" } }
    }
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zhaoArchive = [IO.Compression.ZipFile]::Open($zhaoTarget, [IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($zhaoEntry in $zhaoMap.Keys) { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zhaoArchive, $zhaoMap[$zhaoEntry], $zhaoEntry, [IO.Compression.CompressionLevel]::Optimal) | Out-Null }
} finally { $zhaoArchive.Dispose() }
$zhaoInfo = Get-Item -LiteralPath $zhaoTarget
if ($zhaoInfo.Length -ge 50MB) { throw 'Archive exceeds 50MB. Review assets before submission.' }
Write-Output ("Package: " + $zhaoTarget)
Write-Output ("Entries: " + $zhaoMap.Count + "; size: " + [Math]::Round($zhaoInfo.Length / 1MB, 2) + ' MiB; no runtime secrets or private business rows.')
