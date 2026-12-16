// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrice, zhaoStartDate, zhaoImageType, zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoShanghaiDate } = require('./zhao-data-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoSourcePath = zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-damai-public.json');
const zhaoCategoryNames = { concert: '演唱会', theater: '话剧音乐剧', sport: '体育电竞', family: '儿童亲子', dance: '舞蹈舞剧' };

function zhaoValidateManifest(zhaoManifest) {
  zhaoAssert.equal(zhaoManifest.zhaoMeta?.zhaoSourceUrl, 'https://www.damai.cn/');
  zhaoAssert.equal(zhaoManifest.zhaoMeta?.zhaoSourceType, 'public-homepage-visible-cards');
  zhaoAssert.ok(Number.isFinite(Date.parse(zhaoManifest.zhaoMeta.zhaoCollectedAt)));
  zhaoAssert.ok(Array.isArray(zhaoManifest.zhaoEvents) && zhaoManifest.zhaoEvents.length > 0 && zhaoManifest.zhaoEvents.length <= 40);
  const zhaoIds = new Set();
  for (const zhaoEvent of zhaoManifest.zhaoEvents) {
    const zhaoEvidence = zhaoEvent.zhaoEvidence;
    zhaoAssert.match(zhaoEvent.zhaoId, /^zhao-damai-\d{6,20}$/u);
    zhaoAssert.ok(!zhaoIds.has(zhaoEvent.zhaoId), '来源ID重复'); zhaoIds.add(zhaoEvent.zhaoId);
    zhaoAssert.equal(zhaoEvent.zhaoId, 'zhao-damai-' + zhaoEvidence.zhaoItemId);
    zhaoAssert.equal(zhaoEvent.zhaoSourceUrl, 'https://www.damai.cn/');
    zhaoAssert.equal(zhaoEvent.zhaoOfficialUrl, 'https://detail.damai.cn/item.htm?id=' + zhaoEvidence.zhaoItemId);
    zhaoAssert.equal(zhaoEvent.zhaoCity, zhaoEvidence.zhaoCity);
    zhaoAssert.equal(zhaoEvent.zhaoVenue, zhaoEvidence.zhaoVenue);
    zhaoAssert.equal(zhaoEvent.zhaoSchedule, zhaoEvidence.zhaoSchedule);
    zhaoAssert.equal(zhaoEvent.zhaoDate, zhaoStartDate(zhaoEvidence.zhaoSchedule));
    zhaoAssert.equal(zhaoEvent.zhaoPrice, zhaoPrice(zhaoEvidence.zhaoPriceRange));
    zhaoAssert.equal(zhaoEvent.zhaoPriceKnown, true, '公开来源快照价格必须显式声明核实状态');
    zhaoAssert.equal(zhaoEvent.zhaoStock, 0); zhaoAssert.equal(zhaoEvent.zhaoSaleEnabled, false);
    zhaoAssert.ok(Object.hasOwn(zhaoCategoryNames, zhaoEvent.zhaoCategory));
    zhaoAssert.match(zhaoEvent.zhaoImage, /^zhao-damai-\d+-[a-f0-9]{12}\.(jpg|png|webp)$/u);
    const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoEvent.zhaoImage));
    zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex'), zhaoEvidence.zhaoImageSha256);
    zhaoAssert.equal(zhaoBytes.length, zhaoEvidence.zhaoImageBytes);
    zhaoAssert.equal(zhaoPath.extname(zhaoEvent.zhaoImage), '.' + zhaoImageType(zhaoBytes));
  }
  return { zhaoEvents: zhaoIds.size, zhaoVenues: new Set(zhaoManifest.zhaoEvents.map((zhaoEvent) => zhaoEvent.zhaoCity + '\0' + zhaoEvent.zhaoVenue)).size, zhaoCategories: [...new Set(zhaoManifest.zhaoEvents.map((zhaoEvent) => zhaoEvent.zhaoCategory))] };
}

function zhaoBackup(zhaoPrivate) {
  const zhaoUrl = new URL((process.env.ZHAO_MYSQL_URL || zhaoPrivate.split(/\r?\n/u).find((zhaoLine) => zhaoLine.startsWith('spring.datasource.url='))?.slice('spring.datasource.url='.length) || 'jdbc:mysql://127.0.0.1:3306/zhao_damai_web').replace(/^jdbc:/u, ''));
  zhaoAssert.ok(['127.0.0.1', 'localhost'].includes(zhaoUrl.hostname) && zhaoUrl.pathname === '/zhao_damai_web', '导入仅允许本人本机独立项目库，不猜测其他数据库配置');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoName = 'zhao-before-damai-' + Date.now() + '.sql';
  const zhaoOutput = zhaoFs.openSync(zhaoPath.join(zhaoDirectory, zhaoName), 'wx');
  let zhaoResult;
  try {
    zhaoResult = zhaoChild.spawnSync('mysqldump.exe', ['--no-defaults', '--host=' + zhaoUrl.hostname, '--port=' + (zhaoUrl.port || '3306'), '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', '--default-character-set=utf8mb4', 'zhao_damai_web'], { env: { ...process.env, MYSQL_PWD: process.env.ZHAO_MYSQL_PASSWORD || zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') }, stdio: ['ignore', zhaoOutput, 'pipe'], timeout: 30000, windowsHide: true });
  } finally { zhaoFs.closeSync(zhaoOutput); }
  zhaoAssert.equal(zhaoResult.status, 0, 'MySQL备份失败，未开始写入；请检查mysqldump与本机权限');
  zhaoAssert.ok(zhaoFs.statSync(zhaoPath.join(zhaoDirectory, zhaoName)).size > 100);
  return zhaoName;
}

async function zhaoImport() {
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoSourcePath, 'utf8'));
  const zhaoPlan = zhaoValidateManifest(zhaoManifest);
  console.log('来源与海报校验通过：' + zhaoPlan.zhaoEvents + ' 个活动、' + zhaoPlan.zhaoVenues + ' 个场馆；预约全部关闭。');
  if (!process.argv.includes('--apply')) { console.log('仅检查，未读本机密码、未写数据库。确认后使用 --apply 导入。'); return; }
  const zhaoOrigin = new URL(process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081');
  zhaoAssert.ok(zhaoOrigin.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(zhaoOrigin.hostname) && zhaoOrigin.pathname === '/' && !zhaoOrigin.username && !zhaoOrigin.password && !zhaoOrigin.search && !zhaoOrigin.hash, '禁止把本机凭据发送到非项目地址');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  let zhaoToken;
  const zhaoRequest = async (zhaoMethod, zhaoPathname, zhaoBody) => {
    const zhaoResponse = await fetch(zhaoOrigin.origin + zhaoPathname, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(30000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
    const zhaoPayload = await zhaoResponse.json();
    if (!zhaoResponse.ok || zhaoPayload.code !== 0) throw new Error('导入请求失败：' + zhaoMethod + ' ' + zhaoPathname + ' HTTP ' + zhaoResponse.status + '；' + zhaoPayload.message);
    return zhaoPayload.data;
  };
  const zhaoAll = async (zhaoEntity) => {
    const zhaoRecords = [];
    for (let zhaoPage = 1; zhaoPage <= 100; zhaoPage += 1) {
      const zhaoData = await zhaoRequest('GET', '/api/admin/' + zhaoEntity + '?page=' + zhaoPage + '&size=50');
      zhaoRecords.push(...zhaoData.zhaoList);
      if (zhaoRecords.length >= zhaoData.zhaoTotal) return zhaoRecords;
    }
    throw new Error('记录数量超出此课程导入工具范围，未继续导入');
  };
  try {
    const zhaoSystem = await zhaoRequest('GET', '/api/system'); zhaoAssert.equal(zhaoSystem.zhaoPlatform, 'java');
    const zhaoLogin = await zhaoRequest('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
    zhaoToken = zhaoLogin.zhaoToken; zhaoAssert.equal(zhaoLogin.zhaoUser.zhaoRole, 'admin');
    const zhaoBeforeTotals = await zhaoRequest('GET', '/api/admin/stat/overview');
    const zhaoBefore = {};
    for (const zhaoEntity of ['categories', 'venues', 'events', 'banners', 'users', 'orders', 'reviews']) zhaoBefore[zhaoEntity] = await zhaoAll(zhaoEntity);
    const zhaoBackupName = zhaoBackup(zhaoPrivate);
    const zhaoCreated = { categories: [], venues: [], events: [], banners: [] }, zhaoSkipped = [];
    const zhaoImageRepairs = { events: new Map(), banners: new Map() };
    const zhaoCategoryIds = new Map();
    for (const zhaoCategoryId of zhaoPlan.zhaoCategories) {
      let zhaoExisting = zhaoBefore.categories.find((zhaoCategory) => zhaoCategory.zhaoName === zhaoCategoryNames[zhaoCategoryId]);
      if (!zhaoExisting) {
        zhaoAssert.ok(!zhaoBefore.categories.some((zhaoCategory) => zhaoCategory.zhaoId === zhaoCategoryId), '分类ID已被其他名称使用，不覆盖');
        zhaoExisting = await zhaoRequest('POST', '/api/admin/categories', { zhaoId: zhaoCategoryId, zhaoName: zhaoCategoryNames[zhaoCategoryId], zhaoSort: 20 }); zhaoCreated.categories.push(zhaoExisting.zhaoId);
      }
      zhaoCategoryIds.set(zhaoCategoryId, zhaoExisting.zhaoId);
    }
    const zhaoVenueIds = new Map(zhaoBefore.venues.map((zhaoVenue) => [zhaoVenue.zhaoCity + '\0' + zhaoVenue.zhaoName, zhaoVenue.zhaoId]));
    const zhaoEventIds = new Set(zhaoBefore.events.map((zhaoEvent) => zhaoEvent.zhaoId));
    for (const zhaoEntry of zhaoManifest.zhaoEvents) {
      const zhaoVenueKey = zhaoEntry.zhaoCity + '\0' + zhaoEntry.zhaoVenue;
      if (!zhaoVenueIds.has(zhaoVenueKey)) {
        const zhaoVenueId = 'zhao-damai-venue-' + zhaoCrypto.createHash('sha256').update(zhaoVenueKey).digest('hex').slice(0, 20);
        zhaoAssert.ok(!zhaoBefore.venues.some((zhaoVenue) => zhaoVenue.zhaoId === zhaoVenueId), '场馆ID已被其他资料使用，不覆盖');
        const zhaoVenue = await zhaoRequest('POST', '/api/admin/venues', { zhaoId: zhaoVenueId, zhaoType: 'venue', zhaoName: zhaoEntry.zhaoVenue, zhaoCity: zhaoEntry.zhaoCity, zhaoAddress: '', zhaoHours: '', zhaoDescription: '大麦公开首页在' + zhaoManifest.zhaoMeta.zhaoCollectedAt + '列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。', zhaoSourceUrl: zhaoManifest.zhaoMeta.zhaoSourceUrl });
        zhaoVenueIds.set(zhaoVenueKey, zhaoVenue.zhaoId); zhaoCreated.venues.push(zhaoVenue.zhaoId);
      }
      if (zhaoEventIds.has(zhaoEntry.zhaoId)) {
        const zhaoExisting = zhaoBefore.events.find((zhaoEvent) => zhaoEvent.zhaoId === zhaoEntry.zhaoId);
        if (process.argv.includes('--repair-placeholders') && zhaoExisting.zhaoImage.endsWith('-e3a9e6519cf9.png')) {
          for (const zhaoKey of ['zhaoTitle', 'zhaoCity', 'zhaoVenue', 'zhaoPrice', 'zhaoSchedule', 'zhaoDate', 'zhaoOfficialUrl', 'zhaoStock', 'zhaoSaleEnabled']) zhaoAssert.equal(zhaoExisting[zhaoKey], zhaoEntry[zhaoKey], '原记录已有修改，不自动修复：' + zhaoKey);
          zhaoAssert.equal(zhaoExisting.zhaoSourceUrl, zhaoEntry.zhaoSourceUrl);
          const zhaoRepair = { ...zhaoExisting, zhaoImage: zhaoEntry.zhaoImage };
          await zhaoRequest('PUT', '/api/admin/events/' + zhaoEntry.zhaoId, zhaoRepair);
          zhaoImageRepairs.events.set(zhaoEntry.zhaoId, zhaoEntry.zhaoImage);
        }
        zhaoSkipped.push(zhaoEntry.zhaoId); continue;
      }
      const { zhaoEvidence, ...zhaoEvent } = zhaoEntry;
      zhaoEvent.zhaoCategory = zhaoCategoryIds.get(zhaoEntry.zhaoCategory); zhaoEvent.zhaoVenueId = zhaoVenueIds.get(zhaoVenueKey);
      await zhaoRequest('POST', '/api/admin/events', zhaoEvent); zhaoCreated.events.push(zhaoEvent.zhaoId); zhaoEventIds.add(zhaoEvent.zhaoId);
    }
    const zhaoBannerIds = new Set(zhaoBefore.banners.map((zhaoBanner) => zhaoBanner.zhaoId));
    for (const zhaoCategoryId of ['concert', 'theater', 'sport']) {
      const zhaoEntry = zhaoManifest.zhaoEvents.find((zhaoEvent) => zhaoEvent.zhaoCategory === zhaoCategoryId); if (!zhaoEntry) continue;
      const zhaoBannerId = 'zhao-damai-banner-' + zhaoEntry.zhaoEvidence.zhaoItemId;
      if (zhaoBannerIds.has(zhaoBannerId)) {
        const zhaoExisting = zhaoBefore.banners.find((zhaoBanner) => zhaoBanner.zhaoId === zhaoBannerId);
        if (process.argv.includes('--repair-placeholders') && zhaoExisting.zhaoImage.endsWith('-e3a9e6519cf9.png') && zhaoExisting.zhaoEventId === zhaoEntry.zhaoId) {
          await zhaoRequest('PUT', '/api/admin/banners/' + zhaoBannerId, { ...zhaoExisting, zhaoImage: zhaoEntry.zhaoImage });
          zhaoImageRepairs.banners.set(zhaoBannerId, zhaoEntry.zhaoImage);
        }
        continue;
      }
      const zhaoActual = await zhaoRequest('GET', '/api/admin/events/' + zhaoEntry.zhaoId);
      await zhaoRequest('POST', '/api/admin/banners', { zhaoId: zhaoBannerId, zhaoTitle: zhaoActual.zhaoTitle.slice(0, 100), zhaoImage: zhaoActual.zhaoImage, zhaoEventId: zhaoActual.zhaoId, zhaoSort: zhaoCreated.banners.length + 1, zhaoActive: true }); zhaoCreated.banners.push(zhaoBannerId);
    }
    for (const zhaoEntity of Object.keys(zhaoBefore)) {
      const zhaoAfterById = new Map((await zhaoAll(zhaoEntity)).map((zhaoItem) => [zhaoItem.zhaoId, zhaoItem]));
      for (const zhaoItem of zhaoBefore[zhaoEntity]) {
        const zhaoRepairImage = zhaoImageRepairs[zhaoEntity]?.get(zhaoItem.zhaoId);
        zhaoAssert.deepEqual(zhaoAfterById.get(zhaoItem.zhaoId), zhaoRepairImage ? { ...zhaoItem, zhaoImage: zhaoRepairImage } : zhaoItem, '原有' + zhaoEntity + '记录被更改，立即停止');
      }
    }
    const zhaoAfterTotals = await zhaoRequest('GET', '/api/admin/stat/overview');
    for (const zhaoKey of ['zhaoUsers', 'zhaoOrders', 'zhaoReviews']) zhaoAssert.equal(zhaoAfterTotals.zhaoTotals[zhaoKey], zhaoBeforeTotals.zhaoTotals[zhaoKey], '不生成用户、订单或评价');
    for (const zhaoEntry of zhaoManifest.zhaoEvents.filter((zhaoEntry) => zhaoCreated.events.includes(zhaoEntry.zhaoId))) {
      const zhaoActual = await zhaoRequest('GET', '/api/events/' + zhaoEntry.zhaoId);
      for (const zhaoKey of ['zhaoTitle', 'zhaoPrice', 'zhaoCity', 'zhaoVenue', 'zhaoSchedule', 'zhaoDate', 'zhaoOfficialUrl', 'zhaoImage']) zhaoAssert.equal(zhaoActual[zhaoKey], zhaoEntry[zhaoKey], '入库字段与来源不符：' + zhaoKey);
      zhaoAssert.equal(zhaoActual.zhaoStock, 0); zhaoAssert.equal(zhaoActual.zhaoSaleEnabled, false);
    }
    const zhaoEvidenceDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'backend/java/storage/import-evidence')); zhaoFs.mkdirSync(zhaoEvidenceDirectory, { recursive: true });
    const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoImportedAt: new Date().toISOString(), zhaoSourceCollectedAt: zhaoManifest.zhaoMeta.zhaoCollectedAt }, zhaoPassed: true, zhaoBackupFilename: zhaoBackupName, zhaoCreated, zhaoSkippedExisting: zhaoSkipped, zhaoRepairedPlaceholderImages: { zhaoEvents: [...zhaoImageRepairs.events.keys()], zhaoBanners: [...zhaoImageRepairs.banners.keys()] }, zhaoBeforeTotals: zhaoBeforeTotals.zhaoTotals, zhaoAfterTotals: zhaoAfterTotals.zhaoTotals, zhaoExistingRecordsUnchanged: !zhaoImageRepairs.events.size && !zhaoImageRepairs.banners.size, zhaoOtherExistingFieldsUnchanged: true, zhaoGeneratedUsersOrdersReviews: 0, zhaoCloudCalls: 0 };
    const zhaoFilename = 'zhao-import-' + Date.now() + '.json';
    zhaoFs.writeFileSync(zhaoPath.join(zhaoEvidenceDirectory, zhaoFilename), JSON.stringify(zhaoResult, null, 2) + '\n');
    console.log('已完成真实资料导入：新增活动 ' + zhaoCreated.events.length + '、场馆 ' + zhaoCreated.venues.length + '、轮播 ' + zhaoCreated.banners.length + '；未覆盖其他原有资料。备份保存在Git忽略的本机storage目录。');
    if (zhaoImageRepairs.events.size || zhaoImageRepairs.banners.size) console.log('仅纠正来源通用占位图片：活动 ' + zhaoImageRepairs.events.size + ' 张、轮播 ' + zhaoImageRepairs.banners.size + ' 张；其他字段逐条验证保持不变。');
  } finally { if (zhaoToken) await zhaoRequest('POST', '/api/auth/logout').catch(() => console.error('导入会话注销失败，将按8小时TTL自动失效')); }
}

if (require.main === module) zhaoImport().catch((zhaoError) => { console.error(zhaoError.message); console.error('未执行覆盖、清库或伪造成功；如已部分写入，可在核对备份后重试，已有ID会跳过。'); process.exitCode = 1; });
module.exports = { zhaoValidateManifest };
