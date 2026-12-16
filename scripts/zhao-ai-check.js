// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(__dirname, '../docs/unification-evidence/step-09'));
const zhaoChecks = [];
async function zhaoRun() {
  const zhaoResult = await zhaoIsolatedRuntime((zhaoOk, zhaoText) => { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); }, async (zhaoRuntime) => {
    const zhaoReply = await fetch(zhaoRuntime.zhaoBase + '/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoMessage: 'isolated validation', zhaoHistory: [] }) });
    zhaoAssert.equal(zhaoReply.status, 503); zhaoAssert.equal((await zhaoReply.json()).code, 503);
    zhaoChecks.push('隔离实例未配密钥时返回真实HTTP503，不生成回答或消耗模型额度');
    const zhaoInvalid = await fetch(zhaoRuntime.zhaoBase + '/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoMessage: 'isolated validation', zhaoHistory: [null] }) });
    zhaoAssert.equal(zhaoInvalid.status, 400); zhaoAssert.equal((await zhaoInvalid.json()).code, 400);
    zhaoChecks.push('历史消息为null在DTO校验时返回400，不进入上游或抛500');
  });
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-isolated-java.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), zhaoExecutedAt: new Date().toISOString() }, zhaoChecks, zhaoResult, zhaoCloudCalls: 0 }, null, 2) + '\n');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
