# 姓名：赵士渤；学号：24001050205；时间：2026-12-15
$ErrorActionPreference = 'Stop'
$zhaoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $zhaoRoot
if (!(Test-Path -LiteralPath '.env.java.properties')) { throw '请先运行 scripts/zhao-setup-java.ps1 初始化本机配置。' }
$zhaoPort = if ($env:ZHAO_JAVA_PORT) { [int]$env:ZHAO_JAVA_PORT } else { 8081 }
if (Get-NetTCPConnection -State Listen -LocalPort $zhaoPort -ErrorAction SilentlyContinue) { throw "端口 $zhaoPort 已被占用。如项目已运行，请直接访问；需要重启时先在原终端按Ctrl+C。" }
if (Test-Path -LiteralPath '.env') {
    foreach ($zhaoLine in [IO.File]::ReadAllLines((Join-Path $zhaoRoot '.env'), [Text.Encoding]::UTF8)) {
        if ($zhaoLine -match '^(ZHAO_AI_(?:API_KEY|BASE_URL|MODEL))=(.*)$') {
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"').Trim("'"), 'Process')
        }
    }
}
& mvn.cmd -f backend/java/pom.xml -B -ntp -DskipTests package
if ($LASTEXITCODE -ne 0) { throw 'Java构建失败，请查看上方错误。' }
Write-Host "Java版入口：http://127.0.0.1:$zhaoPort；接口文档：http://127.0.0.1:$zhaoPort/swagger-ui.html"
& java.exe '-Dfile.encoding=UTF-8' -jar backend/java/target/zhao-damai-web-1.0.0.jar
exit $LASTEXITCODE
