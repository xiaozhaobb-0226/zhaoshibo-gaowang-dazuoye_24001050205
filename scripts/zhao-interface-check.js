// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoPolicy, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const { zhaoAuthBrowserCheck } = require('./zhao-auth-browser-check');
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-06');
const zhaoChecks = [], zhaoExamples = [];
const zhaoHash = (zhaoValue) => zhaoCrypto.createHash('sha256').update(zhaoValue).digest('hex');
function zhaoPass(zhaoOk, zhaoText) { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
function zhaoFiles(zhaoFolder) { return zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, zhaoFolder), { withFileTypes: true }).flatMap((zhaoEntry) => { const zhaoFile = zhaoFolder + '/' + zhaoEntry.name; return zhaoEntry.isDirectory() ? zhaoFiles(zhaoFile) : [[zhaoFile, zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile)))]]; }); }
function zhaoSnapshot() { return { zhaoDb: zhaoMysql('CHECKSUM TABLE ' + [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].map((zhaoName) => '`' + zhaoName + '`').join(',')), zhaoFiles: [...zhaoFiles('assests'), ...['.env', '.env.java.properties'].map((zhaoFile) => [zhaoFile, zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile)))])] }; }
const zhaoRedact = (zhaoValue) => JSON.parse(JSON.stringify(zhaoValue, (zhaoKey, zhaoItem) => /password|token|secret|authorization/iu.test(zhaoKey) ? '[redacted]' : zhaoItem));
async function zhaoWorkflow(zhaoRuntime) {
  let zhaoAdminToken;
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken = null, zhaoStatus = 200, zhaoRecord = false) => {
    const zhaoResponse = await fetch(zhaoRuntime.zhaoBase + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(15000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody !== undefined ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody !== undefined ? { body: typeof zhaoBody === 'string' ? zhaoBody : JSON.stringify(zhaoBody) } : {}) });
    zhaoAssert.equal(zhaoResponse.status, zhaoStatus, zhaoMethod + ' ' + zhaoRoute); const zhaoPayload = await zhaoResponse.json();
    zhaoAssert.equal(zhaoPayload.code, zhaoStatus < 400 ? 0 : zhaoStatus); zhaoAssert.equal(zhaoResponse.headers.get('cache-control'), 'no-store');
    zhaoAssert.ok(typeof zhaoPayload.message === 'string' && Object.hasOwn(zhaoPayload, 'data')); if (zhaoStatus >= 400) zhaoAssert.equal(zhaoPayload.data, null);
    zhaoAssert.ok(!/zhaoPasswordHash|zhao_password_hash/u.test(JSON.stringify(zhaoPayload)), '接口泄露密码哈希');
    if (zhaoRecord) zhaoExamples.push({ zhaoMethod, zhaoRoute, zhaoRequest: zhaoBody === undefined ? null : zhaoRedact(zhaoBody), zhaoStatus, zhaoResponse: zhaoRedact(zhaoPayload), zhaoScope: 'actual isolated Java/MySQL/Redis response; credentials redacted' });
    return zhaoPayload.data;
  };
  const zhaoOpenResponse = await fetch(zhaoRuntime.zhaoBase + '/v3/api-docs'); const zhaoOpenApi = await zhaoOpenResponse.json();
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-openapi.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoScope: 'actual isolated JAR OpenAPI; same source, not original 8081 restart' }, ...zhaoOpenApi }, null, 2) + '\n');
  const zhaoPaths = Object.entries(zhaoOpenApi.paths).filter(([zhaoRoute]) => zhaoRoute.startsWith('/api/')), zhaoOperations = zhaoPaths.flatMap(([zhaoRoute, zhaoMethods]) => Object.keys(zhaoMethods).filter((zhaoMethod) => ['get', 'post', 'put', 'delete', 'patch'].includes(zhaoMethod)).map((zhaoMethod) => zhaoMethod.toUpperCase() + ' ' + zhaoRoute));
  zhaoPass(zhaoPaths.length === 43 && zhaoOperations.length === 47, '当前同一接口契约为43路径/47 HTTP操作，不展开实体重复计数');
  for (const [zhaoRoute, zhaoMethods] of zhaoPaths) if (zhaoRoute.startsWith('/api/admin/')) for (const zhaoDefinition of Object.values(zhaoMethods)) zhaoAssert.ok(zhaoDefinition.security?.some((zhaoItem) => Object.hasOwn(zhaoItem, 'zhaoBearer')));
  zhaoPass(true, '全部管理操作在OpenAPI声明同一Bearer JWT方案');
  for (const zhaoRoute of ['/api/system', '/api/categories', '/api/events?size=2', '/api/events/search?kw=%E6%BC%94&size=2', '/api/venues?size=2', '/api/videos?size=2']) { await zhaoApi('GET', zhaoRoute, undefined, null, 200, true); zhaoPass(true, '公开JSON实际读取 ' + zhaoRoute); }
  const zhaoEvents = await zhaoApi('GET', '/api/events?size=1'); const zhaoEventId = zhaoEvents.zhaoList[0].zhaoId;
  await zhaoApi('GET', '/api/events/' + zhaoEventId, undefined, null, 200, true); zhaoPass(true, '列表ID驱动同一详情接口，非固定详情');
  for (const [zhaoMethod, zhaoRoute, zhaoBody] of [['GET', '/api/me'], ['PUT', '/api/me/profile', '{'], ['PUT', '/api/me/password', {}], ['POST', '/api/me/favorites', {}], ['GET', '/api/orders'], ['POST', '/api/orders', '{'], ['POST', '/api/reviews', {}], ['POST', '/api/auth/logout'], ['GET', '/api/admin/options'], ['POST', '/api/admin/categories', '{']]) { await zhaoApi(zhaoMethod, zhaoRoute, zhaoBody, null, 401, zhaoRoute === '/api/me'); zhaoPass(true, '匿名在参数解析前统一401：' + zhaoMethod + ' ' + zhaoRoute); }
  const zhaoAdmin = await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoRuntime.zhaoAdminUsername, zhaoPassword: zhaoRuntime.zhaoAdminPassword }, null, 200, true); zhaoAdminToken = zhaoAdmin.zhaoToken;
  const zhaoClaims = JSON.parse(Buffer.from(zhaoAdminToken.split('.')[1], 'base64url')); zhaoAssert.equal(zhaoClaims.iss, 'zhao-damai-web'); zhaoAssert.ok(zhaoClaims.sub && zhaoClaims.jti && zhaoClaims.exp * 1000 <= zhaoAdmin.zhaoExpiresAt + 1000);
  const zhaoTtl = Number(await zhaoRuntime.zhaoRedis('TTL', 'zhao:web:session:' + zhaoClaims.jti));
  zhaoPass(zhaoTtl > 28000 && zhaoTtl <= 28800, '真实JWT含issuer/sub/jti/exp且独立Redis会话TTL约8小时');
  const zhaoSign = (zhaoPayload, zhaoKey = zhaoRuntime.zhaoJwtSecret) => { const zhaoUnsigned = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url') + '.' + Buffer.from(JSON.stringify(zhaoPayload)).toString('base64url'); return zhaoUnsigned + '.' + zhaoCrypto.createHmac('sha256', Buffer.from(zhaoKey, 'base64')).update(zhaoUnsigned).digest('base64url'); };
  for (const [zhaoName, zhaoToken] of [['损坏签名', zhaoAdminToken.slice(0, -3) + 'xxx'], ['真正过期', zhaoSign({ ...zhaoClaims, exp: Math.floor(Date.now() / 1000) - 60 })], ['错误issuer', zhaoSign({ ...zhaoClaims, iss: 'outside' })], ['不存在会话', zhaoSign({ ...zhaoClaims, jti: 'zhao-not-a-session' })]]) { await zhaoApi('GET', '/api/me', undefined, zhaoToken, 401); zhaoPass(true, '服务端拒绝' + zhaoName + 'JWT，客户端标记不能赋权'); }
  const zhaoUsername = 'zhaoApi' + Date.now().toString(36), zhaoPassword = 'ZhaoAccount' + zhaoCrypto.randomBytes(12).toString('hex'), zhaoNewPassword = 'ZhaoChanged' + zhaoCrypto.randomBytes(12).toString('hex');
  const zhaoRegistration = { zhaoUsername, zhaoPassword, zhaoEmail: zhaoUsername + '@example.org', zhaoDisplayName: '隔离账号接口检查' };
  const zhaoUser = await zhaoApi('POST', '/api/auth/register', zhaoRegistration); zhaoAssert.equal(zhaoUser.zhaoRole, 'user');
  await zhaoApi('POST', '/api/auth/register', zhaoRegistration, null, 409); await zhaoApi('POST', '/api/auth/register', { ...zhaoRegistration, zhaoRole: 'admin' }, null, 400);
  for (const zhaoBad of [{ ...zhaoRegistration, zhaoUsername: 'x' }, { ...zhaoRegistration, zhaoPassword: '12345678' }, { ...zhaoRegistration, zhaoEmail: 'bad' }, { ...zhaoRegistration, zhaoDisplayName: '  ' }]) await zhaoApi('POST', '/api/auth/register', zhaoBad, null, 400);
  zhaoPass(true, '注册真实BCrypt入库、普通角色、唯一性、正则及未知角色字段拒绝');
  zhaoPass(zhaoMysql("SELECT zhao_password_hash LIKE '$2%' AND zhao_role='user' FROM zhao_users WHERE zhao_id='" + zhaoUser.zhaoId + "'", zhaoRuntime.zhaoConfig) === '1', '数据库只保存BCrypt哈希，不保存明文口令');
  await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword: 'WrongPass123' }, null, 401); const zhaoFirst = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword });
  const zhaoSecond = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword });
  await zhaoApi('GET', '/api/admin/users', undefined, zhaoFirst.zhaoToken, 403, true); await zhaoApi('GET', '/api/me', undefined, zhaoFirst.zhaoToken);
  zhaoPass(true, '普通用户管理403但本人会话仍有效，不混同401');
  for (const zhaoRoute of ['/api/%61dmin/options', '/%61pi/admin/options', '/api/admin;zhao/options', '/api/admin/%75sers']) { await zhaoApi('GET', zhaoRoute, undefined, null, 401); await zhaoApi('GET', zhaoRoute, undefined, zhaoFirst.zhaoToken, 403); await zhaoApi('GET', zhaoRoute, undefined, zhaoAdminToken); zhaoPass(true, '匹配后路由鉴权阻断编码/矩阵参数绕过：' + zhaoRoute); }
  await zhaoApi('PUT', '/api/me/profile', { zhaoDisplayName: '已保存昵称', zhaoEmail: zhaoUsername + 'updated@example.org', zhaoCurrentPassword: 'WrongPass123' }, zhaoFirst.zhaoToken, 403);
  const zhaoSaved = await zhaoApi('PUT', '/api/me/profile', { zhaoDisplayName: '已保存昵称', zhaoEmail: zhaoUsername + 'updated@example.org', zhaoCurrentPassword: zhaoPassword }, zhaoFirst.zhaoToken); zhaoAssert.equal(zhaoSaved.zhaoDisplayName, '已保存昵称');
  zhaoPass(true, '自助资料以JWT本人为准，错误当前密码403不修改，正确密码真实持久化');
  await zhaoApi('POST', '/api/me/favorites', { zhaoEventId }, zhaoFirst.zhaoToken); zhaoAssert.equal((await zhaoApi('GET', '/api/me/favorites', undefined, zhaoFirst.zhaoToken)).zhaoTotal, 1); zhaoAssert.equal((await zhaoApi('GET', '/api/me/favorites', undefined, zhaoAdminToken)).zhaoTotal, 0); await zhaoApi('DELETE', '/api/me/favorites/' + zhaoEventId, undefined, zhaoFirst.zhaoToken);
  zhaoPass(true, '收藏在数据库按本人隔离，同一账号读写，管理员不冒充观众收藏');
  await zhaoApi('PUT', '/api/me/password', { zhaoCurrentPassword: zhaoPassword, zhaoNewPassword, zhaoConfirmPassword: zhaoNewPassword }, zhaoFirst.zhaoToken); await zhaoApi('GET', '/api/me', undefined, zhaoFirst.zhaoToken, 401); await zhaoApi('GET', '/api/me', undefined, zhaoSecond.zhaoToken, 401); await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword }, null, 401);
  zhaoPass(true, '改密使所有旧设备JWT及旧口令失效，不只清浏览器标记');
  const zhaoChanged = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword: zhaoNewPassword }); await zhaoApi('GET', '/api/me', undefined, zhaoChanged.zhaoToken);
  const zhaoEditUser = { zhaoUsername, zhaoEmail: zhaoUsername + 'updated@example.org', zhaoDisplayName: '角色变化验证', zhaoPassword: '', zhaoRole: 'admin', zhaoActive: true };
  await zhaoApi('PUT', '/api/admin/users/' + zhaoUser.zhaoId, zhaoEditUser, zhaoAdminToken); await zhaoApi('GET', '/api/me', undefined, zhaoChanged.zhaoToken, 401);
  zhaoPass(true, '管理员修改角色使旧JWT指纹失效，需重新登录获取权限');
  const zhaoRoleLogin = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword: zhaoNewPassword }); await zhaoApi('GET', '/api/admin/options', undefined, zhaoRoleLogin.zhaoToken);
  await zhaoApi('PUT', '/api/admin/users/' + zhaoUser.zhaoId, { ...zhaoEditUser, zhaoRole: 'user', zhaoActive: false }, zhaoAdminToken); await zhaoApi('GET', '/api/me', undefined, zhaoRoleLogin.zhaoToken, 401); await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword: zhaoNewPassword }, null, 401);
  zhaoPass(true, '禁用账号旧JWT失效且不能重新登录');
  await zhaoApi('DELETE', '/api/admin/users/' + zhaoUser.zhaoId, undefined, zhaoAdminToken);
  const zhaoCategoryId = 'zhao-test-step06-category'; await zhaoApi('POST', '/api/admin/categories', { zhaoId: zhaoCategoryId, zhaoName: '接口隔离分类', zhaoSort: 9000 }, zhaoAdminToken); await zhaoApi('PUT', '/api/admin/categories/' + zhaoCategoryId, { zhaoName: '接口隔离分类已改', zhaoSort: 9001 }, zhaoAdminToken); zhaoAssert.equal((await zhaoApi('GET', '/api/admin/categories?kw=接口隔离&size=1', undefined, zhaoAdminToken)).zhaoTotal, 1); await zhaoApi('DELETE', '/api/admin/categories/' + zhaoCategoryId, undefined, zhaoAdminToken); await zhaoApi('GET', '/api/admin/categories/' + zhaoCategoryId, undefined, zhaoAdminToken, 404);
  zhaoPass(true, '统一JWT下分类真实增删改查/搜索/分页闭环，仅隔离库夹具');
  for (const zhaoRoute of ['/api/events?page=0', '/api/events?size=51', '/api/events?minPrice=10&maxPrice=1']) await zhaoApi('GET', zhaoRoute, undefined, null, 400, true);
  zhaoPass(true, '查询非法参数真实400与统一响应，未伪装HTTP200');
  await zhaoApi('POST', '/api/auth/logout', undefined, zhaoAdminToken); await zhaoApi('GET', '/api/me', undefined, zhaoAdminToken, 401); zhaoAssert.equal(await zhaoRuntime.zhaoRedis('EXISTS', 'zhao:web:session:' + zhaoClaims.jti), '0');
  zhaoPass(true, '注销真实删除Redis对应jti，原JWT后续401');
  await zhaoRuntime.zhaoRedis('DEL', 'zhao:web:limit:auth:127.0.0.1');
  await zhaoAuthBrowserCheck(zhaoRuntime, zhaoDirectory, zhaoPass);
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); const zhaoBefore = zhaoSnapshot();
  const zhaoRuntimeResult = await zhaoIsolatedRuntime(zhaoPass, zhaoWorkflow);
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '正式12表CHECKSUM、71资源及两份私有配置前后一致，业务写入只在隔离实例');
  const zhaoMeta = { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-api-examples.json'), JSON.stringify({ zhaoMeta, zhaoExamples }, null, 2) + '\n');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta, zhaoPassed: true, zhaoCheckCount: zhaoChecks.length, zhaoChecks, ...zhaoRuntimeResult, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoCloudCalls: 0, zhaoTestRunnerRestartsOriginalService: false }, null, 2) + '\n');
  console.log('全部通过：' + zhaoChecks.length + '项接口/账号/浏览器专项；本测试工具不停止或重启正式8081。');
}
if (require.main === module) zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoRun };
