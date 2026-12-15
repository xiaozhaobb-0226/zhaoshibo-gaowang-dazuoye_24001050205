// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

async function zhaoShowcaseVideos(zhaoParent) {
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface zhao-video-section');
  zhaoSection.append(zhaoUI.zhaoNode('h2', '', '真实影像 · 舞台之外'), zhaoUI.zhaoNode('p', 'zhao-muted', '独立开放影像欣赏，保留作者、来源与授权说明。点击播放，默认不自动下载整段视频。'));
  const zhaoGrid = zhaoUI.zhaoNode('div', 'zhao-video-grid'); zhaoSection.append(zhaoGrid); zhaoParent.append(zhaoSection);
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/videos?size=20');
    if (!zhaoData.zhaoTotal) zhaoGrid.append(zhaoUI.zhaoNode('p', '', '暂无已核验来源的视频。'));
    for (const zhaoItem of zhaoData.zhaoList) {
      const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-video-card');
      const zhaoVideo = zhaoUI.zhaoNode('video'); zhaoVideo.controls = true; zhaoVideo.preload = 'none'; zhaoVideo.playsInline = true;
      zhaoVideo.src = '/assests/videos/' + encodeURIComponent(zhaoItem.zhaoFilename); zhaoVideo.poster = '/assests/images/' + encodeURIComponent(zhaoItem.zhaoPoster); zhaoVideo.setAttribute('aria-label', zhaoItem.zhaoTitle);
      const zhaoFeedback = zhaoUI.zhaoNode('p', 'zhao-muted'); zhaoFeedback.setAttribute('role', 'status');
      zhaoVideo.addEventListener('error', () => { zhaoFeedback.textContent = '视频暂时无法播放，请重试或访问原始来源。'; });
      zhaoVideo.addEventListener('play', () => { zhaoFeedback.textContent = ''; document.querySelectorAll('video').forEach((zhaoOther) => { if (zhaoOther !== zhaoVideo) zhaoOther.pause(); }); });
      const zhaoLinks = zhaoUI.zhaoNode('p', 'zhao-video-links');
      for (const [zhaoText, zhaoHref] of [['原始来源', zhaoItem.zhaoSourceUrl], ['授权说明', zhaoItem.zhaoLicenseUrl]]) {
        if (!/^https:\/\//u.test(zhaoHref)) continue;
        const zhaoLink = zhaoUI.zhaoNode('a', '', zhaoText); zhaoLink.href = zhaoHref; zhaoLink.target = '_blank'; zhaoLink.rel = 'noopener noreferrer'; zhaoLinks.append(zhaoLink);
      }
      zhaoCard.append(zhaoVideo, zhaoUI.zhaoNode('h3', '', zhaoItem.zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoDescription), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoItem.zhaoCreator), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoItem.zhaoLicense), zhaoLinks, zhaoFeedback); zhaoGrid.append(zhaoCard);
    }
  } catch (zhaoError) { zhaoGrid.append(zhaoUI.zhaoNode('p', '', '视频加载失败：' + zhaoError.message), zhaoUI.zhaoButton('重新加载', () => { zhaoSection.remove(); zhaoShowcaseVideos(zhaoParent); })); }
}

async function zhaoShowcaseSamples(zhaoParent, zhaoKind) {
  try { const zhaoSystem = await zhaoUI.zhaoRequest('/api/system'); if (!zhaoSystem.zhaoExamplesEnabled) return; }
  catch { return; }
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface zhao-sample-section'); zhaoSection.dataset.zhaoSample = 'true';
  const zhaoIsOrder = zhaoKind === 'orders';
  zhaoSection.append(zhaoUI.zhaoNode('h2', '', zhaoIsOrder ? '课程订单样例 · 非我的真实订单' : '课程评价样例 · 非真实用户口碑'), zhaoUI.zhaoNode('p', 'zhao-sample-notice', '按项目作者要求生成，仅用于课程展示；独立入库，不属于任何真实账号，不占库存、不支付、不计入真实业务统计。'));
  const zhaoResults = zhaoUI.zhaoNode('div', 'zhao-sample-grid'), zhaoStatus = zhaoUI.zhaoNode('p', 'zhao-muted'), zhaoPages = zhaoUI.zhaoNode('nav');
  zhaoStatus.setAttribute('role', 'status'); zhaoPages.setAttribute('aria-label', '课程样例分页'); zhaoSection.append(zhaoStatus, zhaoResults, zhaoPages); zhaoParent.append(zhaoSection);
  let zhaoPage = 1;
  const zhaoLoad = async () => {
    zhaoStatus.textContent = '正在读取课程样例…'; zhaoPages.querySelectorAll('button').forEach((zhaoButton) => { zhaoButton.disabled = true; });
    try {
      const zhaoData = await zhaoUI.zhaoRequest('/api/examples/' + zhaoKind + '?size=6&page=' + zhaoPage); zhaoResults.replaceChildren();
      for (const zhaoItem of zhaoData.zhaoList) {
        const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-sample-card'); zhaoCard.append(zhaoUI.zhaoNode('span', 'zhao-sample-badge', '课程样例'), zhaoUI.zhaoNode('h3', '', zhaoItem.zhaoTitle));
        if (zhaoIsOrder) {
          const zhaoLabels = { submitted: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' };
          zhaoCard.append(zhaoUI.zhaoNode('p', '', zhaoItem.zhaoParticipant + ' · ' + zhaoLabels[zhaoItem.zhaoStatus]), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoQuantity + '人 · 样例金额 ¥' + (zhaoItem.zhaoUnitPrice * zhaoItem.zhaoQuantity).toFixed(2)), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoItem.zhaoNote));
        } else zhaoCard.append(zhaoUI.zhaoNode('p', '', zhaoItem.zhaoAuthor + ' · 样例评分 ' + '★'.repeat(zhaoItem.zhaoRating)), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoContent));
        zhaoResults.append(zhaoCard);
      }
      zhaoStatus.textContent = '共' + zhaoData.zhaoTotal + '条课程样例 · 第' + zhaoPage + '页';
      const zhaoPrevious = zhaoUI.zhaoButton('上一页', () => { zhaoPage -= 1; zhaoLoad(); }); zhaoPrevious.disabled = zhaoPage === 1;
      const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoPage += 1; zhaoLoad(); }); zhaoNext.disabled = zhaoPage * 6 >= zhaoData.zhaoTotal;
      zhaoPages.replaceChildren(zhaoPrevious, zhaoNext);
    } catch (zhaoError) { zhaoStatus.textContent = '课程样例加载失败：' + zhaoError.message; zhaoPages.replaceChildren(zhaoUI.zhaoButton('重试', zhaoLoad)); }
  };
  await zhaoLoad();
}
