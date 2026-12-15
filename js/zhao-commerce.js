// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

function zhaoCommerceHome(zhaoData) {
  document.body.dataset.zhaoPlatform = 'java';
  document.querySelector('.zhao-promotions').hidden = true;
  document.querySelector('.zhao-movie-offer').hidden = true;
  document.querySelectorAll('.zhao-category-note').forEach((zhaoNode) => { zhaoNode.hidden = true; });
  document.querySelectorAll('.zhao-category-tip').forEach((zhaoNode) => { zhaoNode.hidden = true; });
  document.querySelector('#zhao-search-input').placeholder = '搜索演出、电影或场馆';
  document.querySelector('#zhao-movies-heading > span').textContent = '电影资料';
  document.querySelector('.zhao-movies').hidden = !zhaoData.zhaoMovies.length;
  document.querySelectorAll('.zhao-notification-dot').forEach((zhaoNode) => { zhaoNode.hidden = true; });
  document.querySelector('.zhao-discovery-note').textContent = '仅展示管理员实际入库且注明来源的内容；本系统不是官方票务平台。';
  const zhaoBannerSection = zhaoUI.zhaoNode('section', 'zhao-web-banners'); zhaoBannerSection.setAttribute('aria-label', '精选内容轮播');
  const zhaoBanners = zhaoData.zhaoBanners || [];
  if (!zhaoBanners.length) {
    zhaoBannerSection.append(zhaoUI.zhaoNode('h2', '', '让热爱，有迹可循'), zhaoUI.zhaoNode('p', '', '浏览有来源的演出资料，记录你的预约和真实评价。'));
  } else {
    let zhaoIndex = 0;
    const zhaoContent = zhaoUI.zhaoNode('div', 'zhao-banner-content'), zhaoControls = zhaoUI.zhaoNode('div', 'zhao-web-banner-controls');
    const zhaoCounter = zhaoUI.zhaoNode('span', 'zhao-banner-counter');
    const zhaoReduced = matchMedia('(prefers-reduced-motion: reduce)');
    let zhaoPaused = zhaoReduced.matches;
    const zhaoPause = zhaoUI.zhaoButton(zhaoPaused ? '播放' : '暂停', () => {
      zhaoPaused = !zhaoPaused; zhaoPause.textContent = zhaoPaused ? '播放' : '暂停'; zhaoPause.setAttribute('aria-pressed', String(zhaoPaused));
    }, 'zhao-banner-pause'); zhaoPause.setAttribute('aria-label', '暂停或播放精选轮播'); zhaoPause.setAttribute('aria-pressed', String(zhaoPaused));
    const zhaoMotionPreference = () => { if (zhaoReduced.matches) zhaoPaused = true; zhaoPause.disabled = zhaoReduced.matches; zhaoPause.textContent = zhaoReduced.matches ? '静态浏览' : zhaoPaused ? '播放' : '暂停'; zhaoPause.setAttribute('aria-pressed', String(zhaoPaused)); };
    zhaoReduced.addEventListener('change', zhaoMotionPreference); zhaoMotionPreference();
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
      const zhaoAdvance = () => { if (!zhaoPaused && !zhaoReduced.matches && !document.hidden && !zhaoBannerSection.matches(':hover') && !zhaoBannerSection.contains(document.activeElement)) { zhaoIndex = (zhaoIndex + 1) % zhaoBanners.length; zhaoRender(); } };
      let zhaoTimer = setInterval(zhaoAdvance, 6000);
      window.addEventListener('pagehide', () => clearInterval(zhaoTimer));
      window.addEventListener('pageshow', (zhaoEvent) => { if (zhaoEvent.persisted) { clearInterval(zhaoTimer); zhaoTimer = setInterval(zhaoAdvance, 6000); } });
    }
  }
  document.querySelector('.zhao-promotions').after(zhaoBannerSection);
  const zhaoPicks = zhaoUI.zhaoNode('section', 'zhao-home-picks'); zhaoPicks.setAttribute('aria-label', '演出灵感');
  const zhaoAffordable = [...zhaoData.zhaoEvents].filter((zhaoItem) => zhaoItem.zhaoPrice > 0).sort((zhaoFirst, zhaoSecond) => zhaoFirst.zhaoPrice - zhaoSecond.zhaoPrice)[0];
  for (const [zhaoTitle, zhaoText, zhaoItem, zhaoHref] of [['精选现场', '下一场心动，即刻发现', zhaoData.zhaoEvents[0], 'list.html'], ['轻松观演', '按价格发现合适的演出', zhaoAffordable, 'list.html?sort=price']]) {
    if (!zhaoItem) continue;
    const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-home-pick'); zhaoLink.href = zhaoHref;
    const zhaoCopy = zhaoUI.zhaoNode('div'); zhaoCopy.append(zhaoUI.zhaoNode('h2', '', zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoText), zhaoUI.zhaoNode('span', '', '去发现 ›'));
    zhaoLink.append(zhaoCopy, zhaoUI.zhaoImage(zhaoItem)); zhaoPicks.append(zhaoLink);
  }
  zhaoBannerSection.after(zhaoPicks);
  if (typeof zhaoStartCanvas === 'function') zhaoStartCanvas(zhaoBannerSection);
  document.querySelector('.zhao-footer p').textContent = 'Spring Boot · MySQL · Redis | 本系统预约，不提供官方出票或支付';
}

async function zhaoCommerceDetail(zhaoItem, zhaoContent, zhaoNotices, zhaoActions, zhaoFavorite) {
  if (!Object.hasOwn(zhaoItem, 'zhaoSourceUrl')) return;
  zhaoNotices.replaceChildren();
  for (const zhaoText of ['资料来源：' + zhaoItem.zhaoSourceUrl, '来源说明：' + zhaoItem.zhaoSourceNote, '本系统仅记录预约；不提供官方门票、选座和资金结算。管理员只能为自己有权安排的活动开放预约。']) zhaoNotices.append(zhaoUI.zhaoNode('li', '', zhaoText));
  if (zhaoItem.zhaoOfficialUrl) {
    try {
      const zhaoUrl = new URL(zhaoItem.zhaoOfficialUrl);
      if (zhaoUrl.protocol === 'https:') {
        const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-secondary-button', '查看官方详情（原卡片链接）'); zhaoLink.href = zhaoUrl.href; zhaoLink.target = '_blank'; zhaoLink.rel = 'noopener noreferrer';
        const zhaoEntry = zhaoUI.zhaoNode('li'); zhaoEntry.append(zhaoLink); zhaoNotices.append(zhaoEntry);
      }
    } catch { zhaoNotices.append(zhaoUI.zhaoNode('li', '', '官方详情链接格式异常，请自行前往来源网站核对。')); }
  }
  const zhaoReserve = zhaoUI.zhaoButton(zhaoItem.zhaoSaleEnabled ? '提交预约' : '暂未开放预约', () => {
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
  zhaoReserve.id = 'zhao-reserve'; zhaoReserve.disabled = !zhaoItem.zhaoSaleEnabled; zhaoActions.replaceChildren(zhaoFavorite, zhaoReserve);
  const zhaoReviews = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoReviews.append(zhaoUI.zhaoNode('h2', '', '观演评价')); zhaoContent.append(zhaoReviews);
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/reviews?event=' + encodeURIComponent(zhaoItem.zhaoId));
    if (!zhaoData.zhaoTotal) zhaoReviews.append(zhaoUI.zhaoNode('p', 'zhao-muted', '暂无评价，完成本人预约后可在我的订单中提交。'));
    for (const zhaoReview of zhaoData.zhaoList) zhaoReviews.append(zhaoUI.zhaoNode('h3', '', zhaoReview.zhaoAuthor + ' · ' + '★'.repeat(zhaoReview.zhaoRating)), zhaoUI.zhaoNode('p', '', zhaoReview.zhaoContent));
  } catch (zhaoError) { zhaoReviews.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); }
}
