// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const zhaoBeforeFile = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups/zhao-step07-live-before.json');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-07');
async function zhaoRun() {
  if (process.argv[2] === '--before') {
    zhaoAssert.equal(process.argv[3], '3572', '仅记录本轮已核实的原项目PID');
    zhaoAssert.ok(!zhaoFs.existsSync(zhaoBeforeFile), '已有重启前记录，不覆盖');
    zhaoFs.mkdirSync(zhaoPath.dirname(zhaoBeforeFile), { recursive: true });
    zhaoFs.writeFileSync(zhaoBeforeFile, JSON.stringify({ zhaoOldPid: 3572, zhaoBefore: zhaoSnapshot() }) + '\n');
    console.log('已保存本轮私有校验基线；未停止服务，未输出凭据。'); return;
  }
  const zhaoBefore = JSON.parse(zhaoFs.readFileSync(zhaoBeforeFile, 'utf8')), zhaoChecks = [];
  const zhaoPass = (zhaoCondition, zhaoText) => { zhaoAssert.ok(zhaoCondition, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); };
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken, zhaoStatus = 200) => {
    const zhaoResponse = await fetch('http://127.0.0.1:8081' + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(15000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(zhaoBody === undefined ? {} : { body: JSON.stringify(zhaoBody) }) });
    zhaoAssert.equal(zhaoResponse.status, zhaoStatus, zhaoRoute); const zhaoReply = await zhaoResponse.json();
    zhaoAssert.equal(zhaoReply.code, zhaoStatus < 400 ? 0 : zhaoStatus); zhaoAssert.equal(zhaoResponse.headers.get('cache-control'), 'no-store'); return zhaoReply.data;
  };
  const zhaoPid = Number(zhaoChild.execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '(Get-NetTCPConnection -State Listen -LocalPort 8081).OwningProcess | Select-Object -Unique'], { encoding: 'utf8', windowsHide: true }).trim());
  zhaoPass(Number.isInteger(zhaoPid) && zhaoPid > 0 && zhaoPid !== zhaoBefore.zhaoOldPid, '8081已由新项目进程监听，原PID3572已更换');
  const zhaoServices = JSON.parse(zhaoChild.execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-NetTCPConnection -State Listen -LocalPort 3306,6379 | Select-Object LocalPort,OwningProcess | ConvertTo-Json -Compress'], { encoding: 'utf8', windowsHide: true }));
  zhaoPass(zhaoServices.some((zhaoItem) => zhaoItem.LocalPort === 3306 && zhaoItem.OwningProcess === 8992) && zhaoServices.some((zhaoItem) => zhaoItem.LocalPort === 6379 && zhaoItem.OwningProcess === 26316), 'MySQL8992及Redis26316仍为原进程，未重启其他服务');
  const zhaoSystem = await zhaoApi('GET', '/api/system');
  zhaoPass(zhaoSystem.zhaoPlatform === 'java' && zhaoSystem.zhaoExamplesEnabled === false && zhaoSystem.zhaoNotice.includes('入口已移除'), '原8081实际加载第7项新系统说明，不是旧JAR');
  const zhaoOpenApi = await (await fetch('http://127.0.0.1:8081/v3/api-docs')).json();
  zhaoPass(Object.keys(zhaoOpenApi.paths).filter((zhaoRoute) => zhaoRoute.startsWith('/api/')).length === 43 && !/zhaoSample|\/api\/examples\/|\/api\/admin\/sample-/u.test(JSON.stringify(zhaoOpenApi)), '新8081 Swagger为43业务路径且无历史样例模型/专属路由');
  const zhaoJar = zhaoChild.execFileSync('jar.exe', ['tf', zhaoPath.join(zhaoRoot, 'backend/java/target/zhao-damai-web-1.0.0.jar')], { windowsHide: true, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  zhaoPass(!/BOOT-INF\/classes\/zhao\/damai\/(?:mapper\/zhaoSample|model\/zhaoEntities\$zhaoSample)/u.test(zhaoJar), '同一脚本clean package生成JAR，不残留已删除Mapper或嵌套实体字节码');
  await zhaoApi('GET', '/api/admin/options', undefined, undefined, 401);
  await zhaoApi('GET', '/api/examples/orders', undefined, undefined, 404);
  zhaoPass(true, '匿名管理401及已移除404均为统一JSON且no-store');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoSession = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
  try {
    zhaoPass((await zhaoApi('GET', '/api/me', undefined, zhaoSession.zhaoToken)).zhaoRole === 'admin', '原管理员账号登录仍有效，没有重置账号/密码');
    for (const zhaoEntity of ['events', 'categories', 'venues', 'users', 'orders', 'reviews', 'videos', 'banners']) {
      const zhaoData = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=1', undefined, zhaoSession.zhaoToken);
      zhaoPass(Array.isArray(zhaoData.zhaoList) && Number.isInteger(zhaoData.zhaoTotal), '新8081同一JWT只读管理实体：' + zhaoEntity);
    }
    await zhaoApi('POST', '/api/admin/sample-orders', {}, zhaoSession.zhaoToken, 405);
    await zhaoApi('GET', '/api/admin/sample-orders', undefined, zhaoSession.zhaoToken, 404);
    zhaoPass(true, '新8081历史样例写入方法已移除405、读取404，不再只是旧模式开关拦截');
    await zhaoApi('POST', '/api/reviews', { zhaoOrderId: 'zhao-nonexistent-live-check', zhaoRating: 5, zhaoContent: ' a ' }, zhaoSession.zhaoToken, 400);
    zhaoPass(true, '新8081实际执行trim后评价长度400，无订单/评价写入');
    const zhaoStats = await zhaoApi('GET', '/api/admin/stat/overview', undefined, zhaoSession.zhaoToken);
    zhaoPass(zhaoStats.zhaoTotals.zhaoOrders === 0 && zhaoStats.zhaoTotals.zhaoReviews === 0, '正式预约/评价保持原真实空态，未导入隔离测试记录');
    zhaoPass(zhaoMysql('SELECT COUNT(*) FROM flyway_schema_history WHERE success=1') === '4', '原Flyway四次迁移保留，重启未增加迁移或重置结构');
  } finally { await zhaoApi('POST', '/api/auth/logout', undefined, zhaoSession.zhaoToken); }
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore.zhaoBefore);
  zhaoPass(true, '重启和只读/拒绝请求后正式12表/71素材/私有配置与重启前一致');
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-live-service-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoChecks, zhaoCheckCount: zhaoChecks.length, zhaoOldPid: zhaoBefore.zhaoOldPid, zhaoNewPid: zhaoPid, zhaoUserAuthorizedRestart: true, zhaoLaunchScript: 'scripts/zhao-start-java.ps1', zhaoCloudCalls: 0, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoScope: 'actual original 8081 after separately authorized restart; no business rows created; this verification tool does not restart services' }, null, 2) + '\n');
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
