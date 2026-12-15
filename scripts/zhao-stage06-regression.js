// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoOs = require('node:os');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { execFile: zhaoExecFile } = require('node:child_process');
const { promisify: zhaoPromisify } = require('node:util');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const { zhaoProvisionAdmin } = require('../backend/database/zhao-admin');
const zhaoExec = zhaoPromisify(zhaoExecFile);

async function zhaoRegression() {
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/stage-06-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoTemporary = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-stage06-suites-'));
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString(), zhaoNotice: 'Chrome/Edge执行现有完整前台/后台/AI测试；AI仅显式测试上游，真实云端调用0；原阶段证据不覆盖，临时截图不重复提交。' };
  const zhaoResults = [];
  const zhaoBrowserPaths = [['chrome', process.env.ZHAO_CHROME_PATH || zhaoPath.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')], ['edge', process.env.ZHAO_EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']];
  await Promise.all(zhaoBrowserPaths.map(async ([zhaoBrowser, zhaoExecutable]) => {
    for (const [zhaoStage, zhaoScript, zhaoExpected] of [['front', 'zhao-stage03-check.js', 76], ['admin', 'zhao-stage04-check.js', 116], ['ai-contract', 'zhao-stage05-check.js', 42]]) {
      const zhaoOutput = zhaoPath.join(zhaoTemporary, zhaoBrowser + '-' + zhaoStage);
      console.log('RUN ' + zhaoBrowser + ' ' + zhaoStage);
      await zhaoExec(process.execPath, [zhaoPath.join(zhaoRoot, 'scripts', zhaoScript)], { cwd: zhaoRoot, env: { ...process.env, ZHAO_BROWSER_PATH: zhaoExecutable, ZHAO_EVIDENCE_DIR: zhaoOutput }, windowsHide: true, timeout: 240000, maxBuffer: 2000000 });
      const zhaoResult = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoOutput, 'zhao-results.json'), 'utf8'));
      zhaoAssert.equal(zhaoResult.zhaoChecks.length, zhaoExpected); zhaoAssert.equal(zhaoResult.zhaoChecks.every((zhaoCheck) => zhaoCheck.zhaoPassed), true);
      for (const zhaoField of ['zhaoErrors', 'zhaoResources', 'zhaoExternal']) if (zhaoResult[zhaoField]) zhaoAssert.deepEqual(zhaoResult[zhaoField], []);
      zhaoResults.push({ zhaoBrowser, zhaoSuite: zhaoStage, zhaoExecutedAt: zhaoResult.zhaoMeta.zhaoExecutedAt, zhaoCheckCount: zhaoResult.zhaoChecks.length, zhaoChecks: zhaoResult.zhaoChecks, zhaoErrors: zhaoResult.zhaoErrors || [], zhaoExternal: zhaoResult.zhaoExternal || [] });
      console.log('PASS ' + zhaoBrowser + ' ' + zhaoStage + ': ' + zhaoResult.zhaoChecks.length);
    }
  }));
  const zhaoNewman = require(process.env.ZHAO_NEWMAN_MODULE || 'newman');
  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoServer = zhaoCreateServer({ zhaoDb, zhaoAiOptions: { zhaoEnvironment: {} } });
  let zhaoApiReport;
  try {
    const zhaoNonce = zhaoCrypto.randomBytes(5).toString('hex');
    const zhaoPassword = 'Zhao6_' + zhaoCrypto.randomBytes(18).toString('hex');
    const zhaoAdminPassword = 'ZhaoAdmin6_' + zhaoCrypto.randomBytes(18).toString('hex');
    const zhaoAdminUsername = 'zhao_admin6_' + zhaoNonce;
    await zhaoProvisionAdmin(zhaoDb, zhaoAdminUsername, zhaoAdminPassword, zhaoAdminUsername + '@example.invalid');
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoVariables = { zhaoBaseUrl: 'http://127.0.0.1:' + zhaoServer.address().port, zhaoAdminUsername, zhaoAdminPassword, zhaoUsername: 'zhao_user6_' + zhaoNonce, zhaoPassword, zhaoManagedUsername: 'zhao_managed6_' + zhaoNonce, zhaoCategoryId: 'zhao-cat6-' + zhaoNonce, zhaoEventId: 'zhao-event6-' + zhaoNonce, zhaoVenueId: 'zhao-venue6-' + zhaoNonce };
    const zhaoSummary = await new Promise((zhaoResolve, zhaoReject) => zhaoNewman.run({ collection: JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/zhao-stage02.postman_collection.json'), 'utf8')), envVar: Object.entries(zhaoVariables).map(([zhaoKey, zhaoValue]) => ({ key: zhaoKey, value: zhaoValue })), reporters: [], timeoutRequest: 10000 }, (zhaoError, zhaoResult) => zhaoError ? zhaoReject(zhaoError) : zhaoResolve(zhaoResult)));
    zhaoAssert.equal(zhaoSummary.run.failures.length, 0, 'Newman contract failures');
    const zhaoCases = zhaoSummary.run.executions.map((zhaoExecution) => ({ zhaoName: zhaoExecution.item.name, zhaoMethod: zhaoExecution.request.method, zhaoPath: new URL(zhaoExecution.request.url.toString()).pathname, zhaoHttpStatus: zhaoExecution.response.code, zhaoAssertions: zhaoExecution.assertions.map((zhaoAssertion) => ({ zhaoName: zhaoAssertion.assertion, zhaoPassed: !zhaoAssertion.error })) }));
    zhaoApiReport = { zhaoTool: 'Newman ' + require((process.env.ZHAO_NEWMAN_MODULE || 'newman') + '/package.json').version, zhaoRequestCount: zhaoCases.length, zhaoAssertionCount: zhaoCases.reduce((zhaoTotal, zhaoCase) => zhaoTotal + zhaoCase.zhaoAssertions.length, 0), zhaoFailureCount: 0, zhaoCases };
    zhaoAssert.equal(zhaoApiReport.zhaoRequestCount, 72); zhaoAssert.equal(zhaoApiReport.zhaoAssertionCount, 165);
    console.log('PASS Newman: 72 requests / 165 assertions');
  } finally { await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
  const zhaoReport = { zhaoMeta, zhaoBrowserSuites: zhaoResults.sort((zhaoFirst, zhaoSecond) => (zhaoFirst.zhaoBrowser + zhaoFirst.zhaoSuite).localeCompare(zhaoSecond.zhaoBrowser + zhaoSecond.zhaoSuite)), zhaoBrowserCheckTotal: zhaoResults.reduce((zhaoTotal, zhaoSuite) => zhaoTotal + zhaoSuite.zhaoCheckCount, 0), zhaoApiReport, zhaoActualCloudCalls: 0 };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-regression.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
  console.log('PASS: ' + zhaoReport.zhaoBrowserCheckTotal + ' browser flow checks and ' + zhaoApiReport.zhaoAssertionCount + ' API assertions; no old evidence overwritten');
}

zhaoRegression().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
