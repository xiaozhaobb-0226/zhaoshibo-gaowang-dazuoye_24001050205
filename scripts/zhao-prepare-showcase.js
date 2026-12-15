// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');

async function zhaoPrepare() {
  const zhaoSourceUrl = 'https://www.dvidshub.net/video/668714/marine-band-san-diego';
  const zhaoRobotsResponse = await fetch('https://www.dvidshub.net/robots.txt', { signal: AbortSignal.timeout(20000) }); zhaoAssert.equal(zhaoRobotsResponse.status, 200);
  const zhaoDisallowed = [...(await zhaoRobotsResponse.text()).matchAll(/^Disallow:\s*(\S+)/gmu)].map((zhaoMatch) => zhaoMatch[1]);
  zhaoAssert.ok(!zhaoDisallowed.some((zhaoPathname) => ['/video/668714/marine-band-san-diego', '/about/copyright'].some((zhaoTarget) => zhaoTarget.startsWith(zhaoPathname))), '来源当前robots禁止本次访问，停止采集');
  const zhaoResponse = await fetch(zhaoSourceUrl, { signal: AbortSignal.timeout(20000) }); zhaoAssert.equal(zhaoResponse.status, 200);
  const zhaoHtml = await zhaoResponse.text();
  zhaoAssert.ok(zhaoHtml.includes('PUBLIC DOMAIN') && zhaoHtml.includes('Marine Band San Diego') && zhaoHtml.includes('Sgt Shekinah Lowe'));
  const zhaoMediaUrl = zhaoHtml.match(/<source src="(https:\/\/d34w7g4gy10iej\.cloudfront\.net\/[^"<>]+\.mp4)"/u)?.[1];
  const zhaoPosterUrl = zhaoHtml.match(/<video[^>]+poster="(https:\/\/d1ldvf68ux039x\.cloudfront\.net\/[^"<>]+\.jpg)"/u)?.[1];
  zhaoAssert.ok(zhaoMediaUrl && zhaoPosterUrl, '原页没有可核验的视频及封面，不猜测地址');
  const zhaoLicenseUrl = 'https://www.dvidshub.net/about/copyright';
  const zhaoPolicyResponse = await fetch(zhaoLicenseUrl, { signal: AbortSignal.timeout(20000) }); zhaoAssert.equal(zhaoPolicyResponse.status, 200);
  zhaoAssert.ok((await zhaoPolicyResponse.text()).includes('Non-Commercial Use Authorized'));
  const zhaoAssets = [];
  for (const [zhaoUrl, zhaoRelative, zhaoMax] of [[zhaoMediaUrl, 'assests/videos/zhao-dvids-668714.mp4', 16 * 1024 * 1024], [zhaoPosterUrl, 'assests/images/zhao-dvids-668714.jpg', 2 * 1024 * 1024]]) {
    const zhaoAssetResponse = await fetch(zhaoUrl, { redirect: 'error', signal: AbortSignal.timeout(90000) }); zhaoAssert.equal(zhaoAssetResponse.status, 200);
    zhaoAssert.ok(Number(zhaoAssetResponse.headers.get('content-length')) <= zhaoMax);
    const zhaoBytes = Buffer.from(await zhaoAssetResponse.arrayBuffer()); zhaoAssert.ok(zhaoBytes.length > 100 && zhaoBytes.length <= zhaoMax);
    if (zhaoRelative.endsWith('.mp4')) zhaoAssert.equal(zhaoBytes.subarray(4, 8).toString(), 'ftyp');
    else zhaoAssert.ok(zhaoBytes[0] === 255 && zhaoBytes[1] === 216);
    const zhaoTarget = zhaoPath.join(zhaoRoot, zhaoRelative); zhaoFs.mkdirSync(zhaoPath.dirname(zhaoTarget), { recursive: true });
    const zhaoHash = zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
    if (zhaoFs.existsSync(zhaoTarget)) zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoFs.readFileSync(zhaoTarget)).digest('hex'), zhaoHash, '已有素材不同，不覆盖');
    else zhaoFs.writeFileSync(zhaoTarget, zhaoBytes, { flag: 'wx' });
    zhaoAssets.push({ zhaoPath: zhaoRelative, zhaoUrl, zhaoSha256: zhaoHash, zhaoBytes: zhaoBytes.length });
  }
  const zhaoOrders = [], zhaoReviews = [];
  const zhaoStatuses = ['completed', 'completed', 'submitted', 'confirmed', 'completed', 'cancelled'];
  for (let zhaoIndex = 1; zhaoIndex <= 12; zhaoIndex += 1) {
    const zhaoId = 'zhao-sample-order-' + String(zhaoIndex).padStart(2, '0');
    zhaoOrders.push({ zhaoId, zhaoTitle: '课程样例·舞台体验' + String.fromCharCode(65 + (zhaoIndex - 1) % 4), zhaoParticipant: '样例观众' + String(zhaoIndex).padStart(2, '0'), zhaoQuantity: zhaoIndex % 3 + 1, zhaoUnitPrice: 30 + zhaoIndex * 5, zhaoStatus: zhaoStatuses[(zhaoIndex - 1) % 6], zhaoNote: '按用户要求生成的课程样例，非真实用户、交易、支付或官方票务；不占用任何真实活动库存。' });
    if (zhaoOrders.at(-1).zhaoStatus === 'completed') zhaoReviews.push({ zhaoId: 'zhao-sample-review-' + String(zhaoIndex).padStart(2, '0'), zhaoOrderId: zhaoId, zhaoRating: 3 + zhaoIndex % 3, zhaoContent: ['样例文案：节目节奏紧凑，期待后续增加更多曲目。此内容仅用于课程界面展示，不是真实观演评价。', '样例文案：场地导览清楚，入场流程易于理解。此内容不代表任何真实活动服务或用户口碑。', '样例文案：希望进一步优化座位指引和散场提示。这是生成的课程样例，不是真实用户反馈。'][zhaoIndex % 3] });
  }
  const zhaoManifest = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoCollectedAt: new Date().toISOString(), zhaoSampleNotice: '订单和评价全部为用户明确要求生成的课程样例，独立存储，不是实际交易或用户口碑。' }, zhaoAssets, zhaoVideos: [{ zhaoId: 'zhao-video-dvids-668714', zhaoTitle: '真实影像｜圣迭戈管乐团演奏片段', zhaoDescription: '原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.', zhaoFilename: 'zhao-dvids-668714.mp4', zhaoPoster: 'zhao-dvids-668714.jpg', zhaoSourceUrl, zhaoCreator: 'Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS', zhaoLicense: '原页标记Public Domain；遵守来源非商业使用及非背书限制', zhaoLicenseUrl, zhaoActive: true, zhaoSort: 1 }], zhaoOrders, zhaoReviews };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-showcase.json'), JSON.stringify(zhaoManifest, null, 2) + '\n');
  console.log('已准备1段来源可核验的真实演奏视频、12笔独立课程订单样例、6条课程评价样例；尚未入库。');
}
zhaoPrepare().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
