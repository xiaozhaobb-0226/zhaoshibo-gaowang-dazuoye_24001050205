// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
const zhaoChecks = [];
const zhaoPrefix = 'zhao-ui-' + zhaoCrypto.randomBytes(4).toString('hex');
const zhaoCreated = [];
let zhaoToken;
const zhaoEvidence = process.env.ZHAO_EVIDENCE_DIR ? zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR) : zhaoPath.join(zhaoRoot, 'docs/java-evidence');

async function zhaoApi(zhaoMethod, zhaoUrl, zhaoBody) {
  const zhaoResponse = await fetch(zhaoBase + zhaoUrl, { method: zhaoMethod, headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
  const zhaoPayload = await zhaoResponse.json();
  zhaoAssert.equal(zhaoResponse.status, 200, zhaoMethod + ' ' + zhaoUrl + ' ' + zhaoPayload.message);
  return zhaoPayload.data;
}
function zhaoCheck(zhaoTitle) { zhaoChecks.push(zhaoTitle); console.log('PASS ' + zhaoTitle); }
function zhaoPrivateProperty(zhaoText, zhaoName) {
  const zhaoMatch = zhaoText.split(/\r?\n/).find((zhaoLine) => zhaoLine.startsWith(zhaoName + '='));
  zhaoAssert.ok(zhaoMatch, '本机缺少初始化账号配置');
  return zhaoMatch.slice(zhaoName.length + 1).replace(/\\([\\:= ])/g, '$1');
}

async function zhaoRun() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  zhaoFs.mkdirSync(zhaoEvidence, { recursive: true });
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoUsername = zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username');
  const zhaoPassword = zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password');
  const zhaoLogin = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword }); zhaoToken = zhaoLogin.zhaoToken;
  let zhaoBrowser;
  try {
    const zhaoCategory = await zhaoApi('POST', '/api/admin/categories', { zhaoId: zhaoPrefix + '-category', zhaoName: zhaoPrefix, zhaoSort: 9990 });
    zhaoCreated.push(['categories', zhaoCategory.zhaoId]);
    const zhaoEvent = await zhaoApi('POST', '/api/admin/events', { zhaoId: zhaoPrefix + '-event', zhaoTitle: '浏览器隔离测试条目', zhaoKind: 'event', zhaoCategory: zhaoCategory.zhaoId, zhaoTag: '测试条目', zhaoImage: 'zhao-art-stage.svg', zhaoPrice: 12.34, zhaoCity: '大连', zhaoVenue: '', zhaoDate: '2026-12-31', zhaoDescription: '自动化界面验证，执行后清理，不是实际活动或对外售票内容。', zhaoSourceUrl: 'https://example.org/test-only', zhaoSourceNote: '测试夹具，执行后删除', zhaoStock: 0, zhaoSaleEnabled: false });
    zhaoCreated.push(['events', zhaoEvent.zhaoId]);
    const zhaoBanner = await zhaoApi('POST', '/api/admin/banners', { zhaoId: zhaoPrefix + '-banner', zhaoTitle: '浏览器测试轮播', zhaoImage: 'zhao-art-stage.svg', zhaoEventId: zhaoEvent.zhaoId, zhaoSort: 9990, zhaoActive: true });
    zhaoCreated.push(['banners', zhaoBanner.zhaoId]);
    for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const zhaoPage = await zhaoContext.newPage();
      const zhaoErrors = [], zhaoExternal = [], zhaoResourceFailures = [];
      zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
      zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase + '/')) zhaoExternal.push(zhaoRequest.url()); });
      zhaoPage.on('response', (zhaoResponse) => { if (zhaoResponse.status() >= 400 && !zhaoResponse.url().includes('/api/events/zhao-missing')) zhaoResourceFailures.push(zhaoResponse.url().replace(zhaoBase, '')); });
      await zhaoPage.goto(zhaoBase + '/login.html?return=admin%2Findex.html');
      await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-password').fill(zhaoPassword);
      await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/admin/index.html');
      await zhaoPage.locator('#zhao-admin-chart svg').waitFor(); zhaoCheck(zhaoName + ' 表单登录、JWT持久化及真实统计图');
      await zhaoPage.reload(); await zhaoPage.locator('#zhao-admin-chart svg').waitFor(); zhaoCheck(zhaoName + ' 刷新保持管理员登录');
      for (const zhaoWidth of [360, 390, 768, 1440]) {
        await zhaoPage.setViewportSize({ width: zhaoWidth, height: 900 });
        for (const zhaoPath of ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'list.html', 'search.html', 'detail.html?id=' + zhaoEvent.zhaoId, 'orders.html', 'assistant.html', 'about.html', 'admin/index.html', 'admin/events.html', 'admin/categories.html', 'admin/users.html', 'admin/venues.html', 'admin/commerce.html']) {
          await zhaoPage.goto(zhaoBase + '/' + zhaoPath); await zhaoPage.waitForTimeout(200);
          await zhaoPage.evaluate(async () => { await document.fonts.ready; });
          zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, zhaoName + ' ' + zhaoWidth + ' ' + zhaoPath + ' 横向溢出');
          zhaoCheck(zhaoName + ' ' + zhaoWidth + 'px ' + zhaoPath.split('?')[0]);
        }
      }
      await zhaoPage.setViewportSize({ width: 390, height: 844 });
      await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('.zhao-web-banners').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('.zhao-categories .zhao-category').count(), 10);
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoEvidence, 'zhao-' + zhaoName.toLowerCase() + '-home.png'), fullPage: true }); zhaoCheck(zhaoName + ' 首页轮播来自MySQL，十项分类仍为单页');
      await zhaoPage.goto(zhaoBase + '/detail.html?id=' + zhaoEvent.zhaoId); await zhaoPage.locator('#zhao-reserve').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('#zhao-reserve').isDisabled(), true); zhaoCheck(zhaoName + ' 未开放预约不伪造库存');
      await zhaoPage.locator('#zhao-detail-favorite').waitFor();
      await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-detail-favorite').disabled);
      if (!(await zhaoPage.locator('#zhao-detail-favorite').innerText()).includes('已想看')) await zhaoPage.locator('#zhao-detail-favorite').click();
      await zhaoPage.waitForFunction(() => document.querySelector('#zhao-detail-favorite').textContent.includes('已想看'));
      await zhaoPage.goto(zhaoBase + '/profile.html'); await zhaoPage.locator('.zhao-profile-service-grid').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('.zhao-profile-service-grid > a').count(), 4); zhaoCheck(zhaoName + ' 真实账号收藏、四项个人服务单页');
      await zhaoPage.goto(zhaoBase + '/admin/categories.html'); await zhaoPage.locator('#zhao-admin-add').waitFor();
      await zhaoPage.locator('#zhao-admin-add').click(); await zhaoPage.locator('#zhao-field-zhaoName').fill(zhaoPrefix + '-界面新增'); await zhaoPage.locator('#zhao-admin-save').click();
      await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-admin-editor').open);
      await zhaoPage.locator('#zhao-admin-keyword').fill(zhaoPrefix + '-界面新增'); await zhaoPage.locator('#zhao-admin-search').evaluate((zhaoForm) => zhaoForm.requestSubmit());
      const zhaoRow = zhaoPage.locator('#zhao-admin-table-body tr').filter({ hasText: zhaoPrefix + '-界面新增' }); await zhaoRow.waitFor();
      const zhaoUiId = await zhaoRow.getAttribute('data-zhao-id'); zhaoCreated.push(['categories', zhaoUiId]);
      await zhaoRow.getByRole('button', { name: /编辑/ }).click(); await zhaoPage.locator('#zhao-field-zhaoName').fill(zhaoPrefix + '-界面修改'); await zhaoPage.locator('#zhao-admin-save').click();
      await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-admin-editor').open);
      await zhaoPage.locator('#zhao-admin-keyword').fill(zhaoPrefix + '-界面修改'); await zhaoPage.locator('#zhao-admin-search').evaluate((zhaoForm) => zhaoForm.requestSubmit());
      const zhaoChanged = zhaoPage.locator('#zhao-admin-table-body tr').filter({ hasText: zhaoPrefix + '-界面修改' }); await zhaoChanged.waitFor();
      await zhaoChanged.getByRole('button', { name: /删除/ }).click(); await zhaoPage.locator('#zhao-admin-delete-confirm').click(); await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-common-dialog').open);
      zhaoCreated.splice(zhaoCreated.findIndex((zhaoEntry) => zhaoEntry[1] === zhaoUiId), 1); zhaoCheck(zhaoName + ' 原生后台分类新增、搜索、编辑、删除');
      await zhaoPage.goto(zhaoBase + '/admin/events.html'); await zhaoPage.locator('#zhao-admin-add').click(); await zhaoPage.locator('#zhao-file-upload').waitFor();
      zhaoAssert.equal(await zhaoPage.locator('#zhao-field-zhaoSourceUrl').count(), 1); zhaoAssert.equal(await zhaoPage.locator('#zhao-field-zhaoSaleEnabled').isChecked(), false); zhaoCheck(zhaoName + ' 演出表单包含来源、实际名额与本地上传');
      await zhaoPage.goto(zhaoBase + '/admin/commerce.html'); await zhaoPage.locator('#zhao-commerce-add').click();
      await zhaoPage.locator('#zhao-banner-zhaoTitle').fill(zhaoPrefix + '-' + zhaoName + '-界面轮播'); await zhaoPage.locator('#zhao-banner-zhaoImage').selectOption('zhao-art-stage.svg'); await zhaoPage.locator('#zhao-banner-zhaoEventId').selectOption(zhaoEvent.zhaoId);
      await zhaoPage.getByRole('button', { name: '保存轮播图' }).click(); await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-common-dialog').open);
      const zhaoUiBanner = await zhaoApi('GET', '/api/admin/banners?kw=' + zhaoPrefix + '-' + zhaoName + '-界面轮播');
      for (const zhaoBanner of zhaoUiBanner.zhaoList) zhaoCreated.push(['banners', zhaoBanner.zhaoId]);
      zhaoAssert.equal(zhaoUiBanner.zhaoTotal, 1); zhaoCheck(zhaoName + ' 轮播管理表单实际保存');
      await zhaoPage.goto(zhaoBase + '/assistant.html'); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-ai-mode-title').textContent.includes('服务端已配置'));
      zhaoCheck(zhaoName + ' Java AI状态兼容原助手，无云端请求');
      await zhaoPage.goto(zhaoBase + '/swagger-ui.html'); await zhaoPage.locator('.swagger-ui .info').waitFor();
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoEvidence, 'zhao-' + zhaoName.toLowerCase() + '-swagger.png'), fullPage: false }); zhaoCheck(zhaoName + ' Swagger使用本地资源');
      zhaoAssert.deepEqual(zhaoErrors, [], '无脚本异常'); zhaoAssert.deepEqual(zhaoExternal, [], '无外链资源请求'); zhaoAssert.deepEqual(zhaoResourceFailures, [], '无失败资源请求');
      zhaoCheck(zhaoName + ' 无脚本异常、无失败资源、无CDN');
      await zhaoBrowser.close(); zhaoBrowser = null;
    }
  } finally {
    if (zhaoBrowser) await zhaoBrowser.close();
    for (const [zhaoEntity, zhaoId] of zhaoCreated.reverse()) {
      try { await zhaoApi('DELETE', '/api/admin/' + zhaoEntity + '/' + encodeURIComponent(zhaoId)); }
      catch (zhaoError) { console.error('测试记录清理失败：' + zhaoEntity + '/' + zhaoId); process.exitCode = 1; }
    }
    if (zhaoToken) await zhaoApi('POST', '/api/auth/logout');
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoEvidence, 'zhao-browser-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoChecks, zhaoCloudCalls: 0, zhaoFixtureCleanup: true }, null, 2));
  console.log('Java browser checks: ' + zhaoChecks.length);
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
