# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$zhaoRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$zhaoDirectory = Join-Path $zhaoRoot 'backend/java/storage/deliveries'
[IO.Directory]::CreateDirectory($zhaoDirectory) | Out-Null
$zhaoTarget = Join-Path $zhaoDirectory ('24001050205-zhaoshibo-damai-source-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '.zip')
$zhaoPartial = $zhaoTarget + '.partial'
$zhaoMap = [ordered]@{}
function zhaoAddFile([string]$zhaoRelative) {
    $zhaoPath = [IO.Path]::GetFullPath((Join-Path $zhaoRoot $zhaoRelative))
    if (!$zhaoPath.StartsWith($zhaoRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw '文件超出项目根目录。' }
    $zhaoItem = Get-Item -LiteralPath $zhaoPath -ErrorAction Stop
    if ($zhaoItem.PSIsContainer -or ($zhaoItem.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "不允许链接或非普通文件：$zhaoRelative" }
    $zhaoEntry = $zhaoPath.Substring($zhaoRoot.Length + 1).Replace('\', '/')
    $zhaoMap[$zhaoEntry] = $zhaoPath
}
function zhaoAddTree([string]$zhaoRelative) {
    $zhaoFolder = Get-Item -LiteralPath (Join-Path $zhaoRoot $zhaoRelative) -ErrorAction Stop
    if (!$zhaoFolder.PSIsContainer -or ($zhaoFolder.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "目录不允许使用链接：$zhaoRelative" }
    $zhaoChildren = @(Get-ChildItem -LiteralPath $zhaoFolder.FullName -Recurse -Force)
    if (@($zhaoChildren | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }).Count) { throw "目录内存在链接：$zhaoRelative" }
    foreach ($zhaoItem in $zhaoChildren | Where-Object { !$_.PSIsContainer }) { zhaoAddFile $zhaoItem.FullName.Substring($zhaoRoot.Length + 1) }
}
Get-ChildItem -LiteralPath $zhaoRoot -Filter '*.html' -File | ForEach-Object { zhaoAddFile $_.Name }
foreach ($zhaoFolder in @('admin', 'css', 'js', 'assests', 'scripts', 'backend/java/src', 'backend/java/database', 'docs/references', 'docs/media-library-evidence')) { zhaoAddTree $zhaoFolder }
foreach ($zhaoItem in Get-ChildItem -LiteralPath (Join-Path $zhaoRoot 'docs/unification-evidence') -Recurse -File) {
    $zhaoRelative = $zhaoItem.FullName.Substring($zhaoRoot.Length + 1).Replace('\', '/')
    if ($zhaoItem.Name -eq 'zhao-inventory.json') { continue }
    if ($zhaoRelative -match '^docs/unification-evidence/(?:completion|real-covers)/(?:delivery|package[^/]*)/') { continue }
    if ($zhaoItem.Extension -in @('.json', '.md') -or $zhaoRelative.StartsWith('docs/unification-evidence/completion/') -or $zhaoRelative -match '^docs/unification-evidence/step-09/zhao-(?:ai-live|effects)-[^/]+\.jpg$|^docs/unification-evidence/step-08/zhao-(?:chrome|edge)-swagger\.png$|^docs/unification-evidence/real-covers/browser/zhao-(?:list-(?:comedy|festival|park)|chrome-zhao-public-(?:single-comedy|fayzz-live))\.jpg$') { zhaoAddFile $zhaoRelative }
}
Get-ChildItem -LiteralPath (Join-Path $zhaoRoot 'docs') -Filter '*.md' -File | Where-Object { $_.Name -notmatch '^project-report|^stage-|^ai-prompts|^report-' } | ForEach-Object { zhaoAddFile ('docs/' + $_.Name) }
foreach ($zhaoFile in @('README.md', 'docs/zhao-unified.postman_collection.json', 'agents.md', '.gitignore', '.gitattributes', '.env.java.example', '.env.example', 'backend/java/pom.xml', 'backend/java/data/zhao-damai-public.json', 'backend/java/data/zhao-media-library.json', 'backend/java/data/zhao-video-library.json', 'backend/java/data/zhao-data-policy.json', '24001050205-zhaoshibo-interface.md', '24001050205-zhaoshibo-database.md', '24001050205-zhaoshibo-prompt.md')) { zhaoAddFile $zhaoFile }
zhaoAddFile 'backend/java/data/zhao-catalog-enrichment.json'
zhaoAddFile 'backend/java/data/zhao-real-covers.json'
zhaoAddFile 'backend/java/data/zhao-original-assets.json'
zhaoAddFile 'docs/responsive-evidence/zhao-results.json'
zhaoAddFile 'netlify.toml'
$zhaoPrivateValues = [Collections.Generic.List[string]]::new()
foreach ($zhaoPrivateFile in @('.env.java.properties', '.env')) {
    $zhaoPrivatePath = Join-Path $zhaoRoot $zhaoPrivateFile
    if (!(Test-Path -LiteralPath $zhaoPrivatePath)) { continue }
    foreach ($zhaoLine in [IO.File]::ReadAllLines($zhaoPrivatePath, [Text.Encoding]::UTF8)) {
        if ($zhaoLine -match '^\s*[^#=]*(?:password|secret|key|token)[^=]*=(.+)$') {
            $zhaoValue = $Matches[1].Trim().Trim('"').Trim("'")
            if ($zhaoValue.Length -ge 8) { $zhaoPrivateValues.Add($zhaoValue); $zhaoPrivateValues.Add(($zhaoValue -replace '\\([\\:= ])', '$1')) }
        }
    }
}
foreach ($zhaoEntry in @($zhaoMap.Keys)) {
    if ($zhaoEntry -match '(?:^|/)(?:node_modules|target|storage|\.git)(?:/|$)' -or ($zhaoEntry -match '(?:^|/)\.env(?:\.[^/]*)?$' -and $zhaoEntry -notin @('.env.example', '.env.java.example')) -or $zhaoEntry -match '\.(?:log|tmp|partial|sqlite|db|jar|class)$') { throw "不安全的打包项：$zhaoEntry" }
    if ([IO.Path]::GetExtension($zhaoEntry) -in @('.html', '.js', '.css', '.json', '.md', '.sql', '.java', '.xml', '.properties', '.ps1', '.py', '.example')) {
        $zhaoText = [IO.File]::ReadAllText($zhaoMap[$zhaoEntry], [Text.Encoding]::UTF8)
        foreach ($zhaoSecret in $zhaoPrivateValues) { if ($zhaoText.Contains($zhaoSecret)) { throw "检测到本机秘密值：$zhaoEntry" } }
    }
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
try {
    $zhaoArchive = [IO.Compression.ZipFile]::Open($zhaoPartial, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($zhaoEntry in $zhaoMap.Keys) { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zhaoArchive, $zhaoMap[$zhaoEntry], $zhaoEntry, [IO.Compression.CompressionLevel]::Optimal) | Out-Null }
    } finally { $zhaoArchive.Dispose() }
    if ((Get-Item -LiteralPath $zhaoPartial).Length -ge 50000000) { throw '源码包达到50,000,000字节，请精简重复证据而不删除原素材；未生成成功zip。' }
    Move-Item -LiteralPath $zhaoPartial -Destination $zhaoTarget -ErrorAction Stop
} catch {
    if (Test-Path -LiteralPath $zhaoPartial) { Remove-Item -LiteralPath $zhaoPartial -Force }
    throw
}
Write-Output ('Package: ' + $zhaoTarget)
Write-Output ('Entries: ' + $zhaoMap.Count + '; size: ' + [Math]::Round((Get-Item -LiteralPath $zhaoTarget).Length / 1MB, 2) + ' MiB; one source tree, no runtime secrets or private business rows.')
