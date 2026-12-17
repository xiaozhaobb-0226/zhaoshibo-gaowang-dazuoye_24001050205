// 姓名：赵士渤；学号：24001050205；时间：2026-12-17
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoOutput = zhaoPath.join(zhaoRoot, 'backend/java/storage/publish-20261217');
const zhaoBase = 'https://hilarious-tarsier-f9f4bd.netlify.app';
const zhaoChecks = [];
function zhaoPass(zhaoValue, zhaoName) { zhaoAssert.ok(zhaoValue, zhaoName); zhaoChecks.push(zhaoName); }
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoOutput, { recursive: true });
  const zhaoDeploy = await (await fetch(zhaoBase + '/zhao-deployment.json', { cache: 'no-store' })).json();
  zhaoPass(zhaoDeploy.zhaoBackendAvailable === false, '线上显式声明后端未部署');
  const zhaoPaths = [];
  function zhaoCollect(zhaoRelative) {
    const zhaoFile = zhaoPath.join(zhaoRoot, zhaoRelative);
    if (zhaoFs.statSync(zhaoFile).isDirectory()) {
      for (const zhaoName of zhaoFs.readdirSync(zhaoFile)) zhaoCollect(zhaoRelative + '/' + zhaoName);
    } else zhaoPaths.push(zhaoRelative);
  }
  for (const zhaoName of zhaoFs.readdirSync(zhaoRoot).filter(zhaoName => zhaoName.endsWith('.html'))) zhaoCollect(zhaoName);
  for (const zhaoFolder of ['admin', 'css', 'js', 'assests']) zhaoCollect(zhaoFolder);
  let zhaoCursor = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (zhaoCursor < zhaoPaths.length) {
      const zhaoName = zhaoPaths[zhaoCursor++];
      const zhaoReply = await fetch(zhaoBase + '/' + zhaoName, { signal: AbortSignal.timeout(30000) });
      zhaoPass(zhaoReply.status === 200, 'HTTP200 ' + zhaoName);
      const zhaoHash = zhaoBytes => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
      let zhaoRemote = Buffer.from(await zhaoReply.arrayBuffer());
      if (zhaoName.endsWith('.html')) {
        const zhaoText = zhaoRemote.toString('utf8').replace(/\r?\n<!-- This site is hosted on Netlify\.[\s\S]*?-->/u, '').replace(/<script async src="\/\.netlify\/scripts\/hud\?variant=public"[^>]*><\/script>\r?\n?$/u, '');
        zhaoRemote = Buffer.from(zhaoText);
      }
      zhaoPass(zhaoHash(zhaoRemote) === zhaoHash(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName))), (zhaoName.endsWith('.html') ? '仅排除Netlify平台注释/HUD后HTML与源码一致 ' : '线上与本机SHA256相同 ') + zhaoName);
    }
  }));
  for (const zhaoRoute of ['/api/system', '/api/events', '/api/admin/stat/overview']) {
    const zhaoReply = await fetch(zhaoBase + zhaoRoute);
    const zhaoBody = await zhaoReply.json();
    zhaoPass(zhaoReply.status === 503 && zhaoBody.code === 503 && zhaoBody.data === null, '未部署API统一503 ' + zhaoRoute);
  }
  for (const zhaoRoute of ['/.env', '/.env.java.properties', '/backend/java/pom.xml', '/backend/java/database/zhao-submission.sql', '/README.md']) {
    zhaoPass((await fetch(zhaoBase + zhaoRoute)).status === 404, '私有及非发布文件不可访问 ' + zhaoRoute);
  }
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const zhaoChannel of ['chrome', 'msedge']) {
    const zhaoBrowser = await zhaoChromium.launch({ channel: zhaoChannel, headless: true });
    try {
      const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const zhaoErrors = [];
      zhaoPage.on('pageerror', zhaoError => zhaoErrors.push(zhaoError.name));
      for (const zhaoRoute of ['index.html', 'list.html', 'login.html', 'assistant.html', 'admin/index.html']) {
        await zhaoPage.goto(zhaoBase + '/' + zhaoRoute, { waitUntil: 'networkidle' });
        zhaoPass(await zhaoPage.locator('.zhao-deployment-notice').count() === 1, zhaoChannel + ' ' + zhaoRoute + ' 显式部署说明');
        zhaoPass(await zhaoPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), zhaoChannel + ' ' + zhaoRoute + ' 无整页横向溢出');
      }
      zhaoPass(zhaoErrors.length === 0, zhaoChannel + ' 无未处理脚本异常');
      await zhaoPage.goto(zhaoBase, { waitUntil: 'networkidle' });
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoOutput, 'zhao-' + zhaoChannel + '-netlify.png'), fullPage: true });
    } finally { await zhaoBrowser.close(); }
  }
  const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-17' }, zhaoPassed: true, zhaoRevision: zhaoDeploy.zhaoRevision, zhaoChecks, zhaoStaticFiles: zhaoPaths.length, zhaoAssets: zhaoPaths.filter(zhaoName => zhaoName.startsWith('assests/')).length, zhaoCloudCalls: 0, zhaoBusinessWrites: 0, zhaoBackendAvailable: false };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, 'zhao-online-check.json'), JSON.stringify(zhaoResult, null, 2));
  console.log(JSON.stringify({ zhaoChecks: zhaoChecks.length, zhaoPassed: true, zhaoStaticFiles: zhaoPaths.length, zhaoAssets: zhaoResult.zhaoAssets }));
}
zhaoRun().catch(zhaoError => { console.error('线上核验未完成：' + zhaoError.message); process.exitCode = 1; });
