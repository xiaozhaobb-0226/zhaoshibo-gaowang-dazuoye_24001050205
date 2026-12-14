// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const { zhaoProvisionAdmin } = require('../backend/database/zhao-admin');

async function zhaoStage04Check() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoDirectory = process.env.ZHAO_EVIDENCE_DIR ? zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR) : zhaoPath.resolve(__dirname, '../docs/stage-04-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoDb = zhaoOpenDatabase(':memory:');
  const zhaoServer = zhaoCreateServer({ zhaoDb });
  const zhaoNonce = zhaoCrypto.randomBytes(5).toString('hex');
  const zhaoUsername = 'zhao_admin4_' + zhaoNonce;
  const zhaoNormalName = 'zhao_normal4_' + zhaoNonce;
  const zhaoPassword = 'Zhao4_' + zhaoCrypto.randomBytes(16).toString('hex');
  const zhaoManagedPassword = 'ZhaoManaged4_' + zhaoCrypto.randomBytes(16).toString('hex');
  const zhaoChecks = [], zhaoApiCases = [], zhaoScreens = [], zhaoErrors = [], zhaoResources = [], zhaoExternal = [];
  let zhaoBrowser, zhaoPage;
  let zhaoExpectedFailure = false;
  const zhaoCheck = (zhaoTitle) => { zhaoChecks.push({ zhaoTitle, zhaoPassed: true }); console.log('PASS ' + zhaoTitle); };
  try {
    const zhaoAdminId = await zhaoProvisionAdmin(zhaoDb, zhaoUsername, zhaoPassword, zhaoUsername + '@example.invalid');
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    const zhaoApi = async (zhaoPathname, zhaoMethod = 'GET', zhaoBody, zhaoToken) => {
      const zhaoHeaders = { ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}), ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}) };
      const zhaoResponse = await fetch(zhaoBase + zhaoPathname, { method: zhaoMethod, headers: zhaoHeaders, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
      const zhaoPayload = await zhaoResponse.json();
      zhaoApiCases.push({ zhaoMethod, zhaoPath: zhaoPathname, zhaoStatus: zhaoResponse.status, zhaoCode: zhaoPayload.code, zhaoMessage: zhaoPayload.message });
      return { zhaoStatus: zhaoResponse.status, ...zhaoPayload };
    };
    zhaoAssert.equal((await zhaoApi('/api/auth/register', 'POST', { zhaoUsername: zhaoNormalName, zhaoPassword, zhaoEmail: zhaoNormalName + '@example.invalid', zhaoDisplayName: '普通测试用户' })).zhaoStatus, 201);
    const zhaoNormal = await zhaoApi('/api/auth/login', 'POST', { zhaoUsername: zhaoNormalName, zhaoPassword });
    const zhaoAdmin = await zhaoApi('/api/auth/login', 'POST', { zhaoUsername, zhaoPassword });
    const zhaoAdminToken = zhaoAdmin.data.zhaoToken;
    for (const [zhaoToken, zhaoStatus, zhaoRole] of [[null, 401, 'anonymous'], [zhaoNormal.data.zhaoToken, 403, 'ordinary user']]) {
      for (const zhaoEntity of ['events', 'categories', 'users', 'venues']) {
        for (const [zhaoMethod, zhaoSuffix, zhaoBody] of [['GET', '', null], ['GET', '/test-id', null], ['POST', '', {}], ['PUT', '/test-id', {}], ['DELETE', '/test-id', null]]) {
          const zhaoResult = await zhaoApi('/api/admin/' + zhaoEntity + zhaoSuffix, zhaoMethod, zhaoBody, zhaoToken);
          zhaoAssert.equal(zhaoResult.zhaoStatus, zhaoStatus); zhaoAssert.equal(zhaoResult.data, null);
          zhaoCheck(zhaoRole + ' denied ' + zhaoMethod + ' ' + zhaoEntity + zhaoSuffix + ' ' + zhaoStatus);
        }
      }
      for (const zhaoRoute of ['stat/overview', 'options']) { zhaoAssert.equal((await zhaoApi('/api/admin/' + zhaoRoute, 'GET', null, zhaoToken)).zhaoStatus, zhaoStatus); zhaoCheck(zhaoRole + ' denied ' + zhaoRoute); }
    }
    zhaoAssert.equal((await zhaoApi('/api/auth/register', 'POST', { zhaoUsername: 'zhao_escalate_' + zhaoNonce, zhaoPassword, zhaoEmail: 'role-' + zhaoNonce + '@example.invalid', zhaoRole: 'admin' })).zhaoStatus, 400); zhaoCheck('Public registration cannot set admin role');
    const zhaoHashRows = zhaoDb.prepare('SELECT zhao_password_hash, zhao_password_salt FROM zhao_users WHERE zhao_username IN (?, ?)').all(zhaoUsername, zhaoNormalName);
    zhaoAssert.equal(zhaoHashRows.length, 2);
    zhaoAssert.equal(zhaoHashRows.every((zhaoRow) => zhaoRow.zhao_password_hash.length === 128 && zhaoRow.zhao_password_salt.length === 32 && zhaoRow.zhao_password_hash !== zhaoPassword), true);
    zhaoAssert.notEqual(zhaoHashRows[0].zhao_password_salt, zhaoHashRows[1].zhao_password_salt); zhaoAssert.notEqual(zhaoHashRows[0].zhao_password_hash, zhaoHashRows[1].zhao_password_hash); zhaoCheck('Random salted scrypt hashes differ for same password; no plaintext storage');
    zhaoAssert.equal(zhaoDb.prepare('SELECT COUNT(*) AS zhaoTotal FROM zhao_sessions WHERE zhao_token_hash = ?').get(zhaoAdminToken).zhaoTotal, 0); zhaoCheck('Database stores token hash, not bearer token');
    zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.ZHAO_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
    const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const zhaoAttach = (zhaoTarget) => {
      zhaoTarget.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
      zhaoTarget.on('response', (zhaoResponse) => { if (!zhaoExpectedFailure && zhaoResponse.status() >= 400) zhaoResources.push(zhaoResponse.url().replace(zhaoBase, '')); });
      zhaoTarget.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase)) zhaoExternal.push(zhaoRequest.url()); });
    };
    zhaoPage = await zhaoContext.newPage(); zhaoAttach(zhaoPage);
    const zhaoGoto = (zhaoPathname) => zhaoPage.goto(zhaoBase + '/' + zhaoPathname, { waitUntil: 'networkidle' });
    const zhaoScreen = async (zhaoName) => { await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '.png'), fullPage: zhaoName.startsWith('zhao-dashboard') }); if (!zhaoScreens.includes(zhaoName + '.png')) zhaoScreens.push(zhaoName + '.png'); };
    const zhaoWaitList = () => zhaoPage.waitForFunction(() => document.querySelector('#zhao-admin-table-wrap')?.getAttribute('aria-busy') === 'false');
    const zhaoLogin = async (zhaoLoginName, zhaoPlain, zhaoReturn = 'admin/index.html', zhaoRemember = false) => {
      await zhaoGoto('login.html?return=' + encodeURIComponent(zhaoReturn));
      await zhaoPage.locator('#zhao-username').fill(zhaoLoginName); await zhaoPage.locator('#zhao-password').fill(zhaoPlain);
      await zhaoPage.locator('#zhao-remember').setChecked(zhaoRemember); await zhaoPage.locator('#zhao-auth-submit').click();
      await zhaoPage.waitForURL(zhaoBase + '/' + zhaoReturn);
      await zhaoPage.waitForLoadState('networkidle');
    };
    await zhaoGoto('admin/events.html'); await zhaoPage.waitForURL('**/login.html?*');
    zhaoAssert.equal(new URL(zhaoPage.url()).searchParams.get('return'), 'admin/events.html'); await zhaoScreen('zhao-auth-redirect'); zhaoCheck('Anonymous admin page redirects to root login with safe return');
    await zhaoLogin(zhaoNormalName, zhaoPassword); zhaoAssert.match(await zhaoPage.locator('#zhao-admin-status').innerText(), /403/); zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-workspace').isHidden(), true); await zhaoScreen('zhao-auth-forbidden'); zhaoCheck('Ordinary account sees 403 and no protected data');
    await zhaoPage.evaluate(() => zhaoUI.zhaoClearSession());
    await zhaoGoto('register.html');
    const zhaoRegisteredName = 'zhao_reg4_' + zhaoNonce;
    await zhaoPage.locator('#zhao-username').fill('1bad'); zhaoAssert.equal(await zhaoPage.locator('#zhao-username').evaluate((zhaoInput) => zhaoInput.validity.patternMismatch), true); zhaoCheck('Username regular expression rejects non-letter start');
    await zhaoPage.locator('#zhao-username').fill(zhaoRegisteredName); await zhaoPage.locator('#zhao-display-name').fill('前台注册测试'); await zhaoPage.locator('#zhao-email').fill('bad@localhost'); await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-confirm').fill(zhaoPassword); await zhaoPage.locator('#zhao-consent').check(); await zhaoPage.locator('#zhao-auth-submit').click();
    zhaoAssert.equal(await zhaoPage.locator('#zhao-email').evaluate((zhaoInput) => zhaoInput.validity.customError), true); zhaoCheck('Explicit email regex rejects missing domain suffix');
    await zhaoPage.locator('#zhao-email').fill(zhaoRegisteredName + '@example.invalid'); await zhaoPage.locator('#zhao-password').fill('NoNumbersHere'); await zhaoPage.locator('#zhao-confirm').fill('NoNumbersHere'); await zhaoPage.locator('#zhao-auth-submit').click(); zhaoAssert.equal(await zhaoPage.locator('#zhao-password').evaluate((zhaoInput) => zhaoInput.validity.customError), true); await zhaoScreen('zhao-auth-validation'); zhaoCheck('Password regex enforces length, letters and digits');
    await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-confirm').fill(zhaoPassword); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/login.html?registered=1*');
    zhaoAssert.equal(zhaoDb.prepare('SELECT zhao_role FROM zhao_users WHERE zhao_username=?').get(zhaoRegisteredName).zhao_role, 'user'); zhaoCheck('Browser registration persists ordinary user in SQLite');
    await zhaoLogin(zhaoRegisteredName, zhaoPassword, 'profile.html'); await zhaoPage.reload({ waitUntil: 'networkidle' }); zhaoAssert.match(await zhaoPage.locator('#zhao-account-panel').innerText(), /已登录/); await zhaoScreen('zhao-auth-refresh'); zhaoCheck('Login survives refresh and uses server me validation');
    await zhaoPage.evaluate(() => zhaoUI.zhaoClearSession());
    await zhaoLogin(zhaoUsername, zhaoPassword, 'admin/index.html', true);
    zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-chart svg').count(), 1);
    const zhaoBaseline = (await zhaoApi('/api/admin/stat/overview', 'GET', null, zhaoAdminToken)).data;
    zhaoAssert.deepEqual((await zhaoPage.locator('.zhao-admin-stat-card strong').allTextContents()).map(Number), [zhaoBaseline.zhaoEvents, zhaoBaseline.zhaoCategoryCount, zhaoBaseline.zhaoUsers, zhaoBaseline.zhaoVenues]);
    zhaoAssert.deepEqual((await zhaoPage.locator('.zhao-chart-bar').evaluateAll((zhaoBars) => zhaoBars.map((zhaoBar) => Number(zhaoBar.dataset.zhaoCount)))), zhaoBaseline.zhaoCategories.map((zhaoCategory) => zhaoCategory.zhaoCount));
    await zhaoScreen('zhao-dashboard'); zhaoCheck('Dashboard cards and SVG bars match actual SQL statistics');
    const zhaoNewTab = await zhaoContext.newPage(); zhaoAttach(zhaoNewTab); await zhaoNewTab.goto(zhaoBase + '/admin/index.html', { waitUntil: 'networkidle' }); zhaoAssert.equal(await zhaoNewTab.locator('#zhao-admin-chart svg').count(), 1); zhaoAssert.equal(await zhaoNewTab.evaluate(() => sessionStorage.getItem('zhao-session')), null); await zhaoNewTab.close(); zhaoCheck('Remember login persists across tabs without storing password');
    for (const zhaoEntity of ['index', 'events', 'categories', 'users', 'venues']) {
      await zhaoGoto('admin/' + zhaoEntity + '.html');
      if (zhaoEntity !== 'index') {
        await zhaoWaitList(); const zhaoFirstId = await zhaoPage.locator('#zhao-admin-table-body tr').first().getAttribute('data-zhao-id');
        await zhaoPage.locator('#zhao-admin-next').click(); await zhaoWaitList(); zhaoAssert.notEqual(await zhaoPage.locator('#zhao-admin-table-body tr').first().getAttribute('data-zhao-id'), zhaoFirstId);
        await zhaoPage.reload({ waitUntil: 'networkidle' }); zhaoAssert.match(await zhaoPage.locator('#zhao-admin-list-status').innerText(), /第 2/); zhaoCheck(zhaoEntity + ' real pagination and URL refresh');
        await zhaoPage.locator('#zhao-admin-prev').click(); await zhaoWaitList(); await zhaoScreen('zhao-' + zhaoEntity + '-list');
      }
      for (const zhaoWidth of [320, 390, 768, 1280]) { await zhaoPage.setViewportSize({ width: zhaoWidth, height: 900 }); zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth), zhaoWidth, zhaoEntity + ' overflow'); zhaoCheck(zhaoEntity + ' responsive width ' + zhaoWidth); }
    }
    const zhaoFill = async (zhaoValues) => {
      for (const [zhaoKey, zhaoValue] of Object.entries(zhaoValues)) {
        const zhaoInput = zhaoPage.locator('#zhao-field-' + zhaoKey);
        if (typeof zhaoValue === 'boolean') await zhaoInput.setChecked(zhaoValue);
        else if (await zhaoInput.evaluate((zhaoNode) => zhaoNode.tagName === 'SELECT')) await zhaoInput.selectOption(String(zhaoValue));
        else await zhaoInput.fill(String(zhaoValue));
      }
    };
    const zhaoSearch = async (zhaoValue) => {
      await zhaoPage.locator('#zhao-admin-keyword').fill(zhaoValue);
      const zhaoResponse = zhaoPage.waitForResponse((zhaoResponse) => zhaoResponse.url().includes('/api/admin/' + new URL(zhaoPage.url()).pathname.split('/').pop().split('.')[0] + '?') && zhaoResponse.request().method() === 'GET');
      await zhaoPage.locator('#zhao-admin-search').evaluate((zhaoForm) => zhaoForm.requestSubmit()); await zhaoResponse; await zhaoWaitList();
    };
    const zhaoSave = async (zhaoEntity, zhaoMethod) => {
      const zhaoResponse = zhaoPage.waitForResponse((zhaoResponse) => zhaoResponse.url().includes('/api/admin/' + zhaoEntity) && zhaoResponse.request().method() === zhaoMethod);
      await zhaoPage.locator('#zhao-admin-save').click();
      const zhaoSaved = await zhaoResponse;
      zhaoAssert.equal(zhaoSaved.status(), zhaoMethod === 'POST' ? 201 : 200);
      const zhaoResult = await zhaoSaved.json(); await zhaoPage.waitForFunction(() => !document.querySelector('#zhao-admin-editor').open); await zhaoWaitList(); return zhaoResult.data;
    };
    const zhaoCreate = async (zhaoEntity, zhaoValues, zhaoKeyword) => {
      await zhaoGoto('admin/' + zhaoEntity + '.html'); await zhaoPage.locator('#zhao-admin-add').click(); await zhaoPage.waitForSelector('#zhao-admin-save:not([disabled])'); await zhaoFill(zhaoValues); await zhaoPage.locator('#zhao-admin-editor').evaluate((zhaoDialog) => { zhaoDialog.scrollTop = 0; }); await zhaoScreen('zhao-' + zhaoEntity + '-create-form');
      const zhaoItem = await zhaoSave(zhaoEntity, 'POST'); await zhaoSearch(zhaoKeyword); zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-table-body tr').count(), 1); await zhaoScreen('zhao-' + zhaoEntity + '-created'); zhaoCheck(zhaoEntity + ' create and search persisted row'); return zhaoItem;
    };
    const zhaoEdit = async (zhaoEntity, zhaoId, zhaoValues, zhaoKeyword) => {
      await zhaoGoto('admin/' + zhaoEntity + '.html?kw=' + encodeURIComponent(zhaoKeyword)); await zhaoWaitList(); await zhaoPage.locator('tr[data-zhao-id="' + zhaoId + '"] .zhao-admin-edit').click(); await zhaoPage.waitForSelector('#zhao-admin-save:not([disabled])'); await zhaoFill(zhaoValues);
      const zhaoItem = await zhaoSave(zhaoEntity, 'PUT'); zhaoCheck(zhaoEntity + ' edit saved to database'); return zhaoItem;
    };
    const zhaoCategoryId = 'zhao-stage4-cat-' + zhaoNonce;
    await zhaoCreate('categories', { zhaoId: zhaoCategoryId, zhaoName: '阶段四测试分类', zhaoSort: 99 }, '阶段四测试分类');
    zhaoAssert.equal(zhaoDb.prepare('SELECT zhao_name FROM zhao_categories WHERE zhao_id=?').get(zhaoCategoryId).zhao_name, '阶段四测试分类');
    zhaoExpectedFailure = true;
    await zhaoPage.locator('#zhao-admin-add').click(); await zhaoPage.waitForSelector('#zhao-admin-save:not([disabled])');
    await zhaoFill({ zhaoName: '阶段四测试分类', zhaoSort: 0 }); await zhaoPage.locator('#zhao-admin-save').click();
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-admin-form-message').textContent.includes('已存在'));
    zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-editor').evaluate((zhaoDialog) => zhaoDialog.open), true); await zhaoScreen('zhao-category-duplicate');
    await zhaoPage.locator('#zhao-admin-cancel').click(); zhaoExpectedFailure = false; zhaoCheck('Duplicate category 409 preserves editor and displays server error');
    await zhaoEdit('categories', zhaoCategoryId, { zhaoName: '阶段四精选分类', zhaoSort: 88 }, '阶段四测试分类'); await zhaoSearch('阶段四精选分类'); await zhaoScreen('zhao-categories-edited');
    await zhaoGoto('list.html'); zhaoAssert.equal(await zhaoPage.locator('#zhao-category option[value="' + zhaoCategoryId + '"]').innerText(), '阶段四精选分类'); zhaoCheck('Managed category is visible in front list filter');
    const zhaoVenueId = 'zhao-stage4-venue-' + zhaoNonce;
    await zhaoCreate('venues', { zhaoId: zhaoVenueId, zhaoType: 'venue', zhaoName: '阶段四演示剧场', zhaoCity: '大连', zhaoDistrict: '甘井子区', zhaoBrand: '课程品牌', zhaoAddress: '课程演示路4号', zhaoDistance: 1.234, zhaoPrice: 88.5, zhaoMemberPrice: 66.6, zhaoHours: '10:00–22:00', zhaoRecommended: true, zhaoOffers: '课程特惠,体验价', zhaoServices: '可停车\n艺术影厅', zhaoDescription: '这是阶段四教学演示剧场，不是真实营业场所。' }, '阶段四演示剧场');
    await zhaoEdit('venues', zhaoVenueId, { zhaoPrice: 98.5, zhaoDescription: '阶段四更新后的剧场完整介绍。' }, '阶段四演示剧场'); await zhaoScreen('zhao-venues-edited');
    const zhaoVenue = (await zhaoApi('/api/venues/' + zhaoVenueId)).data; zhaoAssert.equal(zhaoVenue.zhaoPrice, 98.5); zhaoAssert.deepEqual(zhaoVenue.zhaoServices, ['可停车', '艺术影厅']); zhaoCheck('Venue editing updates front detail API with price and services');
    const zhaoEventId = 'zhao-stage4-event-' + zhaoNonce;
    await zhaoCreate('events', { zhaoId: zhaoEventId, zhaoTitle: '阶段四热爱现场演出', zhaoKind: 'event', zhaoCategory: zhaoCategoryId, zhaoTag: '课程演出', zhaoImage: 'zhao-poster-concert-anpu-tide-zhuji.jpg', zhaoVenueId, zhaoPrice: 199, zhaoDate: '2027-01-04', zhaoBadge: '演示优惠', zhaoAction: '选票', zhaoWant: '课程想看', zhaoPresale: true, zhaoDescription: '阶段四原始完整演出介绍。教学示例，不售票。' }, '阶段四热爱现场演出');
    await zhaoEdit('events', zhaoEventId, { zhaoTitle: '阶段四更新演出', zhaoPrice: 239.9, zhaoDescription: '阶段四修改后的完整详情，包含介绍、场馆与档期，全部为教学演示。' }, '阶段四热爱现场演出'); await zhaoSearch('阶段四更新演出'); await zhaoScreen('zhao-events-edited');
    await zhaoGoto('detail.html?id=' + zhaoEventId); zhaoAssert.match(await zhaoPage.locator('#zhao-detail-content').innerText(), /阶段四修改后的完整详情/); zhaoAssert.match(await zhaoPage.locator('.zhao-detail-hero .zhao-catalog-price').innerText(), /239.9/); await zhaoScreen('zhao-front-detail-updated'); zhaoCheck('Managed event appears in independent front detail with updated price and description');
    const zhaoManagedName = 'zhao_managed4_' + zhaoNonce;
    const zhaoManaged = await zhaoCreate('users', { zhaoUsername: zhaoManagedName, zhaoDisplayName: '阶段四管理用户', zhaoEmail: zhaoManagedName + '@example.invalid', zhaoPassword: zhaoManagedPassword, zhaoRole: 'user', zhaoActive: true }, zhaoManagedName);
    const zhaoManagedId = zhaoManaged.zhaoId; const zhaoOldHash = zhaoDb.prepare('SELECT zhao_password_hash FROM zhao_users WHERE zhao_id=?').get(zhaoManagedId).zhao_password_hash;
    for (const zhaoEntity of ['events', 'categories', 'users', 'venues']) {
      const zhaoRead = await zhaoApi('/api/admin/' + zhaoEntity + '?size=50', 'GET', null, zhaoAdminToken);
      zhaoAssert.equal(JSON.stringify(zhaoRead.data).includes('zhao_password_hash'), false); zhaoAssert.equal(JSON.stringify(zhaoRead.data).includes(zhaoManagedPassword), false);
    }
    zhaoCheck('Management API responses do not expose password hash or plaintext password');
    const zhaoManagedLogin = await zhaoApi('/api/auth/login', 'POST', { zhaoUsername: zhaoManagedName, zhaoPassword: zhaoManagedPassword }); zhaoAssert.equal(zhaoManagedLogin.zhaoStatus, 200);
    await zhaoEdit('users', zhaoManagedId, { zhaoDisplayName: '阶段四已更新用户' }, zhaoManagedName); await zhaoScreen('zhao-users-edited'); zhaoAssert.equal(zhaoDb.prepare('SELECT zhao_password_hash FROM zhao_users WHERE zhao_id=?').get(zhaoManagedId).zhao_password_hash, zhaoOldHash); zhaoCheck('Editing user with blank password preserves password hash');
    zhaoAssert.equal((await zhaoApi('/api/me', 'GET', null, zhaoManagedLogin.data.zhaoToken)).data.zhaoDisplayName, '阶段四已更新用户'); zhaoCheck('Managed user nickname updates real me/profile data');
    await zhaoEdit('users', zhaoManagedId, { zhaoActive: false }, zhaoManagedName);
    zhaoAssert.equal((await zhaoApi('/api/me', 'GET', null, zhaoManagedLogin.data.zhaoToken)).zhaoStatus, 401); zhaoAssert.equal((await zhaoApi('/api/auth/login', 'POST', { zhaoUsername: zhaoManagedName, zhaoPassword: zhaoManagedPassword })).zhaoStatus, 401); zhaoCheck('Disabling a user revokes sessions and blocks login');
    await zhaoEdit('users', zhaoManagedId, { zhaoActive: true }, zhaoManagedName); zhaoAssert.equal((await zhaoApi('/api/auth/login', 'POST', { zhaoUsername: zhaoManagedName, zhaoPassword: zhaoManagedPassword })).zhaoStatus, 200); zhaoCheck('Re-enabled user can log in with unchanged password');
    await zhaoEdit('users', zhaoAdminId, { zhaoDisplayName: '阶段四管理员' }, zhaoUsername); zhaoAssert.match(await zhaoPage.locator('#zhao-admin-account').innerText(), /阶段四管理员/); zhaoCheck('Current admin nickname edit does not accidentally revoke own session');
    for (const [zhaoMethod, zhaoBody] of [['DELETE', null], ['PUT', { zhaoRole: 'user' }], ['PUT', { zhaoActive: false }]]) { zhaoAssert.equal((await zhaoApi('/api/admin/users/' + zhaoAdminId, zhaoMethod, zhaoBody, zhaoAdminToken)).zhaoStatus, 403); zhaoCheck('Server blocks current admin self-delete/demotion/disable ' + zhaoMethod + JSON.stringify(zhaoBody)); }
    await zhaoGoto('admin/index.html');
    const zhaoUpdated = (await zhaoApi('/api/admin/stat/overview', 'GET', null, zhaoAdminToken)).data;
    for (const zhaoKey of ['zhaoEvents', 'zhaoCategoryCount', 'zhaoUsers', 'zhaoVenues']) zhaoAssert.equal(zhaoUpdated[zhaoKey], zhaoBaseline[zhaoKey] + 1);
    zhaoAssert.equal(zhaoUpdated.zhaoCategories.find((zhaoCategory) => zhaoCategory.zhaoId === zhaoCategoryId).zhaoCount, 1); zhaoAssert.equal(await zhaoPage.locator('.zhao-chart-bar').count(), zhaoUpdated.zhaoCategories.length); await zhaoScreen('zhao-dashboard-updated'); zhaoCheck('Real statistics and chart change after four-entity CRUD');
    zhaoExpectedFailure = true;
    for (const [zhaoEntity, zhaoId, zhaoKeyword] of [['categories', zhaoCategoryId, '阶段四精选分类'], ['venues', zhaoVenueId, '阶段四演示剧场']]) {
      await zhaoGoto('admin/' + zhaoEntity + '.html?kw=' + encodeURIComponent(zhaoKeyword)); await zhaoWaitList(); await zhaoPage.locator('tr[data-zhao-id="' + zhaoId + '"] .zhao-admin-delete').click();
      await zhaoPage.locator('#zhao-admin-delete-confirm').click(); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-admin-delete-message').textContent.includes('引用'));
      await zhaoScreen('zhao-' + zhaoEntity + '-delete-restricted'); await zhaoPage.keyboard.press('Escape'); zhaoCheck(zhaoEntity + ' referenced record deletion rejected with truthful message');
    }
    zhaoExpectedFailure = false;
    for (const [zhaoEntity, zhaoId, zhaoKeyword] of [['events', zhaoEventId, '阶段四更新演出'], ['users', zhaoManagedId, zhaoManagedName], ['venues', zhaoVenueId, '阶段四演示剧场'], ['categories', zhaoCategoryId, '阶段四精选分类']]) {
      await zhaoGoto('admin/' + zhaoEntity + '.html?kw=' + encodeURIComponent(zhaoKeyword)); await zhaoWaitList(); await zhaoPage.locator('tr[data-zhao-id="' + zhaoId + '"] .zhao-admin-delete').click();
      if (zhaoEntity === 'events') await zhaoScreen('zhao-delete-confirm');
      const zhaoResponse = zhaoPage.waitForResponse((zhaoResponse) => zhaoResponse.request().method() === 'DELETE'); await zhaoPage.locator('#zhao-admin-delete-confirm').click(); zhaoAssert.equal((await zhaoResponse).status(), 200); await zhaoWaitList();
      zhaoAssert.equal(zhaoDb.prepare('SELECT COUNT(*) AS zhaoTotal FROM zhao_' + zhaoEntity + ' WHERE zhao_id=?').get(zhaoId).zhaoTotal, 0); await zhaoScreen('zhao-' + zhaoEntity + '-deleted'); zhaoCheck(zhaoEntity + ' delete removes actual SQLite row');
    }
    zhaoAssert.equal((await zhaoApi('/api/events/' + zhaoEventId)).zhaoStatus, 404); zhaoCheck('Deleted event no longer available to front API');
    await zhaoPage.route('**/api/admin/events?*', (zhaoRoute) => zhaoRoute.abort()); await zhaoGoto('admin/events.html'); zhaoAssert.equal(await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).count(), 1); await zhaoScreen('zhao-admin-network-error'); await zhaoPage.unroute('**/api/admin/events?*'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoWaitList(); zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-table-body tr').count(), 5); zhaoCheck('Admin list network failure retries without fake success');
    await zhaoGoto('admin/users.html');
    const zhaoBrowserToken = await zhaoPage.evaluate(() => zhaoUI.zhaoSession().zhaoToken);
    zhaoDb.prepare('UPDATE zhao_sessions SET zhao_expires_at=0 WHERE zhao_token_hash=?').run(zhaoCrypto.createHash('sha256').update(zhaoBrowserToken).digest('hex'));
    zhaoExpectedFailure = true; await zhaoPage.locator('#zhao-admin-next').click(); await zhaoPage.waitForURL('**/login.html?*'); zhaoExpectedFailure = false;
    zhaoAssert.equal(await zhaoPage.evaluate(() => localStorage.getItem('zhao-session') || sessionStorage.getItem('zhao-session')), null); await zhaoScreen('zhao-auth-expired'); zhaoCheck('Expired token 401 uniformly clears session and redirects safely');
    await zhaoLogin(zhaoUsername, zhaoPassword);
    const zhaoLogoutToken = await zhaoPage.evaluate(() => zhaoUI.zhaoSession().zhaoToken);
    await zhaoPage.locator('#zhao-admin-logout').click(); await zhaoPage.waitForURL('**/login.html?*'); zhaoAssert.equal((await zhaoApi('/api/me', 'GET', null, zhaoLogoutToken)).zhaoStatus, 401); zhaoCheck('Admin logout revokes server session');
    await zhaoGoto('login.html?return=https%3A%2F%2Fevil.example%2Fadmin'); zhaoAssert.equal(await zhaoPage.evaluate(() => zhaoAuthReturn), 'profile.html'); await zhaoGoto('login.html?return=admin%2Fnot-allowed.html'); zhaoAssert.equal(await zhaoPage.evaluate(() => zhaoAuthReturn), 'profile.html'); zhaoCheck('Admin return path is same-origin and exact allowlisted');
    zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoResources, []); zhaoAssert.deepEqual(zhaoExternal, []);
    const zhaoDebugPath = zhaoPath.join(zhaoDirectory, 'zhao-debug.png');
    if (zhaoFs.existsSync(zhaoDebugPath)) zhaoFs.unlinkSync(zhaoDebugPath);
    const zhaoReport = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-14', zhaoExecutedAt: new Date().toISOString(), zhaoTool: 'Playwright + installed Edge + isolated in-memory SQLite', zhaoNotice: '真实管理操作与SQL断言、真实截图；不包含有效token、密码、密码哈希或个人运行库数据' }, zhaoChecks, zhaoApiCases, zhaoErrors, zhaoResources, zhaoExternal, zhaoScreenshots: zhaoScreens };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'index.html'), '<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->\n<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>阶段四真实运行证据</title><link rel="stylesheet" href="../../css/zhaoshibo.css"></head><body><div class="zhao-app"><header class="zhao-sub-header"><h1>阶段四真实运行证据</h1></header><main class="zhao-sub-main"><section class="zhao-surface"><h2>' + zhaoChecks.length + '项检查通过</h2><p>五个后台页面、四实体CRUD、服务端鉴权和真实统计；隔离SQLite，不修改个人运行库。</p><a href="zhao-results.json">完整脱敏记录</a></section>' + zhaoScreens.map((zhaoName) => '<section class="zhao-surface"><h2>' + zhaoName + '</h2><a href="' + zhaoName + '"><img loading="lazy" src="' + zhaoName + '" alt="' + zhaoName + '"></a></section>').join('') + '</main><footer class="zhao-footer">赵士渤 · 24001050205 · 2026-12-14</footer></div></body></html>\n');
    console.log('PASS: ' + zhaoChecks.length + ' stage 4 checks, ' + zhaoScreens.length + ' actual screenshots');
  } catch (zhaoError) {
    if (zhaoPage && !zhaoPage.isClosed()) await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-debug.png') }).catch(() => {});
    console.error(zhaoError); console.error({ zhaoErrors, zhaoResources }); process.exitCode = 1;
  } finally { if (zhaoBrowser) await zhaoBrowser.close(); await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
}

zhaoStage04Check().catch((zhaoError) => { console.error(zhaoError); process.exitCode = 1; });
