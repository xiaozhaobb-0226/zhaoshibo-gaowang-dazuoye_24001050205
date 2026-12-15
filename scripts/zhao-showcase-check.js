// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..'), zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
const zhaoChecks = [], zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/showcase-evidence'));
let zhaoToken;
async function zhaoRequest(zhaoMethod, zhaoPathname, zhaoBody, zhaoStatus = 200, zhaoAuth = true) {
  const zhaoResponse = await fetch(zhaoBase + zhaoPathname, { method: zhaoMethod, redirect: 'error', headers: { ...(zhaoAuth && zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
  zhaoAssert.equal(zhaoResponse.status, zhaoStatus, zhaoMethod + ' ' + zhaoPathname);
  const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoPayload.code, zhaoStatus < 400 ? 0 : zhaoStatus); zhaoChecks.push(zhaoMethod + ' ' + zhaoPathname + ' HTTP' + zhaoStatus); return zhaoPayload.data;
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-showcase.json'), 'utf8'));
  for (const zhaoAsset of zhaoManifest.zhaoAssets) zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoAsset.zhaoPath))).digest('hex'), zhaoAsset.zhaoSha256);
  zhaoChecks.push('来源清单与本地视频/封面哈希一致');
  await zhaoRequest('GET', '/api/admin/videos', null, 401, false); await zhaoRequest('POST', '/api/admin/sample-orders', {}, 401, false);
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoLogin = await zhaoRequest('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') }, 200, false); zhaoToken = zhaoLogin.zhaoToken;
  const zhaoPrefix = 'zhao-showcase-check-' + Date.now(), zhaoCreated = [];
  try {
    const zhaoBefore = await zhaoRequest('GET', '/api/admin/stat/overview');
    const zhaoVideos = await zhaoRequest('GET', '/api/videos?size=50'); zhaoAssert.ok(zhaoVideos.zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoManifest.zhaoVideos[0].zhaoId));
    const zhaoSamples = await zhaoRequest('GET', '/api/examples/orders?size=50'); zhaoAssert.equal(zhaoSamples.zhaoTotal, 12); zhaoAssert.ok(zhaoSamples.zhaoList.every((zhaoItem) => zhaoItem.zhaoSample === true));
    const zhaoReviews = await zhaoRequest('GET', '/api/examples/reviews?size=50'); zhaoAssert.equal(zhaoReviews.zhaoTotal, 6); zhaoAssert.ok(zhaoReviews.zhaoList.every((zhaoItem) => zhaoItem.zhaoSample === true));
    zhaoChecks.push('12笔订单和6条评价为独立样例，接口明确标记');
    await zhaoRequest('GET', '/api/videos?page=1.5', null, 400); await zhaoRequest('GET', '/api/examples/orders?size=51', null, 400);
    const zhaoRange = await fetch(zhaoBase + '/assests/videos/' + zhaoManifest.zhaoVideos[0].zhaoFilename, { headers: { Range: 'bytes=0-1023' } });
    zhaoAssert.equal(zhaoRange.status, 206); zhaoAssert.equal((await zhaoRange.arrayBuffer()).byteLength, 1024); zhaoAssert.match(zhaoRange.headers.get('content-type'), /video\/mp4/u); zhaoChecks.push('本地MP4支持206分段读取，非外部盗链');
    const zhaoVideo = { ...zhaoManifest.zhaoVideos[0], zhaoId: zhaoPrefix + '-video', zhaoTitle: '自查视频记录，执行后清理' };
    await zhaoRequest('POST', '/api/admin/videos', { ...zhaoVideo, zhaoFilename: '../../bad.mp4' }, 400);
    await zhaoRequest('POST', '/api/admin/videos', zhaoVideo); zhaoCreated.push(['videos', zhaoVideo.zhaoId]);
    await zhaoRequest('PUT', '/api/admin/videos/' + zhaoVideo.zhaoId, { ...zhaoVideo, zhaoActive: false });
    zhaoAssert.ok(!(await zhaoRequest('GET', '/api/videos?size=50')).zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoVideo.zhaoId));
    const zhaoOrder = { ...zhaoManifest.zhaoOrders[0], zhaoId: zhaoPrefix + '-order' };
    await zhaoRequest('POST', '/api/admin/sample-orders', { ...zhaoOrder, zhaoStatus: 'paid' }, 400);
    await zhaoRequest('POST', '/api/admin/sample-orders', zhaoOrder); zhaoCreated.push(['sample-orders', zhaoOrder.zhaoId]);
    const zhaoReview = { ...zhaoManifest.zhaoReviews[0], zhaoId: zhaoPrefix + '-review', zhaoOrderId: zhaoOrder.zhaoId };
    await zhaoRequest('POST', '/api/admin/sample-reviews', { ...zhaoReview, zhaoOrderId: 'zhao-not-a-sample-order' }, 400);
    await zhaoRequest('POST', '/api/admin/sample-reviews', zhaoReview); zhaoCreated.push(['sample-reviews', zhaoReview.zhaoId]);
    await zhaoRequest('DELETE', '/api/admin/sample-orders/' + zhaoOrder.zhaoId, null, 409);
    await zhaoRequest('PUT', '/api/admin/sample-orders/' + zhaoOrder.zhaoId, { ...zhaoOrder, zhaoStatus: 'cancelled' }, 409);
    await zhaoRequest('PUT', '/api/admin/sample-reviews/' + zhaoReview.zhaoId, { ...zhaoReview, zhaoRating: 4 });
    const zhaoSearch = await zhaoRequest('GET', '/api/admin/sample-reviews?kw=' + encodeURIComponent(zhaoReview.zhaoContent.slice(0, 6)) + '&size=50'); zhaoAssert.ok(zhaoSearch.zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoReview.zhaoId));
    while (zhaoCreated.length) { const [zhaoEntity, zhaoId] = zhaoCreated.at(-1); await zhaoRequest('DELETE', '/api/admin/' + zhaoEntity + '/' + zhaoId); zhaoCreated.pop(); }
    zhaoAssert.deepEqual(await zhaoRequest('GET', '/api/admin/stat/overview'), zhaoBefore); zhaoChecks.push('样例CRUD不改变真实账号/订单/评价/库存和统计');
    const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
    const zhaoPlayback = [];
    for (const [zhaoBrowserName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      try {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const zhaoPage = await zhaoContext.newPage(), zhaoErrors = [], zhaoExternal = [];
        zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
        zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase + '/')) zhaoExternal.push(zhaoRequest.url()); });
        await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').waitFor(); await zhaoPage.getByText('共6条课程样例 · 第1页', { exact: true }).waitFor();
        await zhaoPage.locator('video').evaluate(async (zhaoVideo) => { zhaoVideo.muted = true; await zhaoVideo.play(); });
        await zhaoPage.waitForFunction(() => document.querySelector('video').currentTime > 1 && document.querySelector('video').readyState >= 2);
        zhaoPlayback.push({ zhaoBrowser: zhaoBrowserName, ...(await zhaoPage.locator('video').evaluate((zhaoVideo) => ({ zhaoCurrentTime: zhaoVideo.currentTime, zhaoDuration: zhaoVideo.duration, zhaoVideoWidth: zhaoVideo.videoWidth, zhaoVideoHeight: zhaoVideo.videoHeight, zhaoError: zhaoVideo.error?.message || null }))) });
        await zhaoPage.locator('video').evaluate((zhaoVideo) => zhaoVideo.pause()); zhaoChecks.push(zhaoBrowserName + ' 本地真实视频已解码且播放时间前进');
        await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoBrowserName.toLowerCase() + '-live.png'), fullPage: true });
        await zhaoPage.evaluate((zhaoSession) => sessionStorage.setItem('zhao-session', JSON.stringify(zhaoSession)), zhaoLogin);
        for (const zhaoPagePath of ['live.html', 'orders.html', 'admin/commerce.html?entity=videos', 'admin/commerce.html?entity=sample-orders', 'admin/commerce.html?entity=sample-reviews']) {
          await zhaoPage.goto(zhaoBase + '/' + zhaoPagePath); await zhaoPage.waitForTimeout(200);
          for (const zhaoWidth of [360, 390, 768, 1440]) { await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 }); zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, zhaoPagePath); }
          zhaoChecks.push(zhaoBrowserName + ' ' + zhaoPagePath + '四种宽度无横向溢出');
        }
        await zhaoPage.setViewportSize({ width: 390, height: 844 }); await zhaoPage.goto(zhaoBase + '/orders.html'); await zhaoPage.getByText('共12条课程样例 · 第1页', { exact: true }).waitFor();
        zhaoAssert.ok((await zhaoPage.locator('#zhao-order-status').innerText()).includes('暂无订单')); await zhaoPage.locator('[data-zhao-sample] button').filter({ hasText: '下一页' }).click(); await zhaoPage.getByText('共12条课程样例 · 第2页', { exact: true }).waitFor();
        zhaoChecks.push(zhaoBrowserName + ' 我的真实订单仍为空，12条样例单独分页');
        await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoBrowserName.toLowerCase() + '-orders.png'), fullPage: true });
        await zhaoPage.goto(zhaoBase + '/admin/commerce.html?entity=sample-reviews'); await zhaoPage.getByText('共 6 条 · 第 1 页', { exact: true }).waitFor(); await zhaoPage.locator('#zhao-commerce-add').click(); await zhaoPage.locator('#zhao-supplement-zhaoOrderId').waitFor();
        zhaoAssert.equal(await zhaoPage.locator('#zhao-supplement-zhaoOrderId option').count(), 6); await zhaoPage.locator('#zhao-common-dialog .zhao-dialog-close').click(); zhaoChecks.push(zhaoBrowserName + ' 样例后台有表单及完成订单选项');
        zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoExternal, []); zhaoChecks.push(zhaoBrowserName + ' 无脚本错误、无外部视频/图片/CDN请求');
      } finally { await zhaoBrowser.close(); }
    }
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-check.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoChecks, zhaoPlayback, zhaoCloudCalls: 0 }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' showcase checks; real playback verified in Chrome and Edge.');
  } finally {
    while (zhaoCreated.length) { const [zhaoEntity, zhaoId] = zhaoCreated.pop(); await zhaoRequest('DELETE', '/api/admin/' + zhaoEntity + '/' + zhaoId).catch(() => console.error('请核对未清理测试记录：' + zhaoId)); }
    if (zhaoToken) await zhaoRequest('POST', '/api/auth/logout');
  }
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
