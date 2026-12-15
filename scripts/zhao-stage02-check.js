// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
const zhaoAssert = require('node:assert/strict');
const zhaoFs = require('node:fs');
const zhaoOs = require('node:os');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const { DatabaseSync: zhaoDatabase } = require('node:sqlite');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const { zhaoProvisionAdmin } = require('../backend/database/zhao-admin');

async function zhaoRunChecks() {
  const zhaoNewman = require(process.env.ZHAO_NEWMAN_MODULE || 'newman');
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoTemporary = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-stage02-'));
  const zhaoDatabasePath = zhaoPath.join(zhaoTemporary, 'zhao-test.sqlite');
  let zhaoDb = zhaoOpenDatabase(zhaoDatabasePath);
  let zhaoServer;
  const zhaoNonce = zhaoCrypto.randomBytes(6).toString('hex');
  const zhaoPassword = `Zhao_${zhaoCrypto.randomBytes(16).toString('hex')}`;
  const zhaoAdminPassword = `ZhaoAdmin_${zhaoCrypto.randomBytes(16).toString('hex')}`;
  const zhaoAdminUsername = `zhao_admin_${zhaoNonce}`;
  const zhaoUsername = `zhao_user_${zhaoNonce}`;
  await zhaoProvisionAdmin(zhaoDb, zhaoAdminUsername, zhaoAdminPassword, `${zhaoAdminUsername}@example.invalid`);
  const zhaoRedact = (zhaoValue, zhaoKey = '') => {
    if (/password|salt|token/i.test(zhaoKey)) return '[REDACTED]';
    if (Array.isArray(zhaoValue)) return zhaoValue.map((zhaoEntry) => zhaoRedact(zhaoEntry));
    if (zhaoValue && typeof zhaoValue === 'object') return Object.fromEntries(Object.entries(zhaoValue).map(([zhaoEntryKey, zhaoEntryValue]) => [zhaoEntryKey, zhaoRedact(zhaoEntryValue, zhaoEntryKey)]));
    if (typeof zhaoValue === 'string') return zhaoValue.replaceAll(zhaoPassword, '[REDACTED]').replaceAll(zhaoAdminPassword, '[REDACTED]').replace(/[a-f0-9]{64}/g, '[REDACTED]');
    return zhaoValue;
  };
  const zhaoParse = (zhaoValue) => { try { return zhaoRedact(JSON.parse(zhaoValue)); } catch { return zhaoRedact(zhaoValue || null); } };
  try {
    zhaoServer = zhaoCreateServer({ zhaoDb });
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    let zhaoBase = `http://127.0.0.1:${zhaoServer.address().port}`;
    const zhaoVariables = { zhaoBaseUrl: zhaoBase, zhaoAdminUsername, zhaoAdminPassword, zhaoUsername, zhaoPassword, zhaoManagedUsername: `zhao_managed_${zhaoNonce}`, zhaoCategoryId: `zhao-cat-${zhaoNonce}`, zhaoEventId: `zhao-event-${zhaoNonce}`, zhaoVenueId: `zhao-venue-${zhaoNonce}` };
    const zhaoSummary = await new Promise((zhaoResolve, zhaoReject) => zhaoNewman.run({ collection: JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs', 'zhao-stage02.postman_collection.json'), 'utf8')), envVar: Object.entries(zhaoVariables).map(([zhaoKey, zhaoValue]) => ({ key: zhaoKey, value: zhaoValue })), reporters: ['cli'], color: 'off', timeoutRequest: 10000 }, (zhaoError, zhaoResult) => zhaoError ? zhaoReject(zhaoError) : zhaoResolve(zhaoResult)));
    const zhaoCases = zhaoSummary.run.executions.map((zhaoExecution) => ({ zhaoName: zhaoExecution.item.name, zhaoMethod: zhaoExecution.request.method, zhaoUrl: zhaoRedact(zhaoExecution.request.url.toString()), zhaoRequestHeaders: zhaoExecution.request.headers.toJSON().map((zhaoHeader) => ({ zhaoKey: zhaoHeader.key, zhaoValue: /authorization|cookie/i.test(zhaoHeader.key) ? '[REDACTED]' : zhaoHeader.value })), zhaoRequestBody: zhaoParse(zhaoExecution.request.body?.raw), zhaoStatus: zhaoExecution.response?.code || 0, zhaoResponseTime: zhaoExecution.response?.responseTime || 0, zhaoResponseBody: zhaoParse(zhaoExecution.response?.stream?.toString()), zhaoAssertions: zhaoExecution.assertions.map((zhaoAssertion) => ({ zhaoName: zhaoAssertion.assertion, zhaoPassed: !zhaoAssertion.error, zhaoError: zhaoAssertion.error ? zhaoRedact(zhaoAssertion.error.message) : null })) }));
    const zhaoFailures = zhaoSummary.run.failures.map((zhaoFailure) => ({ zhaoName: zhaoFailure.source?.name, zhaoMessage: zhaoRedact(zhaoFailure.error.message) }));
    const zhaoDatabaseChecks = [];
    const zhaoRestored = new zhaoDatabase(':memory:');
    try {
      zhaoRestored.exec(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend', 'database', 'zhao-export.sql'), 'utf8'));
      zhaoAssert.deepEqual(zhaoRestored.prepare('PRAGMA foreign_key_check').all(), []);
      zhaoAssert.equal(zhaoRestored.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
      for (const zhaoTable of ['zhao_categories', 'zhao_users', 'zhao_venues', 'zhao_events', 'zhao_live_posts', 'zhao_favorites', 'zhao_sessions', 'zhao_config']) zhaoAssert.ok(zhaoRestored.prepare(`SELECT COUNT(*) AS zhao_count FROM ${zhaoTable}`).get().zhao_count > 0);
      zhaoDatabaseChecks.push({ zhaoName: 'Exported SQL reconstructs 8 populated tables with valid foreign keys and integrity', zhaoPassed: true });
    } finally { zhaoRestored.close(); }
    const zhaoTestUser = zhaoDb.prepare('SELECT * FROM zhao_users WHERE zhao_username = ?').get(zhaoUsername);
    zhaoAssert.ok(zhaoTestUser && zhaoTestUser.zhao_password_hash !== zhaoPassword && zhaoTestUser.zhao_password_hash.length === 128);
    zhaoAssert.ok(zhaoDb.prepare('SELECT * FROM zhao_sessions').all().every((zhaoSession) => zhaoSession.zhao_token_hash.length === 64));
    zhaoDatabaseChecks.push({ zhaoName: 'Passwords use salted scrypt hashes and sessions store token hashes', zhaoPassed: true });
    const zhaoAdminToken = zhaoSummary.environment.get('zhaoAdminToken');
    const zhaoHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${zhaoAdminToken}` };
    const zhaoProbeId = `zhao-persist-${zhaoNonce}`;
    const zhaoProbeBody = { zhaoId: zhaoProbeId, zhaoName: zhaoProbeId, zhaoSort: 100 };
    zhaoAssert.equal((await fetch(`${zhaoBase}/api/admin/categories`, { method: 'POST', headers: zhaoHeaders, body: JSON.stringify(zhaoProbeBody) })).status, 201);
    await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve));
    zhaoServer = null;
    zhaoDb.close();
    zhaoDb = zhaoOpenDatabase(zhaoDatabasePath);
    zhaoServer = zhaoCreateServer({ zhaoDb });
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    zhaoBase = `http://127.0.0.1:${zhaoServer.address().port}`;
    const zhaoPersisted = await fetch(`${zhaoBase}/api/admin/categories/${zhaoProbeId}`, { headers: zhaoHeaders });
    zhaoAssert.equal(zhaoPersisted.status, 200);
    zhaoAssert.equal((await zhaoPersisted.json()).data.zhaoName, zhaoProbeId);
    zhaoAssert.equal((await fetch(`${zhaoBase}/api/admin/categories/${zhaoProbeId}`, { method: 'DELETE', headers: zhaoHeaders })).status, 200);
    zhaoDatabaseChecks.push({ zhaoName: 'HTTP writes and valid sessions survive server shutdown and SQLite reopening', zhaoPassed: true });
    for (const zhaoTarget of ['/backend/zhao-database.js', '/backend/storage/zhao-damai.sqlite', '/js/..%2fbackend/zhao-security.js']) zhaoAssert.equal((await fetch(zhaoBase + zhaoTarget)).status, 404);
    const zhaoExpiredLogin = await fetch(`${zhaoBase}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoUsername, zhaoPassword }) });
    const zhaoExpiredToken = (await zhaoExpiredLogin.json()).data.zhaoToken;
    zhaoDb.prepare('UPDATE zhao_sessions SET zhao_expires_at = 0 WHERE zhao_user_id = ?').run(zhaoTestUser.zhao_id);
    zhaoAssert.equal((await fetch(`${zhaoBase}/api/me`, { headers: { Authorization: `Bearer ${zhaoExpiredToken}` } })).status, 401);
    const zhaoMime = await fetch(`${zhaoBase}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' });
    zhaoAssert.equal(zhaoMime.status, 415);
    const zhaoLarge = await fetch(`${zhaoBase}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoPadding: 'a'.repeat(70000) }) });
    zhaoAssert.equal(zhaoLarge.status, 413);
    zhaoDatabaseChecks.push({ zhaoName: 'Expired sessions, private source/DB paths, invalid MIME and oversized bodies are rejected', zhaoPassed: true });
    const zhaoReport = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-14', zhaoExecutedAt: new Date().toISOString(), zhaoTool: `Newman ${require(zhaoPath.join(process.env.ZHAO_NEWMAN_MODULE || require.resolve('newman/package.json').replace(/package\.json$/, ''), 'package.json')).version} / Postman collection v2.1`, zhaoNotice: '真实隔离HTTP请求与响应，密码与token已脱敏；不是Postman或Apifox桌面窗口截图' }, zhaoSummary: { zhaoRequests: zhaoSummary.run.stats.requests.total, zhaoAssertions: zhaoSummary.run.stats.assertions.total, zhaoFailed: zhaoSummary.run.stats.assertions.failed + zhaoSummary.run.stats.requests.failed, zhaoDatabaseChecks: zhaoDatabaseChecks.length, zhaoDurationMs: zhaoSummary.run.timings.completed - zhaoSummary.run.timings.started }, zhaoDatabaseChecks, zhaoFailures, zhaoCases };
    const zhaoEvidence = process.env.ZHAO_EVIDENCE_DIR ? zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR) : zhaoPath.join(zhaoRoot, 'docs', 'stage-02-evidence');
    zhaoFs.mkdirSync(zhaoEvidence, { recursive: true });
    zhaoFs.writeFileSync(zhaoPath.join(zhaoEvidence, 'zhao-api-results.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    zhaoAssert.equal(zhaoFailures.length, 0, JSON.stringify(zhaoFailures));
    console.log(JSON.stringify(zhaoReport.zhaoSummary));
  } finally {
    if (zhaoServer) await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve));
    zhaoDb.close();
  }
}

if (require.main === module) zhaoRunChecks().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoRunChecks };
