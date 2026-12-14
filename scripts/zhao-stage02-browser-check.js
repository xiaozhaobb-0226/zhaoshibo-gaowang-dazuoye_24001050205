// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { pathToFileURL: zhaoFileUrl } = require('node:url');
const zhaoAssert = require('node:assert/strict');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');

async function zhaoBrowserCheck() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs', 'stage-02-evidence');
  const zhaoBrowserPath = process.env.ZHAO_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoServer = zhaoCreateServer({ zhaoDb });
  let zhaoBrowser;
  try {
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoBase = `http://127.0.0.1:${zhaoServer.address().port}`;
    zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoBrowserPath, headless: true });
    const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const zhaoErrors = [];
    const zhaoResourceErrors = [];
    const zhaoExternal = [];
    zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
    zhaoPage.on('response', (zhaoResponse) => { if (zhaoResponse.status() >= 400) zhaoResourceErrors.push(zhaoResponse.url()); });
    zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase)) zhaoExternal.push(zhaoRequest.url()); });
    const zhaoChecks = [];
    for (const [zhaoName, zhaoSelector, zhaoExpected] of [['index.html', '#zhao-show-track .zhao-card', 11], ['venues.html', '.zhao-place-card', 4], ['live.html', '.zhao-live-post', 4], ['profile.html', '.zhao-profile-recommendation', 4]]) {
      await zhaoPage.goto(`${zhaoBase}/${zhaoName}`, { waitUntil: 'networkidle' });
      zhaoAssert.equal(await zhaoPage.locator(zhaoSelector).count(), zhaoExpected);
      for (const zhaoWidth of [320, 390, 500, 1280]) {
        await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 });
        zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth), zhaoWidth);
        zhaoChecks.push({ zhaoPage: zhaoName, zhaoWidth, zhaoPassed: true });
      }
    }
    await zhaoPage.goto(`${zhaoBase}/venues.html`, { waitUntil: 'networkidle' });
    await zhaoPage.locator('#zhao-venues-keyword').fill('软件园');
    await zhaoPage.locator('#zhao-venues-search').evaluate((zhaoForm) => zhaoForm.requestSubmit());
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-venue-panel').getAttribute('aria-busy') === 'false' && document.querySelectorAll('.zhao-place-card').length === 1);
    zhaoAssert.equal(await zhaoPage.locator('.zhao-place-card').getAttribute('data-zhao-id'), 'xingmei-software');
    zhaoChecks.push({ zhaoPage: 'venues.html SQL search compatibility', zhaoPassed: true });
    zhaoAssert.deepEqual(zhaoErrors, []);
    zhaoAssert.deepEqual(zhaoResourceErrors, []);
    zhaoAssert.deepEqual(zhaoExternal, []);
    await zhaoPage.setViewportSize({ width: 1280, height: 940 });
    await zhaoPage.goto(zhaoFileUrl(zhaoPath.join(zhaoDirectory, 'index.html')).href, { waitUntil: 'networkidle' });
    await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-overview.png') });
    const zhaoScreens = [['01 Event list', 'zhao-list.png'], ['02 Event detail', 'zhao-detail.png'], ['03 Search', 'zhao-search.png'], ['13 Anonymous admin POST', 'zhao-admin-denied.png'], ['19 User login', 'zhao-login.png'], ['32 Event create', 'zhao-admin-create.png'], ['55 Real statistics', 'zhao-statistics.png']];
    for (const [zhaoName, zhaoFilename] of zhaoScreens) {
      const zhaoCase = zhaoPage.locator('.zhao-evidence-case').filter({ has: zhaoPage.locator('summary b').getByText(zhaoName, { exact: true }) });
      await zhaoCase.locator('summary').click();
      await zhaoCase.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoFilename) });
      await zhaoCase.locator('summary').click();
    }
    const zhaoReport = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-14', zhaoExecutedAt: new Date().toISOString(), zhaoTool: 'Playwright + installed Microsoft Edge (headless)', zhaoNotice: 'SQLite真实HTTP服务回归和真实Newman结果页面截图；非Postman桌面窗口' }, zhaoChecks, zhaoErrors, zhaoResourceErrors, zhaoExternal, zhaoScreenshots: ['zhao-overview.png', ...zhaoScreens.map((zhaoScreen) => zhaoScreen[1])] };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-browser-results.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    console.log(`PASS: ${zhaoChecks.length} browser checks, 8 evidence screenshots; no runtime/resource/external errors.`);
  } finally {
    if (zhaoBrowser) await zhaoBrowser.close();
    await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve));
    zhaoDb.close();
  }
}

if (require.main === module) zhaoBrowserCheck().catch((zhaoError) => { console.error(zhaoError); process.exitCode = 1; });
module.exports = { zhaoBrowserCheck };
