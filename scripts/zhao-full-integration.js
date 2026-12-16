// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/integration'));
async function zhaoRun() {
  const zhaoBefore = zhaoSnapshot(), zhaoChecks = []; let zhaoIntegration;
  const zhaoRuntime = await zhaoIsolatedRuntime((zhaoOk, zhaoText) => { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }, async zhaoContext => {
    const zhaoTestRoot = zhaoPath.join(zhaoContext.zhaoWork, 'zhao-junit-root');
    zhaoFs.mkdirSync(zhaoPath.join(zhaoTestRoot, 'backend/java/storage'), { recursive: true });
    zhaoFs.symlinkSync(zhaoContext.zhaoUploads, zhaoPath.join(zhaoTestRoot, 'backend/java/storage/uploads'), 'junction');
    const zhaoPrivate = zhaoPath.join(zhaoTestRoot, '.env.java.properties');
    zhaoFs.copyFileSync(zhaoContext.zhaoPropertiesFile, zhaoPrivate);
    const zhaoBuild = zhaoPath.dirname(zhaoPath.dirname(zhaoContext.zhaoJar));
    try {
      const zhaoExecuted = zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '& mvn.cmd -q -Dtest=zhaoIntegrationTest test; exit $LASTEXITCODE'], { cwd: zhaoBuild, windowsHide: true, encoding: 'utf8', timeout: 180000, maxBuffer: 2 * 1024 * 1024, env: { ...process.env, ZHAO_JAVA_INTEGRATION: 'true', ZHAO_JAVA_URL: zhaoContext.zhaoBase, ZHAO_JAVA_ROOT: zhaoTestRoot, ZHAO_EVIDENCE_DIR: zhaoDirectory } });
      zhaoFs.writeFileSync(zhaoPath.join(zhaoContext.zhaoWork, 'zhao-full-integration-private.log'), (zhaoExecuted.stdout || '') + (zhaoExecuted.stderr || ''));
      zhaoAssert.equal(zhaoExecuted.status, 0, '完整JUnit集成未通过；原库未修改，详情仅在本机隔离日志');
      const zhaoXml = zhaoFs.readFileSync(zhaoPath.join(zhaoBuild, 'target/surefire-reports/TEST-zhao.damai.zhaoIntegrationTest.xml'), 'utf8').match(/<testsuite\s[^>]*>/u)[0];
      zhaoIntegration = Object.fromEntries(['tests', 'errors', 'failures', 'skipped'].map(zhaoName => [zhaoName, Number(zhaoXml.match(new RegExp(' ' + zhaoName + '="(\\d+)"', 'u'))[1])]));
      zhaoAssert.deepEqual(zhaoIntegration, { tests: 1, errors: 0, failures: 0, skipped: 0 });
    } finally { zhaoFs.unlinkSync(zhaoPrivate); }
  }, { zhaoFreshFlyway: true });
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoChecks, ...zhaoRuntime, zhaoExplicitIntegration: zhaoIntegration, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoCloudCalls: 0 }, null, 2) + '\n');
  console.log('完整JUnit集成1项执行通过，无跳过；49单元另计，原服务不变。');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
