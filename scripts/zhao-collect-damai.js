// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoJsonp, zhaoStartDate, zhaoPrice, zhaoImageType, zhaoCategory } = require('./zhao-damai-utils');
const { zhaoShanghaiDate } = require('./zhao-data-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoSource = 'https://www.damai.cn/';

async function zhaoCollect() {
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || 'playwright');
  const zhaoBrowser = await zhaoChromium.launch({ executablePath: process.env.ZHAO_BROWSER_PATH || process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', headless: true });
  const zhaoContext = await zhaoBrowser.newContext();
  const zhaoPage = await zhaoContext.newPage();
  const zhaoResponses = new Map(), zhaoImages = new Map(), zhaoTasks = [], zhaoWarnings = [];
  try {
    await zhaoPage.route('**/*', (zhaoRoute) => {
      const zhaoUrl = new URL(zhaoRoute.request().url());
      if (['search.damai.cn', 'mtop.damai.cn', 'passport.damai.cn', 'orders.damai.cn'].includes(zhaoUrl.hostname)) return zhaoRoute.abort();
      return zhaoRoute.continue();
    });
    zhaoPage.on('response', (zhaoResponse) => {
      const zhaoUrl = new URL(zhaoResponse.url());
      if (zhaoUrl.hostname === 'api-gw.damai.cn' && /^\/+search\.html$/u.test(zhaoUrl.pathname)) {
        zhaoTasks.push((async () => {
          if (zhaoResponse.status() !== 200) return;
          const zhaoText = await zhaoResponse.text();
          const zhaoPayload = zhaoJsonp(zhaoText);
          if (!Array.isArray(zhaoPayload.data)) return;
          for (const zhaoItem of zhaoPayload.data) if (/^\d{6,20}$/u.test(String(zhaoItem.id)) && typeof zhaoItem.name === 'string') zhaoResponses.set(String(zhaoItem.id), zhaoItem);
        })().catch(() => zhaoWarnings.push('一项公开首页数据无法解析，未猜测其内容')));
      }
      if (['img.alicdn.com', 'gw.alicdn.com'].includes(zhaoUrl.hostname) && zhaoResponse.request().resourceType() === 'image') {
        zhaoTasks.push((async () => {
          if (zhaoResponse.status() !== 200) return;
          const zhaoBytes = await zhaoResponse.body();
          if (zhaoBytes.length <= 5 * 1024 * 1024) zhaoImages.set(zhaoResponse.url(), zhaoBytes);
        })().catch(() => {}));
      }
    });
    await zhaoPage.goto(zhaoSource, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await zhaoPage.locator('.dm-content .box-right__item').first().waitFor({ timeout: 15000 });
    await zhaoPage.waitForTimeout(2500);
    const zhaoHeight = await zhaoPage.evaluate(() => document.documentElement.scrollHeight);
    zhaoAssert.ok(zhaoHeight <= 20000, '页面结构异常，不继续自动滚动');
    for (let zhaoTop = 0; zhaoTop < zhaoHeight; zhaoTop += 650) {
      await zhaoPage.evaluate((zhaoTop) => scrollTo(0, zhaoTop), zhaoTop);
      await zhaoPage.waitForTimeout(350);
    }
    const zhaoVisible = await zhaoPage.locator('.dm-content').evaluateAll((zhaoSections) => zhaoSections.flatMap((zhaoSection) => [...zhaoSection.querySelectorAll('a.box-left, a.box-right__item')].map((zhaoAnchor) => ({
      zhaoId: new URL(zhaoAnchor.href).searchParams.get('id'), zhaoTitle: zhaoAnchor.querySelector('.title')?.textContent.trim(),
      zhaoSection: zhaoSection.querySelector('.head-title')?.textContent.trim(), zhaoOfficialUrl: zhaoAnchor.href,
      zhaoImageUrl: zhaoAnchor.querySelector('img')?.src
    }))));
    await Promise.all(zhaoTasks);
    zhaoAssert.ok(zhaoVisible.length > 0 && zhaoVisible.length <= 40, '公开首页未返回可采集内容，不采集搜索站点或绕过验证');
    const zhaoCollectedAt = new Date().toISOString(), zhaoRecords = [], zhaoSkipped = [];
    const zhaoOutputDirectory = zhaoPath.join(zhaoRoot, 'backend/java/data');
    const zhaoImageDirectory = zhaoPath.join(zhaoRoot, 'assests/images');
    for (const zhaoVisibleItem of zhaoVisible) {
      const zhaoRaw = zhaoResponses.get(zhaoVisibleItem.zhaoId);
      if (!zhaoRaw || zhaoRaw.name.trim() !== zhaoVisibleItem.zhaoTitle) { zhaoSkipped.push({ zhaoId: zhaoVisibleItem.zhaoId, zhaoReason: '页面与公开资料未能对应' }); continue; }
      if (/实物周边不涉及/u.test(zhaoRaw.venueName + zhaoRaw.showTime)) { zhaoSkipped.push({ zhaoId: zhaoVisibleItem.zhaoId, zhaoReason: '实物周边不是演出，不作为活动导入' }); continue; }
      zhaoAssert.ok(typeof zhaoRaw.venueCity === 'string' && zhaoRaw.venueCity.trim(), '来源缺少实际城市');
      zhaoAssert.ok(typeof zhaoRaw.venueName === 'string' && zhaoRaw.venueName.trim(), '来源缺少实际场馆名称');
      const zhaoImageUrl = new URL(zhaoRaw.verticalPic);
      zhaoAssert.ok(zhaoImageUrl.protocol === 'https:' && ['img.alicdn.com', 'gw.alicdn.com'].includes(zhaoImageUrl.hostname), '海报地址不在公开图片域名白名单');
      const zhaoOfficialUrl = new URL(zhaoVisibleItem.zhaoOfficialUrl);
      zhaoAssert.ok(zhaoOfficialUrl.protocol === 'https:' && zhaoOfficialUrl.hostname === 'detail.damai.cn' && zhaoOfficialUrl.pathname === '/item.htm' && zhaoOfficialUrl.searchParams.get('id') === zhaoVisibleItem.zhaoId);
      let zhaoBytes = zhaoImages.get(zhaoImageUrl.href);
      if (!zhaoBytes) {
        await zhaoPage.waitForTimeout(1200);
        const zhaoImageResponse = await zhaoContext.request.get(zhaoImageUrl.href, { timeout: 12000, maxRedirects: 0 });
        zhaoAssert.equal(zhaoImageResponse.status(), 200, '海报不可公开读取，不保存错误页面'); zhaoBytes = await zhaoImageResponse.body();
      }
      zhaoAssert.ok(zhaoBytes.length > 100 && zhaoBytes.length <= 5 * 1024 * 1024, '海报大小无效');
      const zhaoHash = zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
      zhaoAssert.notEqual(zhaoHash, 'e3a9e6519cf95d62759bb0010ab3d88d91a2a7056f79c3a29297ab835622ac02', '来源返回通用懒加载占位图，不将其作为实际演出海报');
      const zhaoImage = 'zhao-damai-' + zhaoVisibleItem.zhaoId + '-' + zhaoHash.slice(0, 12) + '.' + zhaoImageType(zhaoBytes);
      const zhaoImagePath = zhaoPath.join(zhaoImageDirectory, zhaoImage);
      if (zhaoFs.existsSync(zhaoImagePath)) zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoImagePath)).digest('hex'), zhaoHash, '已有同名图片不同，不覆盖');
      else zhaoFs.writeFileSync(zhaoImagePath, zhaoBytes, { flag: 'wx' });
      const [zhaoCategoryId, zhaoTag] = zhaoCategory(zhaoVisibleItem.zhaoSection, zhaoRaw.name);
      const zhaoSchedule = String(zhaoRaw.showTime || '').trim();
      const zhaoPriceRange = String(zhaoRaw.formattedPriceStr || '').trim();
      const zhaoArtists = String(zhaoRaw.artistName || '').split('\t').filter(Boolean).join('、');
      zhaoRecords.push({
        zhaoId: 'zhao-damai-' + zhaoVisibleItem.zhaoId, zhaoTitle: zhaoRaw.name.trim(), zhaoKind: 'event', zhaoCategory: zhaoCategoryId, zhaoTag,
        zhaoImage, zhaoPrice: zhaoPrice(zhaoPriceRange), zhaoPriceKnown: true, zhaoCity: zhaoRaw.venueCity.trim(), zhaoVenue: zhaoRaw.venueName.trim(),
        zhaoDate: zhaoStartDate(zhaoSchedule), zhaoSchedule, zhaoDescription: [
          '资料整理自大麦公开首页的“' + zhaoVisibleItem.zhaoSection + '”推荐卡片。',
          '城市：' + zhaoRaw.venueCity.trim() + '。场馆：' + zhaoRaw.venueName.trim() + '。公开档期：' + (zhaoSchedule || '来源未提供') + '。',
          '来源展示价格区间：' + zhaoPriceRange + '元；本页金额仅表示采集时的起售价，不代表实时可售票价。' + (zhaoArtists ? '来源列出的演出艺人：' + zhaoArtists + '。' : ''),
          '本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。'
        ].join('\n\n'),
        zhaoBadge: '资料快照', zhaoStock: 0, zhaoSaleEnabled: false, zhaoSourceUrl: zhaoSource, zhaoOfficialUrl: zhaoOfficialUrl.href,
        zhaoSourceNote: '采集时间：' + zhaoCollectedAt + '；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。',
        zhaoEvidence: { zhaoItemId: zhaoVisibleItem.zhaoId, zhaoSection: zhaoVisibleItem.zhaoSection, zhaoPriceRange, zhaoSchedule, zhaoCity: zhaoRaw.venueCity.trim(), zhaoVenue: zhaoRaw.venueName.trim(), zhaoImageUrl: zhaoImageUrl.href, zhaoImageSha256: zhaoHash, zhaoImageBytes: zhaoBytes.length, zhaoArtists }
      });
    }
    zhaoAssert.ok(zhaoRecords.length > 0, '未得到可验证条目，不生成空白成功记录');
    zhaoFs.mkdirSync(zhaoOutputDirectory, { recursive: true });
    const zhaoManifest = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoCollectedAt, zhaoSourceUrl: zhaoSource, zhaoSourceType: 'public-homepage-visible-cards', zhaoNotice: '只访问一个公开首页，不采集搜索站点、不登录、不逆向签名、不绕过验证码。海报为原页面公开图片，权利归原权利人，仅用于非商业课程展示，不代表获得再分发授权。' }, zhaoEvents: zhaoRecords, zhaoSkipped, zhaoWarnings };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoOutputDirectory, 'zhao-damai-public.json'), JSON.stringify(zhaoManifest, null, 2) + '\n');
    console.log('已保存可核验活动 ' + zhaoRecords.length + ' 条；过滤 ' + zhaoSkipped.length + ' 条；没有写入数据库、订单或评价。');
  } finally { await zhaoBrowser.close(); }
}

if (require.main === module) zhaoCollect().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoCollect };
