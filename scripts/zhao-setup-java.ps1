# 姓名：赵士渤；学号：24001050205；时间：2026-12-16
$ErrorActionPreference = 'Stop'
$zhaoRoot = Split-Path -Parent $PSScriptRoot
$zhaoConfig = Join-Path $zhaoRoot '.env.java.properties'
if (Test-Path -LiteralPath $zhaoConfig) { throw '本机配置已存在，为保护数据库和账号，不重复初始化。请先检查 .env.java.properties。' }
$zhaoMysql = (Get-Command mysql.exe -ErrorAction Stop).Source
$zhaoUser = Read-Host 'MySQL管理员用户名（通常为root）'
if ($zhaoUser -notmatch '^[a-zA-Z0-9_]{1,32}$') { throw '用户名格式不正确' }
$zhaoSecret = Read-Host 'MySQL管理员密码（隐藏输入，不会写入项目）' -AsSecureString
$zhaoAdmin = Read-Host '项目管理员用户名（字母开头，4-32位字母数字下划线）'
if ($zhaoAdmin -notmatch '^[A-Za-z][A-Za-z0-9_]{3,31}$') { throw '项目管理员用户名不符合要求' }
$zhaoAdminSecret = Read-Host '项目管理员密码（8-72位，包含字母和数字）' -AsSecureString
$zhaoPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($zhaoSecret)
$zhaoAdminPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($zhaoAdminSecret)
try {
    $zhaoPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($zhaoPointer)
    $zhaoAdminPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($zhaoAdminPointer)
    if ($zhaoAdminPassword -notmatch '^(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7e]+$') { throw '管理员密码需8-72位ASCII字符并包含字母和数字' }
    $zhaoBytes = New-Object byte[] 32
    $zhaoRng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $zhaoRng.GetBytes($zhaoBytes)
    $zhaoDbPassword = [Convert]::ToBase64String($zhaoBytes)
    $zhaoRng.GetBytes($zhaoBytes)
    $zhaoJwt = [Convert]::ToBase64String($zhaoBytes)
    $zhaoRng.Dispose()
    $zhaoStart = New-Object Diagnostics.ProcessStartInfo
    $zhaoStart.FileName = $zhaoMysql
    $zhaoStart.Arguments = "--no-defaults --host=127.0.0.1 --port=3306 --user=$zhaoUser --default-character-set=utf8mb4 --batch"
    $zhaoStart.UseShellExecute = $false
    $zhaoStart.CreateNoWindow = $true
    $zhaoStart.RedirectStandardInput = $true
    $zhaoStart.RedirectStandardOutput = $true
    $zhaoStart.RedirectStandardError = $true
    $zhaoStart.EnvironmentVariables['MYSQL_PWD'] = $zhaoPassword
    $zhaoProcess = [Diagnostics.Process]::Start($zhaoStart)
    $zhaoProcess.StandardInput.WriteLine("CREATE DATABASE IF NOT EXISTS zhao_damai_web CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci; CREATE USER IF NOT EXISTS 'zhao_damai_web'@'127.0.0.1' IDENTIFIED BY '$zhaoDbPassword'; ALTER USER 'zhao_damai_web'@'127.0.0.1' IDENTIFIED BY '$zhaoDbPassword'; GRANT ALL PRIVILEGES ON zhao_damai_web.* TO 'zhao_damai_web'@'127.0.0.1';")
    $zhaoProcess.StandardInput.Close()
    $zhaoOutput = $zhaoProcess.StandardOutput.ReadToEnd()
    $zhaoFailure = $zhaoProcess.StandardError.ReadToEnd()
    $zhaoProcess.WaitForExit()
    if ($zhaoProcess.ExitCode -ne 0) { throw 'MySQL初始化失败，请检查账号权限和连接信息；没有写入本机配置。' }
    $zhaoEscaped = $zhaoAdminPassword.Replace('\', '\\').Replace(':', '\:').Replace('=', '\=').Replace(' ', '\ ')
    $zhaoContent = "# 赵士渤 / 24001050205 / 2026-12-15 / 仅限本机，禁止提交`nspring.datasource.username=zhao_damai_web`nspring.datasource.password=$zhaoDbPassword`nzhao.jwt-secret=$zhaoJwt`nzhao.bootstrap.username=$zhaoAdmin`nzhao.bootstrap.password=$zhaoEscaped`n"
    [IO.File]::WriteAllText($zhaoConfig, $zhaoContent, [Text.UTF8Encoding]::new($false))
    $zhaoIdentity = [Security.Principal.WindowsIdentity]::GetCurrent().Name
    & icacls $zhaoConfig /inheritance:r /grant:r "${zhaoIdentity}:(F)" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw '配置已生成，但设置访问权限失败，请手动限制 .env.java.properties 的访问权限。' }
    Write-Host '统一项目数据库 zhao_damai_web 与本机配置已准备。没有导入订单、评价或重置已有管理员。'
    Write-Host '下一步运行 scripts/zhao-start-java.ps1；不要发送或提交本机配置内容。'
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($zhaoPointer)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($zhaoAdminPointer)
    $zhaoPassword = $null
    $zhaoAdminPassword = $null
    $zhaoContent = $null
    if ($zhaoStart) { $zhaoStart.EnvironmentVariables.Remove('MYSQL_PWD') }
}
