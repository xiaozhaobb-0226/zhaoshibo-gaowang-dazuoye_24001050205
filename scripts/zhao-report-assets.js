// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql, zhaoPolicy } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'backend/java/storage/report-work');
const zhaoImages = zhaoPath.join(zhaoDirectory, 'images');
const zhaoBase = 'http://127.0.0.1:8081';
function zhaoReadJson(zhaoName) { return JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName), 'utf8')); }
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoImages, { recursive: true });
  const zhaoBefore = zhaoSnapshot(), zhaoTokens = [], zhaoShots = [], zhaoReplies = [];
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken, zhaoStatus = 200) => {
    const zhaoReply = await fetch(zhaoBase + zhaoRoute, { method: zhaoMethod, redirect: 'error', headers: { ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}), ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}), signal: AbortSignal.timeout(20000) });
    zhaoAssert.equal(zhaoReply.status, zhaoStatus, zhaoRoute); return zhaoReply.json();
  };
  const zhaoLogin = async (zhaoUsername, zhaoPassword) => {
    const zhaoValue = (await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword })).data; zhaoTokens.push(zhaoValue.zhaoToken); return zhaoValue;
  };
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  const zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const zhaoAdmin = await zhaoLogin(zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password'));
    const zhaoAccount = zhaoReadJson('backend/java/storage/acceptance/zhao-progress.json').zhaoAccounts[0];
    const zhaoUser = await zhaoLogin(zhaoAccount.zhaoUsername, zhaoAccount.zhaoPassword);
    const zhaoHome = (await zhaoApi('GET', '/api/home')).data;
    const zhaoApiSpec = await (await fetch(zhaoBase + '/v3/api-docs')).json();
    const zhaoStat = (await zhaoApi('GET', '/api/admin/stat/overview', undefined, zhaoAdmin.zhaoToken)).data;
    const zhaoRows = zhaoTables => zhaoMysql(zhaoTables).split(/\r?\n/u).filter(Boolean).map(zhaoText => JSON.parse(zhaoText));
    const zhaoSchema = zhaoRows("SELECT JSON_OBJECT('zhaoTable',TABLE_NAME,'zhaoColumn',COLUMN_NAME,'zhaoType',COLUMN_TYPE,'zhaoNull',IS_NULLABLE,'zhaoKey',COLUMN_KEY,'zhaoDefault',COLUMN_DEFAULT) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME LIKE 'zhao\\_%' ORDER BY TABLE_NAME,ORDINAL_POSITION");
    const zhaoRelations = zhaoRows("SELECT JSON_OBJECT('zhaoTable',TABLE_NAME,'zhaoColumn',COLUMN_NAME,'zhaoTarget',REFERENCED_TABLE_NAME,'zhaoTargetColumn',REFERENCED_COLUMN_NAME) FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME,ORDINAL_POSITION");
    const zhaoCounts = Object.fromEntries([...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].map(zhaoTable => [zhaoTable, Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`'))]));
    for (const [zhaoRoute, zhaoStatus] of [['/api/admin/events', 401], ['/api/events?size=0', 400], ['/api/events/zhao-report-missing', 404]]) zhaoReplies.push({ zhaoRoute, zhaoStatus, zhaoBody: await zhaoApi('GET', zhaoRoute, undefined, undefined, zhaoStatus) });
    const zhaoContext = async (zhaoSession, zhaoMobile = true) => {
      const zhaoValue = await zhaoBrowser.newContext({ viewport: zhaoMobile ? { width: 430, height: 932 } : { width: 1280, height: 820 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' });
      if (zhaoSession) await zhaoValue.addInitScript(zhaoData => sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: zhaoData.zhaoToken, zhaoExpiresAt: zhaoData.zhaoExpiresAt })), zhaoSession);
      return zhaoValue;
    };
    const zhaoShot = async (zhaoPage, zhaoName, zhaoRoute, zhaoCaption) => {
      if (zhaoRoute) await zhaoPage.goto(zhaoBase + zhaoRoute, { waitUntil: 'networkidle' });
      await zhaoPage.evaluate(() => document.fonts.ready); await zhaoPage.waitForTimeout(400);
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoImages, zhaoName + '.png'), fullPage: false });
      zhaoShots.push({ zhaoName, zhaoRoute: zhaoRoute || new URL(zhaoPage.url()).pathname + new URL(zhaoPage.url()).search, zhaoCaption, zhaoTakenAt: new Date().toISOString(), zhaoType: 'actual-current-browser-page' });
      console.log('PAGE ' + zhaoName);
    };
    const zhaoPublicContext = await zhaoContext(), zhaoPublic = await zhaoPublicContext.newPage();
    for (const [zhaoName, zhaoRoute, zhaoCaption] of [
      ['home', '/index.html', '当前首页：本地SVG、真实来源海报和五栏导航'], ['list', '/list.html?category=comedy', '喜剧分类JSON列表与系列海报说明'],
      ['detail', '/detail.html?id=zhao-public-fayzz-live', 'URL id加载真实北京站资料，未知价不当免费'], ['login', '/login.html', '独立登录页'], ['register', '/register.html', '独立注册页'],
      ['venues', '/venues.html', '影院与场馆：来源资料而非实时官方票价'], ['vip', '/vip.html', '会员界面：未取得真实商业会员权益，不伪造开通'], ['live', '/live.html', '有来源影像与推荐Tab，不把其他演出影像冒充指定艺人'],
      ['search', '/search.html?kw=' + encodeURIComponent('徐霞客'), '关键词搜索由真实接口返回'], ['about', '/about.html', '独立帮助与范围说明'], ['assistant', '/assistant.html', '当前助手入口与服务端状态，未再次请求云端模型']
    ]) await zhaoShot(zhaoPublic, zhaoName, zhaoRoute, zhaoCaption);
    await zhaoPublic.goto(zhaoBase + '/index.html', { waitUntil: 'networkidle' }); await zhaoPublic.locator('.zhao-web-banners').scrollIntoViewIfNeeded();
    await zhaoShot(zhaoPublic, 'carousel-canvas', null, '轮播控制与Canvas区域，静态帧不冒充动画录像');
    await zhaoPublic.goto(zhaoBase + '/search.html'); await zhaoPublic.locator('[name="kw"]').fill('演唱会'); await zhaoPublic.locator('[name="kw"]').press('Enter'); await zhaoPublic.waitForTimeout(600); await zhaoPublic.reload({ waitUntil: 'networkidle' });
    await zhaoShot(zhaoPublic, 'search-history', null, '搜索历史localStorage实际保存并刷新恢复');
    await zhaoPublic.goto(zhaoBase + '/register.html'); await zhaoPublic.locator('#zhao-username').fill('1bad'); await zhaoPublic.locator('#zhao-password').fill('123');
    await zhaoPublic.locator('#zhao-auth-form').evaluate(zhaoForm => zhaoForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })));
    await zhaoShot(zhaoPublic, 'validation', null, '非法表单被浏览器校验，未创建新账号');
    await zhaoPublic.goto(zhaoBase + '/index.html', { waitUntil: 'networkidle' }); await zhaoPublic.evaluate(() => scrollTo({ top: 1600, behavior: 'instant' }));
    await zhaoShot(zhaoPublic, 'back-top', null, '滚动监听显示返回顶部按钮');
    const zhaoUserContext = await zhaoContext(zhaoUser), zhaoUserPage = await zhaoUserContext.newPage();
    await zhaoShot(zhaoUserPage, 'profile', '/profile.html', '功能验收账号本人中心，订单收藏来自已入库测试流程，不是实际观众');
    await zhaoShot(zhaoUserPage, 'orders', '/orders.html', '本人预约列表，明确功能验收身份，无实际支付');
    const zhaoAdminContext = await zhaoContext(zhaoAdmin, false), zhaoAdminPage = await zhaoAdminContext.newPage();
    for (const zhaoFile of ['index', 'events', 'categories', 'venues', 'users', 'commerce']) await zhaoShot(zhaoAdminPage, 'admin-' + zhaoFile, '/admin/' + zhaoFile + '.html', '当前真实管理页面，统计与列表来自现有MySQL');
    await zhaoAdminPage.goto(zhaoBase + '/admin/index.html', { waitUntil: 'networkidle' });
    await zhaoAdminPage.locator('#zhao-admin-chart').scrollIntoViewIfNeeded();
    await zhaoShot(zhaoAdminPage, 'admin-chart', null, '当前真实SVG分类统计图，来自受保护聚合接口');
    await zhaoShot(zhaoAdminPage, 'swagger', '/swagger-ui.html', '当前本地Swagger/OpenAPI业务契约');
    const zhaoEvidence = zhaoReadJson('docs/unification-evidence/completion/api/zhao-api-examples.json');
    const zhaoOutput = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoClass: '计算机24001', zhaoDate: '2026-12-16' }, zhaoShots, zhaoCounts, zhaoSchema, zhaoRelations, zhaoStat, zhaoPublicTitles: [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies].map(zhaoItem => ({ zhaoId: zhaoItem.zhaoId, zhaoTitle: zhaoItem.zhaoTitle, zhaoImage: zhaoItem.zhaoImage })), zhaoApiSpec, zhaoNegativeReplies: zhaoReplies, zhaoSavedApiExamples: zhaoEvidence.zhaoExamples, zhaoGitHistory: zhaoChild.execFileSync('git', ['log', '-12', '--date=short', '--format=%h %ad %s'], { cwd: zhaoRoot, encoding: 'utf8' }), zhaoGitCount: Number(zhaoChild.execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8' })), zhaoCloudCalls: 0 };
    const zhaoText = JSON.stringify(zhaoOutput, null, 2);
    for (const zhaoToken of zhaoTokens) zhaoAssert.ok(!zhaoText.includes(zhaoToken));
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-report-facts.json'), zhaoText + '\n');
  } finally {
    await zhaoBrowser.close();
    for (const zhaoToken of zhaoTokens) await zhaoApi('POST', '/api/auth/logout', undefined, zhaoToken);
  }
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  console.log('REPORT ASSETS: actual pages; database/assets/configs unchanged; cloud calls 0');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
