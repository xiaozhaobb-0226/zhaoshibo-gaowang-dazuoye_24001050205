// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
async function zhaoRun() {
  const { chromium: zhaoChromium } = require(process.env.TEMP + '/zhao-damai-browser-check/node_modules/playwright');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/reference'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoChecks = [];
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const zhaoRequests = []; zhaoPage.on('request', zhaoRequest => zhaoRequests.push(zhaoRequest.url()));
      await zhaoPage.goto('http://127.0.0.1:8081/index.html'); await zhaoPage.locator('[data-zhao-home-state="ready"]').waitFor();
      await zhaoPage.waitForTimeout(700);
      const zhaoOrder = await zhaoPage.evaluate(() => ['.zhao-header', '.zhao-categories', '.zhao-home-picks', '.zhao-shows', '.zhao-movies', '.zhao-web-banners'].map(zhaoSelector => ({ zhaoSelector, zhaoTop: Math.round(document.querySelector(zhaoSelector).getBoundingClientRect().top + scrollY) })));
      zhaoAssert.ok(zhaoOrder.every((zhaoEntry, zhaoIndex) => !zhaoIndex || zhaoEntry.zhaoTop > zhaoOrder[zhaoIndex - 1].zhaoTop));
      zhaoAssert.equal(await zhaoPage.locator('.zhao-category').count(), 10); zhaoAssert.equal(await zhaoPage.locator('.zhao-bottom-item').count(), 5);
      zhaoAssert.equal(await zhaoPage.locator('.zhao-home-pick').count(), 2);
      const zhaoOriginalImages = await zhaoPage.locator('#zhao-show-track .zhao-card img').evaluateAll(zhaoNodes => zhaoNodes.slice(0, 5).map(zhaoNode => zhaoNode.getAttribute('src')));
      zhaoAssert.ok(zhaoOriginalImages.every(zhaoSource => zhaoSource.includes('zhao-poster-')));
      zhaoAssert.ok(!(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
      zhaoAssert.ok(zhaoRequests.every(zhaoUrl => !zhaoUrl.includes('/docs/references/')));
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-home.jpg'), type: 'jpeg', quality: 70 });
      await zhaoPage.locator('.zhao-home-pick').first().click(); await zhaoPage.waitForURL('**/detail.html?id=*');
      await zhaoPage.locator('.zhao-detail-hero').waitFor();
      zhaoChecks.push({ zhaoBrowser: zhaoName, zhaoLayoutOrder: zhaoOrder, zhaoCategories: 10, zhaoBottomItems: 5, zhaoOriginalImages, zhaoFeaturedUrlHasId: true, zhaoReferenceNotLoadedAsPageImage: true, zhaoOverflow: false });
    } finally { await zhaoBrowser.close(); }
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoPassed: true, zhaoChecks, zhaoScope: 'DOM order, original local posters and real detail navigation; no invented visual similarity percentage or teacher score' }, null, 2) + '\n');
  console.log('双浏览器参考页结构、原海报、详情点击、非截图拼贴验证通过。');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
