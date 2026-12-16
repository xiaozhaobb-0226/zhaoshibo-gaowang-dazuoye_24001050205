# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
param([switch]$zhaoCheckOnly)
$ErrorActionPreference = 'Stop'
$zhaoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $zhaoRoot
if (!(Test-Path -LiteralPath '.env.java.properties')) { throw '请先运行 scripts/zhao-setup-java.ps1 初始化本机配置。' }
$zhaoJava = (Get-Command java.exe -ErrorAction Stop).Source
$zhaoMaven = (Get-Command mvn.cmd -ErrorAction Stop).Source
$zhaoVersionStart = [Diagnostics.ProcessStartInfo]::new()
$zhaoVersionStart.FileName = $zhaoJava
$zhaoVersionStart.Arguments = '-XshowSettings:properties -version'
$zhaoVersionStart.UseShellExecute = $false
$zhaoVersionStart.CreateNoWindow = $true
$zhaoVersionStart.RedirectStandardError = $true
$zhaoVersionProcess = [Diagnostics.Process]::Start($zhaoVersionStart)
try {
    $zhaoVersion = $zhaoVersionProcess.StandardError.ReadToEnd()
    $zhaoVersionProcess.WaitForExit()
    if ($zhaoVersionProcess.ExitCode -ne 0 -or $zhaoVersion -notmatch '(?m)^\s*java.specification.version\s*=\s*(?:17|1[89]|[2-9][0-9])\s*$') { throw '需要JDK17或以上，请检查PATH中的java.exe。' }
} finally { $zhaoVersionProcess.Dispose() }
$zhaoPortText = if ($env:ZHAO_JAVA_PORT) { $env:ZHAO_JAVA_PORT } else { '8081' }
if ($zhaoPortText -notmatch '^\d{1,5}$' -or [int]$zhaoPortText -lt 1 -or [int]$zhaoPortText -gt 65535) { throw 'ZHAO_JAVA_PORT必须为1至65535之间的端口。' }
$zhaoPort = [int]$zhaoPortText
$zhaoOccupied = @(Get-NetTCPConnection -State Listen -LocalPort $zhaoPort -ErrorAction SilentlyContinue).Count -gt 0
if ($zhaoCheckOnly) {
    Write-Output ("预检通过：项目根目录已定位，私有配置存在，Java/Maven可用，目标端口=$zhaoPort；占用=$zhaoOccupied。未构建、未启动、未读取或输出密钥。")
    exit 0
}
if ($zhaoOccupied) { throw "端口 $zhaoPort 已被占用。如项目已运行，请直接访问；需要重启时先在原终端按Ctrl+C。脚本不会终止其他程序。" }
if (Test-Path -LiteralPath '.env') {
    foreach ($zhaoLine in [IO.File]::ReadAllLines((Join-Path $zhaoRoot '.env'), [Text.Encoding]::UTF8)) {
        if ($zhaoLine -match '^(ZHAO_AI_(?:API_KEY|BASE_URL|MODEL))=(.*)$') {
            if (![Environment]::GetEnvironmentVariable($Matches[1], 'Process')) {
                [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim().Trim('"').Trim("'"), 'Process')
            }
        }
    }
}
& $zhaoMaven -f backend/java/pom.xml -B -ntp -DskipTests clean package
if ($LASTEXITCODE -ne 0) { throw 'Java构建失败，请查看上方错误。' }
Write-Host "统一入口：http://127.0.0.1:$zhaoPort；后台：/admin/index.html；接口文档：/swagger-ui.html"
& $zhaoJava '-Dfile.encoding=UTF-8' -jar backend/java/target/zhao-damai-web-1.0.0.jar "--server.port=$zhaoPort"
exit $LASTEXITCODE
