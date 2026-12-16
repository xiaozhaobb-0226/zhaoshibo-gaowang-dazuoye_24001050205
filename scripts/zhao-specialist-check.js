// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoOs = require('node:os');
const zhaoZlib = require('node:zlib');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-08');
const zhaoChecks = [], zhaoRequests = [], zhaoCache = [];
const zhaoRedact = (zhaoValue) => JSON.parse(JSON.stringify(zhaoValue, (zhaoKey, zhaoItem) => /password|token|secret|authorization/iu.test(zhaoKey) ? '[redacted]' : zhaoItem));
function zhaoPass(zhaoCondition, zhaoText) { zhaoAssert.ok(zhaoCondition, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
function zhaoPng(zhaoWidth = 1, zhaoHeight = 1, zhaoPixels = true) {
  const zhaoChunk = (zhaoType, zhaoBody) => {
    const zhaoData = Buffer.concat([Buffer.from(zhaoType), zhaoBody]), zhaoSize = Buffer.alloc(4), zhaoChecksum = Buffer.alloc(4); let zhaoCrc = 0xffffffff;
    for (const zhaoByte of zhaoData) { zhaoCrc ^= zhaoByte; for (let zhaoBit = 0; zhaoBit < 8; zhaoBit += 1) zhaoCrc = (zhaoCrc >>> 1) ^ ((zhaoCrc & 1) ? 0xedb88320 : 0); }
    zhaoSize.writeUInt32BE(zhaoBody.length); zhaoChecksum.writeUInt32BE((zhaoCrc ^ 0xffffffff) >>> 0); return Buffer.concat([zhaoSize, zhaoData, zhaoChecksum]);
  };
  const zhaoHeader = Buffer.alloc(13); zhaoHeader.writeUInt32BE(zhaoWidth); zhaoHeader.writeUInt32BE(zhaoHeight, 4); zhaoHeader[8] = 8; zhaoHeader[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), zhaoChunk('IHDR', zhaoHeader), ...(zhaoPixels ? [zhaoChunk('IDAT', zhaoZlib.deflateSync(Buffer.from([0, 40, 150, 250]))), zhaoChunk('IEND', Buffer.alloc(0))] : [])]);
}
async function zhaoWorkflow(zhaoRuntime) {
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken, zhaoExpected = 200, zhaoContentType) => {
    const zhaoMultipart = zhaoBody instanceof FormData;
    const zhaoResponse = await fetch(zhaoRuntime.zhaoBase + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(20000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoContentType ? { 'Content-Type': zhaoContentType } : zhaoBody !== undefined && !zhaoMultipart ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody === undefined ? {} : { body: zhaoMultipart || zhaoContentType || typeof zhaoBody === 'string' ? zhaoBody : JSON.stringify(zhaoBody) }) });
    zhaoAssert.equal(zhaoResponse.status, zhaoExpected, zhaoMethod + ' ' + zhaoRoute);
    const zhaoReply = await zhaoResponse.json(); zhaoAssert.equal(zhaoReply.code, zhaoExpected < 400 ? 0 : zhaoExpected);
    zhaoAssert.deepEqual(Object.keys(zhaoReply).sort(), ['code', 'data', 'message']);
    zhaoAssert.equal(zhaoResponse.headers.get('cache-control'), 'no-store');
    if (zhaoExpected >= 400) { zhaoAssert.equal(zhaoReply.data, null); zhaoAssert.ok(!/java\.sql|Exception|jdbc:|[A-Z]:\\|stacktrace/u.test(JSON.stringify(zhaoReply))); }
    zhaoRequests.push({ zhaoMethod, zhaoRoute, zhaoStatus: zhaoExpected, zhaoResponse: zhaoRedact(zhaoReply) });
    return zhaoReply.data;
  };
  const zhaoLogin = () => zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoRuntime.zhaoAdminUsername, zhaoPassword: zhaoRuntime.zhaoAdminPassword });
  const zhaoAdmin = await zhaoLogin(), zhaoToken = zhaoAdmin.zhaoToken;
  const zhaoOpenApi = await (await fetch(zhaoRuntime.zhaoBase + '/v3/api-docs')).json();
  const zhaoPaths = Object.entries(zhaoOpenApi.paths).filter(([zhaoRoute]) => zhaoRoute.startsWith('/api/'));
  const zhaoOperations = zhaoPaths.flatMap(([zhaoRoute, zhaoMethods]) => Object.entries(zhaoMethods).filter(([zhaoMethod]) => ['get', 'post', 'put', 'delete', 'patch'].includes(zhaoMethod)).map(([zhaoMethod, zhaoDefinition]) => ({ zhaoMethod, zhaoRoute, zhaoDefinition })));
  zhaoPass(zhaoPaths.length === 43 && zhaoOperations.length === 47, 'Swagger实际43业务路径/47操作，静态页面路由不混算');
  zhaoPass(zhaoOperations.filter((zhaoItem) => zhaoItem.zhaoRoute.startsWith('/api/admin/')).every((zhaoItem) => zhaoItem.zhaoDefinition.security?.some((zhaoSecurity) => Object.hasOwn(zhaoSecurity, 'zhaoBearer'))), '所有管理操作声明同一Bearer JWT，公开登录不误标鉴权');
  zhaoAssert.ok(!zhaoOpenApi.paths['/api/auth/login'].post.security);
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-openapi.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoScope: 'actual same-source isolated JAR' }, ...zhaoOpenApi }, null, 2) + '\n');
  const zhaoKey = 'zhao:web:categories';
  await zhaoRuntime.zhaoRedis('DEL', zhaoKey);
  let zhaoCategories = await zhaoApi('GET', '/api/categories');
  const zhaoFirstCache = await zhaoRuntime.zhaoRedis('GET', zhaoKey), zhaoTtl = Number(await zhaoRuntime.zhaoRedis('TTL', zhaoKey));
  zhaoAssert.deepEqual(JSON.parse(zhaoFirstCache), zhaoCategories.zhaoList);
  zhaoPass(zhaoTtl > 0 && zhaoTtl <= 60, '首次分类查询实际填充Redis JSON，TTL不超过60秒');
  await zhaoRuntime.zhaoRedis('PEXPIRE', zhaoKey, 45000); await zhaoApi('GET', '/api/categories');
  const zhaoHitTtl = Number(await zhaoRuntime.zhaoRedis('PTTL', zhaoKey));
  zhaoPass(zhaoHitTtl > 0 && zhaoHitTtl <= 45000, '再次读取命中真实缓存，不把TTL重置成60秒');
  zhaoCache.push({ zhaoAction: 'cache fill / hit', zhaoInitialTtlSeconds: zhaoTtl, zhaoHitTtlMilliseconds: zhaoHitTtl });
  const zhaoCategory = { zhaoId: 'zhao-specialist-category', zhaoName: '隔离专项分类', zhaoSort: 9876 };
  for (const [zhaoMethod, zhaoSuffix, zhaoBody, zhaoExpectedName] of [['POST', '', zhaoCategory, zhaoCategory.zhaoName], ['PUT', '/' + zhaoCategory.zhaoId, { zhaoName: '隔离专项已修改', zhaoSort: 9877 }, '隔离专项已修改']]) {
    await zhaoApi(zhaoMethod, '/api/admin/categories' + zhaoSuffix, zhaoBody, zhaoToken);
    zhaoAssert.equal(await zhaoRuntime.zhaoRedis('EXISTS', zhaoKey), '0');
    zhaoCategories = await zhaoApi('GET', '/api/categories'); zhaoAssert.ok(zhaoCategories.zhaoList.some((zhaoItem) => zhaoItem.zhaoName === zhaoExpectedName));
    zhaoPass(true, zhaoMethod + '实际MyBatis-Plus事务提交后缓存失效，下一请求读到新分类');
  }
  const zhaoBeforeConflict = await zhaoRuntime.zhaoRedis('GET', zhaoKey);
  await zhaoApi('POST', '/api/admin/categories', zhaoCategory, zhaoToken, 409);
  zhaoAssert.equal(await zhaoRuntime.zhaoRedis('GET', zhaoKey), zhaoBeforeConflict);
  zhaoPass(true, '数据库唯一约束409回滚，不清掉正确的分类缓存');
  const zhaoList = await zhaoApi('GET', '/api/admin/categories?kw=' + encodeURIComponent('隔离专项') + '&size=1', undefined, zhaoToken);
  zhaoAssert.equal(zhaoList.zhaoTotal, 1); zhaoAssert.equal(zhaoList.zhaoList[0].zhaoId, zhaoCategory.zhaoId);
  await zhaoApi('DELETE', '/api/admin/categories/' + zhaoCategory.zhaoId, undefined, zhaoToken);
  zhaoAssert.equal(await zhaoRuntime.zhaoRedis('EXISTS', zhaoKey), '0');
  await zhaoApi('GET', '/api/admin/categories/' + zhaoCategory.zhaoId, undefined, zhaoToken, 404);
  zhaoPass(true, 'MyBatis-Plus新增/修改/分页搜索/删除/404闭环仅在隔离库');
  await zhaoRuntime.zhaoRedis('SET', zhaoKey, '{damaged-json', 'EX', 60);
  zhaoCategories = await zhaoApi('GET', '/api/categories');
  zhaoAssert.deepEqual(JSON.parse(await zhaoRuntime.zhaoRedis('GET', zhaoKey)), zhaoCategories.zhaoList);
  await zhaoRuntime.zhaoRedis('PEXPIRE', zhaoKey, 80); await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 140));
  zhaoAssert.equal(await zhaoRuntime.zhaoRedis('EXISTS', zhaoKey), '0'); await zhaoApi('GET', '/api/categories');
  zhaoPass(Number(await zhaoRuntime.zhaoRedis('TTL', zhaoKey)) > 0, '损坏缓存自动重建；真实过期后重新填充');
  for (const zhaoRoute of ['/api/events?page=0', '/api/events?size=51', '/api/events?page=1.5', '/api/events?sort=invalid', '/api/events?minPrice=4&maxPrice=1']) {
    await zhaoApi('GET', zhaoRoute, undefined, undefined, 400); zhaoPass(true, '绕过前台控件直接请求非法筛选400：' + zhaoRoute);
  }
  await zhaoApi('POST', '/api/admin/categories', '{', zhaoToken, 400);
  await zhaoApi('POST', '/api/admin/categories', { zhaoName: '格式校验', zhaoSort: -1 }, zhaoToken, 400);
  await zhaoApi('POST', '/api/admin/categories', { ...zhaoCategory, zhaoUnknown: 'forbidden' }, zhaoToken, 400);
  const zhaoInjection = await zhaoApi('GET', '/api/admin/categories?kw=' + encodeURIComponent("' OR 1=1 --"), undefined, zhaoToken);
  zhaoPass(zhaoInjection.zhaoTotal === 0, 'JSON解析、BeanValidation、未知字段及参数化查询拒绝非法请求');
  await zhaoApi('POST', '/api/admin/categories', '{', undefined, 401);
  const zhaoUserPassword = 'ZhaoSpecialist9' + zhaoCrypto.randomBytes(10).toString('hex');
  await zhaoApi('POST', '/api/auth/register', { zhaoUsername: 'zhaoSpecialistViewer', zhaoPassword: zhaoUserPassword, zhaoEmail: 'specialist@example.org', zhaoDisplayName: '隔离专项观众' });
  const zhaoUser = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: 'zhaoSpecialistViewer', zhaoPassword: zhaoUserPassword });
  await zhaoApi('GET', '/api/admin/options', undefined, zhaoUser.zhaoToken, 403);
  await zhaoApi('GET', '/api/me', undefined, zhaoUser.zhaoToken);
  const zhaoClaims = JSON.parse(Buffer.from(zhaoUser.zhaoToken.split('.')[1], 'base64url'));
  zhaoAssert.ok(Number(await zhaoRuntime.zhaoRedis('TTL', 'zhao:web:session:' + zhaoClaims.jti)) > 28000);
  await zhaoApi('GET', '/api/me', undefined, zhaoUser.zhaoToken.slice(0, -4) + 'xxxx', 401);
  await zhaoApi('POST', '/api/auth/logout', undefined, zhaoUser.zhaoToken); await zhaoApi('GET', '/api/me', undefined, zhaoUser.zhaoToken, 401);
  zhaoPass(true, 'JWT真实签发/Redis会话TTL、匿名401、普通403、篡改与注销失效');
  const zhaoUpload = (zhaoBytes, zhaoName = 'zhaoFile', zhaoFilename = 'test.png', zhaoMime = 'image/png') => { const zhaoBody = new FormData(); zhaoBody.append(zhaoName, new Blob([zhaoBytes], { type: zhaoMime }), zhaoFilename); return zhaoBody; };
  const zhaoCountFiles = () => Number(zhaoMysql('SELECT COUNT(*) FROM zhao_files', zhaoRuntime.zhaoConfig));
  const zhaoPngBytes = zhaoPng();
  const zhaoOptions = await zhaoApi('GET', '/api/admin/options', undefined, zhaoToken);
  const zhaoJpeg = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoOptions.zhaoImages.find((zhaoName) => zhaoName.endsWith('.jpg'))));
  for (const [zhaoName, zhaoBytes, zhaoMime] of [['PNG', zhaoPngBytes, 'image/png'], ['JPEG', zhaoJpeg, 'image/jpeg']]) {
    const zhaoFile = await zhaoApi('POST', '/api/admin/files', zhaoUpload(zhaoBytes, 'zhaoFile', '../../outside.' + zhaoName.toLowerCase(), zhaoMime), zhaoToken);
    zhaoAssert.match(zhaoFile.zhaoFilename, /^zhao-upload-[a-f0-9]{32}\.png$/u);
    const zhaoStored = zhaoFs.readFileSync(zhaoPath.join(zhaoRuntime.zhaoUploads, zhaoFile.zhaoFilename));
    zhaoAssert.deepEqual([...zhaoStored.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]); zhaoAssert.equal(zhaoStored.length, zhaoFile.zhaoSize);
    zhaoPass(true, zhaoName + '实际解码/重编码/UUID命名/入库，忽略危险原文件名');
  }
  const zhaoBeforeFiles = zhaoCountFiles(), zhaoBeforeNames = zhaoFs.readdirSync(zhaoRuntime.zhaoUploads).sort();
  const zhaoCases = [
    ['缺少zhaoFile', zhaoUpload(zhaoPngBytes, 'wrongField'), 400],
    ['空图片', zhaoUpload(Buffer.alloc(0)), 400],
    ['伪装图片正文', zhaoUpload(Buffer.from('not an image')), 400],
    ['SVG脚本', zhaoUpload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')), 400],
    ['截断PNG', zhaoUpload(zhaoPngBytes.subarray(0, 12)), 400],
    ['超过1600万像素', zhaoUpload(zhaoPng(4001, 4000, false)), 400],
    ['超过5MiB单文件', zhaoUpload(Buffer.alloc(5 * 1024 * 1024 + 1)), 413],
    ['超过6MiB请求', zhaoUpload(Buffer.alloc(6 * 1024 * 1024 + 1)), 413]
  ];
  for (const [zhaoName, zhaoBody, zhaoStatus] of zhaoCases) { await zhaoApi('POST', '/api/admin/files', zhaoBody, zhaoToken, zhaoStatus); zhaoPass(zhaoCountFiles() === zhaoBeforeFiles, zhaoName + '返回统一' + zhaoStatus + '且不新增文件记录'); }
  for (const [zhaoName, zhaoType, zhaoBody, zhaoStatus] of [['非multipart JSON', 'application/json', '{}', 415], ['缺少boundary', 'multipart/form-data', 'invalid', 400], ['截断multipart', 'multipart/form-data; boundary=zhao-broken', '--zhao-broken\r\nContent-Disposition: form-data; name="zhaoFile"; filename="image.png"\r\n\r\ntruncated', 400]]) {
    await zhaoApi('POST', '/api/admin/files', zhaoBody, zhaoToken, zhaoStatus, zhaoType); zhaoPass(zhaoCountFiles() === zhaoBeforeFiles, zhaoName + '真实HTTP' + zhaoStatus + '及统一JSON，不误报500');
  }
  zhaoAssert.deepEqual(zhaoFs.readdirSync(zhaoRuntime.zhaoUploads).sort(), zhaoBeforeNames);
  zhaoPass(true, '所有上传客户端失败均不残留落盘文件');
  zhaoMysql("CREATE TRIGGER zhao_upload_reject BEFORE INSERT ON zhao_files FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='zhao isolated rollback probe'", zhaoRuntime.zhaoConfig);
  try { await zhaoApi('POST', '/api/admin/files', zhaoUpload(zhaoPngBytes), zhaoToken, 500); }
  finally { zhaoMysql('DROP TRIGGER zhao_upload_reject', zhaoRuntime.zhaoConfig); }
  zhaoAssert.deepEqual(zhaoFs.readdirSync(zhaoRuntime.zhaoUploads).sort(), zhaoBeforeNames); zhaoAssert.equal(zhaoCountFiles(), zhaoBeforeFiles);
  zhaoPass(true, '隔离MySQL真实插入失败500，事务回滚并删除已写入图片');
  const zhaoUploads = zhaoPath.resolve(zhaoRuntime.zhaoUploads), zhaoHeld = zhaoUploads + '-zhao-held';
  zhaoAssert.ok(zhaoUploads.startsWith(zhaoPath.resolve(zhaoOs.tmpdir()) + zhaoPath.sep) && !zhaoUploads.startsWith(zhaoRoot + zhaoPath.sep));
  zhaoAssert.equal(zhaoPath.dirname(zhaoUploads), zhaoPath.dirname(zhaoHeld)); zhaoAssert.ok(!zhaoFs.existsSync(zhaoHeld));
  zhaoFs.renameSync(zhaoUploads, zhaoHeld);
  try {
    zhaoFs.writeFileSync(zhaoUploads, 'isolated I/O failure fixture');
    await zhaoApi('POST', '/api/admin/files', zhaoUpload(zhaoPngBytes), zhaoToken, 500);
  } finally { if (zhaoFs.existsSync(zhaoUploads) && zhaoFs.statSync(zhaoUploads).isFile()) zhaoFs.unlinkSync(zhaoUploads); zhaoFs.renameSync(zhaoHeld, zhaoUploads); }
  zhaoPass(zhaoCountFiles() === zhaoBeforeFiles, '仅临时上传目录制造实际I/O失败500，不误归为客户端400，随后恢复目录');
  await zhaoApi('PUT', '/api/events', {}, undefined, 405); await zhaoApi('GET', '/api/events/zhao-missing-step08', undefined, undefined, 404);
  const zhaoMarker = 'zhaoSecretProbe' + zhaoCrypto.randomBytes(12).toString('hex');
  await zhaoApi('GET', '/api/events?kw=' + zhaoMarker + '&password=' + zhaoMarker);
  await zhaoSwaggerCheck(zhaoRuntime, zhaoDirectory, zhaoPass, zhaoToken);
  const { zhaoPostmanCheck } = require('./zhao-postman-check');
  const zhaoPostmanResult = await zhaoPostmanCheck(zhaoRuntime, zhaoToken, zhaoDirectory, zhaoPass);
  await zhaoRuntime.zhaoRedis('SET', 'zhao:web:limit:auth:127.0.0.1', 40, 'EX', 900);
  await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoRuntime.zhaoAdminUsername, zhaoPassword: zhaoRuntime.zhaoAdminPassword }, undefined, 429);
  await zhaoRuntime.zhaoRedis('DEL', 'zhao:web:limit:auth:127.0.0.1');
  zhaoPass(true, '独立Redis计数达到上限时真实Lua限流429，并恢复本轮计数');
  await zhaoApi('POST', '/api/auth/logout', undefined, zhaoToken);
  await zhaoRuntime.zhaoRedis('SHUTDOWN', 'NOSAVE').catch(() => {});
  await zhaoAssert.rejects(zhaoRuntime.zhaoRedis('PING'));
  try { await zhaoApi('GET', '/api/categories', undefined, undefined, 503); zhaoPass(true, '只停本轮临时Redis，分类请求实际503而非伪造响应'); }
  finally { await zhaoRuntime.zhaoRedisRestart(); }
  await zhaoApi('GET', '/api/categories'); zhaoPass(true, '本轮Redis恢复后同一Java无需重启即可继续读取');
  await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 250));
  const zhaoLog = zhaoFs.readFileSync(zhaoRuntime.zhaoLogPath, 'utf8');
  for (const zhaoSecret of [zhaoRuntime.zhaoAdminPassword, zhaoRuntime.zhaoJwtSecret, zhaoRuntime.zhaoConfig.zhaoPassword, zhaoUserPassword, zhaoUser.zhaoToken, zhaoToken, zhaoMarker]) zhaoAssert.ok(!zhaoLog.includes(zhaoSecret), '日志不得包含口令、JWT、密钥、JSON或查询串探针');
  const zhaoLines = zhaoLog.split(/\r?\n/u).map((zhaoLine) => zhaoLine.match(/http method=[A-Z]+ path=[a-zA-Z0-9/_-]+ status=\d+ elapsedMs=\d+/u)?.[0]).filter(Boolean);
  for (const zhaoStatus of [200, 400, 401, 403, 404, 405, 409, 413, 415, 429, 500, 503]) zhaoAssert.ok(zhaoLines.some((zhaoLine) => zhaoLine.includes('status=' + zhaoStatus + ' ')), '缺少实际HTTP日志状态' + zhaoStatus);
  zhaoPass(true, '实际日志含成功、鉴权/解析失败及500/503，且不含密码/密钥/完整JWT/查询串');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-log-evidence.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoScope: 'whitelisted lines extracted from actual disposable Java rolling log; not full private log', zhaoNoSecrets: true, zhaoHttpLines: zhaoLines }, null, 2) + '\n');
  return zhaoPostmanResult;
}

async function zhaoSwaggerCheck(zhaoRuntime, zhaoDirectory, zhaoPass, zhaoToken) {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 1280, height: 950 } });
    try {
      const zhaoPage = await zhaoContext.newPage(), zhaoExternal = [];
      zhaoPage.on('request', (zhaoRequest) => { if (new URL(zhaoRequest.url()).origin !== zhaoRuntime.zhaoBase) zhaoExternal.push(zhaoRequest.url()); });
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/swagger-ui.html');
      const zhaoBlock = zhaoPage.locator('.opblock').filter({ has: zhaoPage.locator('.opblock-summary-path[data-path="/api/events"]') }).filter({ hasText: 'GET' });
      await zhaoBlock.locator('.opblock-summary').click(); await zhaoBlock.getByRole('button', { name: 'Try it out' }).click();
      const zhaoResponse = zhaoPage.waitForResponse((zhaoReply) => zhaoReply.url().startsWith(zhaoRuntime.zhaoBase + '/api/events') && zhaoReply.status() === 200);
      await zhaoBlock.getByRole('button', { name: 'Execute', exact: true }).click(); await zhaoResponse;
      await zhaoBlock.locator('.live-responses-table').waitFor();
      await zhaoBlock.locator('.live-responses-table').scrollIntoViewIfNeeded();
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-swagger.png') });
      zhaoPass(zhaoExternal.length === 0, zhaoName + '实际打开本地Swagger并Try it out执行列表200，无CDN');
      const zhaoPrivate = zhaoPage.locator('.opblock').filter({ has: zhaoPage.locator('.opblock-summary-path[data-path="/api/me"]') });
      await zhaoPrivate.locator('.opblock-summary').click(); await zhaoPrivate.getByRole('button', { name: 'Try it out' }).click();
      await zhaoPrivate.getByRole('button', { name: 'Execute', exact: true }).click();
      await zhaoPrivate.locator('.response-col_status').filter({ hasText: '401' }).waitFor();
      await zhaoPage.locator('.auth-wrapper .authorize').click();
      const zhaoDialog = zhaoPage.locator('.dialog-ux');
      await zhaoDialog.locator('input[type="text"]').fill(zhaoToken);
      await zhaoDialog.getByRole('button', { name: 'Apply credentials', exact: true }).click();
      await zhaoDialog.getByRole('button', { name: 'Close', exact: true }).click();
      const zhaoAuthorized = zhaoPage.waitForResponse((zhaoReply) => zhaoReply.url().endsWith('/api/me') && zhaoReply.status() === 200);
      await zhaoPrivate.getByRole('button', { name: 'Execute', exact: true }).click(); await zhaoAuthorized;
      zhaoPass(true, zhaoName + 'Swagger匿名本人接口401，Authorize后真实带JWT读取200');
    } finally { await zhaoContext.close(); await zhaoBrowser.close(); }
  }
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); const zhaoBefore = zhaoSnapshot(); let zhaoPostman;
  const zhaoRuntime = await zhaoIsolatedRuntime(zhaoPass, async (zhaoContext) => { zhaoPostman = await zhaoWorkflow(zhaoContext); });
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '正式12表/71素材/私有配置不变，本轮测试实例均已停止');
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta, zhaoPassed: true, zhaoCheckCount: zhaoChecks.length, zhaoChecks, ...zhaoRuntime, zhaoPostman, zhaoCloudCalls: 0, zhaoOriginalDataAssetsConfigsUnchanged: true }, null, 2) + '\n');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-http-evidence.json'), JSON.stringify({ zhaoMeta, zhaoRequests, zhaoCache, zhaoScope: 'actual same-source disposable Java/MySQL/Redis; no official business/production writes or cloud model calls' }, null, 2) + '\n');
  console.log('第八项实际专项通过：' + zhaoChecks.length + '项。');
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
module.exports = { zhaoRun };
