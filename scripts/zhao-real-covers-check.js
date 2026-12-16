// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoRead, zhaoValidate, zhaoPatch } = require('./zhao-real-covers');
const zhaoBase = 'http://127.0.0.1:8081';
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/real-covers/browser');
const zhaoChecks = [], zhaoErrors = [], zhaoExternal = [];
const zhaoHash = zhaoBytes => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
function zhaoPass(zhaoCondition, zhaoText) { zhaoAssert.ok(zhaoCondition, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoBefore = zhaoSnapshot(), zhaoManifest = zhaoRead(); zhaoValidate(zhaoManifest);
  zhaoPass(zhaoManifest.zhaoRecords.length === 12, '12条真实图片的格式、尺寸、文件名和SHA256通过');
  for (const [zhaoName, zhaoMutate] of [
    ['哈希损坏', zhaoValue => { zhaoValue.zhaoRecords[0].zhaoSha256 = '0'.repeat(64); }],
    ['来源降级到HTTP', zhaoValue => { zhaoValue.zhaoRecords[0].zhaoPage = 'http://example.org/'; }],
    ['重复资料ID', zhaoValue => { zhaoValue.zhaoRecords[1].zhaoId = zhaoValue.zhaoRecords[0].zhaoId; }],
    ['越权改价', zhaoValue => { zhaoValue.zhaoRecords[0].zhaoPatch.zhaoPrice = 1; }]
  ]) {
    const zhaoCopy = structuredClone(zhaoManifest); zhaoMutate(zhaoCopy); zhaoAssert.throws(() => zhaoValidate(zhaoCopy)); zhaoPass(true, '拒绝不安全清单：' + zhaoName);
  }
  const zhaoOriginal = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-original-assets.json'), 'utf8'));
  zhaoPass(zhaoOriginal.zhaoFiles.length === 71 && zhaoOriginal.zhaoFiles.every(zhaoFile => zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile.zhaoPath))) === zhaoFile.zhaoSha256), '原71份资源逐文件保留原Git对象SHA256');
  for (const zhaoRecord of zhaoManifest.zhaoRecords) {
    const zhaoReply = await fetch(zhaoBase + '/api/events/' + zhaoRecord.zhaoId); zhaoAssert.equal(zhaoReply.status, 200);
    const zhaoItem = (await zhaoReply.json()).data;
    zhaoAssert.deepEqual(zhaoItem, zhaoPatch(zhaoRecord, zhaoItem));
    zhaoAssert.equal(zhaoItem.zhaoPriceKnown, false); zhaoAssert.equal(zhaoItem.zhaoStock, 0); zhaoAssert.equal(zhaoItem.zhaoSaleEnabled, false);
    const zhaoImage = await fetch(zhaoBase + '/assests/images/' + zhaoItem.zhaoImage); zhaoAssert.equal(zhaoImage.status, 200);
    zhaoPass(zhaoHash(Buffer.from(await zhaoImage.arrayBuffer())) === zhaoRecord.zhaoSha256, '实际8081资料与图片字节对应，未知价格/库存状态不变：' + zhaoRecord.zhaoId);
  }
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      await zhaoContext.route('**/*', zhaoRoute => {
        const zhaoUrl = new URL(zhaoRoute.request().url());
        if (zhaoUrl.origin !== zhaoBase) { zhaoExternal.push(zhaoUrl.origin); return zhaoRoute.abort(); }
        return zhaoRoute.continue();
      });
      const zhaoPage = await zhaoContext.newPage(); zhaoPage.on('pageerror', zhaoError => zhaoErrors.push(zhaoError.message));
      for (const zhaoRecord of zhaoManifest.zhaoRecords) {
        await zhaoPage.goto(zhaoBase + '/detail.html?id=' + zhaoRecord.zhaoId);
        const zhaoImage = zhaoPage.locator('.zhao-detail-poster'); await zhaoImage.waitFor();
        await zhaoImage.evaluate(zhaoElement => zhaoElement.decode());
        zhaoAssert.equal(await zhaoImage.getAttribute('src'), 'assests/images/' + zhaoRecord.zhaoPatch.zhaoImage);
        zhaoAssert.ok(await zhaoPage.locator('#zhao-detail-introduction').textContent().then(zhaoText => zhaoText.includes(zhaoRecord.zhaoCaption)));
        zhaoPass(await zhaoImage.evaluate(zhaoElement => zhaoElement.naturalWidth >= 200 && zhaoElement.naturalHeight >= 180) && await zhaoPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), zhaoName + '真实详情图片解码、配图说明、390px无溢出：' + zhaoRecord.zhaoId);
        if (['zhao-public-single-comedy', 'zhao-public-fayzz-live'].includes(zhaoRecord.zhaoId)) await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-' + zhaoRecord.zhaoId + '.jpg'), quality: 75 });
      }
      for (const zhaoCategory of ['comedy', 'festival', 'park']) {
        await zhaoPage.goto(zhaoBase + '/list.html?category=' + zhaoCategory);
        await zhaoPage.locator('.zhao-catalog-card img').first().waitFor();
        const zhaoPictures = zhaoPage.locator('.zhao-catalog-card img.zhao-real-cover');
        zhaoAssert.ok(await zhaoPictures.count() > 0);
        await zhaoPictures.evaluateAll(zhaoImages => Promise.all(zhaoImages.map(zhaoImage => zhaoImage.decode())));
        zhaoPass(true, zhaoName + '分类列表已显示真实配图：' + zhaoCategory);
        if (zhaoName === 'Chrome') await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-list-' + zhaoCategory + '.jpg'), quality: 75 });
      }
      await zhaoContext.close();
    } finally { await zhaoBrowser.close(); }
  }
  zhaoPass(zhaoErrors.length === 0 && zhaoExternal.length === 0, '双浏览器无脚本错误、无外链素材、无模型调用');
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '浏览器验证前后12表/83份素材/私有配置完全不变');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoChecks, zhaoCheckCount: zhaoChecks.length, zhaoBrowsers: ['Chrome', 'Edge'], zhaoCloudCalls: 0, zhaoBusinessWrites: 0, zhaoOriginalAssetsPreserved: 71, zhaoNewSourceImages: 12 }, null, 2) + '\n');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
