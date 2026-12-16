// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..'), zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/visual-upgrade-evidence/final'));
const zhaoChecks = [], zhaoRequests = new Set();
let zhaoAdmin, zhaoUser, zhaoUserId;
async function zhaoApi(zhaoMethod, zhaoUrl, zhaoBody, zhaoSession = null, zhaoStatus = 200) {
  const zhaoReply = await fetch(zhaoBase + zhaoUrl, { method: zhaoMethod, headers: { ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}), ...(zhaoSession ? { Authorization: 'Bearer ' + zhaoSession.zhaoToken } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
  zhaoAssert.equal(zhaoReply.status, zhaoStatus, zhaoMethod + ' ' + zhaoUrl); const zhaoPayload = await zhaoReply.json(); zhaoAssert.equal(zhaoPayload.code, zhaoStatus < 400 ? 0 : zhaoStatus); return zhaoPayload.data;
}
function zhaoPass(zhaoText) { zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
async function zhaoScreenshot(zhaoPage, zhaoName) {
  await zhaoPage.evaluate(async () => { document.querySelectorAll('img').forEach((zhaoImage) => { zhaoImage.loading = 'eager'; }); await Promise.all([...document.images].map((zhaoImage) => zhaoImage.decode().catch(() => {}))); });
  await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '.png'), fullPage: true });
  await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '-viewport.png'), fullPage: false });
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoSystem = await zhaoApi('GET', '/api/system'); zhaoAssert.equal(zhaoSystem.zhaoExamplesEnabled, false); zhaoPass('默认正式模式未开放课程样例');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  zhaoAdmin = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') });
  const zhaoBefore = await zhaoApi('GET', '/api/admin/stat/overview', null, zhaoAdmin);
  try {
  const zhaoHome = await zhaoApi('GET', '/api/home'), zhaoVenueData = await zhaoApi('GET', '/api/venues?size=1');
  for (const zhaoUrl of ['/api/examples/orders', '/api/examples/reviews']) await zhaoApi('GET', zhaoUrl, null, null, 404);
  for (const zhaoMethod of ['GET', 'POST', 'PUT', 'DELETE']) await zhaoApi(zhaoMethod, '/api/admin/sample-orders' + (['PUT', 'DELETE'].includes(zhaoMethod) ? '/zhao-not-real' : ''), ['POST', 'PUT'].includes(zhaoMethod) ? {} : null, zhaoAdmin, ['POST', 'PUT'].includes(zhaoMethod) ? 405 : 404);
  await zhaoApi('GET', '/api/admin/sample-orders', null, null, 401); zhaoPass('历史样例已移除，404/405不提供读写；匹配管理路由仍先鉴权');
  for (const zhaoUrl of ['/api/admin/sample-orders;zhao', '/api/%61dmin/sample-orders', '/%61pi/admin/sample-reviews', '/api/admin/sample-%6frders']) await zhaoApi('GET', zhaoUrl, null, zhaoAdmin, 404);
  zhaoPass('正式样例隔离按Spring匹配路由与解码后的实体名生效，不能用编码或矩阵参数绕过');
  const zhaoOpenApi = await (await fetch(zhaoBase + '/v3/api-docs')).json(); zhaoAssert.ok(Object.keys(zhaoOpenApi.paths).every((zhaoName) => !zhaoName.startsWith('/api/examples/') && !zhaoName.startsWith('/api/admin/sample-'))); zhaoPass('正式Swagger不包含样例专属接口');
  const zhaoUsername = 'zhaoVisual' + zhaoCrypto.randomBytes(5).toString('hex'), zhaoPassword = 'zhaoPass' + zhaoCrypto.randomBytes(10).toString('hex');
    await zhaoApi('POST', '/api/auth/register', { zhaoUsername, zhaoDisplayName: '界面回归账号', zhaoEmail: zhaoUsername + '@example.org', zhaoPassword });
    zhaoUser = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword }); zhaoUserId = (await zhaoApi('GET', '/api/me', null, zhaoUser)).zhaoId;
    const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
    for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      try {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), zhaoPage = await zhaoContext.newPage();
        const zhaoErrors = [], zhaoExternal = [], zhaoFailures = [];
        zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
        zhaoPage.on('request', (zhaoRequest) => { if (!zhaoRequest.url().startsWith('http')) return; const zhaoUrl = new URL(zhaoRequest.url()); if (zhaoUrl.origin !== zhaoBase) zhaoExternal.push(zhaoUrl.href); if (zhaoUrl.pathname.startsWith('/api/')) zhaoRequests.add(zhaoUrl.pathname); });
        zhaoPage.on('response', (zhaoResponse) => { if (zhaoResponse.status() >= 400) zhaoFailures.push(new URL(zhaoResponse.url()).pathname); });
        await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('canvas').waitFor();
        zhaoAssert.equal(await zhaoPage.locator('.zhao-category').count(), 10); zhaoAssert.equal(await zhaoPage.locator('.zhao-bottom-item').count(), 5);
        zhaoAssert.equal(await zhaoPage.locator('.zhao-movies').isVisible(), zhaoHome.zhaoMovies.length > 0);
        const zhaoFirstTitle = await zhaoPage.locator('.zhao-banner-copy h2').innerText();
        await zhaoPage.locator('.zhao-banner-dot').nth(1).click(); zhaoAssert.notEqual(await zhaoPage.locator('.zhao-banner-copy h2').innerText(), zhaoFirstTitle);
        await zhaoPage.locator('.zhao-banner-dot').nth(1).press('ArrowLeft'); zhaoAssert.equal(await zhaoPage.locator('.zhao-banner-copy h2').innerText(), zhaoFirstTitle);
        zhaoPass(zhaoName + ' 首页十分类一页、五栏导航、空电影区隐藏；轮播点击与键盘切换');
        const zhaoCanvas = await zhaoPage.locator('canvas').evaluate((zhaoNode) => ({ zhaoWidth: zhaoNode.width, zhaoPixels: [...zhaoNode.getContext('2d').getImageData(0, 0, zhaoNode.width, zhaoNode.height).data].some((zhaoValue) => zhaoValue > 0), zhaoData: zhaoNode.toDataURL() }));
        zhaoAssert.ok(zhaoCanvas.zhaoWidth > 0 && zhaoCanvas.zhaoPixels); await zhaoPage.waitForTimeout(100); zhaoAssert.equal(await zhaoPage.locator('canvas').evaluate((zhaoNode) => zhaoNode.toDataURL()), zhaoCanvas.zhaoData); zhaoPass(zhaoName + ' Canvas实际绘制且减少动态效果偏好下静止');
        await zhaoPage.emulateMedia({ reducedMotion: 'no-preference' }); await zhaoPage.reload(); await zhaoPage.locator('canvas').waitFor();
        const zhaoMoving = await zhaoPage.locator('canvas').evaluate((zhaoNode) => zhaoNode.toDataURL()); await zhaoPage.waitForTimeout(150); zhaoAssert.notEqual(await zhaoPage.locator('canvas').evaluate((zhaoNode) => zhaoNode.toDataURL()), zhaoMoving);
        const zhaoInitialBanner = await zhaoPage.locator('.zhao-banner-copy h2').innerText(); await zhaoPage.mouse.move(0, 0); await zhaoPage.waitForFunction((zhaoTitle) => document.querySelector('.zhao-banner-copy h2').textContent !== zhaoTitle, zhaoInitialBanner, { timeout: 8000 });
        await zhaoPage.locator('.zhao-banner-pause').click(); zhaoAssert.equal(await zhaoPage.locator('.zhao-banner-pause').getAttribute('aria-pressed'), 'true'); const zhaoPausedTitle = await zhaoPage.locator('.zhao-banner-copy h2').innerText(); await zhaoPage.locator('.zhao-banner-pause').evaluate((zhaoButton) => zhaoButton.blur()); await zhaoPage.mouse.move(0, 0); await zhaoPage.waitForTimeout(6200); zhaoAssert.equal(await zhaoPage.locator('.zhao-banner-copy h2').innerText(), zhaoPausedTitle); zhaoPass(zhaoName + ' Canvas动态帧推进、轮播自动推进与显式暂停实际生效');
        await zhaoPage.emulateMedia({ reducedMotion: 'reduce' });
        await zhaoPage.goto(zhaoBase + '/profile.html'); await zhaoPage.locator('.zhao-account-identity h2').waitFor(); zhaoAssert.ok((await zhaoPage.locator('main').innerText()).includes('你好，观演人')); await zhaoScreenshot(zhaoPage, zhaoName.toLowerCase() + '-profile-guest');
        await zhaoPage.evaluate((zhaoSession) => sessionStorage.setItem('zhao-session', JSON.stringify(zhaoSession)), zhaoUser); await zhaoPage.reload(); await zhaoPage.getByRole('button', { name: '编辑资料', exact: true }).waitFor();
        zhaoAssert.equal(await zhaoPage.locator('.zhao-profile-service-grid > a').count(), 4); zhaoAssert.equal(await zhaoPage.locator('.zhao-profile-record').isVisible(), false);
        zhaoAssert.deepEqual(await zhaoPage.locator('.zhao-account-stats strong').allTextContents(), ['0', '0']); zhaoPass(zhaoName + ' 个人中心游客/登录状态、真实零计数、四项可用服务，无无效悬浮入口');
        await zhaoPage.goto(zhaoBase + '/venues.html'); await zhaoPage.locator('.zhao-venue-result').first().waitFor(); zhaoAssert.equal(await zhaoPage.locator('.zhao-location-bar').isVisible(), false);
        await zhaoPage.locator('#zhao-venue-type').selectOption('cinema'); await zhaoPage.locator('.zhao-refined-empty').waitFor();
        await zhaoPage.locator('#zhao-venue-type').selectOption('venue'); await zhaoPage.locator('.zhao-venue-result').first().waitFor();
        const zhaoVenue = zhaoVenueData.zhaoList[0]; await zhaoPage.locator('#zhao-web-venue-search').fill(zhaoVenue.zhaoName); await zhaoPage.locator('.zhao-venue-search').evaluate((zhaoForm) => zhaoForm.requestSubmit()); await zhaoPage.waitForFunction(() => document.querySelector('.zhao-venue-browser > div').getAttribute('aria-busy') === 'false');
        await zhaoPage.locator('.zhao-venue-result > a').first().click(); await zhaoPage.locator('.zhao-venue-filter-note').waitFor(); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-results').getAttribute('aria-busy') === 'false');
        const zhaoLinked = await zhaoApi('GET', '/api/events?venue=' + zhaoVenue.zhaoId + '&size=6'); zhaoAssert.equal(await zhaoPage.locator('.zhao-catalog-card').count(), zhaoLinked.zhaoList.length); zhaoAssert.ok(new URL(zhaoPage.url()).searchParams.get('venue')); await zhaoPage.getByRole('button', { name: '清除场馆筛选' }).click(); await zhaoPage.waitForFunction(() => !new URL(location.href).searchParams.has('venue')); zhaoPass(zhaoName + ' 场馆搜索/类型筛选/真实空态/URL关联演出及清除筛选');
        await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').first().waitFor();
        await zhaoPage.locator('video').first().evaluate(async (zhaoVideo) => { zhaoVideo.muted = true; await zhaoVideo.play(); }); await zhaoPage.waitForFunction(() => document.querySelector('video').currentTime > .3);
        await zhaoPage.getByRole('tab', { name: '现场影像' }).press('ArrowRight'); zhaoAssert.equal(await zhaoPage.getByRole('tab', { name: '观演评价' }).getAttribute('aria-selected'), 'true'); zhaoAssert.equal(await zhaoPage.locator('video').evaluateAll((zhaoVideos) => zhaoVideos.every((zhaoVideo) => zhaoVideo.paused)), true); zhaoAssert.equal(await zhaoPage.locator('[data-zhao-sample]').count(), 0); zhaoPass(zhaoName + ' 本地视频真实播放、键盘tab切换后暂停，正式页不请求样例数据');
        for (const zhaoWidth of [320, 360, 390, 768, 1440]) {
          await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 });
          for (const zhaoPathname of ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'list.html', 'search.html', 'login.html', 'register.html', 'detail.html?id=' + zhaoHome.zhaoEvents[0].zhaoId, 'orders.html', 'assistant.html', 'about.html']) {
            await zhaoPage.goto(zhaoBase + '/' + zhaoPathname); await zhaoPage.waitForTimeout(180);
            zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, zhaoName + ' ' + zhaoWidth + 'px ' + zhaoPathname);
            zhaoAssert.ok(await zhaoPage.locator('footer').count(), zhaoPathname + ' footer');
            if (zhaoWidth === 390) await zhaoScreenshot(zhaoPage, zhaoName.toLowerCase() + '-' + zhaoPathname.split('.')[0]);
          }
          zhaoPass(zhaoName + ' ' + zhaoWidth + 'px 13个独立前台页面无横向溢出、有页脚');
        }
        await zhaoPage.setViewportSize({ width: 390, height: 844 }); await zhaoPage.goto(zhaoBase + '/admin/commerce.html?entity=sample-orders'); await zhaoPage.evaluate((zhaoSession) => sessionStorage.setItem('zhao-session', JSON.stringify(zhaoSession)), zhaoAdmin); await zhaoPage.goto(zhaoBase + '/admin/commerce.html?entity=sample-orders'); await zhaoPage.locator('#zhao-commerce-status').filter({ hasText: '共' }).waitFor();
        zhaoAssert.equal(await zhaoPage.locator('#zhao-commerce-entity option[value^="sample-"]').count(), 0); zhaoAssert.equal(await zhaoPage.locator('#zhao-commerce-entity').inputValue(), 'banners'); zhaoPass(zhaoName + ' 正式后台移除样例选项，旧样例链接安全回到真实业务');
        zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoExternal, []); zhaoAssert.deepEqual(zhaoFailures, []); zhaoPass(zhaoName + ' 无脚本异常、资源404或外链CDN请求');
      } finally { await zhaoBrowser.close(); }
    }
  } finally {
    if (zhaoUser) await zhaoApi('POST', '/api/auth/logout', null, zhaoUser);
    if (zhaoUserId) await zhaoApi('DELETE', '/api/admin/users/' + zhaoUserId, null, zhaoAdmin);
    if (zhaoAdmin) { const zhaoAfter = await zhaoApi('GET', '/api/admin/stat/overview', null, zhaoAdmin); zhaoAssert.deepEqual(zhaoAfter, zhaoBefore); await zhaoApi('POST', '/api/auth/logout', null, zhaoAdmin); }
  }
  zhaoAssert.ok(![...zhaoRequests].some((zhaoUrl) => zhaoUrl.startsWith('/api/examples/'))); zhaoAssert.ok(zhaoRequests.size >= 5);
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-visual-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoChecks, zhaoApiPaths: [...zhaoRequests].sort(), zhaoCloudCalls: 0, zhaoRealStatsUnchanged: true }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' visual and formal-mode checks');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
