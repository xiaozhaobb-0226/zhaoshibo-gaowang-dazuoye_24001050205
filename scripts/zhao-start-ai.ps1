# 姓名：赵士渤；学号：24001050205；时间：2026-12-15
$ErrorActionPreference = 'Stop'
$zhaoSaved = @{}
foreach ($zhaoName in @('ZHAO_AI_API_KEY', 'ZHAO_AI_BASE_URL', 'ZHAO_AI_MODEL')) { $zhaoSaved[$zhaoName] = [Environment]::GetEnvironmentVariable($zhaoName, 'Process') }
$zhaoSecret = $null
$zhaoMoved = $false
try {
  Write-Host '默认使用智谱模型标准API与glm-4-flash-250414。请先在控制台确认免费状态；已在聊天泄露的密钥请撤销重建。'
  $zhaoBase = Read-Host '模型兼容接口基础地址（留空为智谱https://open.bigmodel.cn/api/paas/v4）'
  if ([string]::IsNullOrWhiteSpace($zhaoBase)) { $zhaoBase = 'https://open.bigmodel.cn/api/paas/v4' }
  $zhaoUri = [Uri]$zhaoBase
  if ($zhaoUri.Scheme -ne 'https' -or $zhaoUri.UserInfo -or $zhaoUri.Query -or $zhaoUri.Fragment) { throw '请使用不含用户名、密码、查询参数的HTTPS基础地址。' }
  $zhaoModel = Read-Host '模型名称（留空为glm-4-flash-250414）'
  if ([string]::IsNullOrWhiteSpace($zhaoModel)) { $zhaoModel = 'glm-4-flash-250414' }
  if ($zhaoModel -cnotmatch '^[A-Za-z0-9_.:/-]{1,100}$') { throw '模型名称格式无效。' }
  $zhaoSecret = Read-Host '输入服务商API密钥（隐藏输入，不写文件；不要输入本项目登录密码）' -AsSecureString
  if ($zhaoSecret.Length -eq 0) { throw '密钥不能为空。' }
  $env:ZHAO_AI_API_KEY = [Net.NetworkCredential]::new('', $zhaoSecret).Password
  $env:ZHAO_AI_BASE_URL = $zhaoBase.Trim()
  $env:ZHAO_AI_MODEL = $zhaoModel.Trim()
  Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
  $zhaoMoved = $true
  Write-Host '正在启动AI后端。请使用首页左上角Ai入口；Ctrl+C停止。不会打印或保存密钥。'
  node backend/zhao-server.js
  if ($LASTEXITCODE -ne 0) { throw '服务未正常启动；请检查Node.js版本与端口占用。' }
} finally {
  if ($zhaoMoved) { Pop-Location }
  foreach ($zhaoName in $zhaoSaved.Keys) { [Environment]::SetEnvironmentVariable($zhaoName, $zhaoSaved[$zhaoName], 'Process') }
  if ($zhaoSecret) { $zhaoSecret.Dispose() }
}
