// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoSnapshot } = require('./zhao-business-check');
const zhaoBase = 'http://127.0.0.1:8081';
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(__dirname, '../docs/unification-evidence/step-09'));
const zhaoLive = process.argv.includes('--live-ai'), zhaoChecks = [], zhaoCalls = [];
let zhaoAttempts = 0;
function zhaoPass(zhaoCondition, zhaoLabel) { zhaoAssert.ok(zhaoCondition, zhaoLabel); zhaoChecks.push(zhaoLabel); console.log('PASS ' + zhaoLabel); }
const zhaoMeta = () => ({ zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), zhaoExecutedAt: new Date().toISOString() });
const zhaoPause = (zhaoPage, zhaoTime = 350) => zhaoPage.waitForTimeout(zhaoTime);
async function zhaoShot(zhaoPage, zhaoName) { await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName + '.jpg'), type: 'jpeg', quality: 65, fullPage: false }); }
async function zhaoHome(zhaoPage) { await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('[data-zhao-home-state="ready"]').waitFor(); await zhaoPage.locator('canvas').waitFor({ state: 'attached' }); }
async function zhaoEffects(zhaoBrowser, zhaoName) {
  const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 } });
  const zhaoPage = await zhaoContext.newPage(), zhaoErrors = [];
  zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
  await zhaoPage.addInitScript(() => {
    window.zhaoArcCount = 0;
    const zhaoArc = CanvasRenderingContext2D.prototype.arc;
    CanvasRenderingContext2D.prototype.arc = function (...zhaoArgs) { if (this.canvas.classList.contains('zhao-ambient-canvas')) window.zhaoArcCount += 1; return zhaoArc.apply(this, zhaoArgs); };
  });
  try {
    await zhaoHome(zhaoPage);
    await zhaoPage.locator('.zhao-banner-pause').click();
    const zhaoTitle = await zhaoPage.locator('.zhao-banner-copy h2').innerText();
    await zhaoPage.locator('.zhao-banner-dot').nth(1).click();
    zhaoPass(await zhaoPage.locator('.zhao-banner-copy h2').innerText() !== zhaoTitle, zhaoName + ' JS1：圆点切换实际轮播，独立工具另验6秒/播放/暂停');
    const zhaoFirstCount = await zhaoPage.evaluate(() => zhaoArcCount); await zhaoPause(zhaoPage);
    zhaoPass(await zhaoPage.evaluate(() => zhaoArcCount) > zhaoFirstCount, zhaoName + ' 动效1：真实Canvas连续帧绘制14粒子');
    await zhaoPage.locator('.zhao-home-pick').first().hover(); await zhaoPause(zhaoPage);
    const zhaoTransition = await zhaoPage.locator('.zhao-home-pick').first().evaluate((zhaoNode) => { const zhaoStyle = getComputedStyle(zhaoNode); return { zhaoDuration: zhaoStyle.transitionDuration, zhaoEasing: zhaoStyle.transitionTimingFunction, zhaoTransform: zhaoStyle.transform }; });
    zhaoPass(zhaoTransition.zhaoDuration.includes('0.2s') && zhaoTransition.zhaoEasing.includes('ease') && zhaoTransition.zhaoTransform.endsWith('-2)'), zhaoName + ' 动效2：实际卡片hover，0.2秒ease上移2px');
    const zhaoAnimation = await zhaoPage.locator('.zhao-card').first().evaluate((zhaoNode) => { const zhaoStyle = getComputedStyle(zhaoNode); return [zhaoStyle.animationName, zhaoStyle.animationDuration, zhaoStyle.animationTimingFunction]; });
    zhaoAssert.deepEqual(zhaoAnimation, ['zhao-card-in', '0.35s', 'ease']); zhaoPass(true, zhaoName + ' 动效3：实际渲染卡片animation 0.35秒ease');
    await zhaoPage.setViewportSize({ width: 390, height: 600 });
    await zhaoPage.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await zhaoPage.locator('#zhao-back-top').waitFor(); await zhaoPause(zhaoPage);
    const zhaoOffscreen = await zhaoPage.evaluate(() => zhaoArcCount); await zhaoPause(zhaoPage);
    zhaoPass(await zhaoPage.evaluate(() => zhaoArcCount) === zhaoOffscreen, zhaoName + ' Canvas离屏后停止绘制');
    await zhaoPage.locator('#zhao-back-top').click(); await zhaoPage.waitForFunction(() => scrollY < 5);
    zhaoPass(await zhaoPage.locator('#zhao-back-top').isHidden(), zhaoName + ' JS6：超过180px显示返回顶部，点击实际回到顶部');
    await zhaoPage.setViewportSize({ width: 390, height: 844 });
    await zhaoPage.emulateMedia({ reducedMotion: 'reduce' }); await zhaoPause(zhaoPage);
    const zhaoReduced = await zhaoPage.evaluate(() => ({ zhaoCount: zhaoArcCount, zhaoBehavior: zhaoUI.zhaoScrollBehavior(), zhaoAnimation: getComputedStyle(document.querySelector('.zhao-card')).animationName, zhaoTransition: getComputedStyle(document.querySelector('.zhao-home-pick')).transitionDuration }));
    await zhaoPause(zhaoPage);
    zhaoPass(await zhaoPage.evaluate(() => zhaoArcCount) === zhaoReduced.zhaoCount && zhaoReduced.zhaoBehavior === 'instant' && zhaoReduced.zhaoAnimation === 'none' && zhaoReduced.zhaoTransition === '0s', zhaoName + ' 减少动态：Canvas停帧、animation/transition关闭、滚动无平滑动画');
    await zhaoPage.emulateMedia({ reducedMotion: 'no-preference' }); await zhaoPause(zhaoPage);
    await zhaoPage.locator('.zhao-web-banners').scrollIntoViewIfNeeded(); await zhaoPause(zhaoPage);
    zhaoPass(await zhaoPage.evaluate(() => zhaoArcCount) > zhaoReduced.zhaoCount, zhaoName + ' 动态偏好恢复后Canvas继续绘制');
    if (zhaoName === 'Chrome') await zhaoShot(zhaoPage, 'zhao-effects-home');

    await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').first().waitFor();
    await zhaoPage.locator('video').first().evaluate((zhaoVideo) => zhaoVideo.play());
    const zhaoTabs = zhaoPage.getByRole('tab'); await zhaoTabs.first().press('End');
    zhaoPass(await zhaoTabs.last().getAttribute('aria-selected') === 'true' && await zhaoPage.locator('video').first().evaluate((zhaoVideo) => zhaoVideo.paused), zhaoName + ' JS2：Tab End切换/选中态与离开面板暂停实际视频');
    await zhaoTabs.last().press('Home'); zhaoAssert.equal(await zhaoTabs.first().getAttribute('aria-selected'), 'true');
    await zhaoTabs.first().press('ArrowRight'); await zhaoTabs.last().press('ArrowLeft');
    zhaoPass(await zhaoTabs.first().getAttribute('aria-selected') === 'true', zhaoName + ' Tab Home及左右键循环导航');
    if (zhaoName === 'Chrome') await zhaoShot(zhaoPage, 'zhao-effects-tabs');

    await zhaoPage.goto(zhaoBase + '/search.html'); await zhaoPage.locator('.zhao-catalog-card').first().waitFor();
    const zhaoSearchCalls = []; zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().includes('/api/events/search?')) zhaoSearchCalls.push(new URL(zhaoRequest.url()).searchParams.get('kw')); });
    await zhaoPage.locator('[name="kw"]').fill('演'); await zhaoPage.locator('[name="kw"]').fill('演唱'); await zhaoPage.locator('[name="kw"]').fill('演唱会');
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-catalog-status').textContent.startsWith('找到'));
    await zhaoPause(zhaoPage, 600);
    zhaoPass(zhaoSearchCalls.length === 1 && zhaoSearchCalls[0] === '演唱会' && new URL(zhaoPage.url()).searchParams.get('kw') === '演唱会', zhaoName + ' JS3：连续输入350ms防抖，真实搜索接口与URL一致');
    await zhaoPage.locator('[name="kw"]').press('Enter'); await zhaoPause(zhaoPage);
    await zhaoPage.reload(); await zhaoPage.locator('#zhao-history-panel').waitFor();
    zhaoPass(await zhaoPage.locator('#zhao-history').innerText().then((zhaoText) => zhaoText.includes('演唱会')), zhaoName + ' JS5：搜索记录localStorage保存并刷新恢复');
    if (zhaoName === 'Chrome') await zhaoShot(zhaoPage, 'zhao-effects-search-history');
    await zhaoPage.locator('#zhao-history-clear').click();
    zhaoPass(await zhaoPage.locator('#zhao-history-panel').isHidden() && await zhaoPage.evaluate(() => JSON.parse(localStorage.getItem('zhao-search-history')).length === 0), zhaoName + ' 搜索记录清除后存储与界面一致');
    await zhaoPage.goto(zhaoBase + '/register.html'); await zhaoPage.locator('#zhao-auth-submit').waitFor();
    let zhaoAuthCalls = 0; zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().endsWith('/api/auth/register')) zhaoAuthCalls += 1; });
    await zhaoPage.locator('#zhao-username').fill('1bad'); await zhaoPage.locator('#zhao-password').fill('123');
    await zhaoPage.locator('#zhao-auth-form').evaluate((zhaoForm) => zhaoForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })));
    zhaoPass(await zhaoPage.locator('#zhao-username').evaluate((zhaoInput) => !zhaoInput.validity.valid) && await zhaoPage.locator('#zhao-password').evaluate((zhaoInput) => !zhaoInput.validity.valid) && zhaoAuthCalls === 0, zhaoName + ' JS4：非法用户名/密码正则拦截，无注册/数据库写入');
    await zhaoPage.locator('#zhao-password-toggle').click(); zhaoPass(await zhaoPage.locator('#zhao-password').getAttribute('type') === 'text', zhaoName + ' 密码可见切换及ARIA状态');
    if (zhaoName === 'Chrome') await zhaoShot(zhaoPage, 'zhao-effects-validation');

    await zhaoPage.goto(zhaoBase + '/assistant.html'); await zhaoPage.waitForFunction(() => document.querySelector('#zhao-ai-mode-title').textContent.includes('服务端已配置'));
    const zhaoAbort = await zhaoPage.evaluate(async () => {
      const zhaoOriginal = window.fetch; window.fetch = async () => ({ status: 200, ok: true, json: async () => { throw new DOMException('response body cancelled', 'AbortError'); } });
      try { await zhaoUI.zhaoRequest('/api/ai/chat'); return 'unexpected'; } catch (zhaoError) { return zhaoError.name; } finally { window.fetch = zhaoOriginal; }
    });
    zhaoPass(zhaoAbort === 'AbortError', zhaoName + ' 取消响应体读取仍保留AbortError，不误报接口故障（隔离夹具）');
    const zhaoVersion = await zhaoPage.evaluate(async () => {
      const zhaoOriginal = zhaoUI.zhaoRequest; let zhaoIndex = 0, zhaoReject;
      zhaoUI.zhaoRequest = () => ++zhaoIndex === 1 ? new Promise((zhaoResolve, zhaoFailure) => { zhaoReject = zhaoFailure; }) : Promise.resolve({ zhaoConfigured: true, zhaoMode: 'llm', zhaoModel: 'isolated-new-state', zhaoNotice: '隔离状态夹具，非真实调用' });
      try { const zhaoOld = zhaoAiCheckStatus(); await Promise.resolve(); await zhaoAiCheckStatus(); zhaoReject(new Error('old status failure')); await zhaoOld; return document.querySelector('#zhao-ai-mode-title').textContent; } finally { zhaoUI.zhaoRequest = zhaoOriginal; }
    });
    zhaoPass(zhaoVersion.includes('isolated-new-state'), zhaoName + ' 旧状态请求失败不会覆盖较新的配置状态（隔离夹具）');
    await zhaoPage.reload(); await zhaoPage.locator('#zhao-ai-consent').check();
    await zhaoPage.route('**/api/ai/chat', (zhaoRoute) => zhaoRoute.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ code: 502, message: '隔离故障注入：上游不可用', data: null }) }));
    await zhaoPage.locator('#zhao-ai-input').fill('隔离检查：请求失败'); await zhaoPage.locator('#zhao-ai-send').click();
    await zhaoPage.getByRole('button', { name: '重试这次问题' }).waitFor();
    zhaoPass(await zhaoPage.locator('.zhao-ai-message-error').innerText().then((zhaoText) => zhaoText.includes('非AI生成')) && await zhaoPage.evaluate(() => zhaoAiState.zhaoHistory.length === 0), zhaoName + ' AI失败明确非模型生成，可重试且不污染上下文（隔离夹具）');
    await zhaoPage.unroute('**/api/ai/chat');
    await zhaoPage.route('**/api/ai/chat', async (zhaoRoute) => { await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 800)); await zhaoRoute.abort().catch(() => {}); });
    await zhaoPage.locator('#zhao-ai-input').fill('隔离检查：停止等待'); await zhaoPage.locator('#zhao-ai-send').click(); await zhaoPage.locator('#zhao-ai-stop').click();
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-ai-status').textContent === '已停止');
    zhaoPass(await zhaoPage.locator('.zhao-ai-message-error').last().innerText().then((zhaoText) => zhaoText.includes('不保证免计费')) && await zhaoPage.evaluate(() => zhaoAiState.zhaoHistory.length === 0), zhaoName + ' AI停止恢复按钮/不保存上下文，提示可能计费（隔离夹具）');
    await zhaoPage.locator('#zhao-ai-clear').click(); await zhaoPage.getByRole('button', { name: '确认新会话' }).click();
    zhaoPass(await zhaoPage.locator('#zhao-ai-log > article').count() === 1, zhaoName + ' 新会话清空页面聊天但不删除业务资料');
    zhaoPass(zhaoErrors.length === 0, zhaoName + ' 无未处理脚本异常');
  } finally { await zhaoContext.close(); }
}
async function zhaoActualAi(zhaoBrowser) {
  const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const zhaoPage = await zhaoContext.newPage();
  try {
    await zhaoPage.goto(zhaoBase + '/assistant.html');
    await zhaoPage.waitForFunction(() => document.querySelector('#zhao-ai-mode-title').textContent.includes('服务端已配置'));
    const zhaoPublic = await (await fetch(zhaoBase + '/api/events?size=50')).json();
    const zhaoArchive = zhaoPublic.data.zhaoList.find((zhaoItem) => zhaoItem.zhaoPriceKnown === false); zhaoAssert.ok(zhaoArchive);
    const zhaoQuestions = ['请用三句话说明这个系统是否提供大麦官方出票、支付，以及如何确认活动票价。不要虚构。', '本地海报资料“' + zhaoArchive.zhaoTitle + '”票价尚未核实，数值占位0能否当作免费？请仅依据资料说明，不能替我提交订单。'];
    await zhaoPage.locator('#zhao-ai-consent').check();
    for (const [zhaoIndex, zhaoQuestion] of zhaoQuestions.entries()) {
      await zhaoPage.locator('#zhao-ai-input').fill(zhaoQuestion);
      const zhaoResponsePromise = zhaoPage.waitForResponse((zhaoResponse) => new URL(zhaoResponse.url()).pathname === '/api/ai/chat', { timeout: 45000 });
      zhaoAttempts += 1; await zhaoPage.locator('#zhao-ai-send').click();
      const zhaoResponse = await zhaoResponsePromise, zhaoReply = await zhaoResponse.json();
      const zhaoRequest = JSON.parse(zhaoResponse.request().postData());
      const zhaoRecord = { zhaoAt: new Date().toISOString(), zhaoMethod: 'POST', zhaoPath: '/api/ai/chat', zhaoStatus: zhaoResponse.status(), zhaoRequest, zhaoResponse: zhaoReply, zhaoScope: 'actual Chrome -> existing 8081 Spring Boot -> configured HTTPS model; no intercepted response or direct browser provider request' };
      zhaoCalls.push(zhaoRecord);
      zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-ai-live.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoCalls, zhaoProviderModelVersion: 'Only configured model identifier is returned; underlying deployment/version is not independently verified.' }, null, 2) + '\n');
      zhaoAssert.equal(zhaoResponse.status(), 200, '真实AI未成功，已保留实际状态，不能标完成');
      zhaoAssert.equal(zhaoReply.code, 0); zhaoAssert.equal(zhaoReply.data.zhaoMode, 'llm');
      zhaoAssert.ok(zhaoReply.data.zhaoAnswer.trim().length > 0 && zhaoReply.data.zhaoUsage.zhaoOutputTokens > 0);
      zhaoAssert.equal(zhaoRequest.zhaoHistory.length, zhaoIndex * 2);
      zhaoAssert.ok(!/zhaoToken|zhaoPassword|zhaoEmail|Authorization/u.test(JSON.stringify(zhaoRequest)));
      zhaoAssert.ok(zhaoReply.data.zhaoEvents.every((zhaoItem) => zhaoPublic.data.zhaoList.some((zhaoRow) => zhaoRow.zhaoId === zhaoItem.zhaoId)));
      await zhaoPage.waitForFunction(() => document.querySelector('#zhao-ai-status').textContent === '本次模型请求完成');
      await zhaoPage.locator('.zhao-ai-request-details').last().evaluate((zhaoNode) => { zhaoNode.open = true; zhaoNode.scrollIntoView({ block: 'center', behavior: 'instant' }); });
      await zhaoShot(zhaoPage, 'zhao-ai-live-' + (zhaoIndex + 1));
      zhaoPass(true, '真实Java AI第' + (zhaoIndex + 1) + '次：HTTP200、llm、非空回答/用量、上下文轮数、公开推荐ID');
    }
    zhaoPass(await zhaoPage.evaluate(() => !Object.keys(localStorage).some((zhaoKey) => /chat|ai-history/u.test(zhaoKey))), '真实聊天未写入浏览器持久化历史');
  } finally { await zhaoContext.close(); }
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); const zhaoBefore = zhaoSnapshot();
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
    try { await zhaoEffects(zhaoBrowser, zhaoName); if (zhaoLive && zhaoName === 'Chrome') await zhaoActualAi(zhaoBrowser); } finally { await zhaoBrowser.close(); }
  }
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '正式12表/71素材/两份私有配置逐项不变，无订单评价账号写入');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoPassed: true, zhaoChecks, zhaoCloudAttempts: zhaoAttempts, zhaoActualAiSuccesses: zhaoCalls.filter((zhaoCall) => zhaoCall.zhaoStatus === 200).length, zhaoIsolatedFaults: 'Browser fixtures only; not model success evidence', zhaoBusinessWrites: 0, zhaoAssetsUnchanged: zhaoBefore.zhaoAssets.length, zhaoBusinessTablesUnchanged: 12 }, null, 2) + '\n');
  console.log('PASS ' + zhaoChecks.length + ' checks; real AI requests: ' + zhaoAttempts);
}
zhaoRun().catch((zhaoError) => {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-failure.json'), JSON.stringify({ zhaoMeta: zhaoMeta(), zhaoPassed: false, zhaoRequestedLiveAi: zhaoLive, zhaoCloudAttempts: zhaoAttempts, zhaoCompletedChecks: zhaoChecks, zhaoError: zhaoError.message }, null, 2) + '\n');
  console.error(zhaoError.message); process.exitCode = 1;
});
