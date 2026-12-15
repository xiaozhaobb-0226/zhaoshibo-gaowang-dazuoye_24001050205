// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { execFileSync: zhaoExec } = require('node:child_process');
const { DatabaseSync: zhaoDatabase } = require('node:sqlite');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const { zhaoProvisionAdmin } = require('../backend/database/zhao-admin');

async function zhaoStage06Check() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/stage-06-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString(), zhaoNotice: '真实Chrome/Edge浏览器、隔离SQLite；未配置AI，不调用真实模型，不触碰个人运行库' };
  const zhaoChecks = [], zhaoBrowsers = [], zhaoScreenshots = [], zhaoErrors = [], zhaoExternal = [], zhaoBadResponses = [];
  const zhaoCheck = (zhaoTitle, zhaoDetails = {}) => { zhaoChecks.push({ zhaoTitle, zhaoPassed: true, ...zhaoDetails }); console.log('PASS ' + zhaoTitle); };
  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoServer = zhaoCreateServer({ zhaoDb, zhaoAiOptions: { zhaoEnvironment: {} } });
  const zhaoUsername = 'zhao_stage6_' + zhaoCrypto.randomBytes(4).toString('hex');
  const zhaoPassword = 'Zhao6_' + zhaoCrypto.randomBytes(18).toString('hex');
  let zhaoBrowser, zhaoPage;
  let zhaoExpected = false;
  try {
    await zhaoProvisionAdmin(zhaoDb, zhaoUsername, zhaoPassword, zhaoUsername + '@example.invalid');
    const zhaoFiles = zhaoExec('git', ['ls-files', '-z'], { cwd: zhaoRoot, encoding: 'utf8' }).split('\0').filter(Boolean);
    const zhaoUnwanted = zhaoFiles.filter((zhaoFile) => /(^|\/)(node_modules|\.env|\.DS_Store|Thumbs\.db)(\/|$)|^backend\/storage\/|\.(log|tmp|sqlite|db|zip)$/i.test(zhaoFile));
    zhaoAssert.deepEqual(zhaoUnwanted, []); zhaoCheck('Tracked release contains no node_modules, secrets, runtime database or unrelated archive');
    const zhaoSourceFiles = [...zhaoFiles.filter((zhaoFile) => !zhaoFile.startsWith('docs/') && !zhaoFile.startsWith('assests/fonts/') && /\.(html|css|js)$/.test(zhaoFile)), 'scripts/zhao-stage06-check.js'];
    const zhaoRemoteAssets = [];
    for (const zhaoFile of zhaoSourceFiles) {
      const zhaoSource = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8');
      if (zhaoFile.endsWith('.html')) {
        for (const zhaoMatch of zhaoSource.matchAll(/<(?:script|img|link|source|iframe|video|audio)\b[^>]*\b(?:src|href|poster)\s*=\s*["']([^"']+)/gi)) if (/^(?:https?:)?\/\//i.test(zhaoMatch[1])) zhaoRemoteAssets.push(zhaoFile + ':' + zhaoMatch[1]);
        zhaoAssert.match(zhaoSource, /name="viewport"/); zhaoAssert.match(zhaoSource, /css\/zhaoshibo\.css/);
        for (const zhaoTag of ['header', 'main', 'footer']) zhaoAssert.match(zhaoSource, new RegExp('<' + zhaoTag));
      }
      if (zhaoFile.endsWith('.css') && /(?:@import\s+|url\(\s*["']?)(?:https?:)?\/\//i.test(zhaoSource)) zhaoRemoteAssets.push(zhaoFile);
      zhaoAssert.equal(zhaoSource.split(/\r?\n/)[0].includes('24001050205'), true, 'author header ' + zhaoFile);
    }
    zhaoAssert.deepEqual(zhaoRemoteAssets, []); zhaoCheck('Runtime HTML/CSS has no CDN, every owned source has author header and pages share viewport/CSS/semantics');
    const zhaoRestore = new zhaoDatabase(':memory:');
    try {
      zhaoRestore.exec(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/database/zhao-export.sql'), 'utf8'));
      const zhaoCounts = {};
      for (const zhaoTable of ['categories', 'users', 'venues', 'events', 'live_posts', 'favorites', 'sessions', 'config']) { zhaoCounts[zhaoTable] = zhaoRestore.prepare('SELECT COUNT(*) AS zhaoTotal FROM zhao_' + zhaoTable).get().zhaoTotal; zhaoAssert.equal(zhaoCounts[zhaoTable] > 0, true); }
      zhaoAssert.deepEqual(zhaoRestore.prepare('PRAGMA foreign_key_check').all(), []); zhaoAssert.equal(zhaoRestore.prepare('PRAGMA integrity_check').get().integrity_check, 'ok'); zhaoCheck('Exported SQL restores eight populated tables with valid foreign keys and integrity', { zhaoCounts });
    } finally { zhaoRestore.close(); }
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    const zhaoBrowserPaths = [
      ['chrome', process.env.ZHAO_CHROME_PATH || zhaoPath.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')],
      ['edge', process.env.ZHAO_EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
    ];
    const zhaoPages = [['index.html', '#zhao-show-track .zhao-card', zhaoDb.prepare("SELECT COUNT(*) AS zhaoCount FROM zhao_events WHERE zhao_kind = 'event'").get().zhaoCount], ['venues.html', '.zhao-place-card', 4], ['vip.html', '.zhao-vip-product', 4], ['live.html', '.zhao-live-post', 4], ['profile.html', '.zhao-profile-recommendation', 4], ['list.html', '.zhao-catalog-card', 6], ['detail.html?id=anpu', '#zhao-detail-favorite', 1], ['login.html', '#zhao-auth-form', 1], ['register.html', '#zhao-auth-form', 1], ['search.html', '.zhao-catalog-card', 6], ['about.html', '.zhao-page-map a', 12], ['assistant.html', '.zhao-ai-suggestion', 4], ['admin/index.html', '#zhao-admin-chart svg', 1], ['admin/events.html', '#zhao-admin-table-body tr', 5], ['admin/categories.html', '#zhao-admin-table-body tr', 5], ['admin/users.html', '#zhao-admin-table-body tr', 5], ['admin/venues.html', '#zhao-admin-table-body tr', 5]];
    for (const [zhaoName, zhaoExecutable] of zhaoBrowserPaths) {
      zhaoAssert.equal(zhaoFs.existsSync(zhaoExecutable), true, zhaoName + ' executable missing');
      zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      zhaoBrowsers.push({ zhaoName, zhaoVersion: zhaoBrowser.version(), zhaoEngine: 'Chromium', zhaoRealInstalledBinary: true });
      const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      zhaoPage = await zhaoContext.newPage();
      zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push({ zhaoBrowser: zhaoName, zhaoMessage: zhaoError.message }));
      zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase)) zhaoExternal.push(zhaoRequest.url()); });
      zhaoPage.on('response', (zhaoResponse) => { if (!zhaoExpected && zhaoResponse.status() >= 400) zhaoBadResponses.push({ zhaoBrowser: zhaoName, zhaoPath: zhaoResponse.url().replace(zhaoBase, ''), zhaoStatus: zhaoResponse.status() }); });
      const zhaoGoto = (zhaoPath) => zhaoPage.goto(zhaoBase + '/' + zhaoPath, { waitUntil: 'networkidle' });
      const zhaoScreen = async (zhaoSuffix, zhaoFull = false) => { const zhaoFile = zhaoName + '-' + zhaoSuffix + '.png'; await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoFile), fullPage: zhaoFull }); zhaoScreenshots.push(zhaoFile); };
      await zhaoGoto('admin/events.html'); await zhaoPage.waitForURL('**/login.html?*'); zhaoAssert.equal(new URL(zhaoPage.url()).searchParams.get('return'), 'admin/events.html'); zhaoCheck(zhaoName + ' anonymous admin redirects to login');
      const zhaoLoginResponse = await fetch(zhaoBase + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoUsername, zhaoPassword }) });
      const zhaoLogin = await zhaoLoginResponse.json(); zhaoAssert.equal(zhaoLoginResponse.status, 200);
      await zhaoPage.evaluate((zhaoSession) => sessionStorage.setItem('zhao-session', JSON.stringify(zhaoSession)), { zhaoToken: zhaoLogin.data.zhaoToken, zhaoExpiresAt: zhaoLogin.data.zhaoExpiresAt });
      for (const [zhaoPath, zhaoSelector, zhaoCount] of zhaoPages) {
        await zhaoGoto(zhaoPath); zhaoAssert.equal(await zhaoPage.locator(zhaoSelector).count(), zhaoCount, zhaoName + ' ' + zhaoPath);
        for (const zhaoWidth of [320, 390, 768, 1280]) {
          await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 });
          zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth), zhaoWidth, zhaoName + ' ' + zhaoPath + ' viewport ' + zhaoWidth);
          zhaoCheck(zhaoName + ' ' + zhaoPath + ' ' + zhaoWidth + 'px');
        }
        const zhaoImages = await zhaoPage.locator('img').evaluateAll(async (zhaoNodes) => {
          await Promise.all(zhaoNodes.map((zhaoImage) => { zhaoImage.loading = 'eager'; return zhaoImage.decode().catch(() => {}); }));
          return zhaoNodes.filter((zhaoImage) => !zhaoImage.complete || zhaoImage.naturalWidth === 0).map((zhaoImage) => zhaoImage.getAttribute('src'));
        });
        zhaoAssert.deepEqual(zhaoImages, [], 'broken images ' + zhaoPath);
        if (['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'detail.html?id=anpu', 'assistant.html', 'admin/index.html'].includes(zhaoPath)) {
          await zhaoPage.setViewportSize({ width: zhaoPath.startsWith('admin/') ? 1280 : 390, height: zhaoPath.startsWith('admin/') ? 1000 : 844 });
          await zhaoScreen(zhaoPath.replace('admin/', 'admin-').split('.')[0]);
        }
      }
      await zhaoGoto('detail.html?id=anpu'); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-content').innerText(), /潮水箴言/); zhaoAssert.equal(await zhaoPage.locator('#zhao-detail-content .zhao-surface').count() >= 3, true); zhaoCheck(zhaoName + ' detail loads URL id with richer content than cards');
      await zhaoGoto('detail.html'); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-status').innerText(), /缺少/); zhaoCheck(zhaoName + ' detail missing id state');
      zhaoExpected = true; await zhaoGoto('detail.html?id=zhao-not-found'); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-status').innerText(), /不存在/); zhaoExpected = false; zhaoCheck(zhaoName + ' detail unknown id 404 state');
      await zhaoGoto('admin/index.html');
      const zhaoExpectedData = zhaoDb.prepare('SELECT COUNT(*) AS zhaoTotal FROM zhao_events').get().zhaoTotal;
      zhaoAssert.equal(Number(await zhaoPage.locator('.zhao-admin-stat-card strong').first().innerText()), zhaoExpectedData);
      zhaoAssert.equal(await zhaoPage.locator('.zhao-chart-bar').evaluateAll((zhaoBars) => zhaoBars.reduce((zhaoSum, zhaoBar) => zhaoSum + Number(zhaoBar.dataset.zhaoCount), 0)), zhaoExpectedData); zhaoCheck(zhaoName + ' chart sums match live SQLite event count');
      await zhaoGoto('search.html?page=1.5'); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-results').getAttribute('aria-busy') === 'false');
      zhaoAssert.equal(await zhaoPage.locator('.zhao-catalog-card').count(), 6, 'URL page decimal must not break search'); await zhaoPage.setViewportSize({ width: 390, height: 844 }); await zhaoScreen('after-pagination'); zhaoCheck(zhaoName + ' fractional URL page sanitized before API');
      await zhaoGoto('login.html');
      await zhaoPage.evaluate((zhaoToken) => { localStorage.setItem('zhao-session', JSON.stringify({ zhaoToken })); sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: 17 })); }, zhaoLogin.data.zhaoToken);
      zhaoAssert.equal(await zhaoPage.evaluate(() => zhaoUI.zhaoSession()?.zhaoToken === JSON.parse(localStorage.getItem('zhao-session')).zhaoToken), true, 'malformed tab session must not shadow a valid remembered session'); zhaoCheck(zhaoName + ' malformed tab storage does not hide valid remembered session');
      await zhaoPage.evaluate(() => zhaoUI.zhaoClearSession());
      await zhaoGoto('list.html'); await zhaoPage.evaluate(() => localStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: 'a'.repeat(64) })));
      zhaoExpected = true; await zhaoGoto('admin/index.html'); await zhaoPage.waitForURL('**/login.html?*'); zhaoExpected = false; zhaoCheck(zhaoName + ' forged local token cannot enter admin');
      await zhaoContext.close(); await zhaoBrowser.close(); zhaoBrowser = null;
    }
    zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoExternal, []); zhaoAssert.deepEqual(zhaoBadResponses, []);
    const zhaoReport = { zhaoMeta, zhaoBrowsers, zhaoChecks, zhaoErrors, zhaoExternal, zhaoBadResponses, zhaoScreenshots };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-compatibility.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    const zhaoDebug = zhaoPath.join(zhaoDirectory, 'zhao-debug.png'); if (zhaoFs.existsSync(zhaoDebug)) zhaoFs.unlinkSync(zhaoDebug);
    console.log('PASS ' + zhaoChecks.length + ' compatibility/self-audit checks in actual Chrome and Edge; ' + zhaoScreenshots.length + ' screenshots');
  } catch (zhaoError) {
    if (zhaoPage && !zhaoPage.isClosed()) await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-debug.png') }).catch(() => {});
    console.error(zhaoError); console.error({ zhaoErrors, zhaoBadResponses }); process.exitCode = 1;
  } finally { if (zhaoBrowser) await zhaoBrowser.close(); await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
}

zhaoStage06Check().catch((zhaoError) => { console.error(zhaoError); process.exitCode = 1; });
