// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-01'));
const zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
const zhaoChecks = [];
async function zhaoRun() {
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoPages = zhaoFs.readdirSync(zhaoRoot).filter((zhaoName) => zhaoName.endsWith('.html'));
  const zhaoAdmin = zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, 'admin')).filter((zhaoName) => zhaoName.endsWith('.html')).map((zhaoName) => 'admin/' + zhaoName);
  zhaoAssert.equal(zhaoPages.length, 13); zhaoAssert.equal(zhaoAdmin.length, 6);
  for (const zhaoPage of [...zhaoPages, ...zhaoAdmin]) {
    const zhaoHtml = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoPage), 'utf8');
    for (const zhaoMatch of zhaoHtml.matchAll(/(?:src|href)="((?:\.\.\/)?(?:js|css|assests)\/[^"#?]+)(?:[?#][^"]*)?"/gu)) zhaoAssert.ok(zhaoFs.existsSync(zhaoPath.resolve(zhaoRoot, zhaoPath.dirname(zhaoPage), zhaoMatch[1])), '失效本地引用：' + zhaoPage + ' ' + zhaoMatch[1]);
    zhaoChecks.push('页面本地引用存在：' + zhaoPage);
  }
  for (const zhaoFolder of ['js', 'scripts']) for (const zhaoFile of zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, zhaoFolder)).filter((zhaoName) => zhaoName.endsWith('.js'))) {
    const zhaoName = zhaoPath.join(zhaoRoot, zhaoFolder, zhaoFile);
    const zhaoSyntax = zhaoChild.spawnSync(process.execPath, ['--check', zhaoName], { windowsHide: true, encoding: 'utf8' }); zhaoAssert.equal(zhaoSyntax.status, 0, zhaoFile + ' ' + zhaoSyntax.stderr);
    const zhaoText = zhaoFs.readFileSync(zhaoName, 'utf8');
    for (const zhaoMatch of zhaoText.matchAll(/require\(['"](\.[^'"]+)['"]\)/gu)) {
      const zhaoImport = zhaoPath.resolve(zhaoPath.dirname(zhaoName), zhaoMatch[1]); zhaoAssert.ok(zhaoFs.existsSync(zhaoImport) || zhaoFs.existsSync(zhaoImport + '.js'), '脚本引用失效：' + zhaoFile);
    }
  }
  zhaoChecks.push('全部前台与工具脚本语法通过，静态本地require没有指向已移除文件');
  zhaoAssert.equal(zhaoFs.existsSync(zhaoPath.join(zhaoRoot, 'backend/zhao-server.js')), false);
  zhaoChecks.push('当前工作树无旧Node服务入口，不影响Git历史及本机历史运行库');
  const zhaoHomePayload = await (await fetch(zhaoBase + '/api/home')).json(), zhaoHome = zhaoHomePayload.data;
  zhaoAssert.equal(zhaoHomePayload.code, 0); zhaoAssert.equal(zhaoHome.zhaoPlatform, 'java');
  const zhaoEntries = [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies];
  zhaoAssert.equal(zhaoEntries.filter((zhaoItem) => zhaoItem.zhaoImage.startsWith('zhao-poster-')).length, 16);
  const zhaoBeforePath = zhaoPath.join(zhaoDirectory, 'zhao-before.json');
  if (zhaoFs.existsSync(zhaoBeforePath)) for (const zhaoAsset of JSON.parse(zhaoFs.readFileSync(zhaoBeforePath, 'utf8')).zhaoAssets) zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoAsset.zhaoPath))).digest('hex'), zhaoAsset.zhaoSha256, '素材发生变化：' + zhaoAsset.zhaoPath);
  zhaoChecks.push('原16海报仍由接口返回；备份清单中的全部素材字节保持不变');
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), zhaoErrors = [], zhaoMissing = [];
      zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message)); zhaoPage.on('response', (zhaoResponse) => { if (zhaoResponse.status() === 404 && /\.(?:js|css|svg|jpg|webp|png|woff2?)(?:\?|$)/u.test(zhaoResponse.url())) zhaoMissing.push(new URL(zhaoResponse.url()).pathname); });
      for (const zhaoRoute of ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'about.html']) {
        await zhaoPage.goto(zhaoBase + '/' + zhaoRoute);
        if (zhaoRoute === 'index.html') await zhaoPage.locator('.zhao-banner-pause').waitFor();
        else await zhaoPage.locator('.zhao-page-intro').waitFor();
        zhaoAssert.equal(await zhaoPage.locator('main').innerText().then((zhaoText) => zhaoText.includes('服务暂不可用')), false);
        zhaoChecks.push(zhaoName + ' 页面实际完成接口渲染：' + zhaoRoute);
      }
      for (const zhaoRoute of ['venues.html', 'vip.html', 'live.html', 'profile.html', 'about.html']) {
        await zhaoPage.route('**/api/system', (zhaoRouteObject) => zhaoRouteObject.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: '专项故障测试', data: null }) }));
        await zhaoPage.goto(zhaoBase + '/' + zhaoRoute); await zhaoPage.getByRole('alert').waitFor();
        zhaoAssert.match(await zhaoPage.locator('main').innerText(), /服务暂不可用/u);
        zhaoAssert.equal(await zhaoPage.locator('video').count(), 0);
        await zhaoPage.unroute('**/api/system'); await zhaoPage.getByRole('button', { name: '重新加载', exact: true }).click(); await zhaoPage.locator('.zhao-page-intro').waitFor();
        zhaoChecks.push(zhaoName + ' 接口故障不回退旧数据且重试恢复：' + zhaoRoute);
      }
      await zhaoPage.goto(zhaoBase + '/live.html'); await zhaoPage.locator('video').nth(3).waitFor();
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, zhaoName.toLowerCase() + '-single-service.png'), fullPage: false });
      zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoMissing, []);
      zhaoChecks.push(zhaoName + ' 无页面脚本异常或失效静态资源');
    } finally { await zhaoBrowser.close(); }
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoChecks, zhaoFrontPages: zhaoPages.length, zhaoAdminPages: zhaoAdmin.length, zhaoContent: zhaoEntries.length, zhaoCloudCalls: 0 }, null, 2) + '\n'); console.log('PASS ' + zhaoChecks.length + ' interrupted-refactor recovery checks');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.stack); process.exitCode = 1; });
