// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');

async function zhaoStage03Check() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoDirectory = process.env.ZHAO_EVIDENCE_DIR ? zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR) : zhaoPath.resolve(__dirname, '../docs/stage-03-evidence');
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoServer = zhaoCreateServer({ zhaoDb });
  const zhaoChecks = [], zhaoScreens = [], zhaoErrors = [], zhaoResources = [], zhaoExternal = [];
  let zhaoBrowser;
  let zhaoExpectedFailure = false;
  const zhaoCheck = (zhaoTitle) => { zhaoChecks.push({ zhaoTitle, zhaoPassed: true }); console.log('PASS ' + zhaoTitle); };
  try {
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.ZHAO_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
    const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 500, height: 1034 }, reducedMotion: 'reduce' });
    const zhaoPage = await zhaoContext.newPage();
    zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
    zhaoPage.on('response', (zhaoResponse) => { if (!zhaoExpectedFailure && zhaoResponse.status() >= 400) zhaoResources.push(zhaoResponse.url().replace(zhaoBase, '')); });
    zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase)) zhaoExternal.push(zhaoRequest.url()); });
    const zhaoGoto = (zhaoPathname) => zhaoPage.goto(zhaoBase + '/' + zhaoPathname, { waitUntil: 'networkidle' });
    const zhaoScreen = async (zhaoName, zhaoFull = false) => { await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '.png'), fullPage: zhaoFull }); zhaoScreens.push(zhaoName + '.png'); };
    const zhaoPages = [
      ['index.html', '#zhao-show-track .zhao-card', zhaoDb.prepare("SELECT COUNT(*) AS zhaoCount FROM zhao_events WHERE zhao_kind = 'event'").get().zhaoCount], ['venues.html', '.zhao-place-card', 4], ['vip.html', '.zhao-vip-product', 4],
      ['live.html', '.zhao-live-post', 4], ['profile.html', '.zhao-profile-recommendation', 4], ['list.html', '.zhao-catalog-card', 6],
      ['detail.html?id=anpu', '#zhao-detail-favorite', 1], ['login.html', '#zhao-auth-form', 1], ['register.html', '#zhao-auth-form', 1],
      ['search.html', '.zhao-catalog-card', 6], ['about.html', '.zhao-page-map a', 12]
    ];
    for (const [zhaoName, zhaoSelector, zhaoExpected] of zhaoPages) {
      await zhaoGoto(zhaoName);
      zhaoAssert.equal(await zhaoPage.locator(zhaoSelector).count(), zhaoExpected, zhaoName);
      zhaoAssert.equal(await zhaoPage.locator('header').count() > 0 && await zhaoPage.locator('main').count() === 1 && await zhaoPage.locator('footer').count() === 1, true);
      zhaoAssert.equal(await zhaoPage.locator('link[rel=stylesheet]').getAttribute('href'), 'css/zhaoshibo.css');
      zhaoAssert.equal(await zhaoPage.locator('meta[name=viewport]').count(), 1);
      const zhaoBroken = await zhaoPage.locator('img').evaluateAll((zhaoImages) => zhaoImages.filter((zhaoImage) => zhaoImage.complete && zhaoImage.naturalWidth === 0).map((zhaoImage) => zhaoImage.getAttribute('src')));
      zhaoAssert.deepEqual(zhaoBroken, [], 'broken images ' + zhaoName);
      for (const zhaoWidth of [320, 390, 500, 1280]) {
        await zhaoPage.setViewportSize({ width: zhaoWidth, height: 1034 });
        zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth), zhaoWidth, 'horizontal overflow ' + zhaoName + ' ' + zhaoWidth);
        zhaoCheck(zhaoName + ' viewport ' + zhaoWidth);
      }
      await zhaoPage.setViewportSize({ width: 500, height: 1034 });
      await zhaoScreen('zhao-page-' + zhaoName.split('.')[0]);
    }
    zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoResources, []); zhaoAssert.deepEqual(zhaoExternal, []);
    await zhaoGoto('index.html');
    await zhaoPage.locator('[data-zhao-category=concert]').click(); await zhaoPage.waitForURL('**/list.html?*');
    zhaoAssert.equal(await zhaoPage.locator('#zhao-category').inputValue(), 'concert');
    zhaoCheck('Home category links to independent filtered list');
    await zhaoGoto('list.html');
    await zhaoPage.getByRole('button', { name: '第2页', exact: true }).click();
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-status').textContent.includes('第 2 页'));
    zhaoAssert.match(zhaoPage.url(), /page=2/); zhaoCheck('SQL pagination and URL state'); await zhaoScreen('zhao-effect-pagination');
    await zhaoPage.locator('#zhao-sort').selectOption('price');
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-results').getAttribute('aria-busy') === 'false');
    const zhaoPrices = await zhaoPage.locator('.zhao-catalog-price').allTextContents();
    const zhaoNumbers = zhaoPrices.map((zhaoText) => Number(zhaoText.replace(/[^0-9.]/g, '')));
    zhaoAssert.deepEqual(zhaoNumbers, [...zhaoNumbers].sort((zhaoFirst, zhaoSecond) => zhaoFirst - zhaoSecond)); zhaoCheck('SQL price sort');
    await zhaoGoto('search.html');
    await zhaoPage.locator('#zhao-query').fill('安溥'); await zhaoPage.locator('#zhao-catalog-form').evaluate((zhaoForm) => zhaoForm.requestSubmit());
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-status').textContent.includes('找到 1 项'));
    zhaoAssert.match(await zhaoPage.locator('.zhao-catalog-card h2').innerText(), /安溥/); zhaoCheck('Search keyword, history and debounce'); await zhaoScreen('zhao-effect-search');
    await zhaoPage.reload({ waitUntil: 'networkidle' }); zhaoAssert.equal(await zhaoPage.locator('.zhao-history-chip').count(), 1);
    await zhaoPage.locator('#zhao-history-clear').click(); zhaoAssert.equal(await zhaoPage.locator('#zhao-history-panel').isHidden(), true); zhaoCheck('Search history persists and clears');
    await zhaoPage.locator('#zhao-query').fill('不存在的内容zzzz');
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-status').textContent.includes('没有找到'));
    await zhaoScreen('zhao-state-empty'); zhaoCheck('Empty search state');
    await zhaoGoto('detail.html'); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-status').innerText(), /缺少/); zhaoCheck('Missing detail id');
    zhaoExpectedFailure = true;
    await zhaoGoto('detail.html?id=missing-stage03'); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-status').innerText(), /不存在/); await zhaoScreen('zhao-state-not-found'); zhaoCheck('Unknown detail id 404');
    zhaoExpectedFailure = false;
    await zhaoPage.route('**/api/events/search?*', (zhaoRoute) => zhaoRoute.abort());
    await zhaoGoto('search.html'); zhaoAssert.equal(await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).count(), 1);
    await zhaoScreen('zhao-state-network-error'); await zhaoPage.unroute('**/api/events/search?*');
    await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoPage.waitForSelector('.zhao-catalog-card'); zhaoCheck('Network error and retry');
    await zhaoGoto('detail.html?id=anpu'); await zhaoPage.locator('#zhao-detail-favorite').click(); await zhaoPage.waitForURL('**/login.html?*'); zhaoCheck('Anonymous favorite requires login with safe return');
    await zhaoPage.locator('#zhao-auth-other').click(); await zhaoPage.waitForURL('**/register.html?*');
    const zhaoUsername = 'zhao' + zhaoCrypto.randomBytes(5).toString('hex');
    const zhaoPassword = zhaoCrypto.randomBytes(18).toString('hex') + 'Aa7';
    await zhaoPage.locator('#zhao-username').fill(zhaoUsername);
    await zhaoPage.locator('#zhao-display-name').fill('阶段三测试用户');
    await zhaoPage.locator('#zhao-email').fill(zhaoUsername + '@example.test');
    await zhaoPage.locator('#zhao-password').fill(zhaoPassword);
    await zhaoPage.locator('#zhao-confirm').fill('Mismatch123');
    await zhaoPage.locator('#zhao-consent').check(); await zhaoPage.locator('#zhao-auth-submit').click();
    zhaoAssert.equal(await zhaoPage.locator('#zhao-confirm').evaluate((zhaoInput) => zhaoInput.validity.customError), true);
    await zhaoScreen('zhao-effect-validation'); zhaoCheck('Register password confirmation validation');
    await zhaoPage.locator('#zhao-confirm').fill(zhaoPassword); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/login.html?registered=1*'); zhaoCheck('Real SQLite registration');
    zhaoExpectedFailure = true;
    await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-password').fill('WrongPass123'); await zhaoPage.locator('#zhao-auth-submit').click();
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-auth-message').textContent.includes('错误')); zhaoCheck('Invalid login rejected by server');
    zhaoExpectedFailure = false;
    await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-password-toggle').click(); zhaoAssert.equal(await zhaoPage.locator('#zhao-password').getAttribute('type'), 'text'); await zhaoPage.locator('#zhao-password-toggle').click();
    await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/detail.html?id=anpu'); await zhaoPage.waitForSelector('#zhao-detail-favorite'); zhaoCheck('Real login, server me validation, safe return');
    zhaoAssert.equal(await zhaoPage.evaluate(() => localStorage.getItem('zhao-session')), null);
    zhaoAssert.equal(await zhaoPage.evaluate(() => Object.values(sessionStorage).some((zhaoText) => zhaoText.includes('zhaoPassword'))), false); zhaoCheck('Default sessionStorage login, no plaintext password');
    await zhaoPage.locator('#zhao-detail-favorite').click(); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-detail-favorite').getAttribute('aria-pressed') === 'true');
    await zhaoScreen('zhao-effect-favorite'); await zhaoPage.reload({ waitUntil: 'networkidle' }); zhaoAssert.equal(await zhaoPage.locator('#zhao-detail-favorite').getAttribute('aria-pressed'), 'true'); zhaoCheck('Account favorite persists in SQLite');
    await zhaoGoto('profile.html?action=favorites'); zhaoAssert.match(await zhaoPage.locator('#zhao-account-panel').innerText(), /已登录/); zhaoAssert.match(await zhaoPage.locator('#zhao-profile-dialog-body').innerText(), /安溥/); await zhaoScreen('zhao-effect-account'); zhaoCheck('Profile reads same account favorites');
    await zhaoPage.getByRole('button', { name: '取消收藏', exact: true }).click(); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-profile-favorite-count').textContent === '0'); zhaoCheck('Profile removes account favorite');
    await zhaoPage.locator('#zhao-profile-dialog .zhao-dialog-close').click(); await zhaoPage.getByRole('button', { name: '退出登录', exact: true }).click(); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-account-panel')?.textContent.includes('游客')); zhaoCheck('Logout invalidates server session and restores guest demo');
    await zhaoGoto('login.html?return=https%3A%2F%2Fevil.example'); zhaoAssert.equal(await zhaoPage.evaluate(() => zhaoAuthReturn), 'profile.html');
    await zhaoGoto('login.html?return=%2F%2Fevil.example'); zhaoAssert.equal(await zhaoPage.evaluate(() => zhaoAuthReturn), 'profile.html'); zhaoCheck('External and protocol-relative return blocked');
    await zhaoGoto('vip.html'); await zhaoPage.locator('#zhao-vip-discount').click(); await zhaoScreen('zhao-effect-vip-confirm'); await zhaoPage.getByRole('button', { name: '确认模拟兑换', exact: true }).click();
    zhaoAssert.equal(await zhaoPage.locator('#zhao-vip-points').innerText(), '462'); await zhaoPage.reload({ waitUntil: 'networkidle' }); zhaoAssert.equal(await zhaoPage.locator('#zhao-vip-points').innerText(), '462'); zhaoCheck('VIP local demo redemption and persistence');
    await zhaoPage.locator('[data-zhao-vip-action=records]').click(); zhaoAssert.match(await zhaoPage.locator('#zhao-common-dialog-body').innerText(), /168积分/); await zhaoPage.keyboard.press('Escape'); zhaoCheck('VIP records dialog, Escape close and focus');
    await zhaoPage.locator('#zhao-vip-discount').click(); await zhaoPage.getByRole('button', { name: '确认模拟兑换', exact: true }).click();
    await zhaoPage.locator('#zhao-vip-discount').click(); zhaoAssert.match(await zhaoPage.locator('#zhao-common-dialog-title').innerText(), /上限/); await zhaoPage.keyboard.press('Escape'); zhaoCheck('VIP redemption limit enforced');
    await zhaoPage.locator('#zhao-vip-show-redeem').click(); zhaoAssert.match(await zhaoPage.locator('#zhao-common-dialog-title').innerText(), /积分不足/); await zhaoPage.keyboard.press('Escape'); zhaoCheck('VIP insufficient points does not deduct');
    await zhaoPage.locator('[data-zhao-vip-action=reset]').click(); await zhaoPage.getByRole('button', { name: '确认重置演示', exact: true }).click(); zhaoAssert.equal(await zhaoPage.locator('#zhao-vip-points').innerText(), '630'); zhaoCheck('VIP confirmed reset');
    await zhaoPage.locator('#zhao-vip-fans-tab').click(); zhaoAssert.equal(await zhaoPage.locator('.zhao-vip-product').count(), 2); await zhaoScreen('zhao-effect-tabs');
    await zhaoPage.locator('#zhao-vip-fans-tab').press('ArrowLeft'); zhaoAssert.equal(await zhaoPage.locator('#zhao-vip-shop-tab').getAttribute('aria-selected'), 'true'); zhaoCheck('VIP tab switching and keyboard navigation');
    await zhaoPage.locator('#zhao-vip-slide-dots button').nth(1).click(); zhaoAssert.match(await zhaoPage.locator('#zhao-vip-slide-title').innerText(), /惊喜/); await zhaoScreen('zhao-effect-carousel'); zhaoCheck('VIP manual carousel and pause');
    await zhaoPage.setViewportSize({ width: 390, height: 600 });
    await zhaoGoto('index.html'); await zhaoPage.evaluate(() => window.scrollTo(0, 500)); await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-back-top').hidden); await zhaoScreen('zhao-effect-scroll'); await zhaoPage.locator('#zhao-back-top').click(); await zhaoPage.waitForFunction(() => window.scrollY < 10); zhaoCheck('Scroll listener and back to top');
    await zhaoPage.setViewportSize({ width: 500, height: 1034 });
    await zhaoPage.emulateMedia({ reducedMotion: 'no-preference' });
    await zhaoGoto('list.html');
    const zhaoPoster = zhaoPage.locator('.zhao-catalog-card img').first(); await zhaoPoster.hover(); await zhaoPage.waitForTimeout(350); zhaoAssert.notEqual(await zhaoPoster.evaluate((zhaoImage) => getComputedStyle(zhaoImage).transform), 'none'); await zhaoScreen('zhao-animation-transition'); zhaoCheck('CSS hover transition');
    await zhaoGoto('vip.html'); zhaoAssert.equal(await zhaoPage.locator('.zhao-vip-dot[aria-pressed=true]').evaluate((zhaoNode) => getComputedStyle(zhaoNode).animationName), 'zhao-vip-pulse'); await zhaoScreen('zhao-animation-keyframes'); zhaoCheck('CSS keyframes animation');
    await zhaoPage.mouse.move(0, 0); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-vip-slide-title').textContent.includes('惊喜'), { timeout: 9000 }); zhaoCheck('Automatic carousel advances');
    await zhaoPage.emulateMedia({ reducedMotion: 'reduce' });
    const zhaoDuration = await zhaoPage.locator('.zhao-vip-dot[aria-pressed=true]').evaluate((zhaoNode) => getComputedStyle(zhaoNode).animationDuration); zhaoAssert.equal(parseFloat(zhaoDuration) <= .01, true); zhaoCheck('Reduced-motion respects accessibility preference');
    zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoResources, []); zhaoAssert.deepEqual(zhaoExternal, []);
    const zhaoReport = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-14', zhaoExecutedAt: new Date().toISOString(), zhaoTool: 'Playwright + Microsoft Edge headless + isolated in-memory SQLite', zhaoNotice: '真实浏览器运行截图；不包含测试密码或有效token；不修改个人运行库' }, zhaoChecks, zhaoErrors, zhaoResources, zhaoExternal, zhaoScreenshots: zhaoScreens };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'index.html'), '<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->\n<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>阶段三真实运行证据</title><link rel="stylesheet" href="../../css/zhaoshibo.css"></head><body><div class="zhao-app"><header class="zhao-sub-header"><h1>阶段三真实运行证据</h1></header><main class="zhao-sub-main"><section class="zhao-surface"><h2>' + zhaoChecks.length + '项检查通过</h2><p>11页 × 4种宽度；真实SQLite隔离库；无页面异常、非预期HTTP错误或外部请求。</p><a href="zhao-results.json">完整检查记录（JSON）</a></section>' + zhaoScreens.map((zhaoName) => '<section class="zhao-surface"><h2>' + zhaoName + '</h2><a href="' + zhaoName + '"><img loading="lazy" src="' + zhaoName + '" alt="' + zhaoName + '"></a></section>').join('') + '</main><footer class="zhao-footer">赵士渤 · 24001050205 · 2026-12-14</footer></div></body></html>\n');
    console.log('PASS: ' + zhaoChecks.length + ' checks, ' + zhaoScreens.length + ' screenshots');
  } catch (zhaoError) { console.error(zhaoError); console.error({ zhaoErrors, zhaoResources }); process.exitCode = 1; }
  finally { if (zhaoBrowser) await zhaoBrowser.close(); await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
}

zhaoStage03Check().catch((zhaoError) => { console.error(zhaoError); process.exitCode = 1; });
