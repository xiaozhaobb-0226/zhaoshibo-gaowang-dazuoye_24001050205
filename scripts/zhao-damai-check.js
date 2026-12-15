// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoAssert = require('node:assert/strict');
const { zhaoJsonp, zhaoStartDate, zhaoPrice, zhaoImageType, zhaoCategory } = require('./zhao-damai-utils');
const { zhaoValidateManifest } = require('./zhao-import-damai');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoChecks = [];
function zhaoCheck(zhaoTitle, zhaoAction) { zhaoAction(); zhaoChecks.push(zhaoTitle); console.log('PASS ' + zhaoTitle); }

async function zhaoRun() {
  zhaoCheck('JSONP按JSON解析，不执行脚本', () => zhaoAssert.deepEqual(zhaoJsonp('jsonp12({"data":[{"id":123}]})'), { data: [{ id: 123 }] }));
  zhaoCheck('JSONP兼容注释和分号', () => zhaoAssert.deepEqual(zhaoJsonp('/**/jsonp12({"data":[]});'), { data: [] }));
  zhaoCheck('拒绝附加脚本', () => zhaoAssert.throws(() => zhaoJsonp('jsonp12({}); process.exit(1)')));
  zhaoCheck('拒绝非JSON对象表达式', () => zhaoAssert.throws(() => zhaoJsonp('jsonp12({data:doSomething()})')));
  zhaoCheck('保留跨年原始档期并取真实起始日期', () => zhaoAssert.equal(zhaoStartDate('2026.12.31-2027.01.01'), '2026-12-31'));
  zhaoCheck('支持同年多日档期', () => zhaoAssert.equal(zhaoStartDate('2027.01.29-01.31'), '2027-01-29'));
  zhaoCheck('不把未提供的档期写成当天', () => zhaoAssert.equal(zhaoStartDate('档期待定'), null));
  zhaoCheck('拒绝不存在的日期', () => zhaoAssert.equal(zhaoStartDate('2026.02.31'), null));
  zhaoCheck('闰年日期有效', () => zhaoAssert.equal(zhaoStartDate('2028.02.29'), '2028-02-29'));
  zhaoCheck('区间价格仅取实际最低值', () => zhaoAssert.equal(zhaoPrice('39.9-268'), 39.9));
  zhaoCheck('固定价格不改写', () => zhaoAssert.equal(zhaoPrice('400'), 400));
  zhaoCheck('不为未知票价生成0元', () => zhaoAssert.throws(() => zhaoPrice('待定')));
  zhaoCheck('拒绝负票价', () => zhaoAssert.throws(() => zhaoPrice('-20')));
  zhaoCheck('拒绝HTML图片错误页', () => zhaoAssert.throws(() => zhaoImageType(Buffer.from('<html>error</html>'))));
  zhaoCheck('图片扩展名由内容判定', () => zhaoAssert.equal(zhaoImageType(Buffer.from([255, 216, 255, 224])), 'jpg'));
  zhaoCheck('儿童亲子不伪装为电影', () => zhaoAssert.deepEqual(zhaoCategory('儿童亲子', '儿童剧'), ['family', '儿童亲子']));
  zhaoCheck('舞蹈作品归入舞蹈分类并保留原栏目证据', () => zhaoAssert.deepEqual(zhaoCategory('话剧歌剧', '舞蹈作品《一梦三境》'), ['dance', '舞蹈舞剧']));
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-damai-public.json'), 'utf8'));
  zhaoCheck('所有来源字段、图片哈希、起售价与档期验证通过', () => zhaoValidateManifest(zhaoManifest));
  zhaoCheck('每条图片不是已识别的通用占位图', () => zhaoManifest.zhaoEvents.forEach((zhaoEvent) => zhaoAssert.notEqual(zhaoEvent.zhaoEvidence.zhaoImageSha256, 'e3a9e6519cf95d62759bb0010ab3d88d91a2a7056f79c3a29297ab835622ac02')));
  zhaoCheck('实物周边已过滤', () => zhaoAssert.ok(zhaoManifest.zhaoSkipped.some((zhaoItem) => zhaoItem.zhaoReason.includes('实物周边'))));
  const zhaoBase = process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081';
  const zhaoRequest = async (zhaoPathname) => {
    const zhaoResponse = await fetch(zhaoBase + zhaoPathname); zhaoAssert.equal(zhaoResponse.status, 200, zhaoPathname);
    const zhaoPayload = await zhaoResponse.json(); zhaoAssert.equal(zhaoPayload.code, 0); return zhaoPayload.data;
  };
  const zhaoHome = await zhaoRequest('/api/home');
  zhaoCheck('首页主数据由Java数据库返回', () => zhaoAssert.equal(zhaoHome.zhaoPlatform, 'java'));
  const zhaoAll = await zhaoRequest('/api/events?kind=all&size=50');
  const zhaoActualById = new Map(zhaoAll.zhaoList.map((zhaoEvent) => [zhaoEvent.zhaoId, zhaoEvent]));
  for (const zhaoSourceEvent of zhaoManifest.zhaoEvents) {
    zhaoCheck('实际入库资料一致 ' + zhaoSourceEvent.zhaoId, () => {
      const zhaoActual = zhaoActualById.get(zhaoSourceEvent.zhaoId); zhaoAssert.ok(zhaoActual);
      for (const zhaoKey of ['zhaoTitle', 'zhaoPrice', 'zhaoCity', 'zhaoVenue', 'zhaoDate', 'zhaoSchedule', 'zhaoSourceUrl', 'zhaoOfficialUrl', 'zhaoImage', 'zhaoSaleEnabled', 'zhaoStock']) zhaoAssert.equal(zhaoActual[zhaoKey], zhaoSourceEvent[zhaoKey]);
    });
    const zhaoImageResponse = await fetch(zhaoBase + '/assests/images/' + zhaoSourceEvent.zhaoImage); zhaoAssert.equal(zhaoImageResponse.status, 200);
  }
  const zhaoBannerData = await zhaoRequest('/api/banners');
  zhaoCheck('轮播均关联实际来源资料且不使用通用占位图', () => {
    const zhaoBanners = zhaoBannerData.zhaoList.filter((zhaoBanner) => zhaoBanner.zhaoId.startsWith('zhao-damai-banner-'));
    zhaoAssert.equal(zhaoBanners.length, 3);
    for (const zhaoBanner of zhaoBanners) { zhaoAssert.ok(zhaoActualById.has(zhaoBanner.zhaoEventId)); zhaoAssert.equal(zhaoBanner.zhaoImage, zhaoActualById.get(zhaoBanner.zhaoEventId).zhaoImage); }
  });
  const zhaoCategories = await zhaoRequest('/api/categories');
  zhaoCheck('儿童亲子分类来自真实内容且API可读', () => zhaoAssert.ok(zhaoCategories.zhaoList.some((zhaoCategory) => zhaoCategory.zhaoName === '儿童亲子')));
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/damai-data-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const zhaoPage = await zhaoContext.newPage(), zhaoErrors = [], zhaoExternal = [];
      zhaoPage.on('pageerror', (zhaoError) => zhaoErrors.push(zhaoError.message));
      zhaoPage.on('request', (zhaoRequest) => { if (zhaoRequest.url().startsWith('http') && !zhaoRequest.url().startsWith(zhaoBase + '/')) zhaoExternal.push(zhaoRequest.url()); });
      for (const zhaoWidth of [360, 390, 768, 1440]) {
        await zhaoPage.setViewportSize({ width: zhaoWidth, height: 900 });
        for (const zhaoPagePath of ['index.html', 'list.html?kind=all', 'detail.html?id=' + zhaoManifest.zhaoEvents[0].zhaoId, 'venues.html']) {
          await zhaoPage.goto(zhaoBase + '/' + zhaoPagePath); await zhaoPage.waitForTimeout(250);
          zhaoCheck(zhaoName + ' ' + zhaoWidth + 'px ' + zhaoPagePath.split('?')[0], () => {});
          zhaoAssert.equal(await zhaoPage.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, '页面没有横向溢出');
        }
      }
      await zhaoPage.setViewportSize({ width: 390, height: 844 });
      await zhaoPage.goto(zhaoBase + '/index.html'); await zhaoPage.locator('.zhao-web-banners img').waitFor();
      zhaoAssert.ok(['北京', '廊坊', '天津'].includes(await zhaoPage.locator('#zhao-city-name').innerText()));
      zhaoAssert.equal(await zhaoPage.locator('.zhao-category').count(), 10);
      zhaoChecks.push(zhaoName + ' 默认城市来自接口、十项分类仍单页');
      await zhaoPage.locator('#zhao-discovery-grid').scrollIntoViewIfNeeded();
      await zhaoPage.waitForFunction(() => {
        const zhaoImages = [...document.querySelectorAll('#zhao-discovery-grid img')];
        return zhaoImages.length > 0 && zhaoImages.every((zhaoImage) => zhaoImage.complete && zhaoImage.naturalWidth > 0);
      });
      await zhaoPage.evaluate(() => scrollTo(0, 0));
      await zhaoPage.waitForFunction(() => {
        const zhaoImages = [...document.querySelectorAll('#zhao-show-track img')].slice(0, 5);
        return zhaoImages.length === 5 && zhaoImages.every((zhaoImage) => zhaoImage.complete && zhaoImage.naturalWidth > 0);
      });
      await zhaoPage.evaluate(async () => {
        const zhaoImages = [...document.querySelectorAll('#zhao-show-track img')].slice(0, 5).concat([...document.querySelectorAll('#zhao-discovery-grid img')]);
        await Promise.all(zhaoImages.map((zhaoImage) => zhaoImage.decode()));
        await new Promise((zhaoResolve) => requestAnimationFrame(() => requestAnimationFrame(zhaoResolve)));
      });
      zhaoChecks.push(zhaoName + ' 首页真实海报已解码，懒加载精选图片可见');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-home.png'), fullPage: true });
      const zhaoRangeEvent = zhaoManifest.zhaoEvents.find((zhaoEvent) => /2026\..*-2027\./u.test(zhaoEvent.zhaoSchedule));
      await zhaoPage.goto(zhaoBase + '/detail.html?id=' + zhaoRangeEvent.zhaoId); await zhaoPage.locator('#zhao-reserve').waitFor();
      zhaoAssert.ok((await zhaoPage.locator('.zhao-info-list').innerText()).includes(zhaoRangeEvent.zhaoSchedule));
      zhaoAssert.equal(await zhaoPage.locator('#zhao-reserve').isDisabled(), true);
      const zhaoOfficial = zhaoPage.getByRole('link', { name: '查看官方详情（原卡片链接）' }); zhaoAssert.equal(await zhaoOfficial.getAttribute('href'), zhaoRangeEvent.zhaoOfficialUrl);
      zhaoChecks.push(zhaoName + ' 完整跨年档期、来源链接及关闭预约');
      await zhaoPage.waitForFunction(() => {
        const zhaoImage = document.querySelector('.zhao-detail-poster');
        return zhaoImage && zhaoImage.complete && zhaoImage.naturalWidth > 0;
      });
      await zhaoPage.locator('.zhao-detail-poster').evaluate((zhaoImage) => zhaoImage.decode());
      zhaoChecks.push(zhaoName + ' 详情真实海报已解码显示');
      await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-' + zhaoName.toLowerCase() + '-detail.png'), fullPage: true });
      await zhaoPage.goto(zhaoBase + '/venues.html'); await zhaoPage.getByText('详细地址待核实', { exact: false }).first().waitFor();
      zhaoChecks.push(zhaoName + ' 未知街道地址明确提示待核实');
      zhaoAssert.deepEqual(zhaoErrors, []); zhaoAssert.deepEqual(zhaoExternal, []); zhaoChecks.push(zhaoName + ' 无脚本异常、无外部图片或CDN请求');
    } finally { await zhaoBrowser.close(); }
  }
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-check-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoChecks, zhaoSourceEvents: zhaoManifest.zhaoEvents.length, zhaoDistinctPosters: new Set(zhaoManifest.zhaoEvents.map((zhaoEvent) => zhaoEvent.zhaoEvidence.zhaoImageSha256)).size, zhaoSourceCollectedAt: zhaoManifest.zhaoMeta.zhaoCollectedAt, zhaoCloudCalls: 0 }, null, 2) + '\n');
  console.log('真实资料检查通过：' + zhaoChecks.length + ' 项；云端AI调用0次。');
}
zhaoRun().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
