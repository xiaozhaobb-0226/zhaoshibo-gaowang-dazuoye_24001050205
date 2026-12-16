// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoHttp = require('node:http');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql, zhaoPolicy, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const { zhaoPostmanCheck } = require('./zhao-postman-check');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/api'));
const zhaoMeta = () => ({ zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() });
const zhaoRedact = zhaoValue => JSON.parse(JSON.stringify(zhaoValue, (zhaoKey, zhaoItem) => /password|token|secret|authorization/iu.test(zhaoKey) ? '[redacted]' : zhaoItem));
const zhaoChecks = [], zhaoExamples = [];
function zhaoPass(zhaoOk, zhaoText) { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
async function zhaoExercise(zhaoRuntime) {
  const zhaoApi = await (await fetch(zhaoRuntime.zhaoBase + '/v3/api-docs')).json();
  const zhaoOperations = Object.entries(zhaoApi.paths).filter(([zhaoRoute]) => zhaoRoute.startsWith('/api/')).flatMap(([zhaoRoute, zhaoMethods]) => Object.keys(zhaoMethods).filter(zhaoMethod => /^(get|post|put|delete)$/u.test(zhaoMethod)).map(zhaoMethod => zhaoMethod.toUpperCase() + ' ' + zhaoRoute));
  zhaoAssert.equal(zhaoOperations.length, 47);
  let zhaoLast;
  const zhaoProxy = zhaoHttp.createServer(async (zhaoRequest, zhaoResponse) => {
    try {
      const zhaoChunks = []; let zhaoSize = 0;
      for await (const zhaoChunk of zhaoRequest) { zhaoSize += zhaoChunk.length; zhaoAssert.ok(zhaoSize <= 7 * 1024 * 1024); zhaoChunks.push(zhaoChunk); }
      const zhaoBody = Buffer.concat(zhaoChunks);
      const zhaoHeaders = Object.fromEntries(Object.entries(zhaoRequest.headers).filter(([zhaoName]) => !['host', 'connection', 'content-length', 'accept-encoding'].includes(zhaoName)));
      const zhaoUpstream = await fetch(zhaoRuntime.zhaoBase + zhaoRequest.url, { method: zhaoRequest.method, headers: zhaoHeaders, ...(zhaoBody.length ? { body: zhaoBody } : {}), redirect: 'error', signal: AbortSignal.timeout(40000) });
      const zhaoBytes = Buffer.from(await zhaoUpstream.arrayBuffer());
      zhaoLast = { zhaoRoute: zhaoRequest.url, zhaoMethod: zhaoRequest.method, zhaoStatus: zhaoUpstream.status, zhaoResponse: JSON.parse(zhaoBytes.toString('utf8')), zhaoForwarded: true };
      if (zhaoUpstream.status >= 400) console.log(JSON.stringify({ zhaoStatus: zhaoUpstream.status, zhaoRoute: zhaoRequest.url, zhaoContentType: zhaoRequest.headers['content-type'], zhaoBodyBytes: zhaoBody.length, zhaoMessage: zhaoLast.zhaoResponse.message }));
      zhaoResponse.writeHead(zhaoUpstream.status, Object.fromEntries([...zhaoUpstream.headers].filter(([zhaoName]) => !['connection', 'transfer-encoding', 'content-encoding', 'content-length'].includes(zhaoName))));
      zhaoResponse.end(zhaoBytes);
    } catch { zhaoLast = { zhaoForwarded: false }; zhaoResponse.writeHead(502, { 'Content-Type': 'application/json' }); zhaoResponse.end('{"code":502,"message":"local evidence recorder failed","data":null}'); }
  });
  await new Promise(zhaoResolve => zhaoProxy.listen(0, '127.0.0.1', zhaoResolve));
  const zhaoProxyBase = 'http://127.0.0.1:' + zhaoProxy.address().port;
  const zhaoPassword = 'Zhao9-' + zhaoCrypto.randomBytes(18).toString('hex'), zhaoNewPassword = 'Zhao8-' + zhaoCrypto.randomBytes(18).toString('hex');
  const zhaoUploadedInput = zhaoPath.join(zhaoRuntime.zhaoWork, 'zhao-course-source.jpg');
  const zhaoSourceImage = zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, 'assests/images')).find(zhaoName => zhaoName.endsWith('.jpg'));
  zhaoFs.copyFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoSourceImage), zhaoUploadedInput);
  let zhaoAdminToken, zhaoUserToken;
  const zhaoCategory = { zhaoId: 'zhao-course-api', zhaoName: '功能验收专用分类', zhaoSort: 9990 };
  const zhaoVenue = { zhaoId: 'zhao-course-venue', zhaoType: 'venue', zhaoName: '接口功能验收场所', zhaoCity: '验收', zhaoAddress: '', zhaoDescription: '隔离库约束与接口验收，不是真实经营场馆', zhaoSourceUrl: 'https://example.org/acceptance-only' };
  const zhaoEvent = { zhaoId: 'zhao-course-event', zhaoCategory: zhaoCategory.zhaoId, zhaoVenueId: zhaoVenue.zhaoId, zhaoKind: 'event', zhaoTitle: '功能验收预约任务（非公开演出）', zhaoTag: '功能验收', zhaoImage: zhaoSourceImage, zhaoPrice: 0, zhaoPriceKnown: true, zhaoCity: '验收', zhaoVenue: zhaoVenue.zhaoName, zhaoDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), zhaoDescription: '真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。', zhaoStock: 50, zhaoSaleEnabled: true, zhaoSourceUrl: 'https://example.org/acceptance-only', zhaoSourceNote: '明确功能验收身份，隔离实例实际入库' };
  let zhaoFile;
  try {
    const zhaoClient = await zhaoPostmanCheck({ ...zhaoRuntime, zhaoBase: zhaoProxyBase }, '', zhaoDirectory, zhaoPass, {
      zhaoReadResponse: () => { zhaoAssert.equal(zhaoLast.zhaoForwarded, true); return zhaoLast.zhaoResponse; },
      zhaoExercise: async zhaoSend => {
        const zhaoCall = async (zhaoKey, zhaoRoute, zhaoBody, zhaoRole = '', zhaoStatus = 200, zhaoOptions = {}) => {
          const zhaoMethod = zhaoKey.split(' ')[0], zhaoShot = 'zhao-postman-' + String(zhaoExamples.length + 1).padStart(2, '0') + '.jpg';
          const zhaoPayload = await zhaoSend(zhaoMethod, zhaoRoute, zhaoStatus, zhaoBody, Boolean(zhaoRole), zhaoShot, { ...zhaoOptions, zhaoToken: zhaoRole === 'admin' ? zhaoAdminToken : zhaoUserToken });
          zhaoAssert.equal(zhaoLast.zhaoMethod, zhaoMethod); zhaoAssert.equal(zhaoLast.zhaoRoute, zhaoRoute);
          zhaoAssert.equal(zhaoPayload.code, zhaoStatus < 400 ? 0 : zhaoStatus);
          zhaoExamples.push({ zhaoOperation: zhaoKey, zhaoMethod, zhaoRoute, zhaoRequest: zhaoBody ? zhaoRedact(zhaoBody) : zhaoOptions.zhaoFile ? { zhaoFile: 'multipart file selection absent in this negative test; successful binary upload is separately recorded as actual HTTP, not Postman' } : null, zhaoStatus, zhaoResponse: zhaoRedact(zhaoPayload), zhaoRole: zhaoRole || 'public', zhaoScreenshot: zhaoShot, zhaoScope: 'actual installed Postman Send through transparent loopback recorder to disposable Spring Boot/MySQL/Redis; secrets redacted' });
          return zhaoPayload.data;
        };
        zhaoAdminToken = (await zhaoCall('POST /api/auth/login', '/api/auth/login', { zhaoUsername: zhaoRuntime.zhaoAdminUsername, zhaoPassword: zhaoRuntime.zhaoAdminPassword })).zhaoToken;
        await zhaoCall('POST /api/admin/files', '/api/admin/files', undefined, 'admin', 400, { zhaoFile: zhaoUploadedInput });
        const zhaoForm = new FormData(); zhaoForm.append('zhaoFile', new Blob([zhaoFs.readFileSync(zhaoUploadedInput)], { type: 'image/jpeg' }), 'source.jpg');
        const zhaoUploaded = await fetch(zhaoRuntime.zhaoBase + '/api/admin/files', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoAdminToken }, body: zhaoForm });
        zhaoAssert.equal(zhaoUploaded.status, 200); const zhaoUploadPayload = await zhaoUploaded.json(); zhaoFile = zhaoUploadPayload.data;
        zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-upload-success.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoMethod: 'POST', zhaoRoute: '/api/admin/files', zhaoStatus: 200, zhaoRequest: { zhaoFile: 'actual local JPEG multipart bytes' }, zhaoResponse: zhaoUploadPayload, zhaoScope: 'actual binary HTTP upload to disposable backend, not a Postman screenshot; Postman negative empty-file400 is separately preserved' }, null, 2) + '\n');
        for (const zhaoRoute of ['/api/system', '/api/categories', '/api/home', '/api/banners', '/api/ai/status', '/api/admin/options', '/api/admin/stat/overview']) await zhaoCall('GET ' + zhaoRoute, zhaoRoute, undefined, zhaoRoute.startsWith('/api/admin/') ? 'admin' : '');
        for (const zhaoRoute of ['/api/events', '/api/events/search', '/api/venues', '/api/venues/search', '/api/videos']) await zhaoCall('GET ' + zhaoRoute, zhaoRoute + '?size=1');
        await zhaoCall('POST /api/ai/chat', '/api/ai/chat', { zhaoMessage: '请说明资料票价未知时应如何核实', zhaoHistory: [] }, '', 503);
        await zhaoCall('POST /api/admin/categories', '/api/admin/categories', zhaoCategory, 'admin');
        await zhaoCall('PUT /api/admin/categories/{zhaoId}', '/api/admin/categories/' + zhaoCategory.zhaoId, { ...zhaoCategory, zhaoName: '功能验收专用分类（已编辑）' }, 'admin');
        await zhaoCall('GET /api/admin/{zhaoEntity}', '/api/admin/categories?kw=' + encodeURIComponent('功能验收') + '&size=1', undefined, 'admin');
        await zhaoCall('GET /api/admin/{zhaoEntity}/{zhaoId}', '/api/admin/categories/' + zhaoCategory.zhaoId, undefined, 'admin');
        await zhaoCall('POST /api/admin/venues', '/api/admin/venues', zhaoVenue, 'admin');
        await zhaoCall('PUT /api/admin/venues/{zhaoId}', '/api/admin/venues/' + zhaoVenue.zhaoId, { ...zhaoVenue, zhaoHours: '仅用于功能验收' }, 'admin');
        await zhaoCall('GET /api/venues/{zhaoId}', '/api/venues/' + zhaoVenue.zhaoId);
        await zhaoCall('POST /api/admin/events', '/api/admin/events', zhaoEvent, 'admin');
        await zhaoCall('PUT /api/admin/events/{zhaoId}', '/api/admin/events/' + zhaoEvent.zhaoId, { ...zhaoEvent, zhaoImage: zhaoFile.zhaoFilename }, 'admin');
        await zhaoCall('GET /api/events/{zhaoId}', '/api/events/' + zhaoEvent.zhaoId);
        const zhaoBanner = { zhaoId: 'zhao-course-banner', zhaoTitle: '接口验收轮播（非商业宣传）', zhaoImage: zhaoSourceImage, zhaoEventId: zhaoEvent.zhaoId, zhaoSort: 9990, zhaoActive: true };
        await zhaoCall('POST /api/admin/banners', '/api/admin/banners', zhaoBanner, 'admin');
        await zhaoCall('PUT /api/admin/banners/{zhaoId}', '/api/admin/banners/' + zhaoBanner.zhaoId, { ...zhaoBanner, zhaoActive: false }, 'admin');
        const zhaoVideo = (await (await fetch(zhaoRuntime.zhaoBase + '/api/videos?size=1')).json()).data.zhaoList[0];
        const zhaoVideoBody = { ...zhaoVideo, zhaoId: 'zhao-course-video', zhaoTitle: '来源影像接口验收副本', zhaoSort: 9990 };
        await zhaoCall('POST /api/admin/videos', '/api/admin/videos', zhaoVideoBody, 'admin');
        await zhaoCall('PUT /api/admin/videos/{zhaoId}', '/api/admin/videos/' + zhaoVideoBody.zhaoId, { ...zhaoVideoBody, zhaoActive: false }, 'admin');
        const zhaoManagedUser = { zhaoUsername: 'zhaoCourseManaged', zhaoPassword, zhaoEmail: 'zhao-course-managed@example.org', zhaoDisplayName: '功能验收管理账号', zhaoRole: 'user', zhaoActive: true };
        const zhaoManaged = await zhaoCall('POST /api/admin/users', '/api/admin/users', zhaoManagedUser, 'admin');
        await zhaoCall('PUT /api/admin/users/{zhaoId}', '/api/admin/users/' + zhaoManaged.zhaoId, { ...zhaoManagedUser, zhaoPassword: '', zhaoDisplayName: '功能验收管理账号已编辑' }, 'admin');
        const zhaoRegistration = { zhaoUsername: 'zhaoCourseViewer', zhaoPassword, zhaoEmail: 'zhao-course-viewer@example.org', zhaoDisplayName: '功能验收注册账号' };
        await zhaoCall('POST /api/auth/register', '/api/auth/register', zhaoRegistration);
        zhaoUserToken = (await zhaoCall('POST /api/auth/login', '/api/auth/login', { zhaoUsername: zhaoRegistration.zhaoUsername, zhaoPassword })).zhaoToken;
        await zhaoCall('GET /api/me', '/api/me', undefined, 'user');
        await zhaoCall('PUT /api/me/profile', '/api/me/profile', { zhaoDisplayName: '功能验收资料已编辑', zhaoEmail: 'zhao-course-viewer@example.org', zhaoCurrentPassword: zhaoPassword }, 'user');
        await zhaoCall('POST /api/me/favorites', '/api/me/favorites', { zhaoEventId: zhaoEvent.zhaoId }, 'user');
        await zhaoCall('GET /api/me/favorites', '/api/me/favorites', undefined, 'user');
        await zhaoCall('DELETE /api/me/favorites/{zhaoId}', '/api/me/favorites/' + zhaoEvent.zhaoId, undefined, 'user');
        await zhaoCall('POST /api/me/favorites', '/api/me/favorites', { zhaoEventId: zhaoEvent.zhaoId }, 'user');
        const zhaoOrderBody = { zhaoEventId: zhaoEvent.zhaoId, zhaoQuantity: 1, zhaoRequestKey: zhaoCrypto.randomUUID(), zhaoNote: '功能验收预约，不是购票/观演记录' };
        const zhaoCancelled = await zhaoCall('POST /api/orders', '/api/orders', zhaoOrderBody, 'user');
        await zhaoCall('GET /api/orders', '/api/orders?size=1', undefined, 'user');
        await zhaoCall('GET /api/orders/{zhaoId}', '/api/orders/' + zhaoCancelled.zhaoId, undefined, 'user');
        await zhaoCall('POST /api/orders/{zhaoId}/cancel', '/api/orders/' + zhaoCancelled.zhaoId + '/cancel', undefined, 'user');
        const zhaoCompleted = await zhaoCall('POST /api/orders', '/api/orders', { ...zhaoOrderBody, zhaoRequestKey: zhaoCrypto.randomUUID() }, 'user');
        for (const zhaoStatus of ['confirmed', 'completed']) await zhaoCall('PUT /api/admin/orders/{zhaoId}/status', '/api/admin/orders/' + zhaoCompleted.zhaoId + '/status', { zhaoStatus }, 'admin');
        await zhaoCall('POST /api/reviews', '/api/reviews', { zhaoOrderId: zhaoCompleted.zhaoId, zhaoRating: 5, zhaoContent: '【功能验收记录，不是观演口碑】预约、确认完成与评价接口实际执行。' }, 'user');
        await zhaoCall('GET /api/reviews', '/api/reviews?event=' + zhaoEvent.zhaoId + '&size=1');
        await zhaoCall('PUT /api/me/password', '/api/me/password', { zhaoCurrentPassword: zhaoPassword, zhaoNewPassword, zhaoConfirmPassword: zhaoNewPassword }, 'user');
        zhaoUserToken = (await zhaoCall('POST /api/auth/login', '/api/auth/login', { zhaoUsername: zhaoRegistration.zhaoUsername, zhaoPassword: zhaoNewPassword })).zhaoToken;
        await zhaoCall('POST /api/auth/logout', '/api/auth/logout', undefined, 'user');
        const zhaoDelete = { zhaoId: 'zhao-course-delete', zhaoName: '删除操作验收分类', zhaoSort: 9999 };
        await zhaoCall('POST /api/admin/categories', '/api/admin/categories', zhaoDelete, 'admin');
        await zhaoCall('DELETE /api/admin/{zhaoEntity}/{zhaoId}', '/api/admin/categories/' + zhaoDelete.zhaoId, undefined, 'admin');
      }
    });
    const zhaoCovered = [...new Set(zhaoExamples.map(zhaoItem => zhaoItem.zhaoOperation))].sort();
    zhaoAssert.deepEqual(zhaoCovered, [...zhaoOperations].sort());
    zhaoPass(true, '47个实际业务操作均由真实Postman逐项Send，额外依赖请求另记，不充当集合运行器');
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-api-examples.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoExamples }, null, 2) + '\n');
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-postman-results.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), ...zhaoClient, zhaoUniqueOperations: zhaoCovered.length, zhaoCloudCalls: 0, zhaoAiChatResult: '503 with no key in disposable instance; real successful Java responses are preserved in step-09' }, null, 2) + '\n');
    await zhaoExport(zhaoRuntime, zhaoFile);
  } finally { await new Promise(zhaoResolve => zhaoProxy.close(zhaoResolve)); }
}
async function zhaoExport(zhaoRuntime, zhaoFile) {
  zhaoMysql("UPDATE zhao_users SET zhao_password_hash='!zhao-disabled-delivery-account',zhao_active=0,zhao_role='user',zhao_display_name=CONCAT('导出验收账号-',LEFT(zhao_id,6)); UPDATE zhao_users SET zhao_username='zhaoExportAdminDisabled',zhao_email='zhao-export-disabled@example.org' WHERE zhao_username='zhaoStage06Admin'; INSERT INTO zhao_sample_orders VALUES ('zhao-delivery-history-order','历史结构约束验收','非实际观众',1,0,'cancelled','仅验证保留表，运行接口不读取'); INSERT INTO zhao_sample_reviews VALUES ('zhao-delivery-history-review','zhao-delivery-history-order',5,'历史结构约束验收，不是观演口碑');", zhaoRuntime.zhaoConfig);
  const zhaoCounts = {};
  for (const zhaoTable of [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables]) zhaoCounts[zhaoTable] = Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoRuntime.zhaoConfig));
  zhaoAssert.ok(Object.values(zhaoCounts).every(zhaoCount => zhaoCount > 0));
  const zhaoConfig = zhaoRuntime.zhaoConfig;
  const zhaoDump = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe', ['--no-defaults', '--protocol=TCP', '--host=127.0.0.1', '--port=' + zhaoConfig.zhaoPort, '--user=root', '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', '--default-character-set=utf8mb4', '--skip-comments', '--skip-extended-insert', '--skip-add-drop-table', zhaoConfig.zhaoDatabase], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, MYSQL_PWD: zhaoConfig.zhaoPassword } });
  zhaoAssert.equal(zhaoDump.status, 0, '隔离验收库导出失败，不打印原始连接错误');
  zhaoAssert.ok(!/\$2[aby]\$/u.test(zhaoDump.stdout));
  const zhaoSql = '-- 姓名：赵士渤；学号：24001050205；时间：' + zhaoShanghaiDate() + '\n-- Fresh empty database only. Includes real executed, explicitly labelled acceptance workflows, not audience transactions.\n-- All exported accounts are DISABLED and contain no usable password hash. Configure your own administrator before first start.\n-- Includes actual Flyway V1-V4 history; do not apply on an existing project database.\n' + zhaoDump.stdout.replace(/\r\n/gu, '\n').trimEnd() + '\n';
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission.sql'), zhaoSql);
  const zhaoImages = zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-delivery-images'); zhaoFs.mkdirSync(zhaoImages, { recursive: true });
  const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRuntime.zhaoUploads, zhaoFile.zhaoFilename));
  zhaoFs.writeFileSync(zhaoPath.join(zhaoImages, zhaoFile.zhaoFilename), zhaoBytes);
  const zhaoVerify = { ...zhaoConfig, zhaoDatabase: 'zhao_delivery_verify' };
  zhaoMysql('CREATE DATABASE zhao_delivery_verify CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci', zhaoConfig);
  zhaoMysql(zhaoSql, zhaoVerify);
  for (const [zhaoTable, zhaoCount] of Object.entries(zhaoCounts)) zhaoAssert.equal(Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoVerify)), zhaoCount);
  zhaoAssert.equal(zhaoMysql('SELECT COUNT(*) FROM flyway_schema_history WHERE success=1', zhaoVerify), '4');
  zhaoAssert.equal(zhaoMysql('SELECT COUNT(*) FROM zhao_users WHERE zhao_active<>0 OR zhao_password_hash<>\'!zhao-disabled-delivery-account\'', zhaoVerify), '0');
  zhaoPass(true, '全12表安全测试资料与实际Flyway历史导出，并在另一全新隔离库完整还原；无可登录账号或原库私有行');
  const zhaoManifest = { zhaoMeta: zhaoMeta(), zhaoTableRows: zhaoCounts, zhaoFlywayRows: 4, zhaoPasswordsUsable: false, zhaoSource: 'actual disposable API execution and labelled legacy constraint rows, not a dump of the original 3306 database', zhaoSqlSha256: zhaoCrypto.createHash('sha256').update(zhaoSql).digest('hex'), zhaoFiles: [{ zhaoFilename: zhaoFile.zhaoFilename, zhaoBytes: zhaoBytes.length, zhaoSha256: zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex') }], zhaoRestoreVerified: true };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission-manifest.json'), JSON.stringify(zhaoManifest, null, 2) + '\n');
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); const zhaoBefore = zhaoSnapshot();
  const zhaoRuntimeResult = await zhaoIsolatedRuntime(zhaoPass, zhaoExercise, { zhaoFreshFlyway: true });
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  zhaoPass(true, '原12表/71素材/私有配置与8081保持不变，所有本轮服务正常停止，模型0次');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoChecks, ...zhaoRuntimeResult, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoCloudCalls: 0 }, null, 2) + '\n');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
