// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
async function zhaoImport() {
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-showcase.json'), 'utf8'));
  for (const zhaoAsset of zhaoManifest.zhaoAssets) {
    zhaoAssert.match(zhaoAsset.zhaoPath, /^assests\/(videos|images)\/zhao-[a-z0-9-]+\.(mp4|jpg)$/u);
    const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoAsset.zhaoPath)); zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex'), zhaoAsset.zhaoSha256);
  }
  zhaoAssert.equal(zhaoManifest.zhaoOrders.length, 12); zhaoAssert.equal(zhaoManifest.zhaoReviews.length, 6);
  if (!process.argv.includes('--apply')) { console.log('本地资源与样例清单校验通过，仅检查，未读取口令或写数据库。'); return; }
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoBackupDirectory = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups'); zhaoFs.mkdirSync(zhaoBackupDirectory, { recursive: true });
  const zhaoBackupName = 'zhao-before-showcase-' + Date.now() + '.sql', zhaoDescriptor = zhaoFs.openSync(zhaoPath.join(zhaoBackupDirectory, zhaoBackupName), 'wx');
  try {
    const zhaoBackup = zhaoChild.spawnSync('mysqldump.exe', ['--no-defaults', '--host=127.0.0.1', '--port=3306', '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', 'zhao_damai_web'], { env: { ...process.env, MYSQL_PWD: zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') }, stdio: ['ignore', zhaoDescriptor, 'pipe'], timeout: 30000, windowsHide: true });
    zhaoAssert.equal(zhaoBackup.status, 0, '备份失败，停止导入');
  } finally { zhaoFs.closeSync(zhaoDescriptor); }
  let zhaoToken;
  const zhaoRequest = async (zhaoMethod, zhaoUrl, zhaoBody) => {
    const zhaoResponse = await fetch('http://127.0.0.1:8081' + zhaoUrl, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(15000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
    const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoResponse.status, 200, zhaoMethod + ' ' + zhaoUrl + ' ' + zhaoPayload.message); zhaoAssert.equal(zhaoPayload.code, 0); return zhaoPayload.data;
  };
  try {
    zhaoToken = (await zhaoRequest('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') })).zhaoToken;
    const zhaoBefore = await zhaoRequest('GET', '/api/admin/stat/overview');
    const zhaoCreated = {}, zhaoSkipped = {};
    for (const [zhaoEntity, zhaoRecords] of [['videos', zhaoManifest.zhaoVideos], ['sample-orders', zhaoManifest.zhaoOrders], ['sample-reviews', zhaoManifest.zhaoReviews]]) {
      const zhaoExisting = new Set(); let zhaoPage = 1;
      while (true) { const zhaoData = await zhaoRequest('GET', '/api/admin/' + zhaoEntity + '?size=50&page=' + zhaoPage); zhaoData.zhaoList.forEach((zhaoItem) => zhaoExisting.add(zhaoItem.zhaoId)); if (zhaoPage * 50 >= zhaoData.zhaoTotal) break; zhaoPage += 1; }
      zhaoCreated[zhaoEntity] = 0; zhaoSkipped[zhaoEntity] = 0;
      for (const zhaoItem of zhaoRecords) {
        if (zhaoExisting.has(zhaoItem.zhaoId)) { zhaoSkipped[zhaoEntity] += 1; continue; }
        await zhaoRequest('POST', '/api/admin/' + zhaoEntity, zhaoItem); zhaoCreated[zhaoEntity] += 1;
      }
    }
    const zhaoAfter = await zhaoRequest('GET', '/api/admin/stat/overview'); zhaoAssert.deepEqual(zhaoBefore, zhaoAfter, '不得把课程样例计入真实订单、评价或业务统计');
    const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/showcase-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, Object.values(zhaoCreated).some(Boolean) ? 'zhao-import.json' : 'zhao-repeat.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString() }, zhaoCreated, zhaoSkipped, zhaoBackupName, zhaoRealStatsUnchanged: true, zhaoRealTotals: zhaoAfter.zhaoTotals, zhaoCloudCalls: 0 }, null, 2) + '\n');
    console.log(JSON.stringify({ zhaoCreated, zhaoSkipped, zhaoRealStatsUnchanged: true }));
  } finally { if (zhaoToken) await zhaoRequest('POST', '/api/auth/logout'); }
}
zhaoImport().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
