// 文件：scripts/api-test.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：自动接口测试脚本，先初始化数据库，再以随机端口启动 Express，
//       逐条调用接口并断言，输出 JSON 结果与自包含 HTML 报告到 docs/testing/

import zhaoFs from 'node:fs';
import zhaoPath from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// 当前脚本所在目录（backend/scripts）与后端根目录（backend）
const zhaoScriptDir = zhaoPath.dirname(fileURLToPath(import.meta.url));
const zhaoBackendDir = zhaoPath.resolve(zhaoScriptDir, '..');
const zhaoRootDir = zhaoPath.resolve(zhaoBackendDir, '..');
const ZHAO_REPORT_DIR = zhaoPath.join(zhaoRootDir, 'docs', 'testing');
const ZHAO_JSON_PATH = zhaoPath.join(ZHAO_REPORT_DIR, 'api-test-result.json');
const ZHAO_HTML_PATH = zhaoPath.join(ZHAO_REPORT_DIR, '接口测试报告.html');

// 自动化测试使用固定验证码，必须在导入 app 之前设置
process.env.ZHAO_TEST_CAPTCHA = '1';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'shibo-damai-test-secret-2026';

/**
 * 简单断言
 */
function zhaoAssert(zhaoCondition, zhaoMessage) {
  if (!zhaoCondition) {
    throw new Error(zhaoMessage);
  }
}

/**
 * 只展示 token 前 12 位，避免泄露完整凭证
 */
function zhaoMaskToken(zhaoToken) {
  return typeof zhaoToken === 'string' && zhaoToken.length > 12 ? `${zhaoToken.slice(0, 12)}...` : '...';
}

/**
 * 本地时间格式化（用于报告展示）
 */
function zhaoFormatNow(zhaoDate) {
  const zhaoPad = (zhaoNumber) => String(zhaoNumber).padStart(2, '0');
  return `${zhaoDate.getFullYear()}-${zhaoPad(zhaoDate.getMonth() + 1)}-${zhaoPad(zhaoDate.getDate())} ${zhaoPad(
    zhaoDate.getHours()
  )}:${zhaoPad(zhaoDate.getMinutes())}:${zhaoPad(zhaoDate.getSeconds())}`;
}

/**
 * HTML 转义，避免响应内容破坏页面结构
 */
function zhaoEscapeHtml(zhaoValue) {
  return String(zhaoValue === null || zhaoValue === undefined ? '' : zhaoValue)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 以 JSON 缩进格式展示任意值
 */
function zhaoPrettyJson(zhaoValue) {
  try {
    return JSON.stringify(zhaoValue, null, 2);
  } catch {
    return String(zhaoValue);
  }
}

/**
 * 生成自包含 HTML 报告（无任何 CDN 引用）
 */
function zhaoBuildHtmlReport(zhaoReport) {
  const zhaoSummary = zhaoReport.summary;
  const zhaoPassedRate = zhaoSummary.total ? Math.round((zhaoSummary.passed / zhaoSummary.total) * 100) : 0;

  const zhaoRowsHtml = zhaoReport.results
    .map((zhaoItem, zhaoIndex) => {
      const zhaoRowClass = zhaoItem.passed ? 'row-pass' : 'row-fail';
      const zhaoBadge = zhaoItem.passed ? '<span class="badge badge-pass">通过</span>' : '<span class="badge badge-fail">失败</span>';
      const zhaoErrorHtml = zhaoItem.error ? `<div class="error-text">失败原因：${zhaoEscapeHtml(zhaoItem.error)}</div>` : '';
      return `
        <tr class="${zhaoRowClass}">
          <td class="col-index">${zhaoIndex + 1}</td>
          <td class="col-name"><strong>${zhaoEscapeHtml(zhaoItem.name)}</strong>${zhaoErrorHtml}</td>
          <td class="col-request"><span class="method method-${zhaoEscapeHtml(zhaoItem.method)}">${zhaoEscapeHtml(
        zhaoItem.method
      )}</span><div class="url">${zhaoEscapeHtml(zhaoItem.url)}</div></td>
          <td class="col-pre"><pre>${zhaoEscapeHtml(zhaoPrettyJson(zhaoItem.headers))}</pre></td>
          <td class="col-pre"><pre>${zhaoEscapeHtml(zhaoPrettyJson(zhaoItem.body))}</pre></td>
          <td class="col-status"><span class="status-code">${zhaoItem.status === null ? '-' : zhaoItem.status}</span></td>
          <td class="col-pre col-response"><pre>${zhaoEscapeHtml(zhaoPrettyJson(zhaoItem.response))}</pre></td>
          <td class="col-result">${zhaoBadge}</td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<!--
  文件：接口测试报告.html
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
  功能：接口自动化测试结果报告（由 scripts/api-test.js 生成，自包含 HTML，无 CDN 引用）
-->
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>大麦网后端接口测试报告</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 28px 20px 48px;
    background: #f2f4f7;
    color: #1f1f1f;
    font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
  }
  .container { max-width: 1500px; margin: 0 auto; }
  h1 { font-size: 24px; margin: 0 0 6px; }
  .subtitle { color: #8a8a8a; margin-bottom: 20px; }
  .summary { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 22px; }
  .card {
    flex: 1 1 160px; background: #fff; border-radius: 12px; padding: 16px 18px;
    box-shadow: 0 6px 18px rgba(31, 31, 31, 0.06); border: 1px solid #ececec;
  }
  .card .label { color: #8a8a8a; font-size: 12px; margin-bottom: 6px; }
  .card .value { font-size: 22px; font-weight: 700; word-break: break-all; }
  .value.green { color: #17a34a; }
  .value.red { color: #dc2626; }
  .value.small { font-size: 14px; font-weight: 500; color: #444; }
  .table-wrap { background: #fff; border-radius: 12px; overflow: auto; box-shadow: 0 6px 18px rgba(31, 31, 31, 0.06); }
  table { border-collapse: collapse; width: 100%; min-width: 1280px; }
  thead th {
    position: sticky; top: 0; background: #1f1f1f; color: #fff; text-align: left;
    padding: 12px 10px; font-size: 13px; white-space: nowrap; z-index: 1;
  }
  tbody td { padding: 10px; border-bottom: 1px solid #f0f0f0; vertical-align: top; }
  tbody tr.row-pass:hover { background: #f6fdf8; }
  tbody tr.row-fail { background: #fff5f5; }
  tbody tr.row-fail:hover { background: #ffecec; }
  tbody tr.row-fail td:first-child { border-left: 4px solid #dc2626; }
  tbody tr.row-pass td:first-child { border-left: 4px solid #17a34a; }
  .col-index { width: 44px; color: #8a8a8a; }
  .col-name { width: 170px; }
  .col-request { width: 220px; }
  .col-status { width: 64px; text-align: center; }
  .col-result { width: 70px; text-align: center; }
  .col-pre pre {
    margin: 0; max-height: 240px; max-width: 420px; overflow: auto;
    background: #f7f8fa; border: 1px solid #ececec; border-radius: 8px;
    padding: 8px 10px; font-size: 12px; line-height: 1.5;
    font-family: Consolas, "Courier New", monospace; white-space: pre-wrap; word-break: break-all;
  }
  .col-response pre { max-width: 520px; }
  .url { margin-top: 6px; font-family: Consolas, monospace; font-size: 12px; color: #555; word-break: break-all; }
  .method { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; color: #fff; }
  .method-GET { background: #2563eb; }
  .method-POST { background: #16a34a; }
  .method-PUT { background: #d97706; }
  .method-DELETE { background: #dc2626; }
  .status-code { font-weight: 700; font-family: Consolas, monospace; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .badge-pass { background: #dcfce7; color: #15803d; }
  .badge-fail { background: #fee2e2; color: #b91c1c; }
  .error-text { margin-top: 6px; color: #b91c1c; font-size: 12px; line-height: 1.5; }
  .footer { margin-top: 18px; color: #8a8a8a; font-size: 12px; text-align: center; }
</style>
</head>
<body>
  <div class="container">
    <h1>大麦网后端接口自动化测试报告</h1>
    <div class="subtitle">
      开始时间：${zhaoEscapeHtml(zhaoReport.startedAt)}　|　结束时间：${zhaoEscapeHtml(zhaoReport.finishedAt)}　|　耗时：${
    zhaoReport.durationMs
  } ms　|　服务地址：${zhaoEscapeHtml(zhaoReport.baseUrl)}
    </div>

    <div class="summary">
      <div class="card"><div class="label">用例总数</div><div class="value">${zhaoSummary.total}</div></div>
      <div class="card"><div class="label">通过</div><div class="value green">${zhaoSummary.passed}</div></div>
      <div class="card"><div class="label">失败</div><div class="value ${
        zhaoSummary.failed > 0 ? 'red' : ''
      }">${zhaoSummary.failed}</div></div>
      <div class="card"><div class="label">通过率</div><div class="value">${zhaoPassedRate}%</div></div>
      <div class="card"><div class="label">测试账号</div><div class="value small">管理员 admin / 123456</div></div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>用例名称</th>
            <th>请求</th>
            <th>请求头（token 已脱敏）</th>
            <th>请求体</th>
            <th>HTTP</th>
            <th>响应 JSON</th>
            <th>结果</th>
          </tr>
        </thead>
        <tbody>${zhaoRowsHtml}
        </tbody>
      </table>
    </div>
    <div class="footer">本报告由 backend/scripts/api-test.js 自动生成，页面不引用任何外部资源。</div>
  </div>
</body>
</html>`;
}

/**
 * 主流程
 */
async function zhaoMain() {
  console.log('[zhaoTest] 1/4 初始化数据库...');
  execFileSync(process.execPath, [zhaoPath.join(zhaoBackendDir, 'src', 'db', 'init.js')], {
    cwd: zhaoBackendDir,
    stdio: 'inherit'
  });

  console.log('[zhaoTest] 2/4 启动测试服务（随机端口）...');
  const zhaoAppModule = await import(pathToFileURL(zhaoPath.join(zhaoBackendDir, 'src', 'app.js')).href);
  const zhaoApp = zhaoAppModule.zhaoApp;

  const zhaoServer = await new Promise((zhaoResolve) => {
    const zhaoInstance = zhaoApp.listen(0, '127.0.0.1', () => zhaoResolve(zhaoInstance));
  });
  const zhaoPort = zhaoServer.address().port;
  const zhaoBaseUrl = `http://127.0.0.1:${zhaoPort}`;
  console.log(`[zhaoTest] 测试服务已启动：${zhaoBaseUrl}`);

  const zhaoStartedAtDate = new Date();
  const zhaoResults = [];

  /**
   * 发起一次请求并记录结果
   * @param {object} zhaoCase { name, method, url, token, body, expectStatus, check }
   */
  async function zhaoCall(zhaoCase) {
    const zhaoMethod = zhaoCase.method || 'GET';
    const zhaoUrlPath = zhaoCase.url;
    const zhaoExpectStatus = zhaoCase.expectStatus === undefined ? 200 : zhaoCase.expectStatus;
    const zhaoHeaders = {};
    if (zhaoCase.body !== undefined) zhaoHeaders['Content-Type'] = 'application/json';
    if (zhaoCase.token) zhaoHeaders.Authorization = `Bearer ${zhaoCase.token}`;

    const zhaoRecord = {
      name: zhaoCase.name,
      method: zhaoMethod,
      url: `${zhaoBaseUrl}${zhaoUrlPath}`,
      headers: { ...zhaoHeaders },
      body: zhaoCase.body === undefined ? null : zhaoCase.body,
      status: null,
      response: null,
      passed: false,
      error: null
    };
    // 报告中的 token 只保留前 12 位
    if (zhaoCase.token) {
      zhaoRecord.headers.Authorization = `Bearer ${zhaoMaskToken(zhaoCase.token)}`;
    }

    try {
      const zhaoResponse = await fetch(`${zhaoBaseUrl}${zhaoUrlPath}`, {
        method: zhaoMethod,
        headers: zhaoHeaders,
        body: zhaoCase.body === undefined ? undefined : JSON.stringify(zhaoCase.body)
      });
      zhaoRecord.status = zhaoResponse.status;

      const zhaoText = await zhaoResponse.text();
      let zhaoJson = null;
      try {
        zhaoJson = JSON.parse(zhaoText);
      } catch {
        zhaoJson = zhaoText;
      }
      zhaoRecord.response = zhaoJson;

      zhaoAssert(zhaoResponse.status === zhaoExpectStatus, `期望 HTTP ${zhaoExpectStatus}，实际 ${zhaoResponse.status}`);
      zhaoAssert(zhaoJson && typeof zhaoJson === 'object', '响应体不是合法 JSON 对象');
      if (zhaoExpectStatus >= 400) {
        zhaoAssert(
          zhaoJson.code === zhaoExpectStatus,
          `错误响应 code 应与 HTTP 状态码一致，期望 ${zhaoExpectStatus}，实际 ${zhaoJson.code}`
        );
      } else {
        zhaoAssert(zhaoJson.code === 0, `成功响应 code 应为 0，实际 ${zhaoJson.code}`);
      }

      if (typeof zhaoCase.check === 'function') {
        zhaoCase.check(zhaoJson.data, zhaoJson);
      }
      zhaoRecord.passed = true;
    } catch (zhaoError) {
      zhaoRecord.error = zhaoError.message;
    }

    zhaoResults.push(zhaoRecord);
    if (zhaoRecord.passed) {
      console.log(`[PASS] ${zhaoRecord.name} (${zhaoMethod} ${zhaoUrlPath})`);
    } else {
      console.log(`[FAIL] ${zhaoRecord.name} (${zhaoMethod} ${zhaoUrlPath}) -> ${zhaoRecord.error}`);
    }
    return zhaoRecord;
  }

  // 测试过程中共享的数据
  const zhaoStamp = String(Date.now()).slice(-8);
  const zhaoTestUsername = `zstest${zhaoStamp}`;
  const zhaoTestPhone = `138${zhaoStamp}`;
  let zhaoUserToken = '';
  let zhaoAdminToken = '';
  let zhaoAdminId = 0;
  let zhaoRegisteredUserId = 0;
  let zhaoFirstViews = 0;
  let zhaoShowPriceMin = 0;
  let zhaoCreatedOrderId = 0;
  let zhaoDeletedOrderId = 0;
  let zhaoNewShowId = 0;
  let zhaoNewCategoryId = 0;

  // ---------- 公开接口 ----------
  await zhaoCall({
    name: '获取图形验证码',
    method: 'GET',
    url: '/api/auth/captcha',
    check: (zhaoData) => {
      zhaoAssert(zhaoData && typeof zhaoData.captchaId === 'string' && zhaoData.captchaId.length > 0, '缺少 captchaId');
      zhaoAssert(typeof zhaoData.svg === 'string' && zhaoData.svg.includes('<svg'), 'svg 内容不合法');
    }
  });

  await zhaoCall({
    name: '分类列表',
    method: 'GET',
    url: '/api/categories',
    check: (zhaoData) => {
      zhaoAssert(Array.isArray(zhaoData) && zhaoData.length === 7, `分类数量应为 7，实际 ${zhaoData && zhaoData.length}`);
      const zhaoNames = zhaoData.map((zhaoItem) => zhaoItem.name);
      zhaoAssert(zhaoNames.includes('演唱会') && zhaoNames.includes('相声'), '分类名称不符合种子数据');
    }
  });

  await zhaoCall({
    name: '演出列表分页',
    method: 'GET',
    url: '/api/shows?page=1&size=5',
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.total >= 12, `演出总数应不少于 12，实际 ${zhaoData && zhaoData.total}`);
      zhaoAssert(zhaoData.page === 1 && zhaoData.size === 5, '分页参数回显不正确');
      zhaoAssert(Array.isArray(zhaoData.list) && zhaoData.list.length === 5, '列表条数应为 5');
      zhaoAssert(zhaoData.list.every((zhaoItem) => zhaoItem.status === 1), '列表不应包含下架演出');
    }
  });

  await zhaoCall({
    name: '演出列表按分类筛选并价格升序',
    method: 'GET',
    url: '/api/shows?page=1&size=20&categoryId=1&sort=priceAsc',
    check: (zhaoData) => {
      zhaoAssert(zhaoData.list.length >= 2, '分类 1 至少应有 2 场演出');
      zhaoAssert(zhaoData.list.every((zhaoItem) => zhaoItem.categoryId === 1), '分类筛选结果不正确');
      const zhaoPrices = zhaoData.list.map((zhaoItem) => zhaoItem.priceMin);
      for (let zhaoI = 1; zhaoI < zhaoPrices.length; zhaoI += 1) {
        zhaoAssert(zhaoPrices[zhaoI] >= zhaoPrices[zhaoI - 1], '价格升序排序不正确');
      }
    }
  });

  await zhaoCall({
    name: '演出列表按城市筛选',
    method: 'GET',
    url: `/api/shows?page=1&size=20&city=${encodeURIComponent('上海')}`,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.list.length > 0, '上海应至少有 1 场演出');
      zhaoAssert(zhaoData.list.every((zhaoItem) => zhaoItem.city === '上海'), '城市筛选结果不正确');
    }
  });

  await zhaoCall({
    name: '演出详情',
    method: 'GET',
    url: '/api/shows/1',
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.id === 1, '演出详情 ID 不正确');
      zhaoAssert(typeof zhaoData.categoryName === 'string' && zhaoData.categoryName.length > 0, '缺少 categoryName');
      zhaoAssert(typeof zhaoData.views === 'number' && zhaoData.views > 0, 'views 字段不正确');
      zhaoFirstViews = zhaoData.views;
      zhaoShowPriceMin = zhaoData.priceMin;
    }
  });

  await zhaoCall({
    name: '演出详情浏览量自增',
    method: 'GET',
    url: '/api/shows/1',
    check: (zhaoData) => {
      zhaoAssert(zhaoData.views === zhaoFirstViews + 1, `浏览量应自增 1，${zhaoFirstViews} -> ${zhaoData.views}`);
    }
  });

  await zhaoCall({
    name: '演出搜索',
    method: 'GET',
    url: `/api/shows/search?kw=${encodeURIComponent('周深')}&page=1&size=8`,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.total >= 1 && zhaoData.list.length >= 1, '搜索未返回结果');
      zhaoAssert(zhaoData.list.some((zhaoItem) => zhaoItem.title.includes('周深')), '搜索结果与关键词不匹配');
    }
  });

  await zhaoCall({
    name: '相关推荐',
    method: 'GET',
    url: '/api/shows/1/related',
    check: (zhaoData) => {
      zhaoAssert(Array.isArray(zhaoData) && zhaoData.length > 0 && zhaoData.length <= 4, '相关推荐应返回 1-4 条');
      zhaoAssert(zhaoData.every((zhaoItem) => zhaoItem.id !== 1), '相关推荐不应包含自身');
    }
  });

  await zhaoCall({
    name: '不存在的接口返回 404',
    method: 'GET',
    url: '/api/not-exists',
    expectStatus: 404,
    check: (zhaoData, zhaoJson) => {
      zhaoAssert(zhaoJson.message.includes('接口不存在'), '404 提示信息不正确');
    }
  });

  // ---------- 注册 / 登录 ----------
  await zhaoCall({
    name: '用户注册',
    method: 'POST',
    url: '/api/auth/register',
    body: { username: zhaoTestUsername, phone: zhaoTestPhone, password: '123456', nickname: '接口测试用户' },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && typeof zhaoData.token === 'string' && zhaoData.token.length > 20, '注册未返回 token');
      zhaoAssert(zhaoData.user && zhaoData.user.username === zhaoTestUsername, '注册返回用户信息不正确');
      zhaoAssert(!('password_hash' in zhaoData.user), '响应不应包含 password_hash');
      zhaoRegisteredUserId = zhaoData.user.id;
    }
  });

  await zhaoCall({
    name: '用户登录（账号为手机号，测试验证码）',
    method: 'POST',
    url: '/api/auth/login',
    body: { account: zhaoTestPhone, password: '123456', captchaId: 'test-captcha-id', captchaCode: '1234' },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && typeof zhaoData.token === 'string', '登录未返回 token');
      zhaoAssert(zhaoData.user && zhaoData.user.phone === zhaoTestPhone, '登录用户信息不正确');
      zhaoUserToken = zhaoData.token;
    }
  });

  await zhaoCall({
    name: '获取当前登录用户',
    method: 'GET',
    url: '/api/auth/me',
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.username === zhaoTestUsername, '当前用户不正确');
      zhaoAssert(!('password_hash' in zhaoData), '响应不应包含 password_hash');
    }
  });

  // ---------- 订单 ----------
  await zhaoCall({
    name: '创建订单',
    method: 'POST',
    url: '/api/orders',
    token: zhaoUserToken,
    body: { showId: 1, sessionTime: '2026-12-19 19:30', ticketType: '看台 380 元', quantity: 2 },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.id > 0, '订单创建失败');
      zhaoAssert(zhaoData.status === 'pending', '新订单状态应为 pending');
      zhaoAssert(zhaoData.unitPrice === zhaoShowPriceMin, '订单单价应取演出最低价');
      zhaoAssert(zhaoData.amount === zhaoShowPriceMin * 2, `订单金额应为 ${zhaoShowPriceMin * 2}`);
      zhaoCreatedOrderId = zhaoData.id;
    }
  });

  await zhaoCall({
    name: '我的订单列表',
    method: 'GET',
    url: '/api/orders?page=1&size=10',
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.total >= 1, '我的订单数量应不少于 1');
      zhaoAssert(zhaoData.list.some((zhaoItem) => zhaoItem.id === zhaoCreatedOrderId), '订单列表缺少刚创建的订单');
      zhaoAssert(typeof zhaoData.list[0].showTitle === 'string', '订单列表缺少 showTitle');
    }
  });

  await zhaoCall({
    name: '订单详情（本人）',
    method: 'GET',
    url: `/api/orders/${zhaoCreatedOrderId}`,
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.id === zhaoCreatedOrderId, '订单详情不正确');
    }
  });

  // ---------- 收藏 ----------
  await zhaoCall({
    name: '添加收藏',
    method: 'POST',
    url: '/api/favorites',
    token: zhaoUserToken,
    body: { showId: 2 },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.showId === 2, '收藏记录不正确');
    }
  });

  await zhaoCall({
    name: '收藏列表',
    method: 'GET',
    url: '/api/favorites',
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(Array.isArray(zhaoData) && zhaoData.some((zhaoItem) => zhaoItem.showId === 2), '收藏列表缺少 showId=2');
    }
  });

  await zhaoCall({
    name: '重复收藏返回 400',
    method: 'POST',
    url: '/api/favorites',
    token: zhaoUserToken,
    body: { showId: 2 },
    expectStatus: 400
  });

  await zhaoCall({
    name: '取消收藏',
    method: 'DELETE',
    url: '/api/favorites/2',
    token: zhaoUserToken,
    check: () => {}
  });

  await zhaoCall({
    name: '取消收藏后列表不含该演出',
    method: 'GET',
    url: '/api/favorites',
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(!zhaoData.some((zhaoItem) => zhaoItem.showId === 2), '取消收藏后列表仍包含该演出');
    }
  });

  // ---------- 管理员 ----------
  await zhaoCall({
    name: '管理员登录',
    method: 'POST',
    url: '/api/auth/login',
    body: { account: 'admin', password: '123456', captchaId: 'test-captcha-id', captchaCode: '1234' },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.user.role === 'admin', '管理员角色不正确');
      zhaoAdminToken = zhaoData.token;
      zhaoAdminId = zhaoData.user.id;
    }
  });

  await zhaoCall({
    name: '未登录访问后台返回 401',
    method: 'GET',
    url: '/api/admin/stats',
    expectStatus: 401
  });

  await zhaoCall({
    name: '普通用户访问后台返回 403',
    method: 'GET',
    url: '/api/admin/stats',
    token: zhaoUserToken,
    expectStatus: 403
  });

  await zhaoCall({
    name: '后台统计',
    method: 'GET',
    url: '/api/admin/stats',
    token: zhaoAdminToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.totals && zhaoData.totals.users >= 7, '用户总数应不少于 7');
      zhaoAssert(zhaoData.totals.shows >= 12, '演出总数应不少于 12');
      zhaoAssert(zhaoData.totals.orders >= 10, '订单总数应不少于 10');
      zhaoAssert(zhaoData.totals.sales > 0, '销售额应大于 0');
      zhaoAssert(zhaoData.orderTrend.length === 7, '订单趋势应为 7 天');
      zhaoAssert(zhaoData.userGrowth.length === 7, '用户增长应为 7 天');
      zhaoAssert(zhaoData.categorySales.length === 7, '分类销量应覆盖 7 个分类');
      zhaoAssert(
        zhaoData.categorySales.every((zhaoItem) => typeof zhaoItem.name === 'string' && typeof zhaoItem.amount === 'number'),
        '分类销量字段不完整'
      );
    }
  });

  await zhaoCall({
    name: '后台演出列表',
    method: 'GET',
    url: '/api/admin/shows?page=1&size=20',
    token: zhaoAdminToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.total >= 12 && zhaoData.list.length >= 12, '后台演出列表数量不正确');
      zhaoAssert(typeof zhaoData.list[0].views === 'number', '后台演出列表缺少 views');
    }
  });

  await zhaoCall({
    name: '后台新增演出',
    method: 'POST',
    url: '/api/admin/shows',
    token: zhaoAdminToken,
    body: {
      title: '自动化测试演出',
      categoryId: 1,
      city: '北京',
      venue: '自动化测试场馆',
      showTime: '2027-03-20 19:30',
      priceMin: 100,
      priceMax: 200,
      cover: '/assets/img/covers/show-01.svg',
      description: '该演出由接口测试脚本创建，用于验证后台新增、修改与删除流程。',
      status: 1
    },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.id > 0, '新增演出未返回 ID');
      zhaoAssert(zhaoData.title === '自动化测试演出', '新增演出标题不正确');
      zhaoNewShowId = zhaoData.id;
    }
  });

  await zhaoCall({
    name: '后台修改演出',
    method: 'PUT',
    url: `/api/admin/shows/${zhaoNewShowId}`,
    token: zhaoAdminToken,
    body: { title: '自动化测试演出（已修改）', priceMin: 120 },
    check: (zhaoData) => {
      zhaoAssert(zhaoData.title === '自动化测试演出（已修改）', '演出标题修改未生效');
      zhaoAssert(zhaoData.priceMin === 120, '演出最低价修改未生效');
    }
  });

  await zhaoCall({
    name: '后台删除演出',
    method: 'DELETE',
    url: `/api/admin/shows/${zhaoNewShowId}`,
    token: zhaoAdminToken,
    check: () => {}
  });

  await zhaoCall({
    name: '删除后演出详情返回 404',
    method: 'GET',
    url: `/api/shows/${zhaoNewShowId}`,
    expectStatus: 404
  });

  await zhaoCall({
    name: '后台订单列表（按已支付筛选）',
    method: 'GET',
    url: '/api/admin/orders?page=1&size=20&status=paid',
    token: zhaoAdminToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.list.length > 0, '已支付订单不应为空');
      zhaoAssert(zhaoData.list.every((zhaoItem) => zhaoItem.status === 'paid'), '状态筛选不正确');
      zhaoAssert(typeof zhaoData.list[0].showTitle === 'string', '后台订单缺少 showTitle');
    }
  });

  await zhaoCall({
    name: '后台修改订单状态',
    method: 'PUT',
    url: `/api/admin/orders/${zhaoCreatedOrderId}`,
    token: zhaoAdminToken,
    body: { status: 'paid' },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.status === 'paid', '订单状态修改未生效');
    }
  });

  await zhaoCall({
    name: '为用户创建待删除订单',
    method: 'POST',
    url: '/api/orders',
    token: zhaoUserToken,
    body: { showId: 2, sessionTime: '2027-01-09 19:00', ticketType: '看台 355 元', quantity: 1 },
    check: (zhaoData) => {
      zhaoDeletedOrderId = zhaoData.id;
    }
  });

  await zhaoCall({
    name: '后台删除订单',
    method: 'DELETE',
    url: `/api/admin/orders/${zhaoDeletedOrderId}`,
    token: zhaoAdminToken,
    check: () => {}
  });

  await zhaoCall({
    name: '后台用户列表',
    method: 'GET',
    url: '/api/admin/users?page=1&size=20',
    token: zhaoAdminToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData.total >= 7, '用户总数应不少于 7');
      zhaoAssert(zhaoData.list.every((zhaoItem) => !('password_hash' in zhaoItem)), '用户列表不应包含密码哈希');
      zhaoAssert(zhaoData.list.some((zhaoItem) => zhaoItem.id === zhaoRegisteredUserId), '用户列表缺少新注册用户');
    }
  });

  await zhaoCall({
    name: '后台修改用户昵称',
    method: 'PUT',
    url: `/api/admin/users/${zhaoRegisteredUserId}`,
    token: zhaoAdminToken,
    body: { status: 1, nickname: '接口测试昵称' },
    check: (zhaoData) => {
      zhaoAssert(zhaoData.nickname === '接口测试昵称', '昵称修改未生效');
      zhaoAssert(zhaoData.role === 'user', '普通用户角色不应变化');
    }
  });

  await zhaoCall({
    name: '禁止修改用户角色返回 400',
    method: 'PUT',
    url: `/api/admin/users/${zhaoRegisteredUserId}`,
    token: zhaoAdminToken,
    body: { role: 'admin' },
    expectStatus: 400
  });

  await zhaoCall({
    name: '管理员不能删除自己',
    method: 'DELETE',
    url: `/api/admin/users/${zhaoAdminId}`,
    token: zhaoAdminToken,
    expectStatus: 400
  });

  await zhaoCall({
    name: '后台分类列表',
    method: 'GET',
    url: '/api/admin/categories',
    token: zhaoAdminToken,
    check: (zhaoData) => {
      zhaoAssert(Array.isArray(zhaoData) && zhaoData.length === 7, '后台分类数量应为 7');
      zhaoAssert(zhaoData.every((zhaoItem) => typeof zhaoItem.showCount === 'number'), '分类应带 showCount');
    }
  });

  await zhaoCall({
    name: '后台新增分类',
    method: 'POST',
    url: '/api/admin/categories',
    token: zhaoAdminToken,
    body: { name: '自动化测试分类', icon: 'icon-test', sort: 99 },
    check: (zhaoData) => {
      zhaoAssert(zhaoData && zhaoData.id > 0, '新增分类未返回 ID');
      zhaoNewCategoryId = zhaoData.id;
    }
  });

  await zhaoCall({
    name: '后台修改分类',
    method: 'PUT',
    url: `/api/admin/categories/${zhaoNewCategoryId}`,
    token: zhaoAdminToken,
    body: { name: '自动化测试分类（已修改）', sort: 98 },
    check: (zhaoData) => {
      zhaoAssert(zhaoData.name === '自动化测试分类（已修改）', '分类名称修改未生效');
      zhaoAssert(zhaoData.sort === 98, '分类排序修改未生效');
    }
  });

  await zhaoCall({
    name: '后台删除分类',
    method: 'DELETE',
    url: `/api/admin/categories/${zhaoNewCategoryId}`,
    token: zhaoAdminToken,
    check: () => {}
  });

  await zhaoCall({
    name: '退出登录',
    method: 'POST',
    url: '/api/auth/logout',
    token: zhaoUserToken,
    check: (zhaoData) => {
      zhaoAssert(zhaoData === null, '退出登录 data 应为 null');
    }
  });

  console.log('[zhaoTest] 3/4 关闭测试服务并生成报告...');
  await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve));

  const zhaoFinishedAtDate = new Date();
  const zhaoSummary = {
    total: zhaoResults.length,
    passed: zhaoResults.filter((zhaoItem) => zhaoItem.passed).length,
    failed: zhaoResults.filter((zhaoItem) => !zhaoItem.passed).length
  };
  const zhaoReport = {
    summary: zhaoSummary,
    startedAt: zhaoFormatNow(zhaoStartedAtDate),
    finishedAt: zhaoFormatNow(zhaoFinishedAtDate),
    durationMs: zhaoFinishedAtDate.getTime() - zhaoStartedAtDate.getTime(),
    baseUrl: zhaoBaseUrl,
    nodeVersion: process.version,
    results: zhaoResults
  };

  zhaoFs.mkdirSync(ZHAO_REPORT_DIR, { recursive: true });
  zhaoFs.writeFileSync(ZHAO_JSON_PATH, JSON.stringify(zhaoReport, null, 2), 'utf8');
  zhaoFs.writeFileSync(ZHAO_HTML_PATH, zhaoBuildHtmlReport(zhaoReport), 'utf8');

  console.log('[zhaoTest] 4/4 报告已生成：');
  console.log(`  JSON: ${ZHAO_JSON_PATH}`);
  console.log(`  HTML: ${ZHAO_HTML_PATH}`);
  console.log(
    `[zhaoTest] 测试完成：共 ${zhaoSummary.total} 条，通过 ${zhaoSummary.passed} 条，失败 ${zhaoSummary.failed} 条`
  );

  if (zhaoSummary.failed > 0) {
    console.log('[zhaoTest] 失败用例明细：');
    zhaoResults
      .filter((zhaoItem) => !zhaoItem.passed)
      .forEach((zhaoItem) => {
        console.log(`  - ${zhaoItem.name}：${zhaoItem.error}`);
      });
    process.exitCode = 1;
  }
}

zhaoMain().catch((zhaoError) => {
  console.error('[zhaoTest] 测试脚本执行失败：', zhaoError);
  process.exitCode = 1;
});
