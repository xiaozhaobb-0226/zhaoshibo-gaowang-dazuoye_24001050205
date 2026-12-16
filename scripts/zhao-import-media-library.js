// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoShanghaiDate } = require('./zhao-data-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
function zhaoValidateLibrary(zhaoManifest) {
  zhaoAssert.equal(zhaoManifest.zhaoEvents.length, 16); zhaoAssert.equal(zhaoManifest.zhaoVideos.length, 3);
  const zhaoPaths = new Set(), zhaoIds = new Set();
  for (const zhaoAsset of zhaoManifest.zhaoAssets) {
    zhaoAssert.match(zhaoAsset.zhaoPath, /^assests\/(?:videos|images)\/zhao-[a-z0-9-]+\.(?:mp4|jpg)$/u);
    zhaoAssert.ok(!zhaoPaths.has(zhaoAsset.zhaoPath)); zhaoPaths.add(zhaoAsset.zhaoPath);
    const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoAsset.zhaoPath));
    zhaoAssert.equal(zhaoBytes.length, zhaoAsset.zhaoBytes); zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex'), zhaoAsset.zhaoSha256);
  }
  for (const zhaoEvent of zhaoManifest.zhaoEvents) {
    zhaoAssert.match(zhaoEvent.zhaoId, /^zhao-archive-[a-z0-9-]+$/u); zhaoAssert.ok(!zhaoIds.has(zhaoEvent.zhaoId)); zhaoIds.add(zhaoEvent.zhaoId);
    zhaoAssert.equal(zhaoEvent.zhaoPriceKnown, false); zhaoAssert.equal(zhaoEvent.zhaoPrice, 0); zhaoAssert.equal(zhaoEvent.zhaoDate, null);
    zhaoAssert.equal(zhaoEvent.zhaoStock, 0); zhaoAssert.equal(zhaoEvent.zhaoSaleEnabled, false);
    zhaoAssert.ok(zhaoPaths.has('assests/images/' + zhaoEvent.zhaoImage)); zhaoAssert.match(zhaoEvent.zhaoSourceUrl, /^https:\/\/gitee\.com\//u);
  }
  for (const zhaoVideo of zhaoManifest.zhaoVideos) {
    zhaoAssert.ok(!zhaoIds.has(zhaoVideo.zhaoId)); zhaoIds.add(zhaoVideo.zhaoId);
    zhaoAssert.match(zhaoVideo.zhaoSourceUrl, /^https:\/\/www\.dvidshub\.net\/video\/\d+\//u);
    zhaoAssert.ok(zhaoPaths.has('assests/videos/' + zhaoVideo.zhaoFilename) && zhaoPaths.has('assests/images/' + zhaoVideo.zhaoPoster));
    zhaoAssert.ok(zhaoVideo.zhaoCreator && zhaoVideo.zhaoLicense); zhaoAssert.equal(zhaoVideo.zhaoLicenseUrl, 'https://www.dvidshub.net/about/copyright');
  }
  return true;
}
async function zhaoImportLibrary() {
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-media-library.json'), 'utf8')); zhaoValidateLibrary(zhaoManifest);
  if (!process.argv.includes('--apply')) { console.log('16项原海报、3段新影像及本地哈希校验通过；只读检查，未读取口令或写库。'); return; }
  const zhaoOrigin = new URL(process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081');
  zhaoAssert.ok(zhaoOrigin.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(zhaoOrigin.hostname) && zhaoOrigin.pathname === '/' && !zhaoOrigin.username && !zhaoOrigin.password && !zhaoOrigin.search && !zhaoOrigin.hash);
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoUrl = new URL((process.env.ZHAO_MYSQL_URL || (zhaoPrivate.includes('spring.datasource.url=') ? zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.url') : 'jdbc:mysql://127.0.0.1:3306/zhao_damai_web')).replace(/^jdbc:/u, ''));
  zhaoAssert.ok(['127.0.0.1', 'localhost'].includes(zhaoUrl.hostname) && zhaoUrl.pathname === '/zhao_damai_web' && (zhaoUrl.port || '3306') === '3306', '仅允许本人本机3306独立项目库');
  let zhaoToken;
  const zhaoRequest = async (zhaoMethod, zhaoRoute, zhaoBody) => {
    const zhaoResponse = await fetch(zhaoOrigin.origin + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(30000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
    const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoResponse.status, 200, zhaoMethod + ' ' + zhaoRoute + '：' + zhaoPayload.message); zhaoAssert.equal(zhaoPayload.code, 0); return zhaoPayload.data;
  };
  const zhaoAll = async (zhaoEntity) => {
    const zhaoItems = [];
    for (let zhaoPage = 1; zhaoPage <= 200; zhaoPage += 1) {
      const zhaoData = await zhaoRequest('GET', '/api/admin/' + zhaoEntity + '?size=50&page=' + zhaoPage); zhaoItems.push(...zhaoData.zhaoList);
      if (zhaoItems.length >= zhaoData.zhaoTotal) return zhaoItems;
    }
    throw new Error('超出导入工具记录范围，停止');
  };
  try {
    zhaoAssert.equal((await zhaoRequest('GET', '/api/system')).zhaoPlatform, 'java');
    const zhaoLogin = await zhaoRequest('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
    zhaoToken = zhaoLogin.zhaoToken; zhaoAssert.equal(zhaoLogin.zhaoUser.zhaoRole, 'admin');
    const zhaoBefore = {}, zhaoCreated = { events: [], videos: [] }, zhaoSkipped = { events: [], videos: [] };
    for (const zhaoEntity of ['categories', 'venues', 'events', 'banners', 'videos', 'users', 'orders', 'reviews']) zhaoBefore[zhaoEntity] = await zhaoAll(zhaoEntity);
    zhaoAssert.ok(zhaoBefore.events.every((zhaoEvent) => typeof zhaoEvent.zhaoPriceKnown === 'boolean'), '请先启动包含V4迁移的Java服务');
    for (const zhaoEvent of zhaoManifest.zhaoEvents) zhaoAssert.ok(zhaoBefore.categories.some((zhaoCategory) => zhaoCategory.zhaoId === zhaoEvent.zhaoCategory), '海报分类不存在，不创建不明分类');
    const zhaoBackupDirectory = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups'); zhaoFs.mkdirSync(zhaoBackupDirectory, { recursive: true });
    const zhaoBackupName = 'zhao-before-media-library-' + Date.now() + '.sql', zhaoDescriptor = zhaoFs.openSync(zhaoPath.join(zhaoBackupDirectory, zhaoBackupName), 'wx');
    try {
      const zhaoResult = zhaoChild.spawnSync(process.env.ZHAO_MYSQLDUMP || 'C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe', ['--no-defaults', '--host=' + zhaoUrl.hostname, '--port=3306', '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', '--default-character-set=utf8mb4', 'zhao_damai_web'], { env: { ...process.env, MYSQL_PWD: process.env.ZHAO_MYSQL_PASSWORD || zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') }, stdio: ['ignore', zhaoDescriptor, 'pipe'], windowsHide: true, timeout: 30000 });
      zhaoAssert.equal(zhaoResult.status, 0, '备份失败，未写库。');
    } finally { zhaoFs.closeSync(zhaoDescriptor); }
    zhaoAssert.ok(zhaoFs.statSync(zhaoPath.join(zhaoBackupDirectory, zhaoBackupName)).size > 100);
    for (const [zhaoEntity, zhaoItems] of [['events', zhaoManifest.zhaoEvents], ['videos', zhaoManifest.zhaoVideos]]) {
      for (const zhaoItem of zhaoItems) {
        if (zhaoBefore[zhaoEntity].some((zhaoExisting) => zhaoExisting.zhaoId === zhaoItem.zhaoId || (zhaoEntity === 'events' && zhaoExisting.zhaoImage === zhaoItem.zhaoImage) || (zhaoEntity === 'videos' && zhaoExisting.zhaoFilename === zhaoItem.zhaoFilename))) { zhaoSkipped[zhaoEntity].push(zhaoItem.zhaoId); continue; }
        await zhaoRequest('POST', '/api/admin/' + zhaoEntity, zhaoItem); zhaoCreated[zhaoEntity].push(zhaoItem.zhaoId);
      }
    }
    const zhaoCounts = {};
    for (const zhaoEntity of Object.keys(zhaoBefore)) {
      const zhaoAfter = await zhaoAll(zhaoEntity); zhaoCounts[zhaoEntity] = zhaoAfter.length; const zhaoById = new Map(zhaoAfter.map((zhaoItem) => [zhaoItem.zhaoId, zhaoItem]));
      for (const zhaoItem of zhaoBefore[zhaoEntity]) zhaoAssert.deepEqual(zhaoById.get(zhaoItem.zhaoId), zhaoItem, '原记录被改动：' + zhaoEntity);
    }
    const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'backend/java/storage/import-evidence')); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-import-' + Date.now() + '.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() }, zhaoCreated, zhaoSkipped, zhaoBackupName, zhaoCounts, zhaoOriginalRecordsUnchanged: true, zhaoGeneratedOrdersReviews: 0, zhaoCloudCalls: 0 }, null, 2) + '\n');
    console.log(JSON.stringify({ zhaoCreated, zhaoSkipped, zhaoCounts, zhaoOriginalRecordsUnchanged: true }));
  } finally { if (zhaoToken) await zhaoRequest('POST', '/api/auth/logout'); }
}
if (require.main === module) zhaoImportLibrary().catch((zhaoError) => { console.error(zhaoError.message); console.error('未清库或覆盖原记录；若中途失败，可核对本机备份后重试，已有ID/素材会跳过。'); process.exitCode = 1; });
module.exports = { zhaoValidateLibrary };
