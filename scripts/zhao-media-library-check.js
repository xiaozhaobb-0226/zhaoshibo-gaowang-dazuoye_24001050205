// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoValidateLibrary } = require('./zhao-import-media-library');
const zhaoRoot = zhaoPath.resolve(__dirname, '..'), zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/media-library-evidence/browser'));
const zhaoChecks = [];
async function zhaoData(zhaoRoute) { const zhaoResponse = await fetch(zhaoBase + zhaoRoute); zhaoAssert.equal(zhaoResponse.status, 200); const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoPayload.code, 0); return zhaoPayload.data; }
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-media-library.json'), 'utf8')); zhaoValidateLibrary(zhaoManifest);
  const zhaoHome = await zhaoData('/api/home'), zhaoHomeItems = [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies];
  for (const zhaoEntry of zhaoManifest.zhaoEvents) {
    const zhaoItem = zhaoHomeItems.find((zhaoRow) => zhaoRow.zhaoImage === zhaoEntry.zhaoImage); zhaoAssert.ok(zhaoItem, '原海报未展示：' + zhaoEntry.zhaoImage);
    const zhaoDetail = await zhaoData('/api/events/' + zhaoItem.zhaoId); zhaoAssert.equal(zhaoDetail.zhaoPriceKnown, false); zhaoAssert.equal(zhaoDetail.zhaoSaleEnabled, false); zhaoAssert.equal(zhaoDetail.zhaoStock, 0);
    const zhaoSearch = await zhaoData('/api/events/search?kind=all&kw=' + encodeURIComponent(zhaoItem.zhaoTitle.slice(0, 30))); zhaoAssert.ok(zhaoSearch.zhaoList.some((zhaoRow) => zhaoRow.zhaoId === zhaoItem.zhaoId));
    zhaoChecks.push('API原海报详情和搜索：' + zhaoEntry.zhaoImage);
  }
  const zhaoSorted = await zhaoData('/api/events?kind=all&sort=price&size=50'); zhaoAssert.ok(zhaoSorted.zhaoList.every((zhaoItem) => zhaoItem.zhaoPriceKnown === true)); zhaoChecks.push('价格排序不把未知价格占位0当作免费');
  const zhaoVideos = (await zhaoData('/api/videos?size=20')).zhaoList; zhaoAssert.ok(zhaoVideos.length >= 4);
  for (const zhaoVideo of zhaoVideos) {
    const zhaoRange = await fetch(zhaoBase + '/assests/videos/' + zhaoVideo.zhaoFilename, { headers: { Range: 'bytes=0-1023' } });
    zhaoAssert.equal(zhaoRange.status, 206); zhaoAssert.match(zhaoRange.headers.get('content-range'), /^bytes 0-1023\/\d+$/u); zhaoAssert.equal((await zhaoRange.arrayBuffer()).byteLength, 1024);
    zhaoChecks.push('真实视频本地Range和来源：' + zhaoVideo.zhaoId);
  }
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), zhaoErrors = []; zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
      await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('.zhao-banner-pause').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('.zhao-movies').isVisible(), true);
      zhaoAssert.equal(await zhaoPage.locator('#zhao-movie-track .zhao-card').count(), 4);
      zhaoAssert.deepEqual(await zhaoPage.locator('#zhao-movie-track .zhao-buy-button').allTextContents(), ['查看资料', '查看资料', '查看资料', '查看资料']);
      zhaoAssert.equal(await zhaoPage.locator('.zhao-category').count(), 10); zhaoChecks.push(zhaoName + ' 首页恢复4部电影资料及原海报，不虚构购票按钮');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName.toLowerCase() + '-home.png'), fullPage: true });
      await zhaoPage.goto(zhaoBase + '/detail.html?id=zhao-archive-concert-anpu-tide-zhuji'); await zhaoPage.locator('#zhao-reserve').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('.zhao-catalog-price').first().innerText(), '票价待核实'); zhaoAssert.equal(await zhaoPage.locator('#zhao-reserve').isDisabled(), true);
      zhaoChecks.push(zhaoName + ' 本地海报独立详情显示未知价格与来源，预约不可用');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName.toLowerCase() + '-archive-detail.png'), fullPage: true });
      await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').nth(zhaoVideos.length - 1).waitFor();
      zhaoAssert.equal(await zhaoPage.locator('video').count(), zhaoVideos.length); zhaoAssert.equal(await zhaoPage.locator('.zhao-video-links a').count(), zhaoVideos.length * 2);
      for (let zhaoIndex = 0; zhaoIndex < zhaoVideos.length; zhaoIndex += 1) {
        const zhaoVideo = zhaoPage.locator('video').nth(zhaoIndex);
        await zhaoVideo.evaluate(async (zhaoNode) => { zhaoNode.muted = true; await zhaoNode.play(); });
        await zhaoPage.waitForFunction((zhaoPosition) => { const zhaoVideoNode = document.querySelectorAll('video')[zhaoPosition]; return zhaoVideoNode.readyState >= 2 && zhaoVideoNode.videoWidth > 0 && zhaoVideoNode.currentTime > 0.15; }, zhaoIndex);
        zhaoAssert.equal(await zhaoPage.locator('video').evaluateAll((zhaoNodes) => zhaoNodes.filter((zhaoNode) => !zhaoNode.paused).length), 1);
        const zhaoMeasure = await zhaoVideo.evaluate((zhaoNode) => ({ zhaoDuration: zhaoNode.duration, zhaoWidth: zhaoNode.videoWidth, zhaoHeight: zhaoNode.videoHeight })); zhaoAssert.ok(zhaoMeasure.zhaoDuration > 1);
        zhaoChecks.push(zhaoName + ' 原生解码播放且互斥暂停：' + zhaoVideos[zhaoIndex].zhaoId + ' ' + JSON.stringify(zhaoMeasure));
      }
      await zhaoPage.getByRole('tab', { name: '观演评价', exact: true }).click(); zhaoAssert.equal(await zhaoPage.locator('video').evaluateAll((zhaoNodes) => zhaoNodes.every((zhaoNode) => zhaoNode.paused)), true);
      await zhaoPage.getByRole('tab', { name: '现场影像', exact: true }).click(); await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName.toLowerCase() + '-videos.png'), fullPage: true });
      zhaoChecks.push(zhaoName + ' 切离影像标签后全部暂停，来源授权链接完整');
      for (const zhaoWidth of [320, 390, 768, 1440]) {
        await zhaoPage.setViewportSize({ width: zhaoWidth, height: 900 });
        zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); zhaoChecks.push(zhaoName + ' 多视频布局无横向溢出 ' + zhaoWidth);
      }
      zhaoAssert.deepEqual(zhaoErrors, []); await zhaoPage.close();
    } finally { await zhaoBrowser.close(); }
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoOriginalPosters: 16, zhaoVideos: zhaoVideos.length, zhaoChecks, zhaoCloudCalls: 0 }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' original-poster and real-video checks');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
