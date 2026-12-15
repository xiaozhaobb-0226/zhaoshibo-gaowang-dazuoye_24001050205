// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' };

async function zhaoCollect() {
  const zhaoSuites = [];
  for (const zhaoName of ['zhaoUnitTest', 'zhaoIntegrationTest']) {
    const zhaoXml = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/target/surefire-reports/TEST-zhao.damai.' + zhaoName + '.xml'), 'utf8');
    const zhaoHead = zhaoXml.match(/<testsuite\s[^>]+>/)?.[0]; zhaoAssert.ok(zhaoHead);
    const zhaoCounts = {};
    for (const zhaoKey of ['tests', 'failures', 'errors', 'skipped']) zhaoCounts[zhaoKey] = Number(zhaoHead.match(new RegExp('\\s' + zhaoKey + '="([0-9]+)"'))?.[1]);
    zhaoAssert.equal(zhaoCounts.failures + zhaoCounts.errors + zhaoCounts.skipped, 0, '只有完整实际执行通过才保存证据');
    zhaoSuites.push({ zhaoName, zhaoTests: zhaoCounts.tests, zhaoFailures: zhaoCounts.failures, zhaoErrors: zhaoCounts.errors, zhaoSkipped: zhaoCounts.skipped });
  }
  const zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
  const zhaoResponse = await fetch(zhaoBase + '/v3/api-docs'); zhaoAssert.equal(zhaoResponse.status, 200);
  const zhaoOpenApi = await zhaoResponse.json();
  const zhaoPaths = Object.entries(zhaoOpenApi.paths).filter(([zhaoPath]) => zhaoPath.startsWith('/api/'));
  const zhaoOperations = zhaoPaths.reduce((zhaoTotal, [, zhaoPath]) => zhaoTotal + Object.keys(zhaoPath).filter((zhaoMethod) => ['get', 'post', 'put', 'delete', 'patch'].includes(zhaoMethod)).length, 0);
  zhaoAssert.ok(zhaoOperations >= 16);
  zhaoAssert.equal(zhaoOpenApi.security, undefined, '公开接口不误标为全局强制JWT');
  zhaoAssert.equal(zhaoOpenApi.paths['/api/me'].get.security[0].zhaoBearer.length, 0);
  zhaoAssert.ok(zhaoOpenApi.paths['/api/admin/options'].get.security);
  zhaoAssert.equal(zhaoOpenApi.paths['/api/auth/login'].post.security, undefined);
  const zhaoDirectory = process.env.ZHAO_EVIDENCE_DIR ? zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR) : zhaoPath.join(zhaoRoot, 'docs/java-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-junit-results.json'), JSON.stringify({ zhaoMeta, zhaoSuites, zhaoPassed: true, zhaoBusinessPaths: zhaoPaths.length, zhaoBusinessOperations: zhaoOperations, zhaoAuthorizationDocsChecked: true, zhaoCloudCalls: 0 }, null, 2));
  console.log('JUnit evidence verified; business API operations: ' + zhaoOperations);
}
zhaoCollect().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
