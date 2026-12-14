# 姓名：赵士渤；学号：24001050205；时间：2026-12-14
$ErrorActionPreference = 'Stop'
$zhaoSavedEnvironment = @{}
foreach ($zhaoName in @('ZHAO_ADMIN_USERNAME', 'ZHAO_ADMIN_EMAIL', 'ZHAO_ADMIN_PASSWORD')) {
  $zhaoSavedEnvironment[$zhaoName] = [Environment]::GetEnvironmentVariable($zhaoName, 'Process')
}
$zhaoMoved = $false
$zhaoPassword = $null
$zhaoConfirmation = $null
$zhaoPlain = $null
$zhaoConfirmed = $null
try {
  $zhaoUsername = Read-Host '管理员用户名（留空为 zhao_admin）'
  $zhaoEmail = Read-Host '演示邮箱（留空为 admin@example.invalid）'
  $zhaoPassword = Read-Host '设置密码（8–72位，至少包含字母和数字，不要复用真实密码）' -AsSecureString
  $zhaoConfirmation = Read-Host '再次输入密码' -AsSecureString
  $zhaoPlain = [System.Net.NetworkCredential]::new('', $zhaoPassword).Password
  $zhaoConfirmed = [System.Net.NetworkCredential]::new('', $zhaoConfirmation).Password
  if (-not [string]::Equals($zhaoPlain, $zhaoConfirmed, [StringComparison]::Ordinal)) { throw '两次输入的密码不一致，未创建账号。' }
  if ($zhaoPlain.Length -lt 8 -or $zhaoPlain.Length -gt 72 -or $zhaoPlain -cnotmatch '[A-Za-z]' -or $zhaoPlain -notmatch '[0-9]') { throw '密码须为8–72位且包含字母和数字，未创建账号。' }
  $env:ZHAO_ADMIN_USERNAME = $zhaoUsername.Trim()
  $env:ZHAO_ADMIN_EMAIL = $zhaoEmail.Trim()
  $env:ZHAO_ADMIN_PASSWORD = $zhaoPlain
  Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
  $zhaoMoved = $true
  node backend/database/zhao-admin.js
  if ($LASTEXITCODE -ne 0) { throw '创建失败，请检查用户名或邮箱是否已存在，或Node.js版本是否满足26.x。' }
  Write-Host '创建完成。打开 /login.html?return=admin/index.html，用刚才的用户名和密码登录。'
} finally {
  if ($zhaoMoved) { Pop-Location }
  foreach ($zhaoName in $zhaoSavedEnvironment.Keys) { [Environment]::SetEnvironmentVariable($zhaoName, $zhaoSavedEnvironment[$zhaoName], 'Process') }
  $zhaoPlain = $null
  $zhaoConfirmed = $null
  if ($zhaoPassword) { $zhaoPassword.Dispose() }
  if ($zhaoConfirmation) { $zhaoConfirmation.Dispose() }
}
