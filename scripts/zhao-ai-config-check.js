// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoAssert = require('node:assert/strict');
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const { zhaoAiConfiguration, zhaoAiValidate } = require('../backend/zhao-ai');
const { zhaoCreateServer } = require('../backend/zhao-server');

async function zhaoCheckConfiguration() {
  const zhaoKey = 'zhao-test-only-' + zhaoCrypto.randomBytes(24).toString('hex');
  const zhaoDefault = zhaoAiConfiguration({ ZHAO_AI_API_KEY: zhaoKey });
  zhaoAssert.equal(zhaoDefault.zhaoEndpoint, 'https://open.bigmodel.cn/api/paas/v4/chat/completions');
  zhaoAssert.equal(zhaoDefault.zhaoModel, 'glm-4-flash-250414');
  zhaoAssert.equal(zhaoDefault.zhaoValid, true);
  zhaoAssert.equal(zhaoAiConfiguration({}).zhaoValid, false);
  console.log('PASS Zhipu defaults require a private key and target the standard Chat Completions endpoint');

  const zhaoExample = zhaoFs.readFileSync(zhaoPath.join(__dirname, '../.env.example'), 'utf8');
  const zhaoValues = Object.fromEntries(zhaoExample.split(/\r?\n/).filter((zhaoLine) => zhaoLine.startsWith('ZHAO_')).map((zhaoLine) => { const zhaoIndex = zhaoLine.indexOf('='); return [zhaoLine.slice(0, zhaoIndex), zhaoLine.slice(zhaoIndex + 1)]; }));
  zhaoAssert.equal(zhaoValues.ZHAO_AI_API_KEY, '');
  zhaoAssert.equal(zhaoValues.ZHAO_AI_MODEL, zhaoDefault.zhaoModel);
  zhaoAssert.equal(zhaoAiConfiguration({ ...zhaoValues, ZHAO_AI_API_KEY: zhaoKey }).zhaoEndpoint, zhaoDefault.zhaoEndpoint);
  const zhaoLauncher = zhaoFs.readFileSync(zhaoPath.join(__dirname, 'zhao-start-ai.ps1'), 'utf8');
  zhaoAssert.equal(zhaoLauncher.includes("$zhaoBase = 'https://open.bigmodel.cn/api/paas/v4'"), true);
  zhaoAssert.equal(zhaoLauncher.includes("$zhaoModel = 'glm-4-flash-250414'"), true);
  zhaoAssert.match(zhaoLauncher, /-AsSecureString/);
  console.log('PASS example and hidden-input launcher agree with backend defaults; example has no credential');

  const zhaoCustom = zhaoAiConfiguration({ ZHAO_AI_API_KEY: zhaoKey, ZHAO_AI_BASE_URL: 'https://model.example.invalid/v1/', ZHAO_AI_MODEL: 'zhao-custom-model' });
  zhaoAssert.equal(zhaoCustom.zhaoEndpoint, 'https://model.example.invalid/v1/chat/completions');
  zhaoAssert.equal(zhaoCustom.zhaoModel, 'zhao-custom-model');
  console.log('PASS explicit alternative HTTPS model configuration remains supported');

  const zhaoCredentialShape = zhaoCrypto.randomBytes(16).toString('hex') + '.' + zhaoCrypto.randomBytes(12).toString('base64url');
  zhaoAssert.throws(() => zhaoAiValidate({ zhaoMessage: '我的密钥是 ' + zhaoCredentialShape }), /请勿发送疑似密钥/);
  zhaoAssert.throws(() => zhaoAiValidate({ zhaoMessage: '继续回答', zhaoHistory: [{ zhaoRole: 'user', zhaoContent: zhaoCredentialShape }] }), /请勿发送疑似密钥/);
  zhaoAssert.throws(() => zhaoAiValidate({ zhaoMessage: zhaoCredentialShape.slice(0, -1) + '-' }), /请勿发送疑似密钥/);
  zhaoAssert.equal(zhaoAiValidate({ zhaoMessage: '如何在本机配置API密钥？' }).zhaoMessage, '如何在本机配置API密钥？');
  console.log('PASS recognizable dotted API credentials are blocked in messages and history; ordinary setup questions remain allowed');

  let zhaoCalls = 0;
  const zhaoServer = zhaoCreateServer({ zhaoDatabasePath: ':memory:', zhaoAiOptions: {
    zhaoEnvironment: { ZHAO_AI_API_KEY: zhaoKey },
    zhaoTestMode: true,
    zhaoFetch: async (zhaoUrl, zhaoOptions) => {
      zhaoCalls += 1;
      zhaoAssert.equal(zhaoUrl, zhaoDefault.zhaoEndpoint);
      zhaoAssert.equal(zhaoOptions.headers.Authorization, 'Bearer ' + zhaoKey);
      const zhaoBody = JSON.parse(zhaoOptions.body);
      zhaoAssert.equal(zhaoBody.model, zhaoDefault.zhaoModel);
      zhaoAssert.deepEqual(zhaoBody.response_format, { type: 'json_object' });
      zhaoAssert.equal(zhaoBody.stream, false);
      zhaoAssert.equal(zhaoBody.max_tokens, 900);
      zhaoAssert.equal(zhaoOptions.body.includes(zhaoKey), false);
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ zhaoAnswer: '测试传输，仅验证智谱兼容契约，不是真实AI调用。', zhaoEventIds: ['anpu'] }) } }], usage: { prompt_tokens: 123, completion_tokens: 45 } }), { headers: { 'Content-Type': 'application/json' } });
    }
  } });
  await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
  try {
    const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    const zhaoStatus = await (await fetch(zhaoBase + '/api/ai/status')).json();
    zhaoAssert.equal(zhaoStatus.data.zhaoModel, zhaoDefault.zhaoModel);
    zhaoAssert.equal(zhaoStatus.data.zhaoMode, 'test');
    zhaoAssert.equal(JSON.stringify(zhaoStatus).includes(zhaoKey), false);
    const zhaoResponse = await fetch(zhaoBase + '/api/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoMessage: '请介绍安溥演唱会', zhaoHistory: [] }) });
    const zhaoAnswer = await zhaoResponse.json();
    zhaoAssert.equal(zhaoResponse.status, 200);
    zhaoAssert.equal(zhaoAnswer.data.zhaoMode, 'test');
    zhaoAssert.equal(zhaoAnswer.data.zhaoEvents[0].zhaoId, 'anpu');
    zhaoAssert.equal(zhaoAnswer.data.zhaoUsage.zhaoInputTokens, 123);
    zhaoAssert.equal(zhaoAnswer.data.zhaoUsage.zhaoOutputTokens, 45);
    zhaoAssert.equal(JSON.stringify(zhaoAnswer).includes(zhaoKey), false);
    zhaoAssert.equal(zhaoCalls, 1);
    console.log('PASS isolated test transport verifies Bearer, JSON output, catalog cards and token metadata without disclosing a credential');
  } finally { await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); }
  console.log('PASS configuration integration checks; actual cloud calls: 0; no user key read or stored');
}

zhaoCheckConfiguration().catch((zhaoError) => { console.error('Configuration check failed: ' + zhaoError.message); process.exitCode = 1; });
