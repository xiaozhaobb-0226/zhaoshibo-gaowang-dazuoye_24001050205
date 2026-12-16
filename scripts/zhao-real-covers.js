// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoConnection, zhaoMysql, zhaoRows, zhaoPolicy, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoPrivateProperty, zhaoImageType } = require('./zhao-damai-utils');
const zhaoManifestFile = zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-real-covers.json');
const zhaoEvidence = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/real-covers');
const zhaoHash = zhaoBytes => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
const zhaoRead = () => JSON.parse(zhaoFs.readFileSync(zhaoManifestFile, 'utf8'));
const zhaoSave = (zhaoFile, zhaoValue) => zhaoFs.writeFileSync(zhaoFile, JSON.stringify(zhaoValue, null, 2) + '\n');
function zhaoValidate(zhaoManifest) {
  zhaoAssert.equal(zhaoManifest.zhaoRecords.length, 12);
  zhaoAssert.equal(new Set(zhaoManifest.zhaoRecords.map(zhaoRecord => zhaoRecord.zhaoId)).size, 12);
  for (const zhaoRecord of zhaoManifest.zhaoRecords) {
    zhaoAssert.match(zhaoRecord.zhaoId, /^zhao-public-[a-z0-9-]+$/u);
    zhaoAssert.match(zhaoRecord.zhaoPatch.zhaoImage, /^zhao-real-[a-z0-9-]+-[a-f0-9]{12}\.webp$/u);
    for (const zhaoKey of Object.keys(zhaoRecord.zhaoPatch)) zhaoAssert.ok(['zhaoImage', 'zhaoDescription', 'zhaoTag', 'zhaoTitle', 'zhaoVenue', 'zhaoDate', 'zhaoSchedule', 'zhaoOfficialUrl'].includes(zhaoKey));
    for (const zhaoUrl of [zhaoRecord.zhaoPage, zhaoRecord.zhaoImageUrl]) zhaoAssert.equal(new URL(zhaoUrl).protocol, 'https:');
    const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoRecord.zhaoPatch.zhaoImage));
    zhaoAssert.equal(zhaoImageType(zhaoBytes), 'webp'); zhaoAssert.equal(zhaoHash(zhaoBytes), zhaoRecord.zhaoSha256);
    zhaoAssert.equal(zhaoBytes.length, zhaoRecord.zhaoBytes); zhaoAssert.ok(zhaoBytes.length > 3000 && zhaoBytes.length < 1500000);
    zhaoAssert.ok(zhaoRecord.zhaoWidth >= 200 && zhaoRecord.zhaoHeight >= 180);
  }
}
async function zhaoCollect() {
  const zhaoManifest = zhaoRead();
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', headless: true });
  const zhaoPage = await zhaoBrowser.newPage();
  const zhaoRobots = new Map();
  try {
    for (const zhaoRecord of zhaoManifest.zhaoRecords) {
      const zhaoSource = new URL(zhaoRecord.zhaoPage);
      if (!zhaoRobots.has(zhaoSource.origin)) {
        const zhaoReply = await fetch(zhaoSource.origin + '/robots.txt', { signal: AbortSignal.timeout(12000), redirect: 'error' });
        zhaoAssert.ok(zhaoReply.status === 200 || zhaoReply.status === 404, '抓取规则不可核对，停止下载');
        const zhaoText = zhaoReply.status === 200 ? await zhaoReply.text() : '';
        let zhaoApplies = false; const zhaoDenied = [];
        for (const zhaoLine of zhaoText.split(/\r?\n/u)) {
          const zhaoAgent = zhaoLine.match(/^User-agent:\s*(.+?)\s*$/iu);
          if (zhaoAgent) zhaoApplies = ['*', 'chatgpt-user'].includes(zhaoAgent[1].toLowerCase());
          const zhaoRule = zhaoLine.match(/^Disallow:\s*(\S+)/iu);
          if (zhaoApplies && zhaoRule) zhaoDenied.push(zhaoRule[1]);
        }
        zhaoRobots.set(zhaoSource.origin, { zhaoStatus: zhaoReply.status, zhaoDenied, zhaoSha256: zhaoHash(zhaoText) });
      }
      const zhaoRules = zhaoRobots.get(zhaoSource.origin);
      zhaoAssert.ok(!zhaoRules.zhaoDenied.some(zhaoRule => new RegExp('^' + zhaoRule.split('*').map(zhaoPart => zhaoPart.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')).join('.*')).test(zhaoSource.pathname + zhaoSource.search)), '来源规则不允许访问该路径');
      const zhaoReply = await fetch(zhaoRecord.zhaoPage, { signal: AbortSignal.timeout(15000), redirect: 'error' });
      zhaoAssert.equal(zhaoReply.status, 200);
      const zhaoHtml = (await zhaoReply.text()).replace(/\\u002[fF]/gu, '/').replace(/\\+\//gu, '/');
      const zhaoImageUrl = new URL(zhaoRecord.zhaoImageUrl);
      zhaoAssert.ok(zhaoHtml.includes(zhaoRecord.zhaoImageUrl) || zhaoHtml.includes(zhaoImageUrl.pathname), '页面不包含所指定图片，禁止猜测图片URL：' + zhaoRecord.zhaoId);
      const zhaoImageReply = await fetch(zhaoImageUrl, { signal: AbortSignal.timeout(15000), redirect: 'error' });
      zhaoAssert.equal(zhaoImageReply.status, 200);
      const zhaoOriginal = Buffer.from(await zhaoImageReply.arrayBuffer());
      zhaoAssert.ok(zhaoOriginal.length > 3000 && zhaoOriginal.length < 16000000); zhaoImageType(zhaoOriginal);
      const zhaoDecoded = await zhaoPage.evaluate(async zhaoData => {
        const zhaoImage = await createImageBitmap(new Blob([Uint8Array.from(atob(zhaoData), zhaoLetter => zhaoLetter.charCodeAt(0))]));
        const zhaoScale = Math.min(1, 900 / zhaoImage.width, 1500 / zhaoImage.height);
        const zhaoCanvas = document.createElement('canvas');
        zhaoCanvas.width = Math.round(zhaoImage.width * zhaoScale); zhaoCanvas.height = Math.round(zhaoImage.height * zhaoScale);
        zhaoCanvas.getContext('2d').drawImage(zhaoImage, 0, 0, zhaoCanvas.width, zhaoCanvas.height);
        return { zhaoOriginalWidth: zhaoImage.width, zhaoOriginalHeight: zhaoImage.height, zhaoWidth: zhaoCanvas.width, zhaoHeight: zhaoCanvas.height, zhaoBase64: zhaoCanvas.toDataURL('image/webp', 0.9).split(',')[1] };
      }, zhaoOriginal.toString('base64'));
      const zhaoBytes = Buffer.from(zhaoDecoded.zhaoBase64, 'base64'); delete zhaoDecoded.zhaoBase64;
      const zhaoSha256 = zhaoHash(zhaoBytes), zhaoName = 'zhao-real-' + zhaoRecord.zhaoId.slice('zhao-public-'.length) + '-' + zhaoSha256.slice(0, 12) + '.webp';
      const zhaoFile = zhaoPath.join(zhaoRoot, 'assests/images', zhaoName);
      if (zhaoFs.existsSync(zhaoFile)) zhaoAssert.equal(zhaoHash(zhaoFs.readFileSync(zhaoFile)), zhaoSha256); else zhaoFs.writeFileSync(zhaoFile, zhaoBytes, { flag: 'wx' });
      Object.assign(zhaoRecord, zhaoDecoded, { zhaoSha256, zhaoBytes: zhaoBytes.length, zhaoOriginalSha256: zhaoHash(zhaoOriginal), zhaoCollectedAt: new Date().toISOString(), zhaoRobots: zhaoRules });
      zhaoRecord.zhaoPatch.zhaoImage = zhaoName;
      zhaoSave(zhaoManifestFile, zhaoManifest);
      console.log('真实图片已核对并保存：' + zhaoRecord.zhaoId + ' ' + zhaoDecoded.zhaoWidth + 'x' + zhaoDecoded.zhaoHeight);
      await new Promise(zhaoResolve => setTimeout(zhaoResolve, 500));
    }
    zhaoValidate(zhaoManifest);
  } finally { await zhaoBrowser.close(); }
}
function zhaoBackup() {
  const zhaoConfig = zhaoConnection(), zhaoFolder = zhaoPath.join(zhaoRoot, 'backend/java/storage/backups');
  zhaoFs.mkdirSync(zhaoFolder, { recursive: true });
  const zhaoFile = zhaoPath.join(zhaoFolder, 'zhao-before-real-covers-' + Date.now() + '.sql'), zhaoDescriptor = zhaoFs.openSync(zhaoFile, 'wx');
  try {
    zhaoAssert.equal(zhaoChild.spawnSync('icacls.exe', [zhaoFile, '/inheritance:r', '/grant:r', process.env.USERDOMAIN + '\\' + process.env.USERNAME + ':(F)'], { windowsHide: true }).status, 0);
    const zhaoReply = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe', ['--no-defaults', '--host=' + zhaoConfig.zhaoHost, '--port=' + zhaoConfig.zhaoPort, '--user=' + zhaoConfig.zhaoUsername, '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', '--default-character-set=utf8mb4', zhaoConfig.zhaoDatabase], { stdio: ['ignore', zhaoDescriptor, 'pipe'], env: { ...process.env, MYSQL_PWD: zhaoConfig.zhaoPassword }, windowsHide: true, timeout: 30000 });
    zhaoAssert.equal(zhaoReply.status, 0, '备份失败，未修改数据');
  } finally { zhaoFs.closeSync(zhaoDescriptor); }
  zhaoAssert.ok(zhaoFs.statSync(zhaoFile).size > 100); return zhaoPath.basename(zhaoFile);
}
function zhaoPatch(zhaoRecord, zhaoExisting) {
  return { ...zhaoExisting, ...zhaoRecord.zhaoPatch,
    zhaoDescription: zhaoRecord.zhaoPatch.zhaoDescription + '\n\n配图说明：' + zhaoRecord.zhaoCaption + '\n\n本页仅整理资料与想看收藏；未核验的票价不显示为免费，不提供官方出票、支付或虚构库存。',
    zhaoSourceNote: '2026-12-16复核。场次来源保留原文旅公示；图片核对页：' + zhaoRecord.zhaoPage + '；图片原始地址：' + zhaoRecord.zhaoImageUrl + '；' + zhaoRecord.zhaoCaption + ' 图片权利归原权利人，公开可读不等于获得再分发或商业使用许可。'
  };
}
async function zhaoApply() {
  const zhaoManifest = zhaoRead(); zhaoValidate(zhaoManifest);
  const zhaoOrigin = new URL(process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081');
  zhaoAssert.ok(zhaoOrigin.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(zhaoOrigin.hostname) && zhaoOrigin.pathname === '/' && !zhaoOrigin.username && !zhaoOrigin.password && !zhaoOrigin.search && !zhaoOrigin.hash);
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8'); let zhaoToken;
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody) => {
    const zhaoReply = await fetch(zhaoOrigin.origin + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(20000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
    const zhaoValue = await zhaoReply.json(); zhaoAssert.equal(zhaoReply.status, 200, zhaoMethod + ' ' + zhaoRoute + ' HTTP ' + zhaoReply.status); zhaoAssert.equal(zhaoValue.code, 0); return zhaoValue.data;
  };
  const zhaoTables = [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].filter(zhaoTable => zhaoTable !== 'zhao_events');
  const zhaoBefore = zhaoMysql('CHECKSUM TABLE ' + zhaoTables.join(','));
  const zhaoEventsBefore = zhaoRows('zhao_events');
  try {
    const zhaoLogin = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
    zhaoToken = zhaoLogin.zhaoToken; zhaoAssert.equal(zhaoLogin.zhaoUser.zhaoRole, 'admin');
    const zhaoPlan = [];
    for (const zhaoRecord of zhaoManifest.zhaoRecords) {
      const zhaoExisting = await zhaoApi('GET', '/api/events/' + zhaoRecord.zhaoId);
      const zhaoNext = zhaoPatch(zhaoRecord, zhaoExisting);
      const zhaoChanged = Object.keys(zhaoNext).filter(zhaoKey => JSON.stringify(zhaoExisting[zhaoKey]) !== JSON.stringify(zhaoNext[zhaoKey]));
      if (!zhaoChanged.length) continue;
      zhaoAssert.ok(['zhao-art-comedy.svg', 'zhao-art-stage.svg', 'zhao-art-park.svg'].includes(zhaoExisting.zhaoImage), '当前封面已人工修改，不自动覆盖：' + zhaoRecord.zhaoId);
      const zhaoCatalog = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-catalog-enrichment.json'), 'utf8'));
      const zhaoOriginal = zhaoCatalog.zhaoRecords.find(zhaoRow => 'zhao-public-' + zhaoRow[0] === zhaoRecord.zhaoId);
      zhaoAssert.ok(zhaoOriginal);
      const zhaoExpected = { zhaoTitle: zhaoOriginal[1], zhaoVenue: zhaoOriginal[4], zhaoDate: zhaoOriginal[5], zhaoSchedule: zhaoOriginal[6], ...zhaoRecord.zhaoPrevious };
      for (const [zhaoKey, zhaoValue] of Object.entries(zhaoExpected)) zhaoAssert.equal(zhaoExisting[zhaoKey], zhaoValue, '原资料已人工修改，不覆盖：' + zhaoKey);
      zhaoAssert.equal(zhaoExisting.zhaoDescription, zhaoExpected.zhaoTitle + '。' + zhaoExpected.zhaoSchedule + '。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。', '介绍已人工修改，不覆盖');
      zhaoAssert.equal(zhaoExisting.zhaoTag, zhaoOriginal[2] === 'festival' ? '历史音乐节资料' : '官方资料 · 插画配图', '标签已人工修改，不覆盖');
      zhaoAssert.equal(zhaoExisting.zhaoSourceUrl, zhaoCatalog.zhaoSources[zhaoOriginal[7]], '来源已人工修改，不覆盖');
      zhaoAssert.equal(zhaoExisting.zhaoOfficialUrl, zhaoCatalog.zhaoSources[zhaoOriginal[7]], '官方链接已人工修改，不覆盖');
      zhaoAssert.equal(zhaoExisting.zhaoSourceNote, '2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。', '来源说明已人工修改，不覆盖');
      zhaoAssert.equal(zhaoExisting.zhaoPriceKnown, false); zhaoAssert.equal(zhaoExisting.zhaoStock, 0); zhaoAssert.equal(zhaoExisting.zhaoSaleEnabled, false);
      zhaoPlan.push({ zhaoRecord, zhaoExisting, zhaoNext, zhaoChanged });
    }
    const zhaoBackupName = zhaoPlan.length ? zhaoBackup() : null;
    for (const zhaoItem of zhaoPlan) {
      zhaoAssert.deepEqual(await zhaoApi('GET', '/api/events/' + zhaoItem.zhaoRecord.zhaoId), zhaoItem.zhaoExisting, '记录已变化，停止覆盖');
      await zhaoApi('PUT', '/api/admin/events/' + zhaoItem.zhaoRecord.zhaoId, zhaoItem.zhaoNext);
      console.log('已更新真实封面和介绍：' + zhaoItem.zhaoRecord.zhaoId);
    }
    zhaoAssert.equal(zhaoMysql('CHECKSUM TABLE ' + zhaoTables.join(',')), zhaoBefore, '其他11表必须完全不变');
    const zhaoEventsAfter = zhaoRows('zhao_events'), zhaoAllowed = new Set(zhaoManifest.zhaoRecords.map(zhaoRecord => zhaoRecord.zhaoId));
    zhaoAssert.equal(zhaoEventsBefore.length, zhaoEventsAfter.length);
    zhaoAssert.deepEqual(zhaoEventsAfter.filter(zhaoRow => !zhaoAllowed.has(zhaoRow.zhao_id)), zhaoEventsBefore.filter(zhaoRow => !zhaoAllowed.has(zhaoRow.zhao_id)));
    for (const zhaoRecord of zhaoManifest.zhaoRecords) {
      const zhaoCurrent = await zhaoApi('GET', '/api/events/' + zhaoRecord.zhaoId);
      zhaoAssert.deepEqual(zhaoCurrent, zhaoPatch(zhaoRecord, zhaoCurrent));
    }
    zhaoFs.mkdirSync(zhaoEvidence, { recursive: true });
    zhaoSave(zhaoPath.join(zhaoEvidence, zhaoPlan.length ? 'zhao-import.json' : 'zhao-repeat.json'), { zhaoMeta: zhaoManifest.zhaoMeta, zhaoExecutedAt: new Date().toISOString(), zhaoBackupName, zhaoBusinessWrites: zhaoPlan.length, zhaoOtherElevenTablesUnchanged: true, zhaoOtherFortySevenEventsUnchanged: true, zhaoCloudCalls: 0, zhaoChanges: zhaoPlan.map(zhaoItem => ({ zhaoId: zhaoItem.zhaoRecord.zhaoId, zhaoFields: zhaoItem.zhaoChanged })) });
  } finally { if (zhaoToken) await zhaoApi('POST', '/api/auth/logout'); }
}
function zhaoSyncDelivery() {
  const zhaoManifest = zhaoRead(); zhaoValidate(zhaoManifest);
  const zhaoCatalogFile = zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-catalog-enrichment.json');
  const zhaoCatalog = JSON.parse(zhaoFs.readFileSync(zhaoCatalogFile, 'utf8'));
  for (const zhaoRow of zhaoCatalog.zhaoRecords) {
    const zhaoRecord = zhaoManifest.zhaoRecords.find(zhaoItem => zhaoItem.zhaoId === 'zhao-public-' + zhaoRow[0]); zhaoAssert.ok(zhaoRecord);
    for (const [zhaoIndex, zhaoKey] of [[1, 'zhaoTitle'], [4, 'zhaoVenue'], [5, 'zhaoDate'], [6, 'zhaoSchedule'], [8, 'zhaoImage']]) if (Object.hasOwn(zhaoRecord.zhaoPatch, zhaoKey)) zhaoRow[zhaoIndex] = zhaoRecord.zhaoPatch[zhaoKey];
  }
  zhaoCatalog.zhaoMeta.zhaoNotice = '人工核对的公开事实摘要；12条真实配图的来源、性质与摘要见zhao-real-covers.json，使用公开图片不表示获得再分发许可。未知票价不推测，历史音乐节不是当前售票。';
  zhaoSave(zhaoCatalogFile, zhaoCatalog);
  const zhaoFolder = zhaoPath.join(zhaoRoot, 'backend/java/database'), zhaoSqlFile = zhaoPath.join(zhaoFolder, 'zhao-submission.sql');
  const zhaoReceiptFile = zhaoPath.join(zhaoFolder, 'zhao-submission-manifest.json'), zhaoReceipt = JSON.parse(zhaoFs.readFileSync(zhaoReceiptFile, 'utf8'));
  const zhaoBefore = zhaoFs.readFileSync(zhaoSqlFile, 'utf8'); zhaoAssert.equal(zhaoHash(zhaoBefore), zhaoReceipt.zhaoSqlSha256);
  let zhaoNext = zhaoBefore;
  const zhaoPublicSql = zhaoFs.readFileSync(zhaoPath.join(zhaoFolder, 'zhao-public-data.sql'), 'utf8').split(/\r?\n/u);
  for (const zhaoRecord of zhaoManifest.zhaoRecords) {
    const zhaoPublic = zhaoPublicSql.filter(zhaoLine => zhaoLine.startsWith('INSERT INTO `zhao_events` (') && zhaoLine.includes("VALUES ('" + zhaoRecord.zhaoId + "',")); zhaoAssert.equal(zhaoPublic.length, 1);
    zhaoAssert.ok(zhaoPublic[0].includes(zhaoRecord.zhaoPatch.zhaoImage));
    let zhaoMatches = 0;
    zhaoNext = zhaoNext.split(/\r?\n/u).map(zhaoLine => {
      if (zhaoLine.startsWith('INSERT INTO `zhao_events` ') && zhaoLine.includes("VALUES ('" + zhaoRecord.zhaoId + "',")) { zhaoMatches += 1; return zhaoPublic[0].replace(/ ON DUPLICATE KEY UPDATE `zhao_id`=`zhao_id`;$/u, ';'); }
      return zhaoLine;
    }).join('\n'); zhaoAssert.equal(zhaoMatches, 1);
  }
  if (zhaoNext !== zhaoBefore) {
    zhaoFs.writeFileSync(zhaoSqlFile, zhaoNext);
    zhaoReceipt.zhaoSqlSha256 = zhaoHash(zhaoNext); zhaoReceipt.zhaoRestoreVerified = false;
    zhaoReceipt.zhaoMediaRefresh = { zhaoDate: zhaoShanghaiDate(), zhaoRows: 12, zhaoPreviousSqlSha256: zhaoHash(zhaoBefore), zhaoSource: 'Only twelve public catalog rows refreshed from the public-only export; no private rows exported. Previous disposable test accounts/orders/reviews retained.' };
    zhaoSave(zhaoReceiptFile, zhaoReceipt);
  }
  console.log('新建导入资料与安全全表SQL已同步12条真实配图；必须运行独立还原校验。');
}
if (require.main === module) (async () => {
  if (process.argv.includes('--collect')) await zhaoCollect();
  else if (process.argv.includes('--apply')) await zhaoApply();
  else if (process.argv.includes('--sync-delivery')) zhaoSyncDelivery();
  else { zhaoValidate(zhaoRead()); console.log('12条真实配图的来源、文件格式、尺寸及SHA256通过；未修改数据库。'); }
})().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoRead, zhaoValidate, zhaoPatch };
