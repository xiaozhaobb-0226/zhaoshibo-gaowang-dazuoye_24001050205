// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoSources = [
  { zhaoId: '703607', zhaoSlug: 'usaf-concert-band-and-singing-sergeants-b-roll', zhaoTitle: '音乐会影像｜管乐团与合唱舞台', zhaoCreator: 'Senior Master Sgt. Dennis Hoffmann', zhaoCredit: 'Joint Base Anacostia-Bolling', zhaoSummary: '原作USAF Concert Band and Singing Sergeants B-roll，记录管乐团与合唱团的排演和舞台片段。' },
  { zhaoId: '826286', zhaoSlug: 'navy-band-northwests-christmas-concert-naval-base-kitsap-bangor-theater', zhaoTitle: '节日音乐会｜西北管乐团舞台片段', zhaoCreator: 'Petty Officer 2nd Class Emilia Hilliard', zhaoCredit: 'Navy Public Affairs Support Element, Det. Northwest', zhaoSummary: '原作Navy Band Northwest圣诞音乐会片段，地点为Bangor Theater。' },
  { zhaoId: '991108', zhaoSlug: 'usareur-af-band-chorus-social-media-reel', zhaoTitle: '音乐与合唱｜跨文化演出回顾', zhaoCreator: 'Airman 1st Class Olivia Marino', zhaoCredit: 'Regional Media Center AFN Europe', zhaoSummary: '原作USAREUR-AF Band & Chorus Social Media Reel，记录真实乐团与合唱团表演。' }
];
async function zhaoText(zhaoUrl) {
  const zhaoResponse = await fetch(zhaoUrl, { redirect: 'error', signal: AbortSignal.timeout(25000) });
  zhaoAssert.equal(zhaoResponse.status, 200, '来源页面不可用：' + zhaoUrl); return zhaoResponse.text();
}
async function zhaoDownload(zhaoUrl, zhaoMax) {
  const zhaoResponse = await fetch(zhaoUrl, { redirect: 'error', signal: AbortSignal.timeout(120000) });
  zhaoAssert.equal(zhaoResponse.status, 200); zhaoAssert.ok(Number(zhaoResponse.headers.get('content-length')) <= zhaoMax);
  const zhaoChunks = []; let zhaoSize = 0;
  for await (const zhaoChunk of zhaoResponse.body) { zhaoSize += zhaoChunk.length; zhaoAssert.ok(zhaoSize <= zhaoMax, '资源超过下载上限'); zhaoChunks.push(zhaoChunk); }
  zhaoAssert.ok(zhaoSize > 100); return Buffer.concat(zhaoChunks);
}
const zhaoHash = (zhaoBytes) => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
function zhaoStore(zhaoRelative, zhaoBytes) {
  const zhaoTarget = zhaoPath.join(zhaoRoot, zhaoRelative);
  if (zhaoFs.existsSync(zhaoTarget)) zhaoAssert.equal(zhaoHash(zhaoFs.readFileSync(zhaoTarget)), zhaoHash(zhaoBytes), '已有素材不同，禁止覆盖：' + zhaoRelative);
  else zhaoFs.writeFileSync(zhaoTarget, zhaoBytes, { flag: 'wx' });
  return { zhaoPath: zhaoRelative, zhaoBytes: zhaoBytes.length, zhaoSha256: zhaoHash(zhaoBytes) };
}
async function zhaoPrepare() {
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'backend/java/storage/media-originals'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoFfmpeg = process.env.ZHAO_FFMPEG; zhaoAssert.ok(zhaoFfmpeg && zhaoFs.existsSync(zhaoFfmpeg), '请在本机安装FFmpeg并设置ZHAO_FFMPEG路径；不提交工具文件。');
  const zhaoLicenseUrl = 'https://www.dvidshub.net/about/copyright';
  const zhaoRobots = await zhaoText('https://www.dvidshub.net/robots.txt'), zhaoPolicy = await zhaoText(zhaoLicenseUrl);
  zhaoAssert.ok(zhaoPolicy.includes('Non-Commercial Use Authorized'));
  const zhaoDisallowed = [...zhaoRobots.matchAll(/^Disallow:\s*(\S+)/gmu)].map((zhaoMatch) => zhaoMatch[1]);
  zhaoAssert.ok(!zhaoDisallowed.some((zhaoPrefix) => ['/about/copyright', ...zhaoSources.map((zhaoItem) => '/video/' + zhaoItem.zhaoId + '/' + zhaoItem.zhaoSlug)].some((zhaoTarget) => zhaoTarget.startsWith(zhaoPrefix))), 'robots禁止本次来源访问，停止。');
  const zhaoAssets = [], zhaoEvents = [], zhaoVideos = [];
  const zhaoIndex = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images/zhao-poster-index.md'), 'utf8');
  const zhaoCategories = { concert: ['concert', '演唱会'], live: ['live', 'Livehouse'], music: ['music', '音乐会'], crosstalk: ['crosstalk', '相声曲艺'], dance: ['dance', '舞蹈舞剧'], movie: ['movie', '电影'] };
  for (const zhaoMatch of zhaoIndex.matchAll(/^\| `(zhao-poster-([a-z]+)-[a-z0-9-]+\.jpg)` \| ([^|]+) \|/gmu)) {
    const [, zhaoImage, zhaoGenre, zhaoTitleText] = zhaoMatch, zhaoTitle = zhaoTitleText.trim();
    const [zhaoCategory, zhaoTag] = zhaoCategories[zhaoGenre];
    const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoImage));
    zhaoAssets.push({ zhaoPath: 'assests/images/' + zhaoImage, zhaoBytes: zhaoBytes.length, zhaoSha256: zhaoHash(zhaoBytes), zhaoOrigin: 'user-local-poster' });
    zhaoEvents.push({ zhaoId: zhaoImage.replace('zhao-poster-', 'zhao-archive-').replace('.jpg', ''), zhaoTitle, zhaoCategory, zhaoKind: zhaoGenre === 'movie' ? 'movie' : 'event', zhaoTag, zhaoImage, zhaoCity: ['大连', '北京', '诸暨'].find((zhaoCity) => zhaoTitle.includes(zhaoCity)) || '', zhaoVenueId: null, zhaoVenue: '', zhaoDate: null, zhaoSchedule: '档期待核实，以官方公告为准', zhaoPrice: 0, zhaoPriceKnown: false, zhaoStock: 0, zhaoSaleEnabled: false, zhaoBadge: '海报资料', zhaoSourceUrl: 'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md', zhaoOfficialUrl: '', zhaoSourceNote: '用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。', zhaoDescription: '本地海报资料：' + zhaoTitle + '\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。' });
  }
  zhaoAssert.equal(zhaoEvents.length, 16, '原海报索引应完整解析16项，不猜测或丢弃素材。');
  for (const zhaoSource of zhaoSources) {
    const zhaoSourceUrl = 'https://www.dvidshub.net/video/' + zhaoSource.zhaoId + '/' + zhaoSource.zhaoSlug;
    const zhaoHtml = await zhaoText(zhaoSourceUrl); zhaoAssert.ok(zhaoHtml.includes('PUBLIC DOMAIN') && zhaoHtml.includes(zhaoSource.zhaoCreator));
    const zhaoMediaUrl = zhaoHtml.match(/<source src="(https:\/\/d34w7g4gy10iej\.cloudfront\.net\/[^"<>]+\.mp4)"/u)?.[1];
    const zhaoPosterUrl = zhaoHtml.match(/<video[^>]+poster="(https:\/\/d1ldvf68ux039x\.cloudfront\.net\/[^"<>]+\.jpg)"/u)?.[1];
    zhaoAssert.ok(zhaoMediaUrl && zhaoPosterUrl, '原页无可核验的公开播放器资源。');
    const zhaoOriginal = await zhaoDownload(zhaoMediaUrl, 32 * 1024 * 1024); zhaoAssert.equal(zhaoOriginal.subarray(4, 8).toString(), 'ftyp');
    const zhaoOriginalFile = zhaoPath.join(zhaoDirectory, 'zhao-dvids-' + zhaoSource.zhaoId + '-original.mp4');
    if (zhaoFs.existsSync(zhaoOriginalFile)) zhaoAssert.equal(zhaoHash(zhaoFs.readFileSync(zhaoOriginalFile)), zhaoHash(zhaoOriginal));
    else zhaoFs.writeFileSync(zhaoOriginalFile, zhaoOriginal, { flag: 'wx' });
    const zhaoFilename = 'zhao-dvids-' + zhaoSource.zhaoId + '-mobile.mp4', zhaoProcessed = zhaoPath.join(zhaoDirectory, zhaoFilename);
    if (!zhaoFs.existsSync(zhaoProcessed)) {
      const zhaoResult = zhaoChild.spawnSync(zhaoFfmpeg, ['-hide_banner', '-loglevel', 'error', '-n', '-i', zhaoOriginalFile, '-map', '0:v:0', '-map', '0:a:0?', '-vf', "scale=w='min(480,iw)':h='min(480,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2", '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', zhaoProcessed], { windowsHide: true, timeout: 180000, encoding: 'utf8' });
      zhaoAssert.equal(zhaoResult.status, 0, '视频本机转码失败，未替换原素材。');
    }
    const zhaoConverted = zhaoFs.readFileSync(zhaoProcessed); zhaoAssert.ok(zhaoConverted.length < 8 * 1024 * 1024);
    zhaoAssets.push({ ...zhaoStore('assests/videos/' + zhaoFilename, zhaoConverted), zhaoSourceUrl, zhaoOriginalUrl: zhaoMediaUrl, zhaoOriginalSha256: zhaoHash(zhaoOriginal), zhaoOriginalBytes: zhaoOriginal.length, zhaoTransform: 'FFmpeg H.264/AAC，最长边480px，CRF28，完整时长与原声音轨，未替换音画' });
    const zhaoPoster = 'zhao-dvids-' + zhaoSource.zhaoId + '.jpg', zhaoPosterBytes = await zhaoDownload(zhaoPosterUrl, 2 * 1024 * 1024); zhaoAssert.ok(zhaoPosterBytes[0] === 255 && zhaoPosterBytes[1] === 216);
    zhaoAssets.push({ ...zhaoStore('assests/images/' + zhaoPoster, zhaoPosterBytes), zhaoSourceUrl, zhaoOriginalUrl: zhaoPosterUrl });
    zhaoVideos.push({ zhaoId: 'zhao-video-dvids-' + zhaoSource.zhaoId, zhaoTitle: zhaoSource.zhaoTitle, zhaoFilename, zhaoPoster, zhaoSourceUrl, zhaoCreator: zhaoSource.zhaoCreator + ' / ' + zhaoSource.zhaoCredit + '；来源：DVIDS', zhaoLicense: '来源标记Public Domain；仅作非商业课程欣赏，保留第三方音乐/肖像权和禁止背书等限制', zhaoLicenseUrl, zhaoActive: true, zhaoSort: zhaoVideos.length + 2, zhaoDescription: zhaoSource.zhaoSummary + ' 完整片段经移动端压缩，未更换原声；非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏，第三方音乐等权利不因原页标签而自动消失。The appearance of U.S. Department of War visual information does not imply or constitute endorsement.' });
    console.log('已保留原始来源并准备本地移动端视频：' + zhaoSource.zhaoId + '，' + (zhaoConverted.length / 1048576).toFixed(2) + ' MiB');
  }
  const zhaoManifest = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoPreparedAt: new Date().toISOString(), zhaoNotice: '16项用户本地海报档案，不冒充核实票务；新增3段真实演出影像，不生成订单或评价。' }, zhaoAssets, zhaoEvents, zhaoVideos };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-media-library.json'), JSON.stringify(zhaoManifest, null, 2) + '\n');
  console.log('准备完成：16项原素材、3段新增真实影像；尚未写入数据库。');
}
if (require.main === module) zhaoPrepare().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
