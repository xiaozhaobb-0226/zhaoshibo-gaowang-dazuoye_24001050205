// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

function zhaoCommerceHome(zhaoData) {
  document.body.dataset.zhaoPlatform = 'java';
  document.querySelector('.zhao-movies').hidden = !zhaoData.zhaoMovies.length;
  const zhaoBannerSection = zhaoUI.zhaoNode('section', 'zhao-web-banners'); zhaoBannerSection.setAttribute('aria-label', '精选内容轮播');
  const zhaoBanners = zhaoData.zhaoBanners || [];
  if (!zhaoBanners.length) {
    zhaoBannerSection.append(zhaoUI.zhaoNode('h2', '', '让热爱，有迹可循'), zhaoUI.zhaoNode('p', '', '浏览有来源的演出资料，记录你的预约和真实评价。'));
  } else {
    let zhaoIndex = 0;
    const zhaoContent = zhaoUI.zhaoNode('div', 'zhao-banner-content'), zhaoControls = zhaoUI.zhaoNode('div', 'zhao-web-banner-controls');
    const zhaoCounter = zhaoUI.zhaoNode('span', 'zhao-banner-counter');
    const zhaoPause = zhaoUI.zhaoNode('button', 'zhao-banner-pause', '暂停'); zhaoPause.type = 'button';
    const zhaoDots = zhaoUI.zhaoNode('div', 'zhao-banner-dots');
    const zhaoRender = () => {
      const zhaoBanner = zhaoBanners[zhaoIndex], zhaoLink = zhaoUI.zhaoNode('a'); zhaoLink.href = 'detail.html?id=' + encodeURIComponent(zhaoBanner.zhaoEventId);
      const zhaoImage = zhaoUI.zhaoNode('img'); zhaoImage.src = '/assests/images/' + zhaoBanner.zhaoImage; zhaoImage.alt = zhaoBanner.zhaoTitle; zhaoImage.width = 108; zhaoImage.height = 144;
      const zhaoCopy = zhaoUI.zhaoNode('div', 'zhao-banner-copy');
      const zhaoEvent = zhaoData.zhaoEvents.find((zhaoItem) => zhaoItem.zhaoId === zhaoBanner.zhaoEventId);
      zhaoCopy.append(zhaoUI.zhaoNode('span', 'zhao-eyebrow', '精选演出 · 每一场都值得期待'), zhaoUI.zhaoNode('h2', '', zhaoBanner.zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoEvent ? [zhaoEvent.zhaoCity, zhaoEvent.zhaoSchedule || zhaoEvent.zhaoDate].filter(Boolean).join(' · ') : '有来源的演出资料'), zhaoUI.zhaoNode('span', 'zhao-banner-action', '了解详情 ›'));
      zhaoLink.append(zhaoCopy, zhaoImage); zhaoContent.replaceChildren(zhaoLink);
      zhaoCounter.textContent = String(zhaoIndex + 1).padStart(2, '0') + ' / ' + String(zhaoBanners.length).padStart(2, '0');
      zhaoDots.querySelectorAll('button').forEach((zhaoButton, zhaoPosition) => zhaoButton.setAttribute('aria-pressed', String(zhaoIndex === zhaoPosition)));
    };
    zhaoBanners.forEach((zhaoBanner, zhaoPosition) => { const zhaoDot = zhaoUI.zhaoButton('', () => { zhaoIndex = zhaoPosition; zhaoRender(); }, 'zhao-banner-dot'); zhaoDot.setAttribute('aria-label', '第' + (zhaoPosition + 1) + '张：' + zhaoBanner.zhaoTitle); zhaoDots.append(zhaoDot); });
    zhaoControls.append(zhaoDots, zhaoCounter); if (zhaoBanners.length > 1) zhaoControls.append(zhaoPause);
    zhaoBannerSection.append(zhaoContent, zhaoControls); zhaoRender();
    zhaoBannerSection.addEventListener('keydown', (zhaoEvent) => { if (!['ArrowLeft', 'ArrowRight'].includes(zhaoEvent.key)) return; zhaoEvent.preventDefault(); zhaoIndex = (zhaoIndex + (zhaoEvent.key === 'ArrowRight' ? 1 : -1) + zhaoBanners.length) % zhaoBanners.length; zhaoRender(); });
    if (zhaoBanners.length > 1) {
      zhaoUI.zhaoCarouselPlayback(zhaoBannerSection, zhaoPause, () => { zhaoIndex = (zhaoIndex + 1) % zhaoBanners.length; zhaoRender(); }, '精选轮播');
    }
  }
  document.querySelector('#zhao-home-carousel').replaceChildren(zhaoBannerSection);
  const zhaoPicks = zhaoUI.zhaoNode('section', 'zhao-home-picks'); zhaoPicks.setAttribute('aria-label', '演出灵感');
  const zhaoFirst = zhaoData.zhaoEvents.find(zhaoItem => zhaoItem.zhaoImage === 'zhao-poster-live-the-samans-resource-season-2.jpg') || zhaoData.zhaoEvents[0];
  const zhaoSecond = zhaoData.zhaoEvents.find(zhaoItem => zhaoItem.zhaoImage === 'zhao-poster-concert-music-and-moon-2027.jpg') || zhaoData.zhaoEvents[1];
  for (const [zhaoTitle, zhaoText, zhaoItem] of [['演出播报站', '演出资料 · 发现好现场', zhaoFirst], ['今日精选', '原海报资料 · 档期待核实', zhaoSecond]]) {
    if (!zhaoItem) continue;
    const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-home-pick'); zhaoLink.href = 'detail.html?id=' + encodeURIComponent(zhaoItem.zhaoId);
    const zhaoHeading = zhaoUI.zhaoNode('h2', '', zhaoTitle), zhaoArrow = zhaoUI.zhaoNode('span', 'zhao-pick-arrow', '→');
    const zhaoRow = zhaoUI.zhaoNode('div', 'zhao-pick-row'), zhaoCopy = zhaoUI.zhaoNode('div', 'zhao-pick-copy');
    zhaoCopy.append(zhaoUI.zhaoNode('h3', '', zhaoItem.zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoText), zhaoUI.zhaoNode('span', 'zhao-pick-action', '查看资料 ›'));
    zhaoRow.append(zhaoUI.zhaoImage(zhaoItem), zhaoCopy); zhaoLink.append(zhaoHeading, zhaoArrow, zhaoRow); zhaoPicks.append(zhaoLink);
  }
  document.querySelector('#zhao-home-featured').replaceChildren(zhaoPicks);
  if (typeof zhaoStartCanvas === 'function') zhaoStartCanvas(zhaoBannerSection);
  document.querySelector('.zhao-footer p').textContent = 'Spring Boot · MySQL · Redis | 本系统预约，不提供官方出票或支付';
}

async function zhaoCommerceDetail(zhaoItem, zhaoContent, zhaoNotices, zhaoActions, zhaoFavorite) {
  zhaoNotices.replaceChildren();
  for (const zhaoText of ['资料来源：' + (zhaoItem.zhaoSourceUrl || '来源待补充，请通过官方渠道核实'), '来源说明：' + (zhaoItem.zhaoSourceNote || '资料尚待完善'), '本系统仅记录预约；不提供官方门票、选座和资金结算。管理员只能为自己有权安排的活动开放预约。']) zhaoNotices.append(zhaoUI.zhaoNode('li', '', zhaoText));
  if (zhaoItem.zhaoOfficialUrl) {
    try {
      const zhaoUrl = new URL(zhaoItem.zhaoOfficialUrl);
      if (zhaoUrl.protocol === 'https:') {
        const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-secondary-button', '查看官方详情（原卡片链接）'); zhaoLink.href = zhaoUrl.href; zhaoLink.target = '_blank'; zhaoLink.rel = 'noopener noreferrer';
        const zhaoEntry = zhaoUI.zhaoNode('li'); zhaoEntry.append(zhaoLink); zhaoNotices.append(zhaoEntry);
      }
    } catch { zhaoNotices.append(zhaoUI.zhaoNode('li', '', '官方详情链接格式异常，请自行前往来源网站核对。')); }
  }
  const zhaoToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const zhaoCanReserve = zhaoItem.zhaoSaleEnabled && zhaoUI.zhaoHasPrice(zhaoItem) && zhaoItem.zhaoStock > 0 && zhaoItem.zhaoDate && zhaoItem.zhaoDate >= zhaoToday;
  const zhaoReserve = zhaoUI.zhaoButton(zhaoCanReserve ? '提交预约' : '暂未开放预约', () => {
    if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(); return; }
    const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-web-form');
    const zhaoQuantityLabel = zhaoUI.zhaoNode('label', '', '预约人数（1-6人）'), zhaoQuantity = zhaoUI.zhaoNode('input');
    zhaoQuantity.id = 'zhao-order-quantity'; zhaoQuantityLabel.htmlFor = zhaoQuantity.id; zhaoQuantity.type = 'number'; zhaoQuantity.min = '1'; zhaoQuantity.max = '6'; zhaoQuantity.value = '1'; zhaoQuantity.required = true;
    const zhaoNoteLabel = zhaoUI.zhaoNode('label', '', '备注（可选，请勿填写身份证等敏感信息）'), zhaoNote = zhaoUI.zhaoNode('textarea'); zhaoNote.id = 'zhao-order-note'; zhaoNoteLabel.htmlFor = zhaoNote.id; zhaoNote.maxLength = 500;
    const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '确认提交预约'); zhaoSubmit.type = 'submit';
    const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.setAttribute('role', 'status');
    const zhaoKey = crypto.randomUUID();
    zhaoForm.append(zhaoUI.zhaoNode('p', '', '当前本系统可预约名额：' + zhaoItem.zhaoStock + '；单价：¥' + zhaoItem.zhaoPrice + '。提交后生成数据库订单，不进行支付或官方出票。'), zhaoQuantityLabel, zhaoQuantity, zhaoNoteLabel, zhaoNote, zhaoMessage, zhaoSubmit);
    zhaoForm.addEventListener('submit', async (zhaoEvent) => {
      zhaoEvent.preventDefault(); if (zhaoSubmit.disabled) return; zhaoSubmit.disabled = true;
      try {
        const zhaoOrder = await zhaoUI.zhaoRequest('/api/orders', { method: 'POST', body: JSON.stringify({ zhaoEventId: zhaoItem.zhaoId, zhaoQuantity: Number(zhaoQuantity.value), zhaoRequestKey: zhaoKey, zhaoNote: zhaoNote.value }) });
        location.href = 'orders.html?id=' + encodeURIComponent(zhaoOrder.zhaoId);
      } catch (zhaoError) { zhaoMessage.textContent = zhaoError.message; zhaoSubmit.disabled = false; }
    });
    zhaoUI.zhaoDialog('预约 ' + zhaoItem.zhaoTitle, zhaoForm);
  }, 'zhao-primary-button');
  zhaoReserve.id = 'zhao-reserve'; zhaoReserve.disabled = !zhaoCanReserve; zhaoActions.replaceChildren(zhaoFavorite, zhaoReserve);
  const zhaoReviews = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoReviews.append(zhaoUI.zhaoNode('h2', '', '观演评价')); zhaoContent.append(zhaoReviews);
  const zhaoStatus = zhaoUI.zhaoNode('p'), zhaoList = zhaoUI.zhaoNode('div'), zhaoPages = zhaoUI.zhaoNode('nav');
  zhaoStatus.setAttribute('role', 'status'); zhaoPages.setAttribute('aria-label', '评价分页'); zhaoReviews.append(zhaoStatus, zhaoList, zhaoPages);
  let zhaoController;
  const zhaoLoadReviews = async (zhaoPage = 1) => {
    zhaoController?.abort(); const zhaoCurrent = new AbortController(); zhaoController = zhaoCurrent;
    zhaoStatus.textContent = '正在加载评价…'; zhaoList.replaceChildren(); zhaoPages.replaceChildren();
    try {
      const zhaoData = await zhaoUI.zhaoRequest('/api/reviews?' + new URLSearchParams({ event: zhaoItem.zhaoId, page: String(zhaoPage), size: '6' }), { signal: zhaoCurrent.signal });
      if (zhaoCurrent.signal.aborted) return;
      const zhaoTotalPages = Math.max(1, Math.ceil(zhaoData.zhaoTotal / 6));
      if (zhaoPage > zhaoTotalPages) return zhaoLoadReviews(zhaoTotalPages);
      zhaoStatus.textContent = zhaoData.zhaoTotal ? '共 ' + zhaoData.zhaoTotal + ' 条评价' : '暂无评价，完成本人预约后可在我的订单中提交。';
      for (const zhaoReview of zhaoData.zhaoList) zhaoList.append(zhaoUI.zhaoNode('h3', '', zhaoReview.zhaoAuthor + ' · ' + '★'.repeat(zhaoReview.zhaoRating)), zhaoUI.zhaoNode('p', '', zhaoReview.zhaoContent));
      if (zhaoTotalPages > 1) {
        const zhaoPrevious = zhaoUI.zhaoButton('上一页', () => zhaoLoadReviews(zhaoPage - 1)), zhaoNext = zhaoUI.zhaoButton('下一页', () => zhaoLoadReviews(zhaoPage + 1));
        zhaoPrevious.disabled = zhaoPage <= 1; zhaoNext.disabled = zhaoPage >= zhaoTotalPages;
        zhaoPages.append(zhaoPrevious, zhaoUI.zhaoNode('span', '', zhaoPage + ' / ' + zhaoTotalPages), zhaoNext);
      }
    } catch (zhaoError) { if (!zhaoCurrent.signal.aborted) zhaoUI.zhaoError(zhaoStatus, zhaoError, () => zhaoLoadReviews(zhaoPage)); }
  };
  await zhaoLoadReviews();
}
