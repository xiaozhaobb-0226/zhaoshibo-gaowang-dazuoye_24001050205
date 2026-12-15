// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoOs = require('node:os');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { DatabaseSync: zhaoDatabase } = require('node:sqlite');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const { zhaoExportDatabase } = require('../backend/database/zhao-export');
const { zhaoHome } = require('../backend/zhao-repository');

async function zhaoContentCheck() {
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoDirectory = process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/content-evidence');
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoChecks = [], zhaoScreenshots = [], zhaoErrors = [], zhaoExternal = [];
  const zhaoCheck = (zhaoTitle) => { zhaoChecks.push({ zhaoTitle, zhaoPassed: true }); console.log('PASS ' + zhaoTitle); };
  const zhaoTemporary = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-content-upgrade-'));
  const zhaoFilename = zhaoPath.join(zhaoTemporary, 'zhao-upgrade.sqlite');
  let zhaoLegacy = new zhaoDatabase(zhaoFilename);
  try {
    zhaoLegacy.exec(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/database/zhao-schema.sql'), 'utf8'));
    zhaoLegacy.exec(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/database/zhao-seed.sql'), 'utf8'));
    zhaoLegacy.prepare('UPDATE zhao_events SET zhao_title = ?, zhao_price_cents = ? WHERE zhao_id = ?').run('用户修改的标题应保留', 12300, 'anpu');
    zhaoLegacy.prepare('INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES (?, ?, ?)').run('zhao-existing-comedy', '喜剧脱口秀', 20);
  } finally { zhaoLegacy.close(); }
  zhaoLegacy = zhaoOpenDatabase(zhaoFilename);
  try {
    zhaoAssert.equal(zhaoLegacy.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_events').get().zhaoCount, 26);
    zhaoAssert.equal(zhaoLegacy.prepare("SELECT zhao_title FROM zhao_events WHERE zhao_id = 'anpu'").get().zhao_title, '用户修改的标题应保留');
    zhaoAssert.equal(zhaoLegacy.prepare("SELECT zhao_price_cents FROM zhao_events WHERE zhao_id = 'anpu'").get().zhao_price_cents, 12300);
    zhaoAssert.equal(zhaoLegacy.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_users').get().zhaoCount, 6);
    zhaoAssert.equal(zhaoLegacy.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_favorites').get().zhaoCount, 1);
    zhaoAssert.equal(zhaoLegacy.prepare("SELECT zhao_category_id FROM zhao_events WHERE zhao_id = 'zhao-friday-open-mic'").get().zhao_category_id, 'zhao-existing-comedy');
    zhaoAssert.equal(zhaoHome(zhaoLegacy).zhaoCategoryIds['喜剧脱口秀'], 'zhao-existing-comedy');
    zhaoAssert.deepEqual(zhaoLegacy.prepare('PRAGMA foreign_key_check').all(), []);
    zhaoCheck('Legacy 16-record database upgrades additively and preserves edits, accounts, favorites and an existing same-name category');
  } finally { zhaoLegacy.close(); }
  zhaoLegacy = zhaoOpenDatabase(zhaoFilename);
  try {
    zhaoAssert.equal(zhaoLegacy.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_events').get().zhaoCount, 26);
    zhaoLegacy.prepare("DELETE FROM zhao_events WHERE zhao_id = 'zhao-seabreeze-park'").run();
  } finally { zhaoLegacy.close(); }
  zhaoLegacy = zhaoOpenDatabase(zhaoFilename);
  try { zhaoAssert.equal(zhaoLegacy.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_events').get().zhaoCount, 25); zhaoCheck('Upgrade is applied once; administrator deletion is not undone on restart'); }
  finally { zhaoLegacy.close(); }

  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoRestore = new zhaoDatabase(':memory:');
  try {
    zhaoRestore.exec(zhaoExportDatabase(zhaoDb));
    zhaoAssert.equal(zhaoRestore.prepare('SELECT COUNT(*) AS zhaoCount FROM zhao_events').get().zhaoCount, 26);
    zhaoAssert.equal(zhaoRestore.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    zhaoAssert.deepEqual(zhaoRestore.prepare('PRAGMA foreign_key_check').all(), []);
    zhaoCheck('Current demo SQL export restores 26 records and valid relations');
  } finally { zhaoRestore.close(); }
  const zhaoServer = zhaoCreateServer({ zhaoDb, zhaoAiOptions: { zhaoEnvironment: {} } });
  await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
  const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  try {
    const zhaoCategories = zhaoDb.prepare('SELECT zhao_id FROM zhao_categories').all();
    zhaoAssert.equal(zhaoCategories.length, 11);
    for (const zhaoCategory of zhaoCategories) {
      const zhaoResult = await (await fetch(zhaoBase + '/api/events?kind=all&category=' + encodeURIComponent(zhaoCategory.zhao_id))).json();
      zhaoAssert.equal(zhaoResult.code, 0); zhaoAssert.equal(zhaoResult.data.zhaoTotal > 0, true);
      zhaoCheck('Category has queryable database content: ' + zhaoCategory.zhao_id);
    }
    for (const [zhaoName, zhaoExecutable] of [['chrome', process.env.ZHAO_CHROME_PATH || zhaoPath.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe')], ['edge', process.env.ZHAO_EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      try {
        const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
        zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase)) zhaoExternal.push(zhaoRequest.url()); });
        const zhaoGoto = (zhaoPathname) => zhaoPage.goto(zhaoBase + '/' + zhaoPathname, { waitUntil: 'networkidle' });
        const zhaoScreen = async (zhaoSuffix, zhaoLocator) => { const zhaoFile = zhaoName + '-' + zhaoSuffix + '.png'; await (zhaoLocator || zhaoPage).screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoFile) }); zhaoScreenshots.push(zhaoFile); };
        await zhaoGoto('index.html');
        zhaoAssert.equal(await zhaoPage.locator('#zhao-show-track .zhao-card').count(), 21);
        zhaoAssert.equal(await zhaoPage.locator('.zhao-discovery-card').count(), 4);
        zhaoAssert.equal(await zhaoPage.locator('[data-zhao-category]').count(), 10);
        zhaoAssert.equal(await zhaoPage.locator('.zhao-page-indicator,[data-zhao-pager]').count(), 0);
        for (const zhaoWidth of [320, 390, 768, 1280]) { await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 }); zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth), zhaoWidth); zhaoCheck(zhaoName + ' enhanced home at ' + zhaoWidth + 'px'); }
        await zhaoPage.setViewportSize({ width: 390, height: 844 });
        await zhaoPage.locator('[data-zhao-discovery=budget]').click();
        const zhaoPrices = await zhaoPage.locator('.zhao-discovery-copy strong').allTextContents();
        zhaoAssert.equal(zhaoPrices.length > 0 && zhaoPrices.every((zhaoPrice) => Number(zhaoPrice.replace(/[^0-9.]/g, '')) <= 100), true);
        await zhaoPage.setViewportSize({ width: 390, height: 1200 });
        await zhaoPage.locator('.zhao-discovery').evaluate((zhaoNode) => zhaoNode.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await zhaoScreen('discovery', zhaoPage.locator('.zhao-discovery'));
        await zhaoPage.setViewportSize({ width: 390, height: 844 });
        zhaoCheck(zhaoName + ' budget recommendations use real database prices');
        await zhaoPage.locator('[data-zhao-discovery=all]').click();
        zhaoAssert.equal(await zhaoPage.locator('.zhao-discovery-card').count(), 4);
        await zhaoPage.locator('[data-zhao-category=comedy]').click(); await zhaoPage.waitForURL('**/list.html?*');
        zhaoAssert.equal(await zhaoPage.locator('.zhao-catalog-card').count(), 2); await zhaoScreen('comedy-list');
        await zhaoPage.locator('.zhao-catalog-card a').first().click(); await zhaoPage.waitForURL('**/detail.html?*');
        zhaoAssert.equal(await zhaoPage.locator('#zhao-detail-introduction p').count(), 3);
        zhaoAssert.match(await zhaoPage.locator('#zhao-detail-introduction').innerText(), /教学/);
        zhaoAssert.equal(await zhaoPage.locator('#zhao-detail-content > section').last().locator('.zhao-catalog-card').count(), 1);
        await zhaoScreen('detail'); zhaoCheck(zhaoName + ' comedy navigation, three-paragraph detail and related same-category content');
        const zhaoImages = await zhaoPage.locator('img').evaluateAll(async (zhaoNodes) => { await Promise.all(zhaoNodes.map((zhaoImage) => zhaoImage.decode().catch(() => {}))); return zhaoNodes.filter((zhaoImage) => !zhaoImage.naturalWidth).map((zhaoImage) => zhaoImage.src); });
        zhaoAssert.deepEqual(zhaoImages, []);
        await zhaoGoto('profile.html'); zhaoAssert.equal(await zhaoPage.locator('.zhao-profile-service-grid button').count(), 4); zhaoAssert.equal(await zhaoPage.locator('.zhao-profile-service-indicator').count(), 0);
        zhaoCheck(zhaoName + ' original single-page personal service menu preserved');
      } finally { await zhaoBrowser.close(); }
    }
    zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoExternal, []);
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString(), zhaoNotice: '隔离库与真实Chrome/Edge；无真实AI调用，不读取用户密钥或运行库' }, zhaoChecks, zhaoScreenshots, zhaoErrors, zhaoExternal, zhaoActualCloudCalls: 0 }, null, 2) + '\n');
    console.log('PASS content upgrade: ' + zhaoChecks.length + ' checks; actual cloud AI calls: 0');
  } finally { await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
}

zhaoContentCheck().catch((zhaoError) => { console.error(zhaoError); process.exitCode = 1; });
