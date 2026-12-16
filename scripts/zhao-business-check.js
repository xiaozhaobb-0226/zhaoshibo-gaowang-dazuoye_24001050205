// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoPolicy, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-07');
const zhaoChecks = [], zhaoExamples = [];
function zhaoPass(zhaoOk, zhaoText) { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
function zhaoFiles(zhaoFolder) {
  return zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, zhaoFolder), { withFileTypes: true }).flatMap((zhaoEntry) => {
    const zhaoFile = zhaoFolder + '/' + zhaoEntry.name;
    return zhaoEntry.isDirectory() ? zhaoFiles(zhaoFile) : [[zhaoFile, zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile))).digest('hex')]];
  });
}
function zhaoSnapshot() {
  return { zhaoDatabase: zhaoMysql('CHECKSUM TABLE ' + [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].join(',')), zhaoAssets: zhaoFiles('assests'), zhaoPrivate: ['.env', '.env.java.properties'].map((zhaoFile) => zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile))).digest('hex')) };
}
async function zhaoWorkflow(zhaoRuntime) {
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken, zhaoStatus = 200, zhaoRecord = false) => {
    const zhaoMultipart = zhaoBody instanceof FormData;
    const zhaoResponse = await fetch(zhaoRuntime.zhaoBase + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(15000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody !== undefined && !zhaoMultipart ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody !== undefined ? { body: zhaoMultipart ? zhaoBody : JSON.stringify(zhaoBody) } : {}) });
    zhaoAssert.equal(zhaoResponse.status, zhaoStatus, zhaoMethod + ' ' + zhaoRoute);
    const zhaoReply = await zhaoResponse.json(); zhaoAssert.equal(zhaoReply.code, zhaoStatus < 400 ? 0 : zhaoStatus);
    zhaoAssert.equal(zhaoResponse.headers.get('cache-control'), 'no-store');
    zhaoAssert.ok(!/zhaoPasswordHash|zhao_password_hash/u.test(JSON.stringify(zhaoReply)));
    if (zhaoStatus >= 400) zhaoAssert.equal(zhaoReply.data, null);
    if (zhaoRecord) zhaoExamples.push({ zhaoMethod, zhaoRoute, zhaoStatus, zhaoResponse: zhaoReply, zhaoScope: 'actual disposable Java/MySQL/Redis HTTP; test fixture, not real business or Postman screenshot' });
    return zhaoReply.data;
  };
  const zhaoLogin = () => zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoRuntime.zhaoAdminUsername, zhaoPassword: zhaoRuntime.zhaoAdminPassword });
  const zhaoAdmin = await zhaoLogin(), zhaoToken = zhaoAdmin.zhaoToken;
  const zhaoOptions = await zhaoApi('GET', '/api/admin/options', undefined, zhaoToken), zhaoImage = zhaoOptions.zhaoImages.find((zhaoName) => zhaoName.endsWith('.jpg'));
  const zhaoFuture = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const zhaoCategory = { zhaoId: 'zhao-business-category', zhaoName: '隔离闭环分类', zhaoSort: 9999 };
  const zhaoVenue = { zhaoId: 'zhao-business-venue', zhaoName: '隔离闭环场馆', zhaoCity: '隔离测试城市', zhaoDistrict: '测试区', zhaoBrand: '测试', zhaoAddress: '', zhaoHours: '仅测试', zhaoDescription: '仅隔离验收，不是真实经营场馆', zhaoSourceUrl: 'https://example.org/test-only' };
  const zhaoEvent = { zhaoId: 'zhao-business-event', zhaoTitle: '隔离闭环预约活动', zhaoCategory: zhaoCategory.zhaoId, zhaoKind: 'event', zhaoTag: '隔离检查', zhaoImage, zhaoPrice: 12.5, zhaoPriceKnown: true, zhaoCity: zhaoVenue.zhaoCity, zhaoVenueId: zhaoVenue.zhaoId, zhaoVenue: zhaoVenue.zhaoName, zhaoDate: zhaoFuture, zhaoDescription: '仅供本轮独立测试数据库验收，不写入正式系统', zhaoStock: 3, zhaoSaleEnabled: true, zhaoSourceUrl: 'https://example.org/test-only', zhaoSourceNote: '隔离测试夹具，不代表真实活动或授权' };
  const zhaoPassword = 'ZhaoBusiness9' + zhaoCrypto.randomBytes(10).toString('hex');
  const zhaoUserBody = { zhaoUsername: 'zhaoBusinessViewer', zhaoPassword, zhaoDisplayName: '隔离闭环观众', zhaoEmail: 'zhao-business@example.org', zhaoRole: 'user', zhaoActive: true };
  const zhaoBodies = { categories: zhaoCategory, venues: zhaoVenue, events: zhaoEvent, users: zhaoUserBody };
  const zhaoCreated = {};
  for (const [zhaoEntity, zhaoBody] of Object.entries(zhaoBodies)) {
    const zhaoItem = await zhaoApi('POST', '/api/admin/' + zhaoEntity, zhaoBody, zhaoToken); zhaoCreated[zhaoEntity] = zhaoItem;
    const zhaoId = zhaoItem.zhaoId, zhaoNameKey = zhaoEntity === 'users' ? 'zhaoDisplayName' : zhaoEntity === 'events' ? 'zhaoTitle' : 'zhaoName';
    const zhaoEdit = { ...zhaoBody, [zhaoNameKey]: zhaoBody[zhaoNameKey] + '已核对', ...(zhaoEntity === 'users' ? { zhaoPassword: '' } : {}) };
    await zhaoApi('PUT', '/api/admin/' + zhaoEntity + '/' + zhaoId, zhaoEdit, zhaoToken);
    zhaoAssert.equal((await zhaoApi('GET', '/api/admin/' + zhaoEntity + '/' + zhaoId, undefined, zhaoToken))[zhaoNameKey], zhaoEdit[zhaoNameKey]);
    const zhaoKw = zhaoEntity === 'users' ? zhaoBody.zhaoUsername : zhaoEdit[zhaoNameKey];
    const zhaoList = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=1&kw=' + encodeURIComponent(zhaoKw), undefined, zhaoToken);
    zhaoAssert.equal(zhaoList.zhaoTotal, 1); zhaoAssert.equal(zhaoList.zhaoList[0].zhaoId, zhaoId);
    zhaoAssert.equal((await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=1&page=2&kw=' + encodeURIComponent(zhaoKw), undefined, zhaoToken)).zhaoList.length, 0);
    zhaoPass(true, '实际MyBatis-Plus新增/详情/修改/搜索/分页：' + zhaoEntity);
  }
  await zhaoApi('PUT', '/api/admin/events/' + zhaoEvent.zhaoId, { ...zhaoEvent, zhaoVenueId: null, zhaoDate: null, zhaoSaleEnabled: false }, zhaoToken);
  const zhaoCleared = await zhaoApi('GET', '/api/events/' + zhaoEvent.zhaoId); zhaoAssert.equal(zhaoCleared.zhaoVenueId, null); zhaoAssert.equal(zhaoCleared.zhaoDate, null);
  zhaoPass(true, '编辑真实清空可空场馆与日期，不受MyBatis-Plus跳过null影响');
  await zhaoApi('PUT', '/api/admin/events/' + zhaoEvent.zhaoId, zhaoEvent, zhaoToken);
  await zhaoApi('PUT', '/api/admin/events/' + zhaoEvent.zhaoId, { ...zhaoEvent, zhaoPriceKnown: false }, zhaoToken, 400, true);
  await zhaoApi('DELETE', '/api/admin/categories/' + zhaoCategory.zhaoId, undefined, zhaoToken, 409);
  await zhaoApi('DELETE', '/api/admin/venues/' + zhaoVenue.zhaoId, undefined, zhaoToken, 409);
  zhaoPass(true, '未知价禁止开放预约；分类/场馆引用删除409且保留原记录');
  await zhaoApi('PUT', '/api/admin/users/' + zhaoCreated.users.zhaoId, { ...zhaoUserBody, zhaoPassword: '', zhaoDisplayName: ' x ' }, zhaoToken, 400);
  zhaoPass(true, '管理员昵称去空白后不足2字返回400');
  const zhaoUser = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoUserBody.zhaoUsername, zhaoPassword });
  const zhaoUserToken = zhaoUser.zhaoToken;
  await zhaoApi('GET', '/api/admin/events', undefined, zhaoUserToken, 403);
  const zhaoOpenApi = await (await fetch(zhaoRuntime.zhaoBase + '/v3/api-docs')).json();
  zhaoAssert.equal(Object.keys(zhaoOpenApi.paths).filter((zhaoName) => zhaoName.startsWith('/api/')).length, 43);
  zhaoAssert.ok(!/\/api\/examples\/|\/api\/admin\/sample-|zhaoSample/u.test(JSON.stringify(zhaoOpenApi)));
  zhaoAssert.equal((await zhaoApi('GET', '/api/system')).zhaoExamplesEnabled, false);
  for (const zhaoEntity of ['sample-orders', 'sample-reviews', '%73ample-orders', 'sample-orders;zhao']) {
    for (const [zhaoMethod, zhaoSuffix] of [['GET', ''], ['GET', '/zhao-retired'], ['DELETE', '/zhao-retired']]) await zhaoApi(zhaoMethod, '/api/admin/' + zhaoEntity + zhaoSuffix, undefined, zhaoToken, 404);
    await zhaoApi('GET', '/api/admin/' + zhaoEntity, undefined, null, 401);
    await zhaoApi('GET', '/api/admin/' + zhaoEntity, undefined, zhaoUserToken, 403);
  }
  for (const zhaoMethod of ['POST', 'PUT']) await zhaoApi(zhaoMethod, '/api/admin/sample-orders' + (zhaoMethod === 'PUT' ? '/zhao-retired' : ''), {}, zhaoToken, 405);
  for (const zhaoRoute of ['/api/examples/orders', '/api/examples/reviews']) await zhaoApi('GET', zhaoRoute, undefined, null, 404);
  zhaoPass(true, '旧开关强制true仍无样例路由/实体/Swagger模型；编码路径404并保持401/403鉴权');
  const zhaoImageBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoImage));
  const zhaoForm = new FormData(); zhaoForm.append('zhaoFile', new Blob([zhaoImageBytes], { type: 'image/jpeg' }), 'original.jpg');
  const zhaoUpload = await zhaoApi('POST', '/api/admin/files', zhaoForm, zhaoToken, 200, true);
  zhaoAssert.ok(/^zhao-[a-z0-9-]+\.png$/u.test(zhaoUpload.zhaoFilename));
  zhaoAssert.equal(zhaoMysql('SELECT COUNT(*) FROM zhao_files', zhaoRuntime.zhaoConfig), '1');
  zhaoAssert.ok((await zhaoApi('GET', '/api/admin/options', undefined, zhaoToken)).zhaoImages.includes(zhaoUpload.zhaoFilename));
  await zhaoApi('PUT', '/api/admin/events/' + zhaoEvent.zhaoId, { ...zhaoEvent, zhaoImage: zhaoUpload.zhaoFilename }, zhaoToken);
  const zhaoPublicImage = await fetch(zhaoRuntime.zhaoBase + '/assests/images/' + zhaoUpload.zhaoFilename); zhaoAssert.equal(zhaoPublicImage.status, 200); zhaoAssert.match(zhaoPublicImage.headers.get('content-type'), /image\/png/u);
  zhaoAssert.ok((await zhaoApi('GET', '/api/events/' + zhaoEvent.zhaoId)).zhaoImage === zhaoUpload.zhaoFilename);
  zhaoPass(true, '合法图片上传/重编码/文件表入库/后台选项/内容保存/前台读取完整闭环');
  const zhaoBadUpload = new FormData(); zhaoBadUpload.append('zhaoFile', new Blob(['not an image']), 'invalid.png');
  await zhaoApi('POST', '/api/admin/files', zhaoBadUpload, zhaoToken, 400); zhaoAssert.equal(zhaoMysql('SELECT COUNT(*) FROM zhao_files', zhaoRuntime.zhaoConfig), '1');
  zhaoPass(true, '无效图片400，不增加文件元数据');
  const zhaoBannerBody = { zhaoId: 'zhao-business-banner', zhaoTitle: '隔离闭环轮播', zhaoImage, zhaoEventId: zhaoEvent.zhaoId, zhaoSort: 0, zhaoActive: true };
  await zhaoApi('POST', '/api/admin/banners', zhaoBannerBody, zhaoToken);
  zhaoAssert.ok((await zhaoApi('GET', '/api/home')).zhaoBanners.some((zhaoItem) => zhaoItem.zhaoId === zhaoBannerBody.zhaoId));
  await zhaoApi('PUT', '/api/admin/banners/' + zhaoBannerBody.zhaoId, { ...zhaoBannerBody, zhaoActive: false }, zhaoToken);
  zhaoAssert.ok(!(await zhaoApi('GET', '/api/banners')).zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoBannerBody.zhaoId));
  await zhaoApi('DELETE', '/api/admin/banners/' + zhaoBannerBody.zhaoId, undefined, zhaoToken);
  zhaoPass(true, '轮播新增/启用/前台显示/停用隐藏/删除真实联动');
  const zhaoVideo = (await zhaoApi('GET', '/api/videos?size=1')).zhaoList[0], zhaoVideoBody = { ...zhaoVideo, zhaoId: 'zhao-business-video', zhaoTitle: '隔离闭环影像', zhaoSort: 0 };
  await zhaoApi('POST', '/api/admin/videos', zhaoVideoBody, zhaoToken);
  zhaoAssert.ok((await zhaoApi('GET', '/api/videos?size=50')).zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoVideoBody.zhaoId));
  await zhaoApi('PUT', '/api/admin/videos/' + zhaoVideoBody.zhaoId, { ...zhaoVideoBody, zhaoActive: false }, zhaoToken);
  zhaoAssert.ok(!(await zhaoApi('GET', '/api/videos?size=50')).zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoVideoBody.zhaoId));
  await zhaoApi('DELETE', '/api/admin/videos/' + zhaoVideoBody.zhaoId, undefined, zhaoToken);
  zhaoPass(true, '视频使用现有真实授权素材，资料增改/启停/前台读取/删除闭环');
  const zhaoOrderBody = { zhaoEventId: zhaoEvent.zhaoId, zhaoQuantity: 2, zhaoRequestKey: zhaoCrypto.randomUUID(), zhaoNote: '隔离HTTP业务闭环' };
  const zhaoOrder = await zhaoApi('POST', '/api/orders', zhaoOrderBody, zhaoUserToken, 200, true);
  zhaoAssert.equal(zhaoOrder.zhaoAmount, 25); zhaoAssert.equal((await zhaoApi('POST', '/api/orders', zhaoOrderBody, zhaoUserToken)).zhaoId, zhaoOrder.zhaoId);
  await zhaoApi('POST', '/api/orders', { ...zhaoOrderBody, zhaoQuantity: 1 }, zhaoUserToken, 409);
  zhaoAssert.equal((await zhaoApi('GET', '/api/events/' + zhaoEvent.zhaoId)).zhaoStock, 1);
  zhaoPass(true, '预约按服务端价格计算金额，幂等重试只扣一次名额，换载荷409');
  const zhaoConcurrent = await Promise.all([0, 1].map(async () => {
    const zhaoReply = await fetch(zhaoRuntime.zhaoBase + '/api/orders', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoUserToken, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...zhaoOrderBody, zhaoQuantity: 1, zhaoRequestKey: zhaoCrypto.randomUUID() }) });
    return { zhaoStatus: zhaoReply.status, zhaoData: (await zhaoReply.json()).data };
  }));
  zhaoAssert.deepEqual(zhaoConcurrent.map((zhaoItem) => zhaoItem.zhaoStatus).sort(), [200, 409]);
  zhaoAssert.equal((await zhaoApi('GET', '/api/events/' + zhaoEvent.zhaoId)).zhaoStock, 0);
  zhaoPass(true, '两笔并发争抢最后1个名额，仅一笔成功且不超卖');
  await zhaoApi('POST', '/api/orders/' + zhaoOrder.zhaoId + '/cancel', undefined, zhaoUserToken);
  await zhaoApi('POST', '/api/orders/' + zhaoOrder.zhaoId + '/cancel', undefined, zhaoUserToken);
  zhaoAssert.equal((await zhaoApi('GET', '/api/events/' + zhaoEvent.zhaoId)).zhaoStock, 2);
  await zhaoApi('POST', '/api/orders/' + zhaoOrder.zhaoId + '/cancel', undefined, zhaoToken, 404);
  await zhaoApi('DELETE', '/api/admin/orders/' + zhaoOrder.zhaoId, undefined, zhaoToken, 409);
  zhaoPass(true, '本人取消恰好归还一次名额，非本人404，订单禁止物理删除');
  const zhaoCompleted = zhaoConcurrent.find((zhaoItem) => zhaoItem.zhaoStatus === 200).zhaoData;
  const zhaoReviewBody = { zhaoOrderId: zhaoCompleted.zhaoId, zhaoRating: 5, zhaoContent: '隔离测试真实接口评价，不是实际观演口碑' };
  await zhaoApi('POST', '/api/reviews', zhaoReviewBody, zhaoUserToken, 409);
  await zhaoApi('PUT', '/api/admin/orders/' + zhaoCompleted.zhaoId + '/status', { zhaoStatus: 'completed' }, zhaoToken, 409);
  for (const zhaoStatus of ['confirmed', 'completed']) await zhaoApi('PUT', '/api/admin/orders/' + zhaoCompleted.zhaoId + '/status', { zhaoStatus }, zhaoToken);
  await zhaoApi('POST', '/api/orders/' + zhaoCompleted.zhaoId + '/cancel', undefined, zhaoUserToken, 409);
  await zhaoApi('POST', '/api/reviews', { ...zhaoReviewBody, zhaoContent: ' a ' }, zhaoUserToken, 400, true);
  await zhaoApi('POST', '/api/reviews', zhaoReviewBody, zhaoToken, 404);
  const zhaoReview = await zhaoApi('POST', '/api/reviews', zhaoReviewBody, zhaoUserToken, 200, true);
  await zhaoApi('POST', '/api/reviews', zhaoReviewBody, zhaoUserToken, 409);
  zhaoAssert.equal((await zhaoApi('GET', '/api/reviews?event=' + zhaoEvent.zhaoId)).zhaoTotal, 1);
  zhaoAssert.equal((await zhaoApi('GET', '/api/admin/reviews?kw=' + encodeURIComponent('隔离测试真实接口'), undefined, zhaoToken)).zhaoTotal, 1);
  zhaoPass(true, '提交→确认→完成→本人评价→公开详情；越级/重复/非本人/短评价均被拒绝');
  const zhaoStats = await zhaoApi('GET', '/api/admin/stat/overview', undefined, zhaoToken, 200, true);
  for (const [zhaoKey, zhaoTable] of [['zhaoEvents', 'zhao_events'], ['zhaoCategories', 'zhao_categories'], ['zhaoVenues', 'zhao_venues'], ['zhaoUsers', 'zhao_users'], ['zhaoOrders', 'zhao_orders'], ['zhaoReviews', 'zhao_reviews']]) zhaoAssert.equal(zhaoStats.zhaoTotals[zhaoKey], Number(zhaoMysql('SELECT COUNT(*) FROM ' + zhaoTable, zhaoRuntime.zhaoConfig)));
  zhaoAssert.equal(zhaoStats.zhaoCategories.find((zhaoItem) => zhaoItem.zhaoId === zhaoCategory.zhaoId).zhaoCount, 1);
  zhaoPass(true, '仪表盘六项总计/分类柱状图数据来自同一MySQL，不计历史样例');
  await zhaoApi('DELETE', '/api/admin/reviews/' + zhaoReview.zhaoId, undefined, zhaoToken);
  zhaoAssert.equal((await zhaoApi('GET', '/api/reviews?event=' + zhaoEvent.zhaoId)).zhaoTotal, 0);
  zhaoPass(true, '后台评价审核删除后前台消失，真实订单记录仍保留');
  await zhaoBrowserCheck(zhaoRuntime, zhaoAdmin, zhaoBodies, zhaoImageBytes, zhaoApi);
  for (const zhaoEntity of ['events', 'categories', 'venues', 'users', 'banners', 'orders', 'reviews', 'videos']) {
    const zhaoFirst = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=1', undefined, zhaoToken);
    const zhaoSecond = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=1&page=2', undefined, zhaoToken);
    zhaoAssert.ok(zhaoFirst.zhaoTotal >= 2 && zhaoFirst.zhaoList[0].zhaoId !== zhaoSecond.zhaoList[0].zhaoId);
    const zhaoItem = zhaoSecond.zhaoList[0], zhaoKw = zhaoItem.zhaoTitle || zhaoItem.zhaoUsername || zhaoItem.zhaoContent || zhaoItem.zhaoName;
    const zhaoFiltered = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=50&kw=' + encodeURIComponent(zhaoKw.slice(0, 60)), undefined, zhaoToken);
    zhaoAssert.ok(zhaoFiltered.zhaoList.some((zhaoRecord) => zhaoRecord.zhaoId === zhaoItem.zhaoId));
    zhaoPass(true, '八实体实际不同数据的第1/2页及关键词过滤：' + zhaoEntity);
  }
  for (const zhaoEntity of ['categories', 'venues', 'events', 'users']) {
    const zhaoBody = { ...zhaoBodies[zhaoEntity], ...(zhaoEntity === 'users' ? { zhaoUsername: 'zhaoDisposableViewer', zhaoEmail: 'disposable@example.org' } : { zhaoId: 'zhao-disposable-' + zhaoEntity }), ...(zhaoEntity === 'events' ? { zhaoVenueId: null, zhaoSaleEnabled: false } : {}) };
    const zhaoItem = await zhaoApi('POST', '/api/admin/' + zhaoEntity, zhaoBody, zhaoToken);
    await zhaoApi('DELETE', '/api/admin/' + zhaoEntity + '/' + zhaoItem.zhaoId, undefined, zhaoToken);
    await zhaoApi('GET', '/api/admin/' + zhaoEntity + '/' + zhaoItem.zhaoId, undefined, zhaoToken, 404);
    zhaoPass(true, '无业务引用的记录可真实删除且详情404：' + zhaoEntity);
  }
  await zhaoApi('POST', '/api/auth/logout', undefined, zhaoUserToken); await zhaoApi('POST', '/api/auth/logout', undefined, zhaoToken);
}

async function zhaoBrowserCheck(zhaoRuntime, zhaoAdmin, zhaoBodies, zhaoImageBytes, zhaoApi) {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const zhaoErrors = []; zhaoContext.on('page', (zhaoPage) => zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message)));
    await zhaoContext.addInitScript(({ zhaoSession, zhaoOrigin }) => { if (location.origin === zhaoOrigin) sessionStorage.setItem('zhao-session', JSON.stringify(zhaoSession)); }, { zhaoSession: zhaoAdmin, zhaoOrigin: zhaoRuntime.zhaoBase });
    await zhaoContext.route('**/api/ai/chat', (zhaoRoute) => zhaoRoute.abort());
    try {
      const zhaoPage = await zhaoContext.newPage();
      for (const zhaoEntity of ['categories', 'venues', 'users', 'events']) {
        await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/' + zhaoEntity + '.html');
        await zhaoPage.locator('#zhao-admin-table-wrap[aria-busy="false"]').waitFor();
        if (zhaoEntity === 'categories') {
          const zhaoFirstId = await zhaoPage.locator('#zhao-admin-table-body tr').first().getAttribute('data-zhao-id');
          await zhaoPage.locator('#zhao-admin-next').click();
          await zhaoPage.waitForFunction((zhaoId) => document.querySelector('#zhao-admin-table-wrap').getAttribute('aria-busy') === 'false' && document.querySelector('#zhao-admin-table-body tr')?.dataset.zhaoId !== zhaoId, zhaoFirstId);
          zhaoPass(true, zhaoName + ' 后台分页按钮实际读取第二页并替换记录');
        }
        await zhaoPage.locator('#zhao-admin-add').click(); await zhaoPage.locator('#zhao-admin-save:enabled').waitFor();
        const zhaoBody = { ...zhaoBodies[zhaoEntity] }, zhaoPrefix = '浏览器' + zhaoName + zhaoEntity;
        if (zhaoEntity === 'users') { zhaoBody.zhaoUsername = 'zhao' + zhaoName + 'Viewer'; zhaoBody.zhaoEmail = zhaoBody.zhaoUsername + '@example.org'; zhaoBody.zhaoDisplayName = zhaoPrefix; }
        else { zhaoBody.zhaoId = 'zhao-ui-' + zhaoName.toLowerCase() + '-' + zhaoEntity; zhaoBody[zhaoEntity === 'events' ? 'zhaoTitle' : 'zhaoName'] = zhaoPrefix; }
        for (const [zhaoKey, zhaoValue] of Object.entries(zhaoBody)) {
          const zhaoInput = zhaoPage.locator('#zhao-field-' + zhaoKey); if (!await zhaoInput.count()) continue;
          const zhaoType = await zhaoInput.getAttribute('type'), zhaoTag = await zhaoInput.evaluate((zhaoElement) => zhaoElement.tagName);
          if (zhaoType === 'checkbox') await zhaoInput.setChecked(zhaoValue);
          else if (zhaoTag === 'SELECT') await zhaoInput.selectOption(String(zhaoValue ?? ''));
          else await zhaoInput.fill(String(zhaoValue ?? ''));
        }
        if (zhaoEntity === 'events') {
          await zhaoPage.locator('#zhao-file-upload').setInputFiles({ name: 'browser.jpg', mimeType: 'image/jpeg', buffer: zhaoImageBytes });
          await zhaoPage.getByText('图片已保存，可继续填写并保存内容。', { exact: true }).waitFor();
          zhaoPass(true, zhaoName + ' 原生后台表单实际上传并自动选中本地图片');
        }
        await zhaoPage.locator('#zhao-admin-save').click(); await zhaoPage.locator('#zhao-admin-editor').waitFor({ state: 'hidden' });
        await zhaoPage.locator('#zhao-admin-keyword').fill(zhaoEntity === 'users' ? zhaoBody.zhaoUsername : zhaoPrefix);
        await zhaoPage.locator('#zhao-admin-search button[type="submit"]').click();
        await zhaoPage.locator('#zhao-admin-table-body tr').waitFor();
        zhaoAssert.equal(await zhaoPage.locator('#zhao-admin-table-body tr').count(), 1);
        await zhaoPage.locator('.zhao-admin-edit').click(); await zhaoPage.locator('#zhao-admin-save:enabled').waitFor();
        await zhaoPage.locator('#zhao-field-' + (zhaoEntity === 'users' ? 'zhaoDisplayName' : zhaoEntity === 'events' ? 'zhaoTitle' : 'zhaoName')).fill(zhaoPrefix + '修改');
        await zhaoPage.locator('#zhao-admin-save').click(); await zhaoPage.locator('#zhao-admin-editor').waitFor({ state: 'hidden' });
        await zhaoPage.getByText(zhaoPrefix + '修改', { exact: true }).waitFor();
        if (zhaoEntity === 'events') await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-admin-event.png') });
        await zhaoPage.locator('.zhao-admin-delete').click(); await zhaoPage.locator('#zhao-admin-delete-confirm').click();
        await zhaoPage.getByText('暂无匹配记录，可清除搜索或新增数据。', { exact: true }).waitFor();
        zhaoPass(true, zhaoName + ' 原生后台新增/搜索/打开详情编辑/删除：' + zhaoEntity);
      }
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/index.html');
      await zhaoPage.locator('#zhao-admin-chart svg').waitFor();
      const zhaoTotals = await zhaoApi('GET', '/api/admin/stat/overview', undefined, zhaoAdmin.zhaoToken);
      zhaoAssert.deepEqual(await zhaoPage.locator('.zhao-chart-bar').evaluateAll((zhaoBars) => zhaoBars.map((zhaoBar) => Number(zhaoBar.dataset.zhaoCount))), zhaoTotals.zhaoCategories.map((zhaoItem) => zhaoItem.zhaoCount));
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-dashboard.png') });
      zhaoPass(true, zhaoName + ' 真实统计接口驱动SVG图表，与数据库聚合一致');
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/commerce.html?entity=banners&page=999');
      await zhaoPage.locator('#zhao-commerce-results[aria-busy="false"]').waitFor();
      zhaoAssert.equal(new URL(zhaoPage.url()).searchParams.get('page'), '1');
      zhaoAssert.deepEqual(await zhaoPage.locator('#zhao-commerce-entity option').evaluateAll((zhaoOptions) => zhaoOptions.map((zhaoOption) => zhaoOption.value)), ['banners', 'orders', 'reviews', 'videos']);
      zhaoPass(true, zhaoName + ' 业务管理仅四类真实实体，超出末页自动回到有效页');
      await zhaoPage.route('**/api/admin/videos?*', async (zhaoRoute) => { await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 450)); await zhaoRoute.continue().catch(() => {}); });
      await zhaoPage.locator('#zhao-commerce-keyword').fill('zhao-no-matching-review');
      await zhaoPage.locator('#zhao-commerce-entity').selectOption('videos'); await zhaoPage.locator('#zhao-commerce-entity').selectOption('reviews');
      await zhaoPage.getByText('暂无匹配记录，可清除搜索或切换管理类型。', { exact: true }).waitFor();
      await zhaoPage.waitForTimeout(600); zhaoAssert.equal(await zhaoPage.locator('#zhao-commerce-results article').count(), 0);
      zhaoPass(true, zhaoName + ' 慢视频请求后立即切评价，旧响应不覆盖新结果');
      await zhaoPage.locator('#zhao-commerce-keyword').fill('');
      await zhaoPage.unroute('**/api/admin/videos?*');
      await zhaoPage.route('**/api/admin/banners?*', (zhaoRoute) => zhaoRoute.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '浏览器故障夹具', data: null }) }));
      await zhaoPage.locator('#zhao-commerce-entity').selectOption('banners'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).waitFor();
      zhaoAssert.equal(await zhaoPage.locator('#zhao-commerce-results article').count(), 0); zhaoAssert.equal(await zhaoPage.locator('#zhao-commerce-pages button').count(), 0);
      await zhaoPage.unroute('**/api/admin/banners?*'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoPage.locator('#zhao-commerce-results article').first().waitFor();
      zhaoPass(true, zhaoName + ' 业务列表503清空旧结果/分页，解除故障可原地重试（浏览器故障夹具）');
      await zhaoPage.setViewportSize({ width: 390, height: 844 });
      zhaoAssert.ok(await zhaoPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      zhaoPass(true, zhaoName + ' 业务后台390px无页面级水平溢出');
      const zhaoUiEvent = { ...zhaoBodies.events, zhaoId: 'zhao-journey-' + zhaoName.toLowerCase(), zhaoTitle: '隔离浏览器预约闭环' + zhaoName, zhaoStock: 2 };
      await zhaoApi('POST', '/api/admin/events', zhaoUiEvent, zhaoAdmin.zhaoToken);
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/detail.html?id=' + zhaoUiEvent.zhaoId); await zhaoPage.locator('#zhao-reserve:enabled').click();
      await zhaoPage.getByRole('button', { name: '确认提交预约', exact: true }).click(); await zhaoPage.waitForURL('**/orders.html?id=*');
      const zhaoOrderId = new URL(zhaoPage.url()).searchParams.get('id'); await zhaoPage.locator('[data-zhao-id="' + zhaoOrderId + '"]').waitFor();
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/commerce.html?entity=orders');
      for (const zhaoLabel of ['确认预约', '完成预约']) {
        await zhaoPage.locator('[data-zhao-id="' + zhaoOrderId + '"]').getByRole('button', { name: zhaoLabel, exact: true }).click();
        const zhaoResponse = zhaoPage.waitForResponse((zhaoReply) => zhaoReply.url().endsWith('/api/admin/orders/' + zhaoOrderId + '/status') && zhaoReply.status() === 200);
        await zhaoPage.getByRole('button', { name: '确认操作', exact: true }).click(); await zhaoResponse;
        await zhaoPage.locator('#zhao-commerce-results[aria-busy="false"]').waitFor();
      }
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/orders.html');
      await zhaoPage.locator('[data-zhao-id="' + zhaoOrderId + '"]').getByRole('button', { name: '提交评价', exact: true }).click();
      await zhaoPage.locator('#zhao-review-content').fill('浏览器隔离流程评价，不代表实际观演口碑');
      const zhaoReviewResponse = zhaoPage.waitForResponse((zhaoReply) => zhaoReply.url().endsWith('/api/reviews') && zhaoReply.request().method() === 'POST' && zhaoReply.status() === 200);
      await zhaoPage.locator('#zhao-common-dialog').getByRole('button', { name: '提交评价', exact: true }).click(); await zhaoReviewResponse;
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/detail.html?id=' + zhaoUiEvent.zhaoId); await zhaoPage.getByText('浏览器隔离流程评价，不代表实际观演口碑', { exact: true }).waitFor();
      await zhaoPage.getByText('浏览器隔离流程评价，不代表实际观演口碑', { exact: true }).scrollIntoViewIfNeeded();
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-journey.png') });
      zhaoPass(true, zhaoName + ' 真实页面详情预约→本人订单→后台确认/完成→提交评价→详情读取闭环（仅隔离库）');
      zhaoAssert.deepEqual(zhaoErrors, [], zhaoName + ' 浏览器脚本错误');
      zhaoPass(true, zhaoName + ' 后台及预约流程无浏览器脚本异常');
    } finally { await zhaoContext.close(); await zhaoBrowser.close(); }
  }
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); const zhaoBefore = zhaoSnapshot();
  const zhaoResult = await zhaoIsolatedRuntime(zhaoPass, zhaoWorkflow, { zhaoLegacyFlagProbe: true });
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '正式12表/71素材/两份私有配置不变，测试夹具只在本轮独立实例');
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta, zhaoPassed: true, zhaoCheckCount: zhaoChecks.length, zhaoChecks, ...zhaoResult, zhaoCloudCalls: 0, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoHistoricalTablesRetained: true, zhaoLegacyTrueFlagIgnored: true }, null, 2) + '\n');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-http-evidence.json'), JSON.stringify({ zhaoMeta, zhaoExamples }, null, 2) + '\n');
  console.log('第七项全部通过：' + zhaoChecks.length + '项；原8081未重启，云端模型0次。');
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
module.exports = { zhaoRun, zhaoSnapshot };
