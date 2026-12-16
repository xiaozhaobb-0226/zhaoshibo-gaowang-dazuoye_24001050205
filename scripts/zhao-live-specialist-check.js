// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-08');
const zhaoBeforeFile = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups/zhao-step08-live-before.json');
const zhaoLogFile = zhaoPath.join(zhaoRoot, 'backend/java/storage/logs/zhao-web.log');
const zhaoMeta = () => ({ zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() });
const zhaoPid = () => Number(zhaoChild.execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '(Get-NetTCPConnection -State Listen -LocalPort 8081).OwningProcess | Select-Object -Unique'], { encoding: 'utf8', windowsHide: true }).trim());
async function zhaoRequest(zhaoMethod, zhaoRoute, zhaoExpected, zhaoToken, zhaoBody) {
  const zhaoResponse = await fetch('http://127.0.0.1:8081' + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(15000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(zhaoBody === undefined ? {} : { body: JSON.stringify(zhaoBody) }) });
  zhaoAssert.equal(zhaoResponse.status, zhaoExpected); const zhaoReply = await zhaoResponse.json();
  zhaoAssert.equal(zhaoReply.code, zhaoExpected < 400 ? 0 : zhaoExpected); zhaoAssert.equal(zhaoResponse.headers.get('cache-control'), 'no-store'); return zhaoReply.data;
}
function zhaoLines(zhaoOffset) {
  const zhaoBytes = zhaoFs.readFileSync(zhaoLogFile); zhaoAssert.ok(zhaoBytes.length >= zhaoOffset, '日志已轮转，不能按旧偏移声称通过');
  return zhaoBytes.subarray(zhaoOffset).toString('utf8').split(/\r?\n/u).map((zhaoLine) => zhaoLine.match(/http method=[A-Z]+ path=[a-zA-Z0-9/_-]+ status=\d+ elapsedMs=\d+/u)?.[0]).filter(Boolean);
}
async function zhaoProbes() {
  for (const [zhaoMethod, zhaoRoute, zhaoStatus] of [['GET', '/api/admin/options', 401], ['PUT', '/api/events', 405], ['GET', '/api/events?page=0', 400], ['GET', '/api/events/zhao-step08-log-probe', 404]]) await zhaoRequest(zhaoMethod, zhaoRoute, zhaoStatus);
  await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 200));
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  if (process.argv[2] === '--before') {
    zhaoAssert.equal(zhaoPid(), 42624, '原服务PID与第7项记录不一致，先重新核实');
    zhaoAssert.ok(!zhaoFs.existsSync(zhaoBeforeFile), '已有本轮重启前记录，不覆盖');
    const zhaoBefore = zhaoSnapshot(), zhaoOffset = zhaoFs.statSync(zhaoLogFile).size;
    await zhaoProbes(); const zhaoObserved = zhaoLines(zhaoOffset);
    zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
    zhaoFs.writeFileSync(zhaoBeforeFile, JSON.stringify({ zhaoOldPid: 42624, zhaoBefore }) + '\n');
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-before-log-results.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoScope: 'actual original 8081 before step08 filter fix; readonly requests, not full application pass', zhaoOldPid: 42624, zhaoHttpStatusesReturned: [401, 405, 400, 404], zhaoActuallyLogged: zhaoObserved, zhaoMissing401Log: !zhaoObserved.some((zhaoLine) => zhaoLine.includes('status=401 ')), zhaoMissing405Log: !zhaoObserved.some((zhaoLine) => zhaoLine.includes('status=405 ')), zhaoBusinessDataUnchanged: true }, null, 2) + '\n');
    console.log('已保存原8081日志漏记的实际修复前证据及私有校验基线，未停止服务。'); return;
  }
  const zhaoBefore = JSON.parse(zhaoFs.readFileSync(zhaoBeforeFile, 'utf8')), zhaoChecks = [];
  const zhaoPass = (zhaoCondition, zhaoText) => { zhaoAssert.ok(zhaoCondition, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); };
  const zhaoCurrentPid = zhaoPid(); zhaoPass(zhaoCurrentPid !== zhaoBefore.zhaoOldPid && zhaoCurrentPid > 0, '原8081已按本轮授权换为新进程');
  const zhaoServices = JSON.parse(zhaoChild.execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-NetTCPConnection -State Listen -LocalPort 3306,6379 | Select-Object LocalPort,OwningProcess | ConvertTo-Json -Compress'], { windowsHide: true, encoding: 'utf8' }));
  zhaoPass(zhaoServices.some((zhaoItem) => zhaoItem.LocalPort === 3306 && zhaoItem.OwningProcess === 8992) && zhaoServices.some((zhaoItem) => zhaoItem.LocalPort === 6379 && zhaoItem.OwningProcess === 26316), '原MySQL/Redis进程未重启或替换');
  const zhaoOffset = zhaoFs.statSync(zhaoLogFile).size; await zhaoProbes();
  const zhaoObserved = zhaoLines(zhaoOffset);
  for (const zhaoStatus of [401, 405, 400, 404]) zhaoPass(zhaoObserved.some((zhaoLine) => zhaoLine.includes('status=' + zhaoStatus + ' ')), '实际8081现在记录HTTP' + zhaoStatus + '及清洗路径/耗时');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoSession = await zhaoRequest('POST', '/api/auth/login', 200, undefined, { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
  try {
    zhaoPass((await zhaoRequest('GET', '/api/me', 200, zhaoSession.zhaoToken)).zhaoRole === 'admin', '原管理员登录与JWT本人读取正常，没有重置账号');
    await zhaoRequest('POST', '/api/admin/files', 415, zhaoSession.zhaoToken, {});
    await zhaoRequest('POST', '/api/admin/categories', 400, zhaoSession.zhaoToken, { zhaoName: '', zhaoSort: -1 });
    const zhaoStats = await zhaoRequest('GET', '/api/admin/stat/overview', 200, zhaoSession.zhaoToken);
    zhaoPass(zhaoStats.zhaoTotals.zhaoOrders === 0 && zhaoStats.zhaoTotals.zhaoReviews === 0, '真实订单评价仍是原空态，没有导入本轮测试数据');
    const zhaoOpen = await (await fetch('http://127.0.0.1:8081/v3/api-docs')).json();
    zhaoPass(Object.keys(zhaoOpen.paths).filter((zhaoRoute) => zhaoRoute.startsWith('/api/')).length === 43, 'Swagger仍为同一43业务路径，没有添加故障注入接口');
    zhaoPass(zhaoMysql('SELECT COUNT(*) FROM flyway_schema_history WHERE success=1') === '4', 'Flyway V1—V4原记录保留，无新增迁移');
  } finally { await zhaoRequest('POST', '/api/auth/logout', 200, zhaoSession.zhaoToken); }
  await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 200));
  zhaoPass(zhaoLines(zhaoOffset).some((zhaoLine) => zhaoLine.includes('path=/api/admin/files status=415 ')), '上传Content-Type拒绝415现在也有真实日志');
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore.zhaoBefore);
  zhaoPass(true, '重启前后正式12表/71素材/两份私有配置完全一致');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-live-service-results.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoPassed: true, zhaoChecks, zhaoCheckCount: zhaoChecks.length, zhaoOldPid: zhaoBefore.zhaoOldPid, zhaoNewPid: zhaoCurrentPid, zhaoUserAuthorizedRestart: true, zhaoHttpLines: zhaoLines(zhaoOffset), zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoCloudCalls: 0, zhaoScope: 'actual original 8081 after user-authorized same-script rebuild; readonly and rejected writes only; no deliberate outages on original services' }, null, 2) + '\n');
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
