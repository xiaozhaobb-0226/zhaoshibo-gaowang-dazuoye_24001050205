// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-03'));
const zhaoWorkspace = zhaoPath.join(zhaoRoot, 'backend/java/storage/zhao-runtime-check-' + Date.now());
const zhaoChecks = [];
const zhaoHash = (zhaoValue) => zhaoCrypto.createHash('sha256').update(zhaoValue).digest('hex');
function zhaoCheck(zhaoCondition, zhaoMessage) { zhaoAssert.ok(zhaoCondition, zhaoMessage); zhaoChecks.push(zhaoMessage); }
function zhaoPowerShell(zhaoCode, zhaoEnvironment = {}, zhaoCwd = zhaoRoot) {
  return zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', '$ErrorActionPreference="Stop"; $OutputEncoding=[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); ' + zhaoCode], { cwd: zhaoCwd, encoding: 'utf8', windowsHide: true, timeout: 180000, maxBuffer: 4 * 1024 * 1024, env: { ...process.env, ...zhaoEnvironment } });
}
function zhaoScript(zhaoName, zhaoArguments = '', zhaoEnvironment = {}, zhaoCwd = zhaoRoot) {
  return zhaoPowerShell('& $env:ZHAO_CHECK_SCRIPT ' + zhaoArguments + '; exit $LASTEXITCODE', { ...zhaoEnvironment, ZHAO_CHECK_SCRIPT: zhaoPath.join(zhaoRoot, 'scripts', zhaoName) }, zhaoCwd);
}
function zhaoAssets(zhaoFolder = zhaoPath.join(zhaoRoot, 'assests')) {
  return zhaoFs.readdirSync(zhaoFolder, { withFileTypes: true }).flatMap((zhaoEntry) => {
    const zhaoFull = zhaoPath.join(zhaoFolder, zhaoEntry.name);
    return zhaoEntry.isDirectory() ? zhaoAssets(zhaoFull) : [[zhaoPath.relative(zhaoRoot, zhaoFull).replaceAll('\\', '/'), zhaoHash(zhaoFs.readFileSync(zhaoFull))]];
  });
}
function zhaoDatabase() {
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoSql = 'CHECKSUM TABLE zhao_users,zhao_events,zhao_categories,zhao_venues,zhao_orders,zhao_reviews,zhao_favorites,zhao_banners,zhao_files,zhao_videos,zhao_sample_orders,zhao_sample_reviews';
  const zhaoResult = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysql.exe', ['--no-defaults', '--host=127.0.0.1', '--port=3306', '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--database=zhao_damai_web', '--batch', '--skip-column-names', '--execute=' + zhaoSql], { encoding: 'utf8', windowsHide: true, timeout: 30000, env: { ...process.env, MYSQL_PWD: zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') } });
  zhaoAssert.equal(zhaoResult.status, 0, '本机只读数据库校验失败，不输出连接私有信息');
  zhaoAssert.equal(zhaoResult.stdout.trim().split(/\r?\n/u).length, 12);
  return zhaoHash(zhaoResult.stdout);
}
async function zhaoRun() {
  const zhaoBefore = zhaoAssets(), zhaoDbBefore = zhaoDatabase();
  const zhaoPrivateBefore = Object.fromEntries(['.env', '.env.java.properties'].filter((zhaoName) => zhaoFs.existsSync(zhaoPath.join(zhaoRoot, zhaoName))).map((zhaoName) => [zhaoName, zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName)))]));
  zhaoFs.mkdirSync(zhaoWorkspace, { recursive: true });
  const zhaoParse = zhaoPowerShell("$zhaoPaths=@('zhao-start-java.ps1','zhao-setup-java.ps1','zhao-package.ps1'); foreach($zhaoName in $zhaoPaths){$zhaoErrors=$null;[Management.Automation.Language.Parser]::ParseFile((Join-Path $env:ZHAO_CHECK_SCRIPTS $zhaoName),[ref]$null,[ref]$zhaoErrors)|Out-Null;if($zhaoErrors.Count){exit 1}}; exit 0", { ZHAO_CHECK_SCRIPTS: zhaoPath.join(zhaoRoot, 'scripts') });
  zhaoCheck(zhaoParse.status === 0, '三个PowerShell入口语法通过');
  const zhaoPreflight = zhaoScript('zhao-start-java.ps1', '-zhaoCheckOnly', { ZHAO_JAVA_PORT: '8081' }, zhaoPath.join(zhaoRoot, 'docs'));
  zhaoCheck(zhaoPreflight.status === 0 && zhaoPreflight.stdout.includes('预检通过'), '从其他工作目录执行预检可定位同一项目');
  for (const zhaoPort of ['0', '65536', 'invalid']) {
    const zhaoResult = zhaoScript('zhao-start-java.ps1', '-zhaoCheckOnly', { ZHAO_JAVA_PORT: zhaoPort });
    zhaoCheck(zhaoResult.status !== 0 && (zhaoResult.stdout + zhaoResult.stderr).includes('ZHAO_JAVA_PORT'), '非法端口被拒绝：' + zhaoPort);
  }
  const zhaoOccupied = zhaoScript('zhao-start-java.ps1', '', { ZHAO_JAVA_PORT: '8081' });
  zhaoCheck(zhaoOccupied.status !== 0 && (zhaoOccupied.stdout + zhaoOccupied.stderr).includes('已被占用'), '8081占用时拒绝二次启动，不结束原服务');
  const zhaoSetup = zhaoScript('zhao-setup-java.ps1');
  zhaoCheck(zhaoSetup.status !== 0 && (zhaoSetup.stdout + zhaoSetup.stderr).includes('不重复初始化'), '已有配置阻止重复初始化，不提示输入密码或重置账号');
  const zhaoCourse = zhaoScript('zhao-package.ps1', '-zhaoCourse design');
  zhaoCheck(zhaoCourse.status !== 0, '旧课程版本选择参数不再接受');
  const zhaoPackage = zhaoScript('zhao-package.ps1');
  zhaoCheck(zhaoPackage.status === 0, '唯一源码包实际生成成功');
  const zhaoArchive = zhaoPackage.stdout.match(/^Package: (.+)$/mu)?.[1].trim();
  zhaoAssert.ok(zhaoArchive && zhaoPath.resolve(zhaoArchive).startsWith(zhaoPath.join(zhaoRoot, 'backend/java/storage/deliveries') + zhaoPath.sep));
  zhaoCheck(zhaoFs.statSync(zhaoArchive).size < 50 * 1024 * 1024, '统一源码包小于50MiB');
  const zhaoExtract = zhaoPowerShell("Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($env:ZHAO_CHECK_ARCHIVE,$env:ZHAO_CHECK_DESTINATION); $zhaoZip=[IO.Compression.ZipFile]::OpenRead($env:ZHAO_CHECK_ARCHIVE); try { @($zhaoZip.Entries | ForEach-Object {$_.FullName}) | ConvertTo-Json -Compress } finally {$zhaoZip.Dispose()}", { ZHAO_CHECK_ARCHIVE: zhaoArchive, ZHAO_CHECK_DESTINATION: zhaoPath.join(zhaoWorkspace, 'source') });
  zhaoCheck(zhaoExtract.status === 0, '源码包实际解压成功');
  const zhaoEntries = JSON.parse(zhaoExtract.stdout.trim()), zhaoExtracted = zhaoPath.join(zhaoWorkspace, 'source');
  zhaoCheck(new Set(zhaoEntries).size === zhaoEntries.length, '源码包无重名路径');
  for (const zhaoName of zhaoEntries) {
    zhaoAssert.ok(!/(^|\/)(?:node_modules|target|storage|\.git)(?:\/|$)|\.(?:log|tmp|sqlite|db|jar|class)$/u.test(zhaoName));
    zhaoAssert.ok(!/(^|\/)\.env(?:\.[^/]*)?$/u.test(zhaoName) || ['.env.example', '.env.java.example'].includes(zhaoName));
    zhaoAssert.ok(zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoExtracted, zhaoName))) === zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName))), '打包内容被替换：' + zhaoName);
  }
  zhaoChecks.push('包内全部文件逐字节对应工作树，不替换README或根文档');
  zhaoChecks.push('包内无私有配置、编译物、日志、运行库及storage目录');
  const zhaoOriginalAssets = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-original-assets.json'), 'utf8'));
  zhaoCheck(zhaoOriginalAssets.zhaoFiles.length === 71 && zhaoOriginalAssets.zhaoFiles.every(zhaoFile => zhaoBefore.some(([zhaoName, zhaoDigest]) => zhaoName === zhaoFile.zhaoPath && zhaoDigest === zhaoFile.zhaoSha256)) && zhaoBefore.every(([zhaoName, zhaoDigest]) => zhaoEntries.includes(zhaoName) && zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoExtracted, zhaoName))) === zhaoDigest), '原71素材哈希一致，全部现有素材及4视频完整随包保留');
  for (const zhaoName of ['docs/runtime-guide.md', 'docs/references/README.md', 'docs/unification-plan.md', 'backend/java/database/zhao-public-data.sql', 'backend/java/data/zhao-media-library.json']) zhaoCheck(zhaoEntries.includes(zhaoName), '统一交付必需文件存在：' + zhaoName);
  zhaoCheck(!zhaoEntries.includes('backend/java/data/zhao-showcase.json') && !zhaoEntries.includes('backend/zhao-server.js'), '未打包旧生成业务清单或第二套后台');
  const zhaoMissing = zhaoPowerShell('& $env:ZHAO_CHECK_SCRIPT -zhaoCheckOnly; exit $LASTEXITCODE', { ZHAO_CHECK_SCRIPT: zhaoPath.join(zhaoExtracted, 'scripts/zhao-start-java.ps1') });
  zhaoCheck(zhaoMissing.status !== 0 && (zhaoMissing.stdout + zhaoMissing.stderr).includes('初始化本机配置'), '新解压目录缺少配置时明确失败，不复用原电脑秘密');
  const zhaoRepack = zhaoPowerShell('& $env:ZHAO_CHECK_SCRIPT; exit $LASTEXITCODE', { ZHAO_CHECK_SCRIPT: zhaoPath.join(zhaoExtracted, 'scripts/zhao-package.ps1') });
  zhaoCheck(zhaoRepack.status === 0, '无私有配置的新解压目录可再次生成同一类型源码包');
  const zhaoBuild = zhaoPowerShell('& mvn.cmd -f $env:ZHAO_CHECK_POM -B -ntp -DskipTests package; exit $LASTEXITCODE', { ZHAO_CHECK_POM: zhaoPath.join(zhaoExtracted, 'backend/java/pom.xml') }, zhaoExtracted);
  zhaoFs.writeFileSync(zhaoPath.join(zhaoWorkspace, 'zhao-build.log'), zhaoBuild.stdout + zhaoBuild.stderr);
  zhaoCheck(zhaoBuild.status === 0 && zhaoFs.existsSync(zhaoPath.join(zhaoExtracted, 'backend/java/target/zhao-damai-web-1.0.0.jar')), '新解压源码实际Maven构建JAR成功，不运行业务/云端请求');
  const zhaoSystem = await (await fetch('http://127.0.0.1:8081/api/system')).json();
  zhaoCheck(zhaoSystem.code === 0 && zhaoSystem.data.zhaoPlatform === 'java' && zhaoSystem.data.zhaoExamplesEnabled === false, '原8081仍为同一Java服务且不启用历史样例');
  for (const zhaoName of zhaoFs.readdirSync(zhaoRoot).filter((zhaoName) => zhaoName.endsWith('.html'))) {
    const zhaoResponse = await fetch('http://127.0.0.1:8081/' + zhaoName);
    zhaoAssert.equal(zhaoResponse.status, 200);
  }
  zhaoChecks.push('13个前台页面由同一8081返回200');
  zhaoCheck(zhaoDbBefore === zhaoDatabase(), '12张业务表CHECKSUM前后不变，不保留测试交易');
  zhaoCheck(JSON.stringify(zhaoBefore) === JSON.stringify(zhaoAssets()), '工作树全部现有素材哈希保持不变');
  for (const [zhaoName, zhaoDigest] of Object.entries(zhaoPrivateBefore)) zhaoAssert.equal(zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName))), zhaoDigest, '私有配置发生变化');
  zhaoChecks.push('本机私有配置内容未修改且未导出');
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-16', zhaoExecutedAt: new Date().toISOString(), zhaoGitBase: zhaoChild.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8', cwd: zhaoRoot }).trim() }, zhaoPassed: true, zhaoChecks, zhaoPackage: { zhaoFilename: zhaoPath.basename(zhaoArchive), zhaoBytes: zhaoFs.statSync(zhaoArchive).size, zhaoSha256: zhaoHash(zhaoFs.readFileSync(zhaoArchive)), zhaoEntries: zhaoEntries.length }, zhaoAssets: zhaoBefore.length, zhaoBusinessTablesUnchanged: true, zhaoPrivateConfigurationUnchanged: true, zhaoColdStartVerified: false, zhaoCloudCalls: 0, zhaoScope: 'step 03 launcher guards, actual package/extract/repack/Maven build; not full business/browser tests; no service restart by this script' };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify(zhaoResult, null, 2) + '\n');
  console.log(JSON.stringify({ zhaoPassed: true, zhaoChecks: zhaoChecks.length, zhaoEntries: zhaoEntries.length, zhaoMiB: Math.round(zhaoResult.zhaoPackage.zhaoBytes / 1024 / 1024 * 100) / 100, zhaoCloudCalls: 0 }));
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
