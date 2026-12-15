// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoOpenDatabase } = require('../backend/zhao-database');
const { zhaoCreateServer } = require('../backend/zhao-server');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(__dirname, '../docs/carousel-control-evidence'));
const zhaoChecks = [];
async function zhaoCheckPage(zhaoBrowser, zhaoName, zhaoBase, zhaoKind, zhaoReduced, zhaoTouch) {
  const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: zhaoReduced ? 'reduce' : 'no-preference', hasTouch: zhaoTouch, isMobile: zhaoTouch });
  try {
    const zhaoPage = await zhaoContext.newPage(), zhaoErrors = []; zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
    const zhaoClockStart = new Date('2026-12-15T12:00:00Z');
    await zhaoPage.clock.install({ time: zhaoClockStart }); await zhaoPage.clock.pauseAt(zhaoClockStart);
    await zhaoPage.goto(zhaoBase + (zhaoKind === 'home' ? '/index.html' : '/vip.html'));
    const zhaoButton = zhaoPage.locator(zhaoKind === 'home' ? '.zhao-banner-pause' : '#zhao-vip-carousel-pause'); await zhaoButton.waitFor();
    const zhaoTitle = zhaoPage.locator(zhaoKind === 'home' ? '.zhao-banner-copy h2' : '#zhao-vip-slide-title');
    const zhaoSection = zhaoPage.locator(zhaoKind === 'home' ? '.zhao-web-banners' : '.zhao-vip-carousel');
    const zhaoLabel = zhaoName + ' ' + zhaoKind + ' ' + (zhaoReduced ? '减少动态' : '正常动态') + ' ' + (zhaoTouch ? '触屏' : '鼠标');
    zhaoAssert.equal(await zhaoButton.isEnabled(), true);
    if (!zhaoReduced) await zhaoButton.click();
    zhaoAssert.equal(await zhaoButton.innerText(), '播放');
    let zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.clock.fastForward(6100); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
    await zhaoButton.click(); zhaoAssert.equal(await zhaoButton.innerText(), '暂停'); zhaoAssert.equal(await zhaoButton.getAttribute('aria-pressed'), 'false');
    await zhaoButton.focus();
    if (!zhaoTouch) zhaoAssert.equal(await zhaoSection.evaluate((zhaoNode) => zhaoNode.matches(':hover')), true);
    await zhaoPage.clock.fastForward(5999); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
    await zhaoPage.clock.fastForward(2); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore);
    zhaoChecks.push(zhaoLabel + '：手动播放保留按钮焦点/悬停仍在6秒后推进；系统减少动态时可手动播放');
    await zhaoButton.click(); zhaoBefore = await zhaoTitle.innerText();
    await zhaoPage.clock.fastForward(18000); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore); zhaoAssert.equal(await zhaoButton.getAttribute('aria-pressed'), 'true');
    await zhaoButton.press('Enter'); await zhaoPage.clock.fastForward(6100); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore);
    await zhaoButton.press('Space'); zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.clock.fastForward(6100); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
    zhaoChecks.push(zhaoLabel + '：暂停跨多个周期有效，Enter恢复与Space暂停生效');
    for (let zhaoCycle = 0; zhaoCycle < 3; zhaoCycle += 1) { await zhaoButton.click(); await zhaoPage.clock.fastForward(1000); await zhaoButton.click(); }
    await zhaoButton.click(); zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.clock.fastForward(5999); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore); await zhaoPage.clock.fastForward(2); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore);
    zhaoChecks.push(zhaoLabel + '：反复切换重置完整周期，不叠加计时器');
    if (!zhaoReduced && !zhaoTouch) {
      await zhaoPage.emulateMedia({ reducedMotion: 'reduce' }); await zhaoButton.filter({ hasText: '播放' }).waitFor(); zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.clock.fastForward(6100); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
      await zhaoButton.click(); await zhaoPage.clock.fastForward(6100); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore); zhaoChecks.push(zhaoLabel + '：运行中切换减少动态会暂停，再手动播放仍有效');
      await zhaoPage.emulateMedia({ reducedMotion: 'no-preference' });
      await zhaoPage.mouse.move(0, 0);
      const zhaoContent = zhaoPage.locator(zhaoKind === 'home' ? '.zhao-banner-content a' : '#zhao-vip-slide-action'); await zhaoContent.focus();
      zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.clock.fastForward(6100); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
      await zhaoContent.evaluate((zhaoNode) => zhaoNode.blur()); await zhaoPage.clock.fastForward(6100); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore); zhaoChecks.push(zhaoLabel + '：内容获得焦点时仍自动暂缓，离开内容后恢复');
    }
    if (zhaoReduced && !zhaoTouch) await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName.toLowerCase() + '-' + zhaoKind + '-manual-play.png') });
    zhaoAssert.deepEqual(zhaoErrors, []);
  } finally { await zhaoContext.close(); }
}
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoDb = zhaoOpenDatabase(':memory:'), zhaoServer = zhaoCreateServer({ zhaoDb });
  try {
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoNodeBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
    for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
      const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
      try {
        for (const zhaoKind of ['home', 'vip']) for (const zhaoReduced of [false, true]) for (const zhaoTouch of [false, true]) await zhaoCheckPage(zhaoBrowser, zhaoName, zhaoKind === 'home' ? (process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081') : zhaoNodeBase, zhaoKind, zhaoReduced, zhaoTouch);
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        try {
          const zhaoPage = await zhaoContext.newPage(); await zhaoPage.goto((process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081') + '/index.html');
          const zhaoButton = zhaoPage.locator('.zhao-banner-pause'), zhaoTitle = zhaoPage.locator('.zhao-banner-copy h2'); await zhaoButton.waitFor();
          let zhaoBefore = await zhaoTitle.innerText(); await zhaoButton.click(); await zhaoButton.focus();
          await zhaoPage.waitForTimeout(6300); zhaoAssert.notEqual(await zhaoTitle.innerText(), zhaoBefore);
          await zhaoButton.click(); zhaoBefore = await zhaoTitle.innerText(); await zhaoPage.waitForTimeout(6300); zhaoAssert.equal(await zhaoTitle.innerText(), zhaoBefore);
          zhaoChecks.push(zhaoName + ' 首页真实墙钟：减少动态效果时手动播放且保留焦点/悬停，等待6.3秒推进，暂停后再等6.3秒不推进');
        } finally { await zhaoContext.close(); }
      } finally { await zhaoBrowser.close(); }
    }
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoClock: '56项使用Playwright虚拟浏览器时钟验证6000ms周期；另外Chrome/Edge各1项用真实墙钟等待6.3秒播放及6.3秒暂停', zhaoNodeStorage: 'isolated in-memory SQLite', zhaoChecks, zhaoCloudCalls: 0 }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' carousel control checks');
  } finally { await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); zhaoDb.close(); }
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
