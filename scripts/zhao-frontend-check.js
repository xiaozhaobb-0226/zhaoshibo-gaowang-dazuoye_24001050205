// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..'), zhaoBase = 'http://127.0.0.1:8081';
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-04'));
const zhaoChecks = [], zhaoExternal = [], zhaoStaticFailures = [], zhaoErrors = [];
let zhaoToken, zhaoSessionValue, zhaoStage = 'setup';
function zhaoPass(zhaoCondition, zhaoText) { zhaoAssert.ok(zhaoCondition, zhaoText); zhaoChecks.push(zhaoText); }
const zhaoHash = (zhaoBytes) => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
function zhaoDatabase() {
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoTables = ['users', 'events', 'categories', 'venues', 'orders', 'reviews', 'favorites', 'banners', 'files', 'videos', 'sample_orders', 'sample_reviews'];
  const zhaoResult = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysql.exe', ['--no-defaults', '--host=127.0.0.1', '--port=3306', '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--database=zhao_damai_web', '--batch', '--skip-column-names', '--execute=CHECKSUM TABLE ' + zhaoTables.map((zhaoTable) => 'zhao_' + zhaoTable).join(',')], { encoding: 'utf8', windowsHide: true, timeout: 30000, env: { ...process.env, MYSQL_PWD: zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') } });
  zhaoAssert.equal(zhaoResult.status, 0, '只读数据库校验失败，不输出连接信息'); zhaoAssert.equal(zhaoResult.stdout.trim().split(/\r?\n/u).length, 12); return zhaoHash(zhaoResult.stdout);
}
function zhaoAssets(zhaoFolder = 'assests') {
  return zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, zhaoFolder), { withFileTypes: true }).flatMap((zhaoEntry) => {
    const zhaoName = zhaoFolder + '/' + zhaoEntry.name;
    return zhaoEntry.isDirectory() ? zhaoAssets(zhaoName) : [[zhaoName, zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName)))]];
  });
}
async function zhaoApi(zhaoRoute, zhaoOptions = {}) {
  const zhaoResponse = await fetch(zhaoBase + zhaoRoute, { ...zhaoOptions, headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoOptions.body ? { 'Content-Type': 'application/json' } : {}), ...zhaoOptions.headers } });
  zhaoAssert.equal(zhaoResponse.status, 200, '验收接口：' + zhaoRoute); const zhaoData = await zhaoResponse.json(); zhaoAssert.equal(zhaoData.code, 0); return zhaoData.data;
}
async function zhaoReady(zhaoPage, zhaoFile) {
  const zhaoSelectors = { 'index.html': '[data-zhao-home-state="ready"]', 'list.html': '.zhao-catalog-card', 'search.html': '.zhao-catalog-card', 'detail.html': '#zhao-reserve', 'login.html': '#zhao-auth-submit', 'register.html': '#zhao-auth-submit', 'orders.html': '#zhao-order-list[aria-busy="false"]', 'assistant.html': '#zhao-ai-mode-title', 'venues.html': '.zhao-venue-result', 'vip.html': '.zhao-member-card', 'live.html': 'video', 'profile.html': '.zhao-account-hero', 'about.html': '.zhao-page-intro' };
  await zhaoPage.locator(zhaoSelectors[zhaoFile]).first().waitFor({ state: zhaoFile === 'orders.html' ? 'attached' : 'visible' });
  await zhaoPage.waitForFunction(() => document.body.dataset.zhaoPlatform === 'java');
  if (zhaoFile === 'assistant.html') await zhaoPage.waitForFunction(() => /服务端已配置|待配置/u.test(document.querySelector('#zhao-ai-mode-title').textContent));
}
async function zhaoShot(zhaoPage, zhaoName) {
  if (process.env.ZHAO_SKIP_SCREENSHOTS === 'true') return;
  await zhaoPage.evaluate(async () => {
    const zhaoImages = [...document.images].filter((zhaoImage) => { const zhaoBounds = zhaoImage.getBoundingClientRect(); return zhaoBounds.top < innerHeight && zhaoBounds.bottom > 0 && zhaoBounds.left < innerWidth && zhaoBounds.right > 0; });
    await Promise.all(zhaoImages.map((zhaoImage) => { zhaoImage.loading = 'eager'; return Promise.race([zhaoImage.decode().catch(() => {}), new Promise((zhaoResolve) => setTimeout(zhaoResolve, 5000))]); }));
  });
  await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '.png'), fullPage: false });
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoDbBefore = zhaoDatabase(), zhaoBefore = zhaoAssets();
  const zhaoPrivateBefore = Object.fromEntries(['.env', '.env.java.properties'].filter((zhaoName) => zhaoFs.existsSync(zhaoPath.join(zhaoRoot, zhaoName))).map((zhaoName) => [zhaoName, zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName)))]));
  const zhaoSystem = await zhaoApi('/api/system'); zhaoAssert.equal(zhaoSystem.zhaoPlatform, 'java'); zhaoAssert.equal(zhaoSystem.zhaoExamplesEnabled, false);
  const zhaoHome = await zhaoApi('/api/home'), zhaoEntries = [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies];
  const zhaoArchive = zhaoEntries.find((zhaoItem) => zhaoItem.zhaoPriceKnown === false && zhaoItem.zhaoKind !== 'movie'), zhaoVenueItem = zhaoEntries.find((zhaoItem) => zhaoItem.zhaoVenueId);
  zhaoAssert.ok(zhaoArchive && zhaoVenueItem);
  zhaoPass(zhaoEntries.filter((zhaoItem) => zhaoItem.zhaoImage.startsWith('zhao-poster-')).length === 16, '原16海报仍由同一接口返回，不删除原资源');
  const zhaoPages = zhaoFs.readdirSync(zhaoRoot).filter((zhaoName) => zhaoName.endsWith('.html')).sort(); zhaoAssert.equal(zhaoPages.length, 13);
  for (const zhaoFile of zhaoPages) {
    const zhaoText = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8');
    zhaoPass(/<header\b/u.test(zhaoText) && /<main\b/u.test(zhaoText) && /<footer\b/u.test(zhaoText) && /name="viewport"/u.test(zhaoText) && zhaoText.includes('css/zhaoshibo.css'), '语义结构、viewport及共同CSS：' + zhaoFile);
  }
  for (const zhaoFile of zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, 'js')).filter((zhaoName) => zhaoName.endsWith('.js'))) zhaoAssert.equal(zhaoChild.spawnSync(process.execPath, ['--check', zhaoPath.join(zhaoRoot, 'js', zhaoFile)], { windowsHide: true }).status, 0, zhaoFile);
  zhaoChecks.push('全部前台脚本语法通过');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  zhaoSessionValue = await zhaoApi('/api/auth/login', { method: 'POST', body: JSON.stringify({ zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') }) });
  zhaoToken = zhaoSessionValue.zhaoToken;
  try {
    const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
    for (const [zhaoBrowserName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
      try {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        await zhaoContext.addInitScript((zhaoValue) => { localStorage.removeItem('zhao-session'); sessionStorage.removeItem('zhao-session'); if (location.pathname === '/orders.html') sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: zhaoValue.zhaoToken, zhaoExpiresAt: zhaoValue.zhaoExpiresAt })); }, zhaoSessionValue);
        await zhaoContext.route('**/api/ai/chat', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '验收保护：本轮不调用模型', data: null }) }));
        const zhaoPage = await zhaoContext.newPage();
        zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoBrowserName + ': ' + zhaoError.message));
        zhaoPage.on('request', (zhaoRequest) => { const zhaoUrl = new URL(zhaoRequest.url()); if (zhaoUrl.protocol.startsWith('http') && zhaoUrl.origin !== zhaoBase) zhaoExternal.push(zhaoUrl.origin); if (zhaoUrl.pathname.startsWith('/api/examples/')) throw new Error('前台不应请求历史样例'); });
        zhaoPage.on('response', (zhaoResponse) => { if (zhaoResponse.status() >= 400 && /\.(?:js|css|svg|png|jpe?g|mp4)(?:\?|$)/u.test(zhaoResponse.url())) zhaoStaticFailures.push(new URL(zhaoResponse.url()).pathname); });
        for (const zhaoWidth of [320, 390, 560, 1280]) {
          console.log(zhaoBrowserName + ' ' + zhaoWidth + 'px');
          await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 });
          for (const zhaoFile of zhaoPages) {
            zhaoStage = zhaoBrowserName + ' ' + zhaoWidth + 'px ' + zhaoFile;
            await zhaoPage.goto(zhaoBase + '/' + zhaoFile + (zhaoFile === 'detail.html' ? '?id=' + encodeURIComponent(zhaoArchive.zhaoId) : ''));
            await zhaoReady(zhaoPage, zhaoFile);
            const zhaoNav = await zhaoPage.locator('.zhao-bottom-nav a').evaluateAll((zhaoLinks) => zhaoLinks.map((zhaoLink) => zhaoLink.getAttribute('href')));
            zhaoAssert.deepEqual(zhaoNav, ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html']);
            zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, '水平溢出：' + zhaoFile);
            zhaoAssert.equal(await zhaoPage.locator('.zhao-bottom-nav svg use').count(), 5);
            zhaoAssert.equal(await zhaoPage.locator('main').innerText().then((zhaoText) => /虚构教学数据|教学示例|选票体验|今日秒杀/u.test(zhaoText)), false);
            if (zhaoFile === 'assistant.html') {
              const zhaoBounds = await zhaoPage.evaluate(() => ({ zhaoComposer: document.querySelector('.zhao-ai-composer').getBoundingClientRect().bottom, zhaoNav: document.querySelector('.zhao-bottom-nav').getBoundingClientRect().top }));
              zhaoAssert.ok(zhaoBounds.zhaoComposer <= zhaoBounds.zhaoNav + 1, '输入框不应遮挡底部导航');
            }
            zhaoPass(true, zhaoBrowserName + ' ' + zhaoWidth + 'px 页面/导航/图标/无溢出：' + zhaoFile);
            if (zhaoBrowserName === 'Chrome' && zhaoWidth === 390 && ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'assistant.html', 'orders.html', 'detail.html'].includes(zhaoFile)) await zhaoShot(zhaoPage, 'chrome-' + zhaoFile.replace('.html', ''));
          }
        }
        await zhaoPage.setViewportSize({ width: 390, height: 844 });
        console.log(zhaoBrowserName + ' 故障与交互专项');
        for (const zhaoFile of zhaoPages) {
          zhaoStage = zhaoBrowserName + ' 故障恢复 ' + zhaoFile;
          await zhaoPage.route('**/api/system', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '页面故障注入：统一服务不可用', data: null }) }));
          await zhaoPage.goto(zhaoBase + '/' + zhaoFile + (zhaoFile === 'detail.html' ? '?id=' + encodeURIComponent(zhaoArchive.zhaoId) : ''));
          await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).or(zhaoPage.getByRole('button', { name: '检查', exact: true })).first().waitFor();
          await zhaoPage.waitForFunction(() => /服务不可用|无法检查配置/u.test(document.body.innerText));
          zhaoAssert.equal(await zhaoPage.locator('video, .zhao-catalog-card, .zhao-card').count(), 0, '故障不回退卡片：' + zhaoFile);
          await zhaoPage.unroute('**/api/system');
          const zhaoRetry = zhaoFile === 'assistant.html' ? zhaoPage.getByRole('button', { name: '检查', exact: true }) : zhaoPage.getByRole('button', { name: '重新加载', exact: true }).first();
          await zhaoRetry.click(); await zhaoReady(zhaoPage, zhaoFile);
          zhaoPass(true, zhaoBrowserName + ' 故障无旧数据/假促销回退、重试恢复：' + zhaoFile);
        }
        zhaoStage = zhaoBrowserName + ' 交互专项';
        await zhaoPage.route('**/api/home', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '首页资料加载失败诊断', data: null }) }));
        await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('[data-zhao-home-state="error"]').waitFor();
        zhaoPass(!(await zhaoPage.locator('body').innerText()).match(/今日秒杀|火爆热抢|大麦观影|虚构教学/u) && await zhaoPage.locator('.zhao-card').count() === 0, zhaoBrowserName + ' 首页资料503不露出旧静态促销或价格');
        await zhaoPage.unroute('**/api/home');
        await zhaoPage.route('**/api/system', (zhaoRoute) => zhaoRoute.fulfill({ contentType: 'application/json', body: JSON.stringify({ code: 0, message: '诊断夹具', data: { zhaoPlatform: 'unsupported' } }) }));
        await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('[data-zhao-home-state="error"]').waitFor();
        zhaoAssert.equal(await zhaoPage.locator('.zhao-web-banners, .zhao-card').count(), 0); await zhaoPage.unroute('**/api/system'); zhaoChecks.push(zhaoBrowserName + ' 拒绝非统一后端数据，不切换旧渲染器');
        await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoReady(zhaoPage, 'index.html');
        zhaoPass(await zhaoPage.locator('.zhao-categories > button').count() === 10 && await zhaoPage.locator('.zhao-category-dots, .zhao-service-dots, .zhao-notification-dot').count() === 0, zhaoBrowserName + ' 首页10分类维持一页，无分页标记或虚假红点');
        await zhaoPage.locator('[data-zhao-category="movie"]').click(); await zhaoPage.waitForURL('**/list.html?kind=movie&category=movie'); await zhaoReady(zhaoPage, 'list.html');
        zhaoPass(await zhaoPage.locator('.zhao-catalog-card').count() === zhaoHome.zhaoMovies.length, zhaoBrowserName + ' 电影分类进入独立列表，数量来自真实接口');
        await zhaoPage.goto(zhaoBase + '/detail.html?id=' + encodeURIComponent(zhaoArchive.zhaoId)); await zhaoReady(zhaoPage, 'detail.html');
        zhaoPass((await zhaoPage.locator('.zhao-detail-hero').innerText()).includes('票价待核实') && await zhaoPage.locator('#zhao-reserve').isDisabled(), zhaoBrowserName + ' 原海报档案未知票价不显示免费、不开放预约');
        await zhaoPage.goto(zhaoBase + '/detail.html?id=zhao-absent-item'); await zhaoPage.getByText('该内容不存在或已下架', { exact: false }).waitFor(); zhaoChecks.push(zhaoBrowserName + ' 不存在详情显示真实404空态');
        await zhaoPage.goto(zhaoBase + '/venues.html?id=' + encodeURIComponent(zhaoVenueItem.zhaoVenueId)); await zhaoPage.locator('.zhao-venue-focus .zhao-venue-result').waitFor();
        const zhaoVenue = await zhaoApi('/api/venues/' + encodeURIComponent(zhaoVenueItem.zhaoVenueId));
        zhaoPass((await zhaoPage.locator('.zhao-venue-focus').innerText()).includes(zhaoVenue.zhaoName), zhaoBrowserName + ' 详情场馆链接按URL编号加载真实场馆');
        await zhaoPage.locator('.zhao-venue-focus a').filter({ hasText: '查看这里的演出' }).click(); await zhaoPage.waitForURL('**/list.html?venue=*');
        await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-results')?.getAttribute('aria-busy') === 'false');
        zhaoPass(await zhaoPage.locator('input[name="venue"]').inputValue() === zhaoVenueItem.zhaoVenueId, zhaoBrowserName + ' 场馆关联列表保留venue参数并由接口筛选');
        await zhaoPage.goto(zhaoBase + '/list.html'); await zhaoReady(zhaoPage, 'list.html');
        await zhaoPage.route('**/api/events/search*', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '筛选接口故障诊断', data: null }) }));
        await zhaoPage.locator('#zhao-catalog-form').evaluate((zhaoForm) => zhaoForm.requestSubmit()); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).waitFor();
        zhaoPass(await zhaoPage.locator('.zhao-catalog-card, #zhao-pagination button').count() === 0, zhaoBrowserName + ' 筛选失败清空旧列表和旧分页，不展示过时结果');
        await zhaoPage.unroute('**/api/events/search*'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoReady(zhaoPage, 'list.html');
        await zhaoPage.locator('input[name="kw"]').fill('zhao-no-content-24001050205'); await zhaoPage.locator('#zhao-catalog-form').evaluate((zhaoForm) => zhaoForm.requestSubmit()); await zhaoPage.getByRole('button', { name: '清除筛选', exact: true }).waitFor();
        zhaoPass(await zhaoPage.locator('.zhao-catalog-card').count() === 0, zhaoBrowserName + ' 真实空搜索不生成填充数据');
        await zhaoPage.getByRole('button', { name: '清除筛选', exact: true }).click(); await zhaoReady(zhaoPage, 'list.html');
        await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').nth(3).waitFor();
        await zhaoPage.locator('video').first().evaluate((zhaoVideo) => zhaoVideo.play()); await zhaoPage.locator('video').nth(1).evaluate((zhaoVideo) => zhaoVideo.play());
        zhaoPass(await zhaoPage.locator('video').first().evaluate((zhaoVideo) => zhaoVideo.paused), zhaoBrowserName + ' 真实视频本地播放，播放第二段会暂停第一段');
        await zhaoPage.getByRole('tab', { name: '现场影像', exact: true }).press('End');
        zhaoPass(await zhaoPage.getByRole('tab', { name: '观演评价', exact: true }).getAttribute('aria-selected') === 'true' && await zhaoPage.locator('video').nth(1).evaluate((zhaoVideo) => zhaoVideo.paused), zhaoBrowserName + ' 键盘Tab切换和离开视频面板暂停');
        await zhaoPage.goto(zhaoBase + '/assistant.html'); await zhaoReady(zhaoPage, 'assistant.html');
        await zhaoPage.route('**/api/ai/chat', (zhaoRoute) => zhaoRoute.fulfill({ contentType: 'application/json', body: JSON.stringify({ code: 0, message: '仅前端渲染夹具，不是实际模型证据', data: { zhaoMode: 'llm', zhaoAnswer: '前端渲染诊断夹具，非模型回答', zhaoModel: 'render-fixture', zhaoDurationMs: 0, zhaoEvents: [{ ...zhaoArchive, zhaoCity: '' }], zhaoNotice: '未请求供应商', zhaoRequestId: 'zhao-render-fixture', zhaoUsage: {} } }) }));
        await zhaoPage.locator('#zhao-ai-consent').check(); await zhaoPage.locator('#zhao-ai-input').fill('未知票价渲染诊断，不调用真实模型'); await zhaoPage.locator('#zhao-ai-send').click(); await zhaoPage.locator('.zhao-ai-event').waitFor();
        const zhaoAiCopy = await zhaoPage.locator('.zhao-ai-event').innerText();
        zhaoPass(zhaoAiCopy.includes('票价待核实') && zhaoAiCopy.includes('城市待核实') && !/¥0/u.test(zhaoAiCopy), zhaoBrowserName + ' 仅拦截渲染夹具：AI卡片未知票价/城市口径一致，非模型调用证据');
        await zhaoPage.unroute('**/api/ai/chat');
        await zhaoPage.goto(zhaoBase + '/register.html'); await zhaoReady(zhaoPage, 'register.html');
        await zhaoPage.locator('#zhao-username').fill('1'); await zhaoPage.locator('#zhao-auth-form').evaluate((zhaoForm) => zhaoForm.requestSubmit());
        zhaoPass(await zhaoPage.locator('#zhao-username').evaluate((zhaoInput) => !zhaoInput.validity.valid), zhaoBrowserName + ' 注册表单保留本地校验，未创建测试账号');
        await zhaoPage.route('**/api/orders*', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '订单加载故障诊断', data: null }) }));
        await zhaoPage.goto(zhaoBase + '/orders.html'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).waitFor();
        zhaoPass(await zhaoPage.locator('.zhao-order-card, #zhao-order-pages button').count() === 0, zhaoBrowserName + ' 订单失败清空旧列表/分页并提供重试');
        await zhaoPage.unroute('**/api/orders*'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoReady(zhaoPage, 'orders.html');
        zhaoPass(!(await zhaoPage.locator('#zhao-order-status').innerText()).includes('故障诊断'), zhaoBrowserName + ' 订单重试恢复同一接口数据');
        const zhaoAccountContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        try {
          await zhaoAccountContext.addInitScript((zhaoValue) => sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: zhaoValue.zhaoToken, zhaoExpiresAt: zhaoValue.zhaoExpiresAt })), zhaoSessionValue);
          const zhaoAccountPage = await zhaoAccountContext.newPage(); zhaoAccountPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoBrowserName + ' 账号页：' + zhaoError.message));
          for (const zhaoWidth of [320, 390, 560, 1280]) {
            await zhaoAccountPage.setViewportSize({ width: zhaoWidth, height: 844 }); await zhaoAccountPage.goto(zhaoBase + '/profile.html'); await zhaoAccountPage.locator('.zhao-account-settings').waitFor();
            zhaoAssert.equal(await zhaoAccountPage.locator('.zhao-profile-service-grid > a').count(), 4);
            zhaoAssert.equal(await zhaoAccountPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
            await zhaoAccountPage.getByRole('button', { name: '编辑资料', exact: true }).click(); await zhaoAccountPage.locator('#zhao-account-dialog').waitFor();
            await zhaoAccountPage.getByRole('button', { name: '关闭账号设置', exact: true }).click();
            zhaoPass(true, zhaoBrowserName + ' ' + zhaoWidth + 'px 登录后真实账号/四服务单页/设置弹窗，只读不保存');
          }
        } finally { await zhaoAccountContext.close(); }
        await zhaoContext.close();
      } finally { await zhaoBrowser.close(); }
    }
  } finally { if (zhaoToken) { await zhaoApi('/api/auth/logout', { method: 'POST' }); zhaoToken = null; } }
  zhaoPass(zhaoErrors.length === 0, '双浏览器无未处理页面脚本异常'); zhaoPass(zhaoExternal.length === 0, '运行页无CDN或第三方资源请求'); zhaoPass(zhaoStaticFailures.length === 0, '本地图片/SVG/脚本/视频无失效资源');
  zhaoPass(zhaoDbBefore === zhaoDatabase(), '12张业务表CHECKSUM前后相同，账号/订单/评价/收藏未改');
  const zhaoOriginalAssets = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-original-assets.json'), 'utf8'));
  zhaoPass(JSON.stringify(zhaoBefore) === JSON.stringify(zhaoAssets()) && zhaoOriginalAssets.zhaoFiles.length === 71 && zhaoOriginalAssets.zhaoFiles.every(zhaoFile => zhaoBefore.some(([zhaoName, zhaoDigest]) => zhaoName === zhaoFile.zhaoPath && zhaoDigest === zhaoFile.zhaoSha256)), '全部现有素材字节不变，原71份逐个SHA256一致');
  for (const [zhaoName, zhaoDigest] of Object.entries(zhaoPrivateBefore)) zhaoAssert.equal(zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName))), zhaoDigest);
  zhaoChecks.push('本机私有配置未修改，不导出其值或哈希');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), zhaoExecutedAt: new Date().toISOString(), zhaoGitBase: zhaoChild.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8' }).trim() }, zhaoPassed: true, zhaoChecks, zhaoBrowsers: ['Chrome', 'Edge'], zhaoWidths: [320, 390, 560, 1280], zhaoPageViewportCases: 104, zhaoAuthenticatedProfileViewportCases: 8, zhaoCloudCalls: 0, zhaoBusinessWrites: 0, zhaoAiEvidence: 'intercepted rendering fixture only; no upstream request', zhaoAssetsUnchanged: zhaoBefore.length, zhaoOriginalAssetsRetained: 71, zhaoBusinessTablesUnchanged: 12 }, null, 2) + '\n');
  console.log(JSON.stringify({ zhaoPassed: true, zhaoChecks: zhaoChecks.length, zhaoPageViewportCases: 104, zhaoCloudCalls: 0 }));
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoStage + ': ' + zhaoError.message); process.exitCode = 1; });
