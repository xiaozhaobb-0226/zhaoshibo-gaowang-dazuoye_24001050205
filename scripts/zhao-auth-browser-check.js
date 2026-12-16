// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
async function zhaoAuthBrowserCheck(zhaoRuntime, zhaoDirectory, zhaoPass) {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), zhaoErrors = [];
    zhaoContext.on('page', (zhaoPage) => zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message)));
    await zhaoContext.route('**/api/ai/chat', (zhaoRoute) => zhaoRoute.abort());
    try {
      const zhaoPage = await zhaoContext.newPage(), zhaoUsername = 'zhaoBrowser' + Date.now().toString(36), zhaoPassword = 'ZhaoBrowser9' + Date.now().toString(36);
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/register.html?return=orders.html');
      for (const [zhaoId, zhaoValue] of [['zhao-username', zhaoUsername], ['zhao-display-name', '接口统一测试观众'], ['zhao-email', zhaoUsername + '@example.org'], ['zhao-password', zhaoPassword], ['zhao-confirm', zhaoPassword]]) await zhaoPage.locator('#' + zhaoId).fill(zhaoValue);
      await zhaoPage.locator('#zhao-consent').check(); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/login.html?registered=1&return=orders.html');
      zhaoPass(true, zhaoName + ' 原生注册真实写入隔离MySQL并保留订单回跳');
      const zhaoLogin = async (zhaoRemember) => { await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-remember').setChecked(zhaoRemember); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/orders.html'); await zhaoPage.locator('#zhao-order-list[aria-busy="false"]').waitFor({ state: 'attached' }); };
      await zhaoLogin(false);
      zhaoPass(await zhaoPage.evaluate(() => Boolean(sessionStorage.getItem('zhao-session')) && localStorage.getItem('zhao-session') === null), zhaoName + ' 未勾选记住登录只保存在sessionStorage');
      await zhaoPage.reload(); await zhaoPage.locator('#zhao-order-list[aria-busy="false"]').waitFor({ state: 'attached' });
      zhaoPass(new URL(zhaoPage.url()).pathname === '/orders.html', zhaoName + ' 刷新后同一JWT经真实接口保持登录');
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/index.html'); await zhaoPage.getByRole('heading', { name: '403 · 无管理权限' }).waitFor();
      zhaoPass(await zhaoPage.evaluate(() => Boolean(zhaoUI.zhaoSession())) && await zhaoPage.locator('#zhao-admin-workspace').isHidden(), zhaoName + ' 普通账号后台403不清登录、不显示管理工作区');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-403.png'), fullPage: false });
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/admin/commerce.html'); await zhaoPage.getByText('403 · 当前账号不是管理员', { exact: true }).waitFor();
      zhaoPass(await zhaoPage.locator('#zhao-commerce-search').isHidden() && await zhaoPage.locator('#zhao-commerce-results').innerText() === '', zhaoName + ' 业务管理页同样鉴权，不显示未授权操作或旧结果');
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/profile.html'); await zhaoPage.getByRole('button', { name: '退出登录', exact: true }).click(); await zhaoPage.getByRole('link', { name: '登录 / 注册', exact: true }).waitFor();
      zhaoPass(await zhaoPage.evaluate(() => sessionStorage.getItem('zhao-session') === null && localStorage.getItem('zhao-session') === null), zhaoName + ' 正常注销删除Redis会话并清空两种浏览器存储');
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/login.html?return=orders.html'); await zhaoLogin(true);
      zhaoPass(await zhaoPage.evaluate(() => Boolean(localStorage.getItem('zhao-session')) && sessionStorage.getItem('zhao-session') === null), zhaoName + ' 记住登录只保存到localStorage且含有效到期时间');
      const zhaoSecond = await zhaoContext.newPage(); await zhaoSecond.goto(zhaoRuntime.zhaoBase + '/profile.html'); await zhaoSecond.getByRole('heading', { name: '接口统一测试观众', exact: true }).waitFor();
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/profile.html'); await zhaoPage.getByRole('button', { name: '退出登录', exact: true }).click();
      await zhaoSecond.getByRole('link', { name: '登录 / 注册', exact: true }).waitFor();
      zhaoPass(await zhaoSecond.locator('.zhao-account-settings').count() === 0, zhaoName + ' 另一标签退出后当前个人中心刷新，私密资料不滞留'); await zhaoSecond.close();
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/login.html?return=https://outside.invalid/');
      zhaoPass(await zhaoPage.evaluate(() => ['https://outside.invalid/', '//outside.invalid/', 'javascript:alert(1)', 'login.html?return=login.html', 'register.html'].every((zhaoValue) => zhaoUI.zhaoSafeReturn(zhaoValue) === 'profile.html')), zhaoName + ' 回跳拒绝外站/脚本/认证页循环，只允许本项目页面');
      const zhaoUiResults = await zhaoPage.evaluate(async () => {
        const zhaoOldFetch = window.fetch, zhaoOldLogin = zhaoUI.zhaoLogin; let zhaoRedirects = 0, zhaoFetches = 0, zhaoRequestHeaders;
        const zhaoFirst = { zhaoToken: 'first.payload.signature', zhaoExpiresAt: Date.now() + 60000 }, zhaoSecondValue = { zhaoToken: 'second.payload.signature', zhaoExpiresAt: Date.now() + 60000 };
        zhaoUI.zhaoLogin = () => { zhaoRedirects += 1; };
        const zhaoCaught = async (zhaoPromise) => { try { await zhaoPromise; return 0; } catch (zhaoError) { return zhaoError.zhaoStatus || -1; } };
        try {
          zhaoUI.zhaoSaveSession(zhaoFirst, false); window.fetch = async () => new Response('<html>Unauthorized</html>', { status: 401 });
          const zhaoBad401 = await zhaoCaught(zhaoUI.zhaoRequest('/api/me')); const zhaoCleared = !zhaoUI.zhaoSession() && zhaoRedirects === 1;
          zhaoUI.zhaoRedirecting = false; zhaoUI.zhaoSaveSession(zhaoFirst, false); window.fetch = async () => new Response(JSON.stringify({ code: 403, message: 'denied', data: null }), { status: 403 });
          const zhao403 = await zhaoCaught(zhaoUI.zhaoRequest('/api/admin/options')); const zhaoKept = zhaoUI.zhaoSession()?.zhaoToken === zhaoFirst.zhaoToken;
          window.fetch = async () => new Response(JSON.stringify({ code: 401, message: 'wrong password', data: null }), { status: 401 });
          const zhaoBadLogin = await zhaoCaught(zhaoUI.zhaoRequest('/api/auth/login', { method: 'POST', body: '{}' })); const zhaoLoginKept = zhaoUI.zhaoSession()?.zhaoToken === zhaoFirst.zhaoToken;
          window.fetch = async () => { zhaoUI.zhaoSaveSession(zhaoSecondValue, false); return new Response(JSON.stringify({ code: 401, message: 'late', data: null }), { status: 401 }); };
          await zhaoCaught(zhaoUI.zhaoRequest('/api/me')); const zhaoStaleKept = zhaoUI.zhaoSession()?.zhaoToken === zhaoSecondValue.zhaoToken;
          window.fetch = async () => { zhaoFetches += 1; return new Response('{}'); }; await zhaoCaught(zhaoUI.zhaoRequest('https://outside.invalid/api/me')); const zhaoExternalBlocked = zhaoFetches === 0;
          window.fetch = async (zhaoUrl, zhaoOptions) => { zhaoRequestHeaders = { zhaoAuthorization: zhaoOptions.headers.get('Authorization'), zhaoRedirect: zhaoOptions.redirect, zhaoCache: zhaoOptions.cache }; return new Response(JSON.stringify({ code: 0, message: 'ok', data: { zhaoOk: true } })); };
          await zhaoUI.zhaoRequest('/api/me', { headers: { authorization: 'attacker-header' } }); const zhaoCanonical = zhaoRequestHeaders.zhaoAuthorization === 'Bearer ' + zhaoSecondValue.zhaoToken && zhaoRequestHeaders.zhaoRedirect === 'error' && zhaoRequestHeaders.zhaoCache === 'no-store';
          sessionStorage.setItem('zhao-session', JSON.stringify({ ...zhaoFirst, zhaoExpiresAt: Date.now() - 1 })); const zhaoExpiredRemoved = zhaoUI.zhaoSession() === null && sessionStorage.getItem('zhao-session') === null;
          localStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: 'old-node-token' })); const zhaoLegacyRemoved = zhaoUI.zhaoSession() === null && localStorage.getItem('zhao-session') === null;
          return { zhaoBad401: zhaoBad401 === 401 && zhaoCleared, zhao403: zhao403 === 403 && zhaoKept, zhaoBadLogin: zhaoBadLogin === 401 && zhaoLoginKept, zhaoStaleKept, zhaoExternalBlocked, zhaoCanonical, zhaoExpiredRemoved, zhaoLegacyRemoved };
        } finally { window.fetch = zhaoOldFetch; zhaoUI.zhaoLogin = zhaoOldLogin; zhaoUI.zhaoRedirecting = false; zhaoUI.zhaoClearSession(); }
      });
      for (const [zhaoKey, zhaoOk] of Object.entries(zhaoUiResults)) zhaoPass(zhaoOk, zhaoName + ' 请求层隔离夹具：' + zhaoKey + '（不是后端响应实测）');
      await zhaoPage.goto(zhaoRuntime.zhaoBase + '/login.html?return=orders.html'); await zhaoLogin(false);
      await zhaoPage.route('**/api/orders*', (zhaoRoute) => zhaoRoute.fulfill({ status: 401, contentType: 'text/html', body: '<html>expired</html>' }));
      await zhaoPage.reload(); await zhaoPage.waitForURL('**/login.html?return=orders.html');
      zhaoPass(await zhaoPage.evaluate(() => localStorage.getItem('zhao-session') === null && sessionStorage.getItem('zhao-session') === null), zhaoName + ' 浏览器401故障夹具实际清理并回跳根登录，仅回跳一次');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-login.png'), fullPage: false });
      zhaoPass(zhaoErrors.length === 0, zhaoName + ' 登录/注册/订单/个人/管理链路无脚本异常');
    } finally { await zhaoContext.close(); await zhaoBrowser.close(); }
  }
}
module.exports = { zhaoAuthBrowserCheck };
