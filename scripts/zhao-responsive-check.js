// 姓名：赵士渤；学号：24001050205；时间：2026-12-17
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoRoot, zhaoMysql, zhaoPolicy } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoBase = 'http://127.0.0.1:8081';
const zhaoOutput = zhaoPath.join(zhaoRoot, process.env.ZHAO_EVIDENCE_DIR || 'backend/java/storage/responsive-check');
const zhaoResults = [], zhaoFailures = [];
const zhaoSizes = [[280, 653], [320, 568], [360, 800], [390, 844], [430, 932], [540, 720], [600, 960], [673, 841], [768, 1024], [820, 1180], [912, 1368], [1024, 768], [1180, 820], [1366, 1024], [844, 390]];
function zhaoCheck(zhaoValue, zhaoName, zhaoDetail) {
  zhaoResults.push({ zhaoName, zhaoPassed: Boolean(zhaoValue), ...(zhaoDetail ? { zhaoDetail } : {}) });
  if (!zhaoValue) zhaoFailures.push(zhaoName);
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoOutput, { recursive: true });
  const zhaoSnapshot = () => zhaoCrypto.createHash('sha256').update(zhaoMysql('CHECKSUM TABLE ' + [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables].map(zhaoTable => '`' + zhaoTable + '`').join(','))).digest('hex');
  const zhaoBefore = zhaoSnapshot();
  const zhaoCss = await (await fetch(zhaoBase + '/css/zhaoshibo.css')).text();
  zhaoAssert.equal(zhaoCss, zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'css/zhaoshibo.css'), 'utf8'), '运行服务必须读取当前工作树CSS');
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoLoginReply = await fetch(zhaoBase + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') }) });
  zhaoAssert.equal(zhaoLoginReply.status, 200, '管理员登录失败，不输出凭据');
  const zhaoSession = (await zhaoLoginReply.json()).data;
  const zhaoEvents = (await (await fetch(zhaoBase + '/api/events?size=1')).json()).data.zhaoList;
  const zhaoPages = zhaoFs.readdirSync(zhaoRoot).filter(zhaoName => zhaoName.endsWith('.html')).map(zhaoName => zhaoName === 'detail.html' ? zhaoName + '?id=' + encodeURIComponent(zhaoEvents[0].zhaoId) : zhaoName);
  zhaoPages.push(...zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, 'admin')).filter(zhaoName => zhaoName.endsWith('.html')).map(zhaoName => 'admin/' + zhaoName));
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  try {
    for (const zhaoChannel of ['chrome', 'msedge']) {
      const zhaoBrowser = await zhaoChromium.launch({ channel: zhaoChannel, headless: true });
      try {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
        await zhaoContext.addInitScript(zhaoValue => sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: zhaoValue.zhaoToken, zhaoExpiresAt: zhaoValue.zhaoExpiresAt })), zhaoSession);
        await zhaoContext.route('**/api/ai/chat', zhaoRoute => zhaoRoute.abort());
        const zhaoPage = await zhaoContext.newPage();
        for (const zhaoRoute of zhaoPages) {
          await zhaoPage.goto(zhaoBase + '/' + zhaoRoute, { waitUntil: 'networkidle' });
          for (const [zhaoWidth, zhaoHeight] of zhaoSizes) {
            await zhaoPage.setViewportSize({ width: zhaoWidth, height: zhaoHeight });
            await zhaoPage.waitForTimeout(45);
            const zhaoLayout = await zhaoPage.evaluate(() => {
              const zhaoDocument = document.documentElement;
              const zhaoApp = document.querySelector('.zhao-app');
              const zhaoNav = document.querySelector('.zhao-bottom-nav');
              const zhaoBounds = zhaoElement => { const zhaoRect = zhaoElement.getBoundingClientRect(); return { zhaoLeft: zhaoRect.left, zhaoRight: zhaoRect.right, zhaoWidth: zhaoRect.width, zhaoTop: zhaoRect.top, zhaoBottom: zhaoRect.bottom }; };
              return {
                zhaoWidth: zhaoDocument.clientWidth, zhaoScroll: zhaoDocument.scrollWidth,
                zhaoApp: zhaoApp ? zhaoBounds(zhaoApp) : null, zhaoNav: zhaoNav ? zhaoBounds(zhaoNav) : null,
                zhaoOverflow: [...document.querySelectorAll('body *')].filter(zhaoElement => {
                  if (zhaoElement.closest('.zhao-sr-only, [hidden]')) return false;
                  const zhaoRect = zhaoElement.getBoundingClientRect();
                  return zhaoRect.width && (zhaoRect.right > zhaoDocument.clientWidth + 2 || zhaoRect.left < -2) && !zhaoElement.closest('.zhao-card-track, .zhao-admin-table-wrap, .zhao-admin-sidebar nav, .zhao-live-categories');
                }).slice(0, 6).map(zhaoElement => zhaoElement.tagName + '.' + zhaoElement.className)
              };
            });
            const zhaoLabel = `${zhaoChannel} ${zhaoRoute} ${zhaoWidth}x${zhaoHeight}`;
            zhaoCheck(zhaoLayout.zhaoScroll <= zhaoLayout.zhaoWidth + 1, zhaoLabel + ' 无整页横向溢出', zhaoLayout.zhaoScroll > zhaoLayout.zhaoWidth + 1 ? zhaoLayout : undefined);
            if (zhaoRoute === 'index.html') zhaoCheck(await zhaoPage.locator('.zhao-search-submit').evaluate(zhaoElement => zhaoElement.scrollHeight <= zhaoElement.clientHeight + 1), zhaoLabel + ' 搜索按钮不换行裁切');
            if (zhaoLayout.zhaoApp && zhaoLayout.zhaoNav) {
              zhaoCheck(Math.abs(zhaoLayout.zhaoApp.zhaoLeft - zhaoLayout.zhaoNav.zhaoLeft) < 2 && Math.abs(zhaoLayout.zhaoApp.zhaoWidth - zhaoLayout.zhaoNav.zhaoWidth) < 2, zhaoLabel + ' 导航与内容等宽');
              zhaoCheck(Math.abs(zhaoLayout.zhaoNav.zhaoBottom - zhaoHeight) < 2, zhaoLabel + ' 底部导航可见');
              zhaoCheck(zhaoLayout.zhaoApp.zhaoWidth >= Math.min(zhaoWidth, 1200) - 2, zhaoLabel + ' 宽屏不锁560px');
            }
          }
          if (['index.html', 'list.html', 'assistant.html', 'admin/categories.html'].includes(zhaoRoute)) {
            await zhaoPage.setViewportSize({ width: 820, height: 1180 });
            await zhaoPage.screenshot({ path: zhaoPath.join(zhaoOutput, zhaoChannel + '-' + zhaoRoute.replaceAll('/', '-').replace('.html', '') + '-tablet.png'), fullPage: true });
            await zhaoPage.setViewportSize({ width: 280, height: 653 });
            await zhaoPage.screenshot({ path: zhaoPath.join(zhaoOutput, zhaoChannel + '-' + zhaoRoute.replaceAll('/', '-').replace('.html', '') + '-narrow.png'), fullPage: true });
          }
        }
        await zhaoPage.goto(zhaoBase + '/admin/categories.html', { waitUntil: 'networkidle' });
        await zhaoPage.locator('#zhao-admin-add').click();
        for (const [zhaoWidth, zhaoHeight] of [[280, 653], [844, 390], [820, 1180]]) {
          await zhaoPage.setViewportSize({ width: zhaoWidth, height: zhaoHeight });
          const zhaoDialog = await zhaoPage.locator('#zhao-admin-editor').boundingBox();
          zhaoCheck(zhaoDialog.x >= 0 && zhaoDialog.y >= 0 && zhaoDialog.x + zhaoDialog.width <= zhaoWidth && zhaoDialog.y + zhaoDialog.height <= zhaoHeight, zhaoChannel + ' 管理弹窗可见 ' + zhaoWidth + 'x' + zhaoHeight);
        }
        await zhaoPage.locator('#zhao-admin-cancel').click();
        await zhaoPage.goto(zhaoBase + '/list.html', { waitUntil: 'networkidle' });
        for (const [zhaoWidth, zhaoColumns] of [[390, 2], [820, 3], [1024, 4]]) {
          await zhaoPage.setViewportSize({ width: zhaoWidth, height: 1180 });
          await zhaoPage.waitForTimeout(60);
          zhaoCheck(await zhaoPage.locator('.zhao-catalog-grid').evaluate(zhaoElement => getComputedStyle(zhaoElement).gridTemplateColumns.split(' ').length) === zhaoColumns, zhaoChannel + ' 列表断点列数 ' + zhaoWidth + 'px/' + zhaoColumns);
        }
        const zhaoCdp = await zhaoContext.newCDPSession(zhaoPage);
        await zhaoPage.setViewportSize({ width: 820, height: 1180 });
        await zhaoCdp.send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, screenWidth: 820, screenHeight: 1180, deviceScaleFactor: 1, mobile: true, displayFeature: { orientation: 'vertical', offset: 393, maskLength: 34 } });
        await zhaoPage.waitForTimeout(100);
        const zhaoFold = await zhaoPage.evaluate(() => ({ zhaoSegments: matchMedia('(horizontal-viewport-segments: 2)').matches, zhaoRight: document.querySelector('.zhao-app').getBoundingClientRect().right, zhaoNavRight: document.querySelector('.zhao-bottom-nav').getBoundingClientRect().right }));
        zhaoCheck(zhaoFold.zhaoSegments && zhaoFold.zhaoRight <= 393 && zhaoFold.zhaoNavRight <= 393, zhaoChannel + ' 双屏铰链内容和导航不跨缝', zhaoFold);
        const zhaoFoldImage = await zhaoCdp.send('Page.captureScreenshot', { format: 'png' });
        zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, zhaoChannel + '-hinge.png'), Buffer.from(zhaoFoldImage.data, 'base64'));
        await zhaoCdp.send('Emulation.clearDeviceMetricsOverride');
        await zhaoPage.setViewportSize({ width: 820, height: 1180 });
        await zhaoCdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 24, left: 30, right: 30, bottom: 20 } });
        await zhaoPage.goto(zhaoBase + '/', { waitUntil: 'networkidle' });
        zhaoCheck(await zhaoPage.locator('.zhao-app').evaluate(zhaoElement => getComputedStyle(zhaoElement).paddingLeft === '30px' && getComputedStyle(zhaoElement).paddingTop === '24px'), zhaoChannel + ' 刘海左右顶部安全区');
        zhaoCheck(await zhaoPage.locator('.zhao-bottom-nav').evaluate(zhaoElement => Math.abs(zhaoElement.getBoundingClientRect().height - 96) < 1), zhaoChannel + ' 底栏安全区');
        await zhaoCdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 0, right: 0, bottom: 0 } });
        await zhaoPage.goto(zhaoBase + '/assistant.html', { waitUntil: 'networkidle' });
        await zhaoPage.locator('#zhao-ai-input').focus();
        await zhaoPage.evaluate(() => {
          Object.defineProperty(window.visualViewport, 'height', { configurable: true, value: 360 });
          window.visualViewport.dispatchEvent(new Event('resize'));
        });
        zhaoCheck(await zhaoPage.locator('.zhao-ai-composer').evaluate(zhaoElement => zhaoElement.getBoundingClientRect().bottom <= 360), zhaoChannel + ' 模拟软键盘时输入区避让');
        await zhaoContext.close();
      } finally { await zhaoBrowser.close(); }
    }
  } finally {
    await fetch(zhaoBase + '/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoSession.zhaoToken } });
  }
  zhaoCheck(zhaoBefore === zhaoSnapshot(), '前后12表只读校验一致');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-17' }, zhaoScope: '实际Chrome/Edge视口测试；键盘为visualViewport夹具，非物理设备认证；无业务写入和模型调用', zhaoResults, zhaoFailures }, null, 2));
  console.log(JSON.stringify({ zhaoChecks: zhaoResults.length, zhaoFailures }, null, 2));
  if (zhaoFailures.length) process.exitCode = 1;
}
zhaoRun().catch(() => { console.error('自适应检查未完成；不输出私有凭据，请核对本机服务、浏览器及配置'); process.exitCode = 1; });
