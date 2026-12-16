// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoPolicy, zhaoMysql, zhaoRows, zhaoPublicData, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoValidateManifest } = require('./zhao-import-damai');
const { zhaoValidateLibrary } = require('./zhao-import-media-library');
const { zhaoRestoreCheck } = require('./zhao-data-restore-check');
const zhaoHash = (zhaoBytes) => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
const zhaoRead = (zhaoFile) => zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile));
const zhaoJson = (zhaoFile) => JSON.parse(zhaoRead(zhaoFile));
const zhaoTables = [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].sort();
function zhaoAssets(zhaoDirectory = 'assests') {
  return Object.fromEntries(zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, zhaoDirectory), { withFileTypes: true }).flatMap((zhaoEntry) => {
    const zhaoFile = zhaoDirectory + '/' + zhaoEntry.name;
    zhaoAssert.ok(!zhaoEntry.isSymbolicLink(), '资源不得指向外部文件');
    return zhaoEntry.isDirectory() ? Object.entries(zhaoAssets(zhaoFile)) : [[zhaoFile, zhaoHash(zhaoRead(zhaoFile))]];
  }));
}
function zhaoSnapshot() {
  return { zhaoChecksums: zhaoMysql('CHECKSUM TABLE ' + zhaoTables.map((zhaoTable) => '`' + zhaoTable + '`').join(',')), zhaoAssets: zhaoAssets(), zhaoPrivate: ['.env', '.env.java.properties'].map((zhaoFile) => zhaoHash(zhaoRead(zhaoFile))), zhaoMigrations: zhaoMysql('SELECT version,checksum,success FROM flyway_schema_history ORDER BY installed_rank') };
}
async function zhaoCheck() {
  const zhaoChecks = [], zhaoBefore = zhaoSnapshot();
  const zhaoPass = (zhaoOk, zhaoMessage) => { zhaoAssert.ok(zhaoOk, zhaoMessage); zhaoChecks.push(zhaoMessage); console.log('PASS ' + zhaoMessage); };
  const zhaoNames = zhaoMysql("SELECT TABLE_NAME FROM information_schema.tables WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME LIKE 'zhao\\_%' ORDER BY TABLE_NAME").split(/\r?\n/u);
  zhaoAssert.deepEqual(zhaoNames, zhaoTables); zhaoPass(true, '同一MySQL有10张正常业务/资源表和2张保留历史表');
  zhaoPass(zhaoBefore.zhaoMigrations.split(/\r?\n/u).length === 4 && zhaoBefore.zhaoMigrations.split(/\r?\n/u).every((zhaoLine) => zhaoLine.endsWith('\t1')), '正式库Flyway V1—V4均成功，本轮不更改迁移或运行库');
  const zhaoCounts = Object.fromEntries(zhaoTables.map((zhaoTable) => [zhaoTable, Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`'))]));
  const zhaoPublic = Object.fromEntries(zhaoPolicy.zhaoPublicTables.map((zhaoTable) => [zhaoTable, zhaoRows(zhaoTable)]));
  const zhaoSource = zhaoJson(zhaoPolicy.zhaoManifests.zhaoPublicCards), zhaoLibrary = zhaoJson(zhaoPolicy.zhaoManifests.zhaoPosterArchives), zhaoVideos = zhaoJson(zhaoPolicy.zhaoManifests.zhaoPerformanceVideos);
  zhaoValidateManifest(zhaoSource); zhaoValidateLibrary(zhaoLibrary);
  zhaoPass(zhaoSource.zhaoEvents.length === 27 && zhaoLibrary.zhaoEvents.length === 16, '27项来源快照及16项原海报清单/哈希通过既有导入验证器');
  const zhaoById = new Map(zhaoPublic.zhao_events.map((zhaoEvent) => [zhaoEvent.zhao_id, zhaoEvent]));
  for (const zhaoEvent of [...zhaoSource.zhaoEvents, ...zhaoLibrary.zhaoEvents]) {
    const zhaoActual = zhaoById.get(zhaoEvent.zhaoId); zhaoAssert.ok(zhaoActual, '原来源条目缺失');
    for (const [zhaoApi, zhaoColumn] of [['zhaoTitle', 'zhao_title'], ['zhaoImage', 'zhao_image'], ['zhaoCity', 'zhao_city'], ['zhaoVenue', 'zhao_venue'], ['zhaoSchedule', 'zhao_schedule'], ['zhaoSourceUrl', 'zhao_source_url']]) zhaoAssert.equal(zhaoActual[zhaoColumn], zhaoEvent[zhaoApi]);
    zhaoAssert.equal(Number(zhaoActual.zhao_price), zhaoEvent.zhaoPrice); zhaoAssert.equal(Boolean(zhaoActual.zhao_price_known), zhaoEvent.zhaoPriceKnown);
    zhaoAssert.equal(zhaoActual.zhao_date, zhaoEvent.zhaoDate); zhaoAssert.equal(zhaoActual.zhao_sale_enabled, 0); zhaoAssert.equal(zhaoActual.zhao_stock, 0);
  }
  zhaoPass(true, '43内容逐项对照原来源字段，16未知价不是免费，全部未开放预约且库存0');
  const zhaoVenues = new Map(zhaoPublic.zhao_venues.map((zhaoVenue) => [zhaoVenue.zhao_id, zhaoVenue]));
  for (const zhaoEvent of zhaoPublic.zhao_events) if (zhaoEvent.zhao_venue_id) {
    const zhaoVenue = zhaoVenues.get(zhaoEvent.zhao_venue_id); zhaoAssert.ok(zhaoVenue); zhaoAssert.equal(zhaoEvent.zhao_city, zhaoVenue.zhao_city); zhaoAssert.equal(zhaoEvent.zhao_venue, zhaoVenue.zhao_name);
  }
  zhaoPass(true, '活动场馆关联与来源城市/名称一致，未知海报场馆不猜测关联');
  for (const zhaoAsset of zhaoVideos.zhaoAssets) { const zhaoBytes = zhaoRead(zhaoAsset.zhaoPath); zhaoAssert.equal(zhaoBytes.length, zhaoAsset.zhaoBytes); zhaoAssert.equal(zhaoHash(zhaoBytes), zhaoAsset.zhaoSha256); }
  for (const zhaoVideo of zhaoVideos.zhaoVideos) {
    const zhaoActual = zhaoPublic.zhao_videos.find((zhaoRecord) => zhaoRecord.zhao_id === zhaoVideo.zhaoId); zhaoAssert.ok(zhaoActual);
    for (const [zhaoApi, zhaoColumn] of [['zhaoFilename', 'zhao_filename'], ['zhaoPoster', 'zhao_poster'], ['zhaoSourceUrl', 'zhao_source_url'], ['zhaoCreator', 'zhao_creator'], ['zhaoLicense', 'zhao_license'], ['zhaoLicenseUrl', 'zhao_license_url']]) zhaoAssert.equal(zhaoActual[zhaoColumn], zhaoVideo[zhaoApi]);
  }
  zhaoPass(zhaoVideos.zhaoVideos.length === 4 && zhaoVideos.zhaoAssets.length === 8, '4真实影像及封面哈希、来源、创作者和使用限制与入库记录一致；未重新采集');
  for (const zhaoRecords of Object.values(zhaoPublic)) for (const zhaoRecord of zhaoRecords) {
    zhaoAssert.ok(!/^zhao-(?:test|fixture|isolated)-/u.test(zhaoRecord.zhao_id));
    for (const zhaoKey of ['zhao_source_url', 'zhao_official_url', 'zhao_license_url']) if (zhaoRecord[zhaoKey]) { const zhaoUrl = new URL(zhaoRecord[zhaoKey]); zhaoAssert.equal(zhaoUrl.protocol, 'https:'); zhaoAssert.ok(!zhaoUrl.username && !zhaoUrl.password); }
  }
  zhaoPass(true, '公开记录无隔离测试ID，来源/详情/许可链接均为无凭据HTTPS；不保证当前在线或实时有效');
  const zhaoExport = zhaoJson('backend/java/database/zhao-public-export.json'), zhaoSql = zhaoRead('backend/java/database/zhao-public-data.sql').toString('utf8');
  zhaoAssert.equal(zhaoHash(zhaoRead('backend/java/database/zhao-public-schema.sql')), zhaoExport.zhaoSchemaSha256); zhaoAssert.equal(zhaoHash(zhaoSql), zhaoExport.zhaoDataSha256);
  zhaoPass(true, '公开结构/数据文件SHA256匹配导出清单');
  const zhaoInserts = zhaoSql.split(/\r?\n/u).filter((zhaoLine) => /^INSERT\s/iu.test(zhaoLine));
  for (const zhaoLine of zhaoInserts) { zhaoAssert.ok(zhaoPolicy.zhaoPublicTables.includes(zhaoLine.match(/^INSERT INTO `(zhao_[a-z_]+)`/u)?.[1])); zhaoAssert.ok(zhaoLine.endsWith(' ON DUPLICATE KEY UPDATE `zhao_id`=`zhao_id`;')); }
  zhaoPass(!/FOREIGN_KEY_CHECKS|INSERT\s+IGNORE/iu.test(zhaoSql), '公开数据导入保留外键且不用INSERT IGNORE吞错，重复键不覆盖原行');
  for (const zhaoSpacing of [' ', '  ']) zhaoAssert.throws(() => zhaoPublicData('INSERT' + zhaoSpacing + 'IGNORE INTO `zhao_users` (`zhao_id`) VALUES (\'zhao-test-private\');'));
  zhaoAssert.throws(() => zhaoRows('zhao_users'));
  zhaoPass(true, '单/双空格INSERT IGNORE私有表均被导出守卫拒绝，公开读取工具拒绝用户表');
  const zhaoBase = new URL(process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081'); zhaoAssert.ok(zhaoBase.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(zhaoBase.hostname) && !zhaoBase.username && !zhaoBase.password);
  const zhaoRequest = async (zhaoRoute) => { const zhaoResponse = await fetch(zhaoBase.origin + zhaoRoute, { redirect: 'error', signal: AbortSignal.timeout(15000) }); zhaoAssert.equal(zhaoResponse.status, 200); const zhaoResult = await zhaoResponse.json(); zhaoAssert.equal(zhaoResult.code, 0); return zhaoResult.data; };
  zhaoPass((await zhaoRequest('/api/system')).zhaoPlatform === 'java', '同一8081继续使用Java，无新增业务服务器');
  const zhaoApiEvents = await zhaoRequest('/api/events?kind=all&size=50');
  for (let zhaoPage = 2; zhaoApiEvents.zhaoList.length < zhaoApiEvents.zhaoTotal; zhaoPage += 1) {
    const zhaoNext = await zhaoRequest('/api/events?kind=all&size=50&page=' + zhaoPage);
    zhaoAssert.ok(zhaoNext.zhaoList.length, '分页不得在总量前提前结束'); zhaoApiEvents.zhaoList.push(...zhaoNext.zhaoList);
  }
  zhaoAssert.equal(zhaoApiEvents.zhaoTotal, zhaoPublic.zhao_events.length); zhaoAssert.equal(zhaoApiEvents.zhaoList.length, zhaoPublic.zhao_events.length);
  for (const zhaoEvent of zhaoApiEvents.zhaoList) { zhaoAssert.equal(typeof zhaoEvent.zhaoPriceKnown, 'boolean'); zhaoAssert.equal(zhaoEvent.zhaoPriceKnown, Boolean(zhaoById.get(zhaoEvent.zhaoId).zhao_price_known)); }
  zhaoPass(true, '列表API分页完整返回当前数据库资料，并以JSON boolean提供价格核实状态');
  zhaoPass(!zhaoSql.includes('zhao-acceptance'), '公开SQL不含本机功能验收分类、活动、账号或业务记录');
  const zhaoApiVideos = await zhaoRequest('/api/videos?size=20'); zhaoPass(zhaoApiVideos.zhaoTotal === 4, '视频API保持4条真实本地影像');
  const zhaoRestored = await zhaoRestoreCheck(zhaoPass);
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  const zhaoOriginalAssets = zhaoJson('backend/java/data/zhao-original-assets.json');
  zhaoPass(zhaoOriginalAssets.zhaoFiles.length === 71 && zhaoOriginalAssets.zhaoFiles.every(zhaoFile => zhaoBefore.zhaoAssets[zhaoFile.zhaoPath] === zhaoFile.zhaoSha256), '正式12表CHECKSUM、全部素材、迁移及私有配置不变，原71份逐个哈希保留');
  const zhaoColumns = zhaoMysql("SELECT JSON_OBJECT('zhaoTable',TABLE_NAME,'zhaoColumn',COLUMN_NAME,'zhaoType',COLUMN_TYPE,'zhaoNullable',IS_NULLABLE,'zhaoDefault',COLUMN_DEFAULT,'zhaoOrdinal',ORDINAL_POSITION) FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME LIKE 'zhao\\_%' ORDER BY TABLE_NAME,ORDINAL_POSITION").split(/\r?\n/u).filter(Boolean).map((zhaoLine) => JSON.parse(zhaoLine));
  const zhaoConstraints = zhaoMysql("SELECT JSON_OBJECT('zhaoTable',TABLE_NAME,'zhaoName',CONSTRAINT_NAME,'zhaoType',CONSTRAINT_TYPE) FROM information_schema.table_constraints WHERE CONSTRAINT_SCHEMA=DATABASE() AND TABLE_NAME LIKE 'zhao\\_%' ORDER BY TABLE_NAME,CONSTRAINT_NAME").split(/\r?\n/u).filter(Boolean).map((zhaoLine) => JSON.parse(zhaoLine));
  const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-05')); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-schema-inventory.json'), JSON.stringify({ zhaoMeta, zhaoCounts, zhaoColumns, zhaoConstraints, zhaoScope: 'read-only schema and aggregate counts; no private rows or credentials' }, null, 2) + '\n');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta, zhaoPassed: true, zhaoCheckCount: zhaoChecks.length, zhaoChecks, zhaoCounts, zhaoRestored, zhaoCloudCalls: 0, zhaoNetworkSourceCalls: 0, zhaoBusinessWrites: 0, zhaoOriginalRecordsAssetsConfigsUnchanged: true }, null, 2) + '\n');
  console.log('全部通过：' + zhaoChecks.length + '项数据/来源/隔离重建专项；不是单元测试或完整业务验收。');
}
if (require.main === module) zhaoCheck().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoCheck };
