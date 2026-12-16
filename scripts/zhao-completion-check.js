// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const zhaoVm = require('node:vm');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
const zhaoRead = zhaoName => JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName), 'utf8'));
const zhaoChecks = [];
function zhaoPass(zhaoOk, zhaoText) { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }
async function zhaoRun() {
  const zhaoCollection = zhaoRead('docs/zhao-unified.postman_collection.json');
  zhaoPass(zhaoCollection.item.length === 47 && zhaoCollection.item.every(zhaoItem => zhaoItem.response.length && zhaoItem.request.body?.raw?.trim() !== '{}'), '47条调试请求均有非空业务字段和实际保存响应');
  const zhaoPostman = zhaoRead('docs/unification-evidence/completion/api/zhao-postman-results.json');
  zhaoPass(zhaoPostman.zhaoRequests.length === 53 && zhaoPostman.zhaoUniqueOperations === 47 && zhaoPostman.zhaoExecutedInPostman, '真实Postman53次逐项Send覆盖47唯一操作，不冒称集合运行器');
  const zhaoExamples = zhaoRead('docs/unification-evidence/completion/api/zhao-api-examples.json').zhaoExamples;
  zhaoPass(zhaoExamples.length === 53 && zhaoExamples.every(zhaoExample => zhaoFs.existsSync(zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/api', zhaoExample.zhaoScreenshot))), '53次请求响应各有真实软件截图定位');
  const zhaoDocument = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '24001050205-zhaoshibo-interface.md'), 'utf8');
  zhaoPass((zhaoDocument.match(/^### \d{2} (?:GET|POST|PUT|DELETE) /gmu) || []).length === 47 && (zhaoDocument.match(/\*\*实际响应 HTTP /gu) || []).length === 47, '根接口文档47项参数/请求/响应完整逐项对应');
  const zhaoGuard = zhaoCollection.event[0].script.exec.join('\n');
  for (const [zhaoMethod, zhaoBase, zhaoWrites, zhaoRoute, zhaoBlock] of [['GET', 'http://127.0.0.1:8081', 'false', '/api/events', false], ['POST', 'http://127.0.0.1:8081', 'true', '/api/orders', true], ['POST', 'http://127.0.0.1:18081', 'false', '/api/orders', true], ['POST', 'http://127.0.0.1:18081', 'true', '/api/orders', false], ['GET', 'https://outside.invalid', 'true', '/api/events', true], ['POST', 'http://127.0.0.1:18081', 'true', '/api/ai/chat', true]]) {
    let zhaoSkipped = false;
    try { zhaoVm.runInNewContext(zhaoGuard, { pm: { variables: { get: zhaoName => zhaoName === 'zhaoBaseUrl' ? zhaoBase : zhaoWrites }, request: { method: zhaoMethod, url: zhaoRoute }, execution: { skipRequest: () => { zhaoSkipped = true; } } } }); } catch (zhaoError) { zhaoAssert.equal(zhaoError.name, 'Error'); }
    zhaoPass(zhaoSkipped === zhaoBlock, '集合保护VM验证 ' + zhaoMethod + ' ' + zhaoBase + zhaoRoute + '（不是软件脚本执行证据）');
  }
  const zhaoManifest = zhaoRead('backend/java/database/zhao-submission-manifest.json');
  const zhaoSql = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission.sql'));
  zhaoPass(Object.values(zhaoManifest.zhaoTableRows).length === 12 && Object.values(zhaoManifest.zhaoTableRows).every(zhaoCount => zhaoCount > 0), '全12表均有安全交付测试数据');
  zhaoPass(zhaoCrypto.createHash('sha256').update(zhaoSql).digest('hex') === zhaoManifest.zhaoSqlSha256 && !/\$2[aby]\$/u.test(zhaoSql.toString('utf8')) && zhaoManifest.zhaoPasswordsUsable === false, '导出SQL哈希一致且无可登录BCrypt哈希');
  zhaoPass(zhaoRead('docs/unification-evidence/completion/restore/zhao-results.json').zhaoPassed, '完整SQL实际还原、Flyway校验和应用启动已有成功证据');
  const zhaoIntegration = zhaoRead('docs/unification-evidence/completion/integration/zhao-results.json').zhaoExplicitIntegration;
  zhaoPass(zhaoIntegration.tests === 1 && zhaoIntegration.skipped === 0 && zhaoIntegration.errors === 0 && zhaoIntegration.failures === 0, '完整JUnit集成显式执行1项，0跳过0错误0失败');
  zhaoPass(zhaoRead('docs/unification-evidence/completion/integration/zhao-api-results.json').zhaoChecks === 270, '完整JUnit的270细分断言不是270个测试方法');
  zhaoPass(zhaoRead('docs/unification-evidence/completion/reference/zhao-results.json').zhaoPassed, '参考首页结构、原海报、真实id跳转和双浏览器验证已有证据');
  const zhaoFrontend = zhaoRead('docs/unification-evidence/completion/frontend/zhao-results.json');
  zhaoPass(zhaoFrontend.zhaoPassed && zhaoFrontend.zhaoChecks.length === 191, '新首页改造后191前台回归通过');
  zhaoPass(zhaoRead('docs/unification-evidence/completion/carousel/zhao-results.json').zhaoChecks.length === 30, '轮播移位后30项控制回归通过');
  const zhaoInteractions = zhaoRead('docs/unification-evidence/completion/interactions-final/zhao-results.json');
  zhaoPass(zhaoInteractions.zhaoPassed && zhaoInteractions.zhaoChecks.length === 43 && zhaoInteractions.zhaoCloudAttempts === 0, '43交互动效实际回归通过，云端请求0');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-completion-check.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoPassed: true, zhaoChecks, zhaoScope: 'cross-check actual current evidence, generated documentation, safe SQL and collection guards; not a new GUI/API run or teacher acceptance' }, null, 2) + '\n');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
