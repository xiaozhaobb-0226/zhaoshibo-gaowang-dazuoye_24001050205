// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoDetailId = new URLSearchParams(location.search).get('id');
const zhaoDetailState = { zhaoFavorite: false, zhaoUser: null, zhaoFavoriteReady: false };

async function zhaoDetailFavorite(zhaoButton) {
  if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(); return; }
  zhaoButton.disabled = true;
  try {
    await zhaoUI.zhaoRequest('/api/me');
    if (!zhaoDetailState.zhaoFavoriteReady) {
      const zhaoFavorites = await zhaoUI.zhaoRequest('/api/me/favorites');
      zhaoDetailState.zhaoFavorite = zhaoFavorites.zhaoList.some((zhaoItem) => zhaoItem.zhaoId === zhaoDetailId);
    }
    await zhaoUI.zhaoRequest('/api/me/favorites' + (zhaoDetailState.zhaoFavorite ? '/' + encodeURIComponent(zhaoDetailId) : ''), {
      method: zhaoDetailState.zhaoFavorite ? 'DELETE' : 'POST',
      ...(zhaoDetailState.zhaoFavorite ? {} : { body: JSON.stringify({ zhaoEventId: zhaoDetailId }) })
    });
    zhaoDetailState.zhaoFavorite = !zhaoDetailState.zhaoFavorite;
    zhaoDetailState.zhaoFavoriteReady = true;
    zhaoButton.textContent = zhaoDetailState.zhaoFavorite ? '♥ 已想看' : '♡ 想看';
    zhaoButton.setAttribute('aria-pressed', String(zhaoDetailState.zhaoFavorite));
    zhaoUI.zhaoToast(zhaoDetailState.zhaoFavorite ? '已保存到账号收藏' : '已取消想看');
  } catch (zhaoError) {
    if (zhaoError.zhaoStatus === 401) { zhaoUI.zhaoLogin(); return; }
    zhaoUI.zhaoToast(zhaoError.message || '网络异常，收藏未更改');
  } finally { zhaoButton.disabled = false; }
}

async function zhaoDetailLoad() {
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-detail-status');
  const zhaoContent = zhaoUI.zhaoSelect('#zhao-detail-content');
  zhaoContent.replaceChildren(); zhaoStatus.hidden = false;
  if (!zhaoDetailId || !/^[A-Za-z0-9_-]{1,80}$/.test(zhaoDetailId)) {
    zhaoStatus.textContent = '缺少或无效的内容编号。';
    const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-primary-button', '去挑选演出'); zhaoLink.href = 'list.html'; zhaoStatus.append(zhaoLink); return;
  }
  try {
    const zhaoItem = await zhaoUI.zhaoRequest('/api/events/' + encodeURIComponent(zhaoDetailId));
    document.title = zhaoItem.zhaoTitle + ' · 大麦';
    const zhaoHero = zhaoUI.zhaoNode('section', 'zhao-detail-hero');
    const zhaoCopy = zhaoUI.zhaoNode('div');
    zhaoCopy.append(zhaoUI.zhaoNode('span', 'zhao-detail-tag', zhaoItem.zhaoTag), zhaoUI.zhaoNode('h2', '', zhaoItem.zhaoTitle), zhaoUI.zhaoNode('strong', 'zhao-catalog-price', zhaoUI.zhaoPriceLabel(zhaoItem)));
    zhaoHero.append(zhaoUI.zhaoImage(zhaoItem, 'zhao-detail-poster'), zhaoCopy);
    const zhaoInfo = zhaoUI.zhaoNode('section', 'zhao-surface');
    zhaoInfo.append(zhaoUI.zhaoNode('h2', '', '场次与场馆'));
    const zhaoList = zhaoUI.zhaoNode('dl', 'zhao-info-list');
    for (const [zhaoLabel, zhaoValue] of [['时间', zhaoItem.zhaoSchedule || zhaoItem.zhaoDate || '档期尚未确定，以官方公告为准'], ['城市', zhaoItem.zhaoCity || '以官方公告为准'], ['场馆', zhaoItem.zhaoVenue || '影院排片以官方为准']]) zhaoList.append(zhaoUI.zhaoNode('dt', '', zhaoLabel), zhaoUI.zhaoNode('dd', '', zhaoValue));
    zhaoInfo.append(zhaoList);
    if (zhaoItem.zhaoVenueId) {
      const zhaoVenueLink = zhaoUI.zhaoNode('a', 'zhao-secondary-button', '查看场馆及交通 ›'); zhaoVenueLink.href = 'venues.html?id=' + encodeURIComponent(zhaoItem.zhaoVenueId); zhaoInfo.append(zhaoVenueLink);
    }
    const zhaoIntro = zhaoUI.zhaoNode('section', 'zhao-surface');
    zhaoIntro.id = 'zhao-detail-introduction';
    zhaoIntro.append(zhaoUI.zhaoNode('h2', '', zhaoItem.zhaoKind === 'movie' ? '影片介绍' : '演出介绍'));
    for (const zhaoParagraph of zhaoItem.zhaoDescription.split(/\n\s*\n/).filter((zhaoText) => zhaoText.trim())) zhaoIntro.append(zhaoUI.zhaoNode('p', '', zhaoParagraph));
    const zhaoNotice = zhaoUI.zhaoNode('section', 'zhao-surface');
    zhaoNotice.append(zhaoUI.zhaoNode('h2', '', '观演须知'));
    const zhaoNotices = zhaoUI.zhaoNode('ul', 'zhao-notices');
    for (const zhaoText of ['本页面为课程设计，图片与资料仅用于教学展示；价格、日期、可售状态均不代表真实票务信息。', '本项目不提供支付、真实选座或订单服务；请勿在演示中提交身份证、银行卡等敏感资料。', '正式购票前请通过官方渠道核对实名要求、退改政策、入场时间和交通安排。']) zhaoNotices.append(zhaoUI.zhaoNode('li', '', zhaoText));
    zhaoNotice.append(zhaoNotices);
    const zhaoActions = zhaoUI.zhaoNode('div', 'zhao-detail-actions');
    const zhaoFavorite = zhaoUI.zhaoButton('♡ 想看', () => zhaoDetailFavorite(zhaoFavorite));
    zhaoFavorite.id = 'zhao-detail-favorite'; zhaoFavorite.setAttribute('aria-pressed', 'false');
    zhaoFavorite.disabled = Boolean(zhaoUI.zhaoSession());
    zhaoActions.append(zhaoFavorite, zhaoUI.zhaoButton(zhaoItem.zhaoPresale ? '了解预售（演示）' : '选票体验（演示）', () => {
      const zhaoBody = zhaoUI.zhaoNode('div');
      zhaoBody.append(zhaoUI.zhaoNode('p', '', '这是课程演示，不创建订单、不锁定座位、不产生扣款。正式票价及售票时间请以官方平台为准。'), zhaoUI.zhaoButton('我知道了', () => zhaoUI.zhaoSelect('#zhao-common-dialog').close(), 'zhao-primary-button'));
      zhaoUI.zhaoDialog('选票说明', zhaoBody);
    }, 'zhao-primary-button'));
    zhaoContent.append(zhaoHero, zhaoInfo, zhaoIntro, zhaoNotice, zhaoActions);
    if (typeof zhaoCommerceDetail === 'function') await zhaoCommerceDetail(zhaoItem, zhaoContent, zhaoNotices, zhaoActions, zhaoFavorite);
    zhaoStatus.hidden = true;
    if (zhaoUI.zhaoSession()) {
      try {
        zhaoDetailState.zhaoUser = await zhaoUI.zhaoRequest('/api/me');
        const zhaoFavorites = await zhaoUI.zhaoRequest('/api/me/favorites');
        zhaoDetailState.zhaoFavorite = zhaoFavorites.zhaoList.some((zhaoEntry) => zhaoEntry.zhaoId === zhaoDetailId);
        zhaoDetailState.zhaoFavoriteReady = true;
        zhaoFavorite.textContent = zhaoDetailState.zhaoFavorite ? '♥ 已想看' : '♡ 想看';
        zhaoFavorite.setAttribute('aria-pressed', String(zhaoDetailState.zhaoFavorite));
      } catch (zhaoError) { if (zhaoError.zhaoStatus !== 401) zhaoUI.zhaoToast('收藏暂时无法加载，点击想看可重试。'); }
      finally { zhaoFavorite.disabled = false; }
    }
    const zhaoRelated = zhaoUI.zhaoNode('section', 'zhao-surface');
    zhaoRelated.append(zhaoUI.zhaoNode('h2', '', '更多热爱'));
    const zhaoRelatedGrid = zhaoUI.zhaoNode('div', 'zhao-catalog-grid');
    zhaoRelated.append(zhaoRelatedGrid); zhaoContent.append(zhaoRelated);
    try {
      const zhaoParams = new URLSearchParams({ kind: zhaoItem.zhaoKind, category: zhaoItem.zhaoCategory, size: '5' });
      let zhaoData = await zhaoUI.zhaoRequest('/api/events?' + zhaoParams);
      let zhaoItems = zhaoData.zhaoList.filter((zhaoEntry) => zhaoEntry.zhaoId !== zhaoDetailId);
      if (!zhaoItems.length) {
        zhaoData = await zhaoUI.zhaoRequest('/api/events?kind=' + zhaoItem.zhaoKind + '&size=5');
        zhaoItems = zhaoData.zhaoList.filter((zhaoEntry) => zhaoEntry.zhaoId !== zhaoDetailId);
      }
      zhaoRelatedGrid.append(...zhaoItems.slice(0, 4).map((zhaoEntry) => zhaoUI.zhaoCard(zhaoEntry)));
      if (!zhaoItems.length) zhaoRelatedGrid.textContent = '暂无其他推荐，可通过列表探索更多分类。';
    } catch { zhaoRelatedGrid.textContent = '相关推荐暂不可用，可通过列表继续浏览。'; }
  } catch (zhaoError) {
    if (zhaoError.zhaoStatus === 404) {
      zhaoStatus.textContent = '该内容不存在或已下架，请返回列表选择其他演出。';
      const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-primary-button', '浏览全部演出'); zhaoLink.href = 'list.html'; zhaoStatus.append(zhaoLink);
    } else zhaoUI.zhaoError(zhaoStatus, zhaoError, zhaoDetailLoad);
  }
}

zhaoDetailLoad();
