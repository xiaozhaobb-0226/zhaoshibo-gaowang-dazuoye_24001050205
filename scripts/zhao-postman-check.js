// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoOs = require('node:os');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');

async function zhaoPostmanCheck(zhaoRuntime, zhaoToken, zhaoDirectory, zhaoPass, zhaoOptions = {}) {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  const zhaoHome = zhaoPath.join(process.env.LOCALAPPDATA, 'Postman');
  const zhaoVersion = zhaoFs.readdirSync(zhaoHome).filter((zhaoName) => /^app-\d+\.\d+\.\d+$/u.test(zhaoName)).sort((zhaoLeft, zhaoRight) => zhaoRight.localeCompare(zhaoLeft, undefined, { numeric: true }))[0];
  zhaoAssert.ok(zhaoVersion, '没有已安装的Postman；不伪造软件实测');
  const zhaoProfile = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-postman-step08-'));
  const zhaoEnvironment = { ...process.env };
  for (const zhaoName of Object.keys(zhaoEnvironment)) if (/^ELECTRON_RUN_AS_NODE$/iu.test(zhaoName) || /^(?:ZHAO_|SPRING_|LOGGING_)/u.test(zhaoName)) delete zhaoEnvironment[zhaoName];
  const zhaoLog = zhaoFs.openSync(zhaoPath.join(zhaoProfile, 'zhao-launch.log'), 'a');
  const zhaoProcess = zhaoChild.spawn(zhaoPath.join(zhaoHome, zhaoVersion, 'Postman.exe'), ['--user-data-dir=' + zhaoProfile, '--remote-debugging-port=0', '--disable-gpu', '--no-first-run'], { windowsHide: true, env: zhaoEnvironment, stdio: ['ignore', zhaoLog, zhaoLog] });
  let zhaoBrowser;
  const zhaoRequests = [];
  try {
    let zhaoEndpoint;
    for (let zhaoTry = 0; zhaoTry < 100; zhaoTry += 1) {
      zhaoAssert.equal(zhaoProcess.exitCode, null, '本轮Postman提前退出，不接管用户已有客户端');
      try {
        const zhaoPort = zhaoFs.readFileSync(zhaoPath.join(zhaoProfile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/u)[0];
        if (/^\d+$/u.test(zhaoPort) && (await fetch('http://127.0.0.1:' + zhaoPort + '/json/version')).ok) { zhaoEndpoint = 'http://127.0.0.1:' + zhaoPort; break; }
      } catch {}
      await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 400));
    }
    zhaoAssert.ok(zhaoEndpoint, 'Postman本轮私有配置未就绪');
    zhaoBrowser = await zhaoChromium.connectOverCDP(zhaoEndpoint);
    const zhaoContext = zhaoBrowser.contexts()[0];
    const zhaoPage = zhaoContext.pages()[0] || await zhaoContext.waitForEvent('page', { timeout: 30000 }); zhaoPage.setDefaultTimeout(15000);
    await zhaoPage.getByText('Continue without an account', { exact: true }).click();
    await zhaoPage.getByText('Open Lightweight API Client', { exact: true }).click();
    await zhaoPage.getByRole('button', { name: 'Send', exact: true }).waitFor();
    await zhaoPage.setViewportSize({ width: 1280, height: 950 });
    const zhaoImport = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoAuthenticated = false, zhaoRequestOptions = {}) => {
      await zhaoPage.getByText('Import', { exact: true }).click();
      const zhaoCurl = 'curl -X ' + zhaoMethod + ' "' + zhaoRuntime.zhaoBase + zhaoRoute + '"' + (zhaoAuthenticated ? ' -H "Authorization: Bearer ' + (zhaoRequestOptions.zhaoToken || zhaoToken) + '"' : '') + (zhaoRequestOptions.zhaoFile ? ' -F "zhaoFile=@' + zhaoRequestOptions.zhaoFile.replaceAll('\\', '/') + '"' : zhaoBody ? ' -H "Content-Type: application/json" --data-raw \'' + JSON.stringify(zhaoBody) + '\'' : '');
      const zhaoPaste = zhaoPage.getByPlaceholder('Paste cURL to import...'); await zhaoPaste.fill(zhaoCurl); await zhaoPaste.press('Enter');
      await zhaoPaste.waitFor({ state: 'hidden', timeout: 25000 });
      await zhaoPage.locator('.public-DraftEditor-content[contenteditable="true"]:visible').waitFor();
    };
    const zhaoSend = async (zhaoMethod, zhaoRoute, zhaoExpected, zhaoBody, zhaoAuthenticated = false, zhaoShot = '', zhaoRequestOptions = {}) => {
      await zhaoImport(zhaoMethod, zhaoRoute, zhaoBody, zhaoAuthenticated, zhaoRequestOptions);
      if (zhaoOptions.zhaoPrepareRequest) await zhaoOptions.zhaoPrepareRequest(zhaoPage, zhaoRequestOptions);
      await zhaoPage.getByRole('button', { name: 'Send', exact: true }).click();
      await zhaoPage.locator('[data-testid="response-code"]:visible').waitFor();
      zhaoAssert.equal((await zhaoPage.locator('[data-testid="response-code"]:visible').innerText()).trim(), String(zhaoExpected));
      const zhaoText = (await zhaoPage.locator('.monaco-editor:visible .view-lines').last().innerText()).replace(/\u00a0/gu, ' ');
      zhaoAssert.match(zhaoText, /"code"\s*:/u);
      zhaoRequests.push({ zhaoMethod, zhaoRoute, zhaoStatus: zhaoExpected, zhaoAuthenticated, zhaoExecutedInPostman: true });
      if (zhaoShot) {
        const zhaoTip = zhaoPage.getByText('Got it', { exact: true }); if (await zhaoTip.isVisible()) await zhaoTip.click();
        const zhaoSensitive = /password/iu.test(JSON.stringify(zhaoBody || {})) || zhaoRoute === '/api/auth/login';
        await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoShot), ...(/\.jpg$/u.test(zhaoShot) ? { type: 'jpeg', quality: 55 } : {}), ...(zhaoSensitive ? { mask: [zhaoPage.locator('.monaco-editor')], maskColor: '#29364a' } : {}) });
      }
      zhaoPass(true, '真实Postman轻量客户端发送 ' + zhaoMethod + ' ' + zhaoRoute + ' → ' + zhaoExpected);
      return zhaoOptions.zhaoReadResponse ? zhaoOptions.zhaoReadResponse() : undefined;
    };
    if (zhaoOptions.zhaoExercise) {
      await zhaoOptions.zhaoExercise(zhaoSend);
      return { zhaoVersion: zhaoVersion.slice(4), zhaoRequests, zhaoExecutedInPostman: true, zhaoFullCollectionRun: false, zhaoScope: 'individual actual desktop Send requests; optional loopback recorder transparently forwards to the disposable backend; sensitive editors masked in screenshots; no collection runner claim' };
    }
    await zhaoSend('GET', '/api/events?size=1', 200);
    const zhaoEventId = zhaoMysql('SELECT zhao_id FROM zhao_events ORDER BY zhao_id LIMIT 1', zhaoRuntime.zhaoConfig);
    await zhaoSend('GET', '/api/events/' + zhaoEventId, 200);
    await zhaoSend('GET', '/api/events/search?kw=%E6%BC%94&size=1', 200, undefined, false, 'zhao-postman-search.png');
    await zhaoSend('GET', '/api/events?page=0', 400, undefined, false, 'zhao-postman-validation.png');
    await zhaoSend('GET', '/api/admin/options', 401);
    await zhaoSend('GET', '/api/admin/stat/overview', 200, undefined, true);
    const zhaoCategory = { zhaoId: 'zhao-postman-category', zhaoName: 'Postman隔离专项分类', zhaoSort: 9888 };
    await zhaoSend('POST', '/api/admin/categories', 200, zhaoCategory, true);
    zhaoAssert.equal(zhaoMysql("SELECT COUNT(*) FROM zhao_categories WHERE zhao_id='zhao-postman-category'", zhaoRuntime.zhaoConfig), '1');
    await zhaoSend('PUT', '/api/admin/categories/zhao-postman-category', 200, { zhaoName: 'Postman隔离已修改', zhaoSort: 9889 }, true);
    await zhaoSend('GET', '/api/admin/categories?kw=Postman&size=1', 200, undefined, true, 'zhao-postman-crud.png');
    await zhaoSend('DELETE', '/api/admin/categories/zhao-postman-category', 200, undefined, true);
    zhaoAssert.equal(zhaoMysql("SELECT COUNT(*) FROM zhao_categories WHERE zhao_id='zhao-postman-category'", zhaoRuntime.zhaoConfig), '0');
    zhaoPass(true, 'Postman原生客户端真实带JWT完成分类CRUD，MySQL验证新增/删除，未登录云账号');
    const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoVersion: zhaoVersion.slice(4), zhaoExecutedInPostman: true, zhaoClientMode: 'installed desktop Lightweight API Client; separate temporary user-data-dir; not logged in', zhaoRequests, zhaoGuardExecutedInPostman: false, zhaoFullCollectionRun: false, zhaoCollectionImportRequiresAccount: true, zhaoScope: 'actual UI-imported individual cURL requests and desktop Send, not fabricated HTML/Node VM/Newman; Authorization tab is hidden in screenshots; no cloud account login or real business writes; collection/script bulk execution is not verified' };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-postman-results.json'), JSON.stringify(zhaoResult, null, 2) + '\n');
    return zhaoResult;
  } finally {
    if (zhaoBrowser) await zhaoBrowser.close();
    if (zhaoProcess.exitCode === null) {
      zhaoAssert.ok(zhaoPath.resolve(zhaoProfile).startsWith(zhaoPath.resolve(zhaoOs.tmpdir()) + zhaoPath.sep) && zhaoPath.basename(zhaoProfile).startsWith('zhao-postman-step08-'));
      const zhaoClose = zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '$zhaoProcess=Get-CimInstance Win32_Process -Filter ("ProcessId="+$env:ZHAO_OWN_POSTMAN_PID); if ($zhaoProcess -and $zhaoProcess.Name -eq "Postman.exe" -and $zhaoProcess.CommandLine.Contains($env:ZHAO_OWN_POSTMAN_PROFILE)) { Stop-Process -Id $zhaoProcess.ProcessId -ErrorAction Stop } else { throw "Not the owned temporary Postman process" }'], { windowsHide: true, encoding: 'utf8', env: { ...process.env, ZHAO_OWN_POSTMAN_PID: String(zhaoProcess.pid), ZHAO_OWN_POSTMAN_PROFILE: zhaoProfile } });
      zhaoAssert.equal(zhaoClose.status, 0, '只关闭本轮私有Postman，不能停止用户客户端');
      await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 1000));
    }
    zhaoFs.closeSync(zhaoLog);
    zhaoAssert.ok(zhaoPath.resolve(zhaoProfile).startsWith(zhaoPath.resolve(zhaoOs.tmpdir()) + zhaoPath.sep) && /^zhao-postman-step08-/u.test(zhaoPath.basename(zhaoProfile)));
    zhaoFs.rmSync(zhaoProfile, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 });
  }
}
module.exports = { zhaoPostmanCheck };
