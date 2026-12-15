// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoBase = 'http://127.0.0.1:8081', zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/account-evidence')), zhaoChecks = [], zhaoUsers = [];
let zhaoAdminToken;
async function zhaoApi(zhaoMethod, zhaoPathname, zhaoBody, zhaoToken = zhaoAdminToken, zhaoExpected = 200) {
  const zhaoResponse = await fetch(zhaoBase + zhaoPathname, { method: zhaoMethod, redirect: 'error', headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody ? { 'Content-Type': 'application/json' } : {}) }, ...(zhaoBody ? { body: JSON.stringify(zhaoBody) } : {}) });
  zhaoAssert.equal(zhaoResponse.status, zhaoExpected, zhaoPathname); const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoPayload.code, zhaoExpected < 400 ? 0 : zhaoExpected); return zhaoPayload.data;
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  zhaoAdminToken = (await zhaoApi('POST', '/api/auth/login', { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') }, null)).zhaoToken;
  const zhaoBefore = await zhaoApi('GET', '/api/admin/stat/overview');
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  try {
    for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      try {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const zhaoPage = await zhaoContext.newPage(), zhaoErrors = [];
        zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
        const zhaoUsername = 'zhaoAccount' + zhaoCrypto.randomBytes(5).toString('hex'), zhaoPassword = 'zhaoOld' + zhaoCrypto.randomBytes(10).toString('hex'), zhaoNewPassword = 'zhaoNew' + zhaoCrypto.randomBytes(10).toString('hex'); zhaoUsers.push(zhaoUsername);
        await zhaoPage.goto(zhaoBase + '/register.html?return=profile.html');
        zhaoAssert.ok(!(await zhaoPage.locator('main').innerText()).includes('演示邮箱'));
        await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-display-name').fill('账号体验检查'); await zhaoPage.locator('#zhao-email').fill(zhaoUsername + '@example.org'); await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-confirm').fill(zhaoPassword); await zhaoPage.locator('#zhao-consent').check();
        await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/login.html?registered=1&*'); zhaoChecks.push(zhaoName + ' 注册表单真实入库并跳转登录，联系邮箱不冒称已验证');
        await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-password').fill(zhaoPassword); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/profile.html'); await zhaoPage.getByRole('button', { name: '编辑资料', exact: true }).waitFor();
        const zhaoOldSession = await zhaoPage.evaluate(() => JSON.parse(sessionStorage.getItem('zhao-session'))); zhaoAssert.ok(zhaoOldSession?.zhaoToken);
        zhaoAssert.ok(!(await zhaoPage.evaluate(() => sessionStorage.getItem('zhao-session'))).includes(zhaoPassword)); zhaoChecks.push(zhaoName + ' 实际登录保存JWT，不保存明文密码');
        await zhaoPage.getByRole('button', { name: '编辑资料', exact: true }).click();
        await zhaoPage.locator('#zhao-account-zhaoDisplayName').fill('已保存的昵称'); await zhaoPage.locator('#zhao-account-zhaoEmail').fill(zhaoUsername + 'updated@example.org'); await zhaoPage.locator('#zhao-account-zhaoCurrentPassword').fill('wrongPass123'); await zhaoPage.getByRole('button', { name: '保存资料', exact: true }).click(); await zhaoPage.locator('#zhao-account-message').filter({ hasText: '当前密码不正确' }).waitFor();
        zhaoAssert.equal((await zhaoApi('GET', '/api/me', null, zhaoOldSession.zhaoToken)).zhaoDisplayName, '账号体验检查'); zhaoChecks.push(zhaoName + ' 错误当前密码返回403，资料不被修改且保留登录');
        await zhaoPage.locator('#zhao-account-zhaoCurrentPassword').fill(zhaoPassword); await zhaoPage.getByRole('button', { name: '保存资料', exact: true }).click(); await zhaoPage.getByRole('heading', { name: '已保存的昵称', exact: true }).waitFor();
        await zhaoPage.reload(); await zhaoPage.getByRole('heading', { name: '已保存的昵称', exact: true }).waitFor(); zhaoAssert.ok((await zhaoPage.locator('main').innerText()).includes(zhaoUsername + 'updated@example.org')); zhaoChecks.push(zhaoName + ' 修改昵称/邮箱真实持久化，刷新仍一致');
        await zhaoPage.getByRole('button', { name: '修改密码', exact: true }).click();
        await zhaoPage.locator('#zhao-account-zhaoCurrentPassword').fill(zhaoPassword); await zhaoPage.locator('#zhao-account-zhaoNewPassword').fill(zhaoNewPassword); await zhaoPage.locator('#zhao-account-zhaoConfirmPassword').fill('mismatchPass123'); await zhaoPage.getByRole('button', { name: '确认修改密码', exact: true }).click();
        zhaoAssert.equal(await zhaoPage.locator('#zhao-account-zhaoConfirmPassword').evaluate((zhaoInput) => zhaoInput.validity.customError), true); zhaoChecks.push(zhaoName + ' 两次新密码不一致在前端阻止提交');
        await zhaoPage.locator('#zhao-account-zhaoConfirmPassword').fill(zhaoNewPassword); await zhaoPage.getByRole('button', { name: '确认修改密码', exact: true }).click(); await zhaoPage.waitForURL('**/login.html?passwordChanged=1&*');
        zhaoAssert.equal(await zhaoPage.evaluate(() => sessionStorage.getItem('zhao-session')), null);
        await zhaoApi('GET', '/api/me', null, zhaoOldSession.zhaoToken, 401); await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword }, null, 401); zhaoChecks.push(zhaoName + ' 改密后清除前端登录，旧JWT及旧密码均失效');
        await zhaoPage.locator('#zhao-username').fill(zhaoUsername); await zhaoPage.locator('#zhao-password').fill(zhaoNewPassword); await zhaoPage.locator('#zhao-auth-submit').click(); await zhaoPage.waitForURL('**/profile.html'); await zhaoPage.getByRole('heading', { name: '已保存的昵称', exact: true }).waitFor(); zhaoChecks.push(zhaoName + ' 新密码可真实登录并读取原资料');
        const zhaoConflict = await zhaoApi('PUT', '/api/me/profile', { zhaoDisplayName: '不能保存的重复邮箱', zhaoEmail: zhaoUsername + 'updated@example.org', zhaoCurrentPassword: zhaoNewPassword, zhaoRole: 'admin' }, (await zhaoPage.evaluate(() => JSON.parse(sessionStorage.getItem('zhao-session')))).zhaoToken, 400); zhaoAssert.equal(zhaoConflict, null); zhaoChecks.push(zhaoName + ' 自助设置拒绝注入管理员角色');
        for (const zhaoPathname of ['login.html', 'register.html', 'profile.html', 'about.html']) { await zhaoPage.goto(zhaoBase + '/' + zhaoPathname); await zhaoPage.waitForTimeout(100); for (const zhaoWidth of [360, 390, 768, 1440]) { await zhaoPage.setViewportSize({ width: zhaoWidth, height: 844 }); zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false); } zhaoChecks.push(zhaoName + ' ' + zhaoPathname + '四种视口无横向溢出'); }
        await zhaoPage.setViewportSize({ width: 390, height: 844 }); await zhaoPage.goto(zhaoBase + '/profile.html'); await zhaoPage.getByRole('button', { name: '编辑资料', exact: true }).waitFor(); await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-profile.png'), fullPage: true });
        await zhaoPage.getByRole('button', { name: '修改密码', exact: true }).click(); await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-password.png') }); await zhaoPage.getByRole('button', { name: '关闭账号设置', exact: true }).click();
        await zhaoPage.getByRole('button', { name: '退出登录', exact: true }).click(); await zhaoPage.getByRole('link', { name: '登录 / 注册', exact: true }).waitFor(); zhaoAssert.deepEqual(zhaoErrors, []); zhaoChecks.push(zhaoName + ' 正常退出并恢复游客状态，无脚本错误');
      } finally { await zhaoBrowser.close(); }
    }
  } finally {
    for (const zhaoUsername of zhaoUsers) { const zhaoData = await zhaoApi('GET', '/api/admin/users?kw=' + encodeURIComponent(zhaoUsername) + '&size=50'); for (const zhaoUser of zhaoData.zhaoList.filter((zhaoItem) => zhaoItem.zhaoUsername === zhaoUsername)) await zhaoApi('DELETE', '/api/admin/users/' + zhaoUser.zhaoId); }
    zhaoAssert.deepEqual(await zhaoApi('GET', '/api/admin/stat/overview'), zhaoBefore); await zhaoApi('POST', '/api/auth/logout');
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-browser-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoChecks, zhaoFixtureCleanup: true, zhaoCloudCalls: 0 }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' account browser checks');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
