// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoVm = require('node:vm');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
function zhaoArtifacts() {
  const zhaoApi = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-06/zhao-openapi.json'), 'utf8'));
  const zhaoOperations = Object.entries(zhaoApi.paths).filter(([zhaoRoute]) => zhaoRoute.startsWith('/api/')).flatMap(([zhaoRoute, zhaoMethods]) => Object.entries(zhaoMethods).filter(([zhaoMethod]) => ['get', 'post', 'put', 'delete', 'patch'].includes(zhaoMethod)).map(([zhaoMethod, zhaoDefinition]) => ({ zhaoRoute, zhaoMethod: zhaoMethod.toUpperCase(), zhaoDefinition }))).sort((zhaoLeft, zhaoRight) => (zhaoLeft.zhaoRoute + zhaoLeft.zhaoMethod).localeCompare(zhaoRight.zhaoRoute + zhaoRight.zhaoMethod));
  zhaoAssert.equal(zhaoOperations.length, 47);
  const zhaoGuard = ["const zhaoBase = pm.variables.get('zhaoBaseUrl') || '';", "const zhaoBlock = (zhaoReason) => { pm.execution.skipRequest(); throw new Error(zhaoReason); };", "if (!(new RegExp('^http://(127[.]0[.]0[.]1|localhost):[0-9]+/?$')).test(zhaoBase)) zhaoBlock('Only an explicitly configured local project service is allowed');", "if (pm.request.method !== 'GET' && pm.variables.get('zhaoAllowWrites') !== 'true') zhaoBlock('Writes are blocked; use only your disposable test database and explicitly set zhaoAllowWrites=true');", "if (pm.request.url.toString().includes('/api/ai/chat')) zhaoBlock('Cloud model calls are intentionally excluded from this collection run');"];
  const zhaoBodies = {
    'POST /api/auth/login': { zhaoUsername: '{{zhaoUsername}}', zhaoPassword: '{{zhaoPassword}}' },
    'POST /api/auth/register': { zhaoUsername: '{{zhaoRegisterUsername}}', zhaoPassword: '{{zhaoRegisterPassword}}', zhaoEmail: '{{zhaoRegisterEmail}}', zhaoDisplayName: '隔离接口验证账号' },
    'POST /api/admin/categories': { zhaoId: '{{zhaoManagedCategoryId}}', zhaoName: '隔离接口分类', zhaoSort: 9000 },
    'PUT /api/admin/categories/{zhaoId}': { zhaoName: '隔离接口分类已修改', zhaoSort: 9001 },
    'PUT /api/me/profile': { zhaoDisplayName: '本人填写昵称', zhaoEmail: '{{zhaoContactEmail}}', zhaoCurrentPassword: '{{zhaoCurrentPassword}}' },
    'PUT /api/me/password': { zhaoCurrentPassword: '{{zhaoCurrentPassword}}', zhaoNewPassword: '{{zhaoNewPassword}}', zhaoConfirmPassword: '{{zhaoNewPassword}}' },
    'POST /api/me/favorites': { zhaoEventId: '{{zhaoEventId}}' },
    'POST /api/orders': { zhaoEventId: '{{zhaoEventId}}', zhaoQuantity: 1, zhaoRequestKey: '{{$guid}}', zhaoNote: '仅本人有权组织的隔离测试，非支付出票' },
    'POST /api/reviews': { zhaoOrderId: '{{zhaoOrderId}}', zhaoRating: 5, zhaoContent: '仅隔离测试，不发布为实际用户口碑' },
    'PUT /api/admin/orders/{zhaoId}/status': { zhaoStatus: 'confirmed' }
  };
  const zhaoGuardChecks = [];
  for (const [zhaoMethod, zhaoBase, zhaoAllow, zhaoRoute, zhaoExpected] of [['GET', 'http://127.0.0.1:8081', 'false', '/api/events', false], ['POST', 'http://127.0.0.1:8081', 'false', '/api/auth/login', true], ['POST', 'http://127.0.0.1:8081', 'true', '/api/ai/chat', true], ['GET', 'https://outside.invalid', 'false', '/api/events', true], ['POST', 'http://127.0.0.1:18081', 'true', '/api/auth/login', false]]) {
    let zhaoSkipped = false;
    try { zhaoVm.runInNewContext(zhaoGuard.join('\n'), { pm: { variables: { get: (zhaoName) => zhaoName === 'zhaoBaseUrl' ? zhaoBase : zhaoAllow }, request: { method: zhaoMethod, url: zhaoRoute }, execution: { skipRequest: () => { zhaoSkipped = true; } } } }); } catch {}
    zhaoAssert.equal(zhaoSkipped, zhaoExpected, '集合预请求守卫夹具失败'); zhaoGuardChecks.push({ zhaoMethod, zhaoBase, zhaoAllowWrites: zhaoAllow, zhaoRoute, zhaoSkipped, zhaoPassed: true });
  }
  const zhaoTests = ["pm.test('HTTP status agrees with unified JSON', function () { const zhaoBody = pm.response.json(); pm.expect(zhaoBody).to.have.all.keys('code', 'message', 'data'); pm.expect(zhaoBody.code).to.eql(pm.response.code < 400 ? 0 : pm.response.code); });"];
  const zhaoItems = zhaoOperations.map(({ zhaoRoute, zhaoMethod, zhaoDefinition }) => {
    const zhaoRouteValue = zhaoRoute.replace('{zhaoEntity}', '{{zhaoEntity}}').replace('{zhaoId}', zhaoRoute.includes('/events/') ? '{{zhaoEventId}}' : zhaoRoute.includes('/venues/') ? '{{zhaoVenueId}}' : zhaoRoute.includes('/orders/') && !zhaoRoute.startsWith('/api/admin/{') ? '{{zhaoOrderId}}' : zhaoRoute.includes('/categories/') ? '{{zhaoManagedCategoryId}}' : '{{zhaoRecordId}}');
    const zhaoRequest = { method: zhaoMethod, auth: zhaoDefinition.security ? { type: 'bearer', bearer: [{ key: 'token', value: '{{zhaoToken}}', type: 'string' }] } : { type: 'noauth' }, header: [], url: '{{zhaoBaseUrl}}' + zhaoRouteValue, description: (zhaoDefinition.summary || '') + '。契约目录，不代表按顺序可直接批量执行；所有写请求须在本人隔离实例中显式解锁，填写真实请求字段。管理通用实体只允许events/categories/venues/users/banners/orders/reviews/videos。' };
    if (zhaoDefinition.requestBody && zhaoRoute !== '/api/admin/files') { zhaoRequest.header.push({ key: 'Content-Type', value: 'application/json' }); zhaoRequest.body = { mode: 'raw', raw: JSON.stringify(zhaoBodies[zhaoMethod + ' ' + zhaoRoute] || {}, null, 2), options: { raw: { language: 'json' } } }; }
    if (zhaoRoute === '/api/admin/files') zhaoRequest.body = { mode: 'formdata', formdata: [{ key: 'zhaoFile', type: 'file', src: [] }] };
    const zhaoEvents = [{ listen: 'test', script: { type: 'text/javascript', exec: [...zhaoTests] } }];
    if (zhaoRoute === '/api/auth/login') zhaoEvents[0].script.exec.push("if (pm.response.code === 200) { const zhaoData = pm.response.json().data; pm.variables.set('zhaoToken', zhaoData.zhaoToken); }");
    if (zhaoRoute === '/api/events' && zhaoMethod === 'GET') { zhaoRequest.url += '?page=1&size=2&kind=all'; zhaoEvents[0].script.exec.push("if (pm.response.code === 200 && pm.response.json().data.zhaoList.length) pm.variables.set('zhaoEventId', pm.response.json().data.zhaoList[0].zhaoId);"); }
    if (zhaoRoute === '/api/events/search') zhaoRequest.url += '?kw=%E6%BC%94&page=1&size=2';
    return { name: zhaoMethod + ' ' + zhaoRoute + ' · ' + zhaoDefinition.summary, request: zhaoRequest, event: zhaoEvents };
  });
  const zhaoCollection = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoNotice: '当前唯一Java接口集合；默认阻止所有写请求和AI调用，无有效密码/JWT，不是Postman实际执行证据。' }, info: { name: '赵士渤大麦 · 统一Java接口（47操作）', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json', description: '8081为本机日常入口；隔离验证需自行改成本人的临时端口。先执行只读列表取得实际ID。写请求默认锁定，确认隔离实例后单独开启，不在正式库批量运行。缺少的业务请求体参考根接口文档与Swagger，不用空对象冒充完整用例。口令只在本人Postman临时变量/Vault填写，导出前清除，不提交环境文件。AI请求始终被集合守卫阻止。' }, variable: [{ key: 'zhaoBaseUrl', value: 'http://127.0.0.1:8081' }, { key: 'zhaoAllowWrites', value: 'false' }, { key: 'zhaoEntity', value: 'categories' }, ...['zhaoToken', 'zhaoUsername', 'zhaoPassword', 'zhaoRegisterUsername', 'zhaoRegisterPassword', 'zhaoRegisterEmail', 'zhaoContactEmail', 'zhaoCurrentPassword', 'zhaoNewPassword', 'zhaoEventId', 'zhaoVenueId', 'zhaoOrderId', 'zhaoRecordId', 'zhaoManagedCategoryId'].map((zhaoKey) => ({ key: zhaoKey, value: '' }))], event: [{ listen: 'prerequest', script: { type: 'text/javascript', exec: zhaoGuard } }], item: [{ name: '同一服务公开读取', item: zhaoItems.filter((zhaoItem) => zhaoItem.request.method === 'GET' && zhaoItem.request.auth.type === 'noauth') }, { name: '需JWT的只读接口（401/403也是有效鉴权结果）', item: zhaoItems.filter((zhaoItem) => zhaoItem.request.method === 'GET' && zhaoItem.request.auth.type === 'bearer') }, { name: '手动解锁的写操作契约（禁止正式库批量执行）', item: zhaoItems.filter((zhaoItem) => zhaoItem.request.method !== 'GET') }] };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'docs/zhao-unified.postman_collection.json'), JSON.stringify(zhaoCollection, null, 2) + '\n');
  const zhaoInventory = { zhaoMeta: zhaoCollection.zhaoMeta, zhaoPaths: 43, zhaoOperationCount: 47, zhaoOperations: zhaoOperations.map(({ zhaoRoute, zhaoMethod, zhaoDefinition }) => ({ zhaoMethod, zhaoRoute, zhaoSummary: zhaoDefinition.summary, zhaoAuth: zhaoRoute.startsWith('/api/admin/') ? 'admin' : zhaoDefinition.security ? 'user' : 'public' })), zhaoCollectionRequests: zhaoItems.length, zhaoUnfilledBodiesRequireManualInput: true, zhaoExecutedInPostman: false, zhaoGuardChecks, zhaoGuardScope: 'five Node VM fixtures, not Postman execution; requires pm.execution.skipRequest() support; other clients not verified' };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-06/zhao-interface-inventory.json'), JSON.stringify(zhaoInventory, null, 2) + '\n');
  console.log('已生成47操作当前集合与契约清单，无秘密；不是Postman实测。');
}
if (require.main === module) zhaoArtifacts();
module.exports = { zhaoArtifacts };
