// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

async function zhaoLoadPage(zhaoRender) {
  try {
    await zhaoUI.zhaoReady();
    await zhaoRender();
    if (/^#zhao-[A-Za-z0-9_-]+$/u.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  } catch (zhaoError) {
    const zhaoMain = document.querySelector('main');
    zhaoMain.replaceChildren(zhaoUI.zhaoNode('section', 'zhao-surface'));
    zhaoMain.firstElementChild.setAttribute('role', 'alert');
    zhaoUI.zhaoError(zhaoMain.firstElementChild, new Error('服务暂不可用：' + zhaoError.message), () => zhaoLoadPage(zhaoRender));
  }
}

function zhaoPlatformLink(zhaoText, zhaoHref) {
  const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-secondary-button', zhaoText); zhaoLink.href = zhaoHref; return zhaoLink;
}

function zhaoPlatformPanel(zhaoTitle, zhaoDescription = '') {
  const zhaoMain = document.querySelector('main');
  document.body.dataset.zhaoPlatform = 'java';
  zhaoMain.replaceChildren(); zhaoMain.classList.add('zhao-web-main', 'zhao-refined-main');
  document.querySelector('.zhao-app > header')?.setAttribute('hidden', '');
  document.querySelectorAll('.zhao-location-bar, .zhao-profile-record').forEach((zhaoNode) => { zhaoNode.hidden = true; });
  const zhaoApp = document.querySelector('.zhao-app');
  if (!zhaoApp.querySelector('.zhao-footer')) {
    const zhaoFooter = zhaoUI.zhaoNode('footer', 'zhao-footer');
    zhaoFooter.append(zhaoUI.zhaoNode('span', 'zhao-footer-brand', '大麦 · 让热爱发生'), zhaoUI.zhaoNode('p', '', '独立观演服务项目 · 不提供官方出票或支付'), zhaoPlatformLink('项目说明与观演指南', 'about.html')); zhaoMain.after(zhaoFooter);
  }
  const zhaoSection = zhaoUI.zhaoNode('header', 'zhao-page-intro');
  zhaoSection.append(zhaoUI.zhaoNode('span', 'zhao-eyebrow', 'DAMAI · LIVE YOUR PASSION'), zhaoUI.zhaoNode('h1', '', zhaoTitle));
  if (zhaoDescription) zhaoSection.append(zhaoUI.zhaoNode('p', 'zhao-muted', zhaoDescription));
  zhaoMain.append(zhaoSection);
  return { zhaoMain, zhaoSection };
}

function zhaoPlatformIcon(zhaoName, zhaoProfile = false) {
  const zhaoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const zhaoUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  zhaoUse.setAttribute('href', zhaoName === 'icon-vip' ? 'assests/fonts/zhao-navigation.svg#zhao-vip' : (zhaoProfile ? 'assests/images/zhao-profile-icons.svg#' : '#') + zhaoName);
  zhaoSvg.setAttribute('aria-hidden', 'true'); zhaoSvg.append(zhaoUse); return zhaoSvg;
}

function zhaoPlatformHeading(zhaoTitle, zhaoText, zhaoHref) {
  const zhaoHeading = zhaoUI.zhaoNode('div', 'zhao-panel-heading');
  zhaoHeading.append(zhaoUI.zhaoNode('h2', '', zhaoTitle));
  if (zhaoHref) { const zhaoLink = zhaoPlatformLink(zhaoText, zhaoHref); zhaoHeading.append(zhaoLink); }
  return zhaoHeading;
}

function zhaoPlatformEmpty(zhaoTitle, zhaoText, zhaoHref = 'list.html') {
  const zhaoEmpty = zhaoUI.zhaoNode('div', 'zhao-refined-empty');
  zhaoEmpty.append(zhaoPlatformIcon('icon-yanchanghui'), zhaoUI.zhaoNode('h3', '', zhaoTitle), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoText), zhaoPlatformLink('去发现好现场', zhaoHref));
  return zhaoEmpty;
}

async function zhaoPlatformProfile() {
  const { zhaoMain, zhaoSection } = zhaoPlatformPanel('我的大麦', '热爱有迹可循，下一场现场见。');
  const zhaoFooter = document.querySelector('.zhao-footer p'); if (zhaoFooter) zhaoFooter.textContent = '本系统独立账号 · 非大麦官方账号 · 不提供官方出票或支付';
  const zhaoHero = zhaoUI.zhaoNode('section', 'zhao-account-hero');
  const zhaoAvatar = zhaoUI.zhaoNode('img', 'zhao-account-avatar'); zhaoAvatar.src = 'assests/images/zhao-profile-avatar.svg'; zhaoAvatar.alt = '企鹅插画头像'; zhaoAvatar.width = 72; zhaoAvatar.height = 72;
  const zhaoIdentity = zhaoUI.zhaoNode('div', 'zhao-account-identity'); zhaoHero.append(zhaoAvatar, zhaoIdentity); zhaoMain.append(zhaoHero);
  const zhaoServices = zhaoUI.zhaoNode('section', 'zhao-surface zhao-profile-services');
  const zhaoServiceGrid = zhaoUI.zhaoNode('div', 'zhao-profile-service-grid');
  for (const [zhaoTitle, zhaoIcon, zhaoHref] of [['我的预约', 'zhao-person', 'orders.html'], ['想看收藏', 'zhao-shop', '#zhao-my-favorites'], ['在线客服', 'zhao-headset', 'assistant.html'], ['观演指南', 'zhao-group', 'about.html']]) {
    const zhaoLink = zhaoPlatformLink(zhaoTitle, zhaoHref); zhaoLink.prepend(zhaoPlatformIcon(zhaoIcon, true)); zhaoServiceGrid.append(zhaoLink);
  }
  zhaoServices.append(zhaoServiceGrid);
  const zhaoFavoritesPanel = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoFavoritesPanel.id = 'zhao-my-favorites';
  zhaoFavoritesPanel.append(zhaoPlatformHeading('我的想看', '发现更多 ›', 'list.html'));
  if (!zhaoUI.zhaoSession()) {
    zhaoIdentity.append(zhaoUI.zhaoNode('h2', '', '你好，观演人'), zhaoUI.zhaoNode('p', '', '登录后，收藏与预约随时可查'), zhaoPlatformLink('登录 / 注册', 'login.html?return=profile.html'));
    zhaoFavoritesPanel.append(zhaoPlatformEmpty('把喜欢的演出留下来', '登录后点击详情页的“想看”，在这里找到你的热爱。', 'login.html?return=profile.html'));
    zhaoMain.append(zhaoServices, zhaoFavoritesPanel); await zhaoPlatformRecommend(zhaoMain, '为下一次出发做准备'); return;
  }
  try {
    const [zhaoUser, zhaoFavorites, zhaoOrders] = await Promise.all([zhaoUI.zhaoRequest('/api/me'), zhaoUI.zhaoRequest('/api/me/favorites'), zhaoUI.zhaoRequest('/api/orders?size=1')]);
    zhaoIdentity.append(zhaoUI.zhaoNode('span', 'zhao-account-badge', zhaoUser.zhaoRole === 'admin' ? '项目管理员' : zhaoUser.zhaoUsername.startsWith('zhao_acceptance_') ? '功能验收账号' : '观演人'), zhaoUI.zhaoNode('h2', '', zhaoUser.zhaoDisplayName), zhaoUI.zhaoNode('p', '', '账号：' + zhaoUser.zhaoUsername));
    const zhaoStats = zhaoUI.zhaoNode('div', 'zhao-account-stats');
    for (const [zhaoCount, zhaoLabel, zhaoHref] of [[zhaoOrders.zhaoTotal, '我的预约', 'orders.html'], [zhaoFavorites.zhaoTotal, '想看收藏', '#zhao-my-favorites']]) {
      const zhaoLink = zhaoPlatformLink('', zhaoHref); zhaoLink.append(zhaoUI.zhaoNode('strong', '', String(zhaoCount)), zhaoUI.zhaoNode('span', '', zhaoLabel)); zhaoStats.append(zhaoLink);
    }
    zhaoHero.append(zhaoStats);
    const zhaoVip = zhaoPlatformLink('', 'vip.html'); zhaoVip.className = 'zhao-account-vip';
    zhaoVip.append(zhaoUI.zhaoNode('strong', '', '大麦 VIP'), zhaoUI.zhaoNode('span', '', '收藏 · 预约 · 专属观演助手'), zhaoUI.zhaoNode('b', '', '服务中心 ›'));
    zhaoMain.append(zhaoVip, zhaoServices);
    const zhaoSettings = zhaoUI.zhaoNode('section', 'zhao-surface zhao-account-settings');
    zhaoSettings.append(zhaoPlatformHeading('账号与安全'), zhaoUI.zhaoNode('p', 'zhao-muted', '联系邮箱：' + (zhaoUser.zhaoEmail || '尚未设置') + '（未验证）'), zhaoUI.zhaoNode('p', 'zhao-muted', '注册时间：' + (zhaoUser.zhaoCreatedAt || '').replace('T', ' ')));
    const zhaoActions = zhaoUI.zhaoNode('div', 'zhao-action-row');
    zhaoActions.append(zhaoUI.zhaoButton('编辑资料', () => zhaoAccountEdit(zhaoUser, 'profile')), zhaoUI.zhaoButton('修改密码', () => zhaoAccountEdit(zhaoUser, 'password')));
    if (zhaoUser.zhaoRole === 'admin') zhaoActions.append(zhaoPlatformLink('管理工作台', 'admin/index.html'));
    const zhaoLogout = zhaoUI.zhaoButton('退出登录', async () => {
      zhaoLogout.disabled = true;
      try { await zhaoUI.zhaoRequest('/api/auth/logout', { method: 'POST' }); zhaoUI.zhaoClearSession(); location.reload(); }
      catch (zhaoError) { zhaoLogout.disabled = false; zhaoSettings.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); }
    });
    zhaoActions.append(zhaoLogout); zhaoSettings.append(zhaoActions);
    const zhaoGrid = zhaoUI.zhaoNode('div', 'zhao-catalog-grid'); zhaoGrid.append(...zhaoFavorites.zhaoList.map((zhaoItem) => zhaoUI.zhaoCard(zhaoItem)));
    zhaoFavoritesPanel.append(zhaoFavorites.zhaoTotal ? zhaoGrid : zhaoPlatformEmpty('还没有想看的演出', '点亮一颗想看，给下次出发一个理由。'));
    zhaoMain.append(zhaoSettings, zhaoFavoritesPanel);
    await zhaoPlatformRecommend(zhaoMain, '专属观演灵感');
  } catch (zhaoError) { if (zhaoError.zhaoStatus !== 401) zhaoUI.zhaoError(zhaoIdentity, zhaoError, () => zhaoLoadPage(zhaoPlatformProfile)); }
}

async function zhaoPlatformLive() {
  const { zhaoMain } = zhaoPlatformPanel('大麦现场', '听见舞台，记录每一个值得回味的瞬间。');
  const zhaoDiscover = zhaoUI.zhaoNode('section', 'zhao-live-entry-grid');
  for (const [zhaoTitle, zhaoText, zhaoHref, zhaoIcon] of [['下一场心动', '发现演出，奔赴热爱', 'list.html', 'icon-yanchanghui'], ['观演小助手', '出行与观演，一起规划', 'assistant.html', 'icon-faxian']]) {
    const zhaoLink = zhaoPlatformLink('', zhaoHref); zhaoLink.className = 'zhao-live-entry'; zhaoLink.append(zhaoPlatformIcon(zhaoIcon), zhaoUI.zhaoNode('h2', '', zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoText), zhaoUI.zhaoNode('span', '', '去看看 ›')); zhaoDiscover.append(zhaoLink);
  }
  zhaoMain.append(zhaoDiscover);
  const zhaoVideoPanel = zhaoUI.zhaoNode('div'), zhaoReviewPanel = zhaoUI.zhaoNode('section', 'zhao-surface');
  zhaoReviewPanel.append(zhaoPlatformHeading('观演评价', '我的订单 ›', 'orders.html'), zhaoUI.zhaoNode('p', 'zhao-muted', '来自本人已完成的本系统预约。带“功能验收”标识的记录只评价系统流程，并非真实观演口碑；不展示虚构点赞与热度。'));
  zhaoPlatformTabs(zhaoMain, [['现场影像', zhaoVideoPanel], ['观演评价', zhaoReviewPanel]], 'zhao-live-view');
  await zhaoShowcaseVideos(zhaoVideoPanel);
  await zhaoPlatformRecommend(zhaoVideoPanel, '下一场，去现场');
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/reviews?size=20');
    if (!zhaoData.zhaoTotal) zhaoReviewPanel.append(zhaoPlatformEmpty('还没有观演评价', '完成本系统预约后，可到“我的订单”分享真实体验。'));
    for (const zhaoReview of zhaoData.zhaoList) {
      const zhaoArticle = zhaoUI.zhaoNode('article', 'zhao-review-card'); zhaoArticle.append(zhaoUI.zhaoNode('h3', '', zhaoReview.zhaoTitle), zhaoUI.zhaoNode('p', 'zhao-review-rating', '★'.repeat(zhaoReview.zhaoRating) + ' · ' + zhaoReview.zhaoAuthor), zhaoUI.zhaoNode('p', '', zhaoReview.zhaoContent), zhaoPlatformLink('查看内容', 'detail.html?id=' + encodeURIComponent(zhaoReview.zhaoEventId))); zhaoReviewPanel.append(zhaoArticle);
    }
  } catch (zhaoError) { zhaoReviewPanel.append(zhaoUI.zhaoNode('p', '', zhaoError.message), zhaoUI.zhaoButton('重新加载', () => zhaoLoadPage(zhaoPlatformLive))); }
}

async function zhaoPlatformVip() {
  const { zhaoMain } = zhaoPlatformPanel('会员中心', '为每一份热爱，留一个专属的位置。');
  const zhaoCard = zhaoUI.zhaoNode('section', 'zhao-member-card');
  zhaoCard.append(zhaoUI.zhaoNode('span', 'zhao-eyebrow', 'DAMAI VIP · 观演服务'), zhaoUI.zhaoNode('h2', '', '让热爱，更近一点'), zhaoUI.zhaoNode('p', '', '收藏喜欢的演出，管理预约，遇见下一场心动。'), zhaoPlatformLink('进入我的账号 ›', 'profile.html'), zhaoPlatformIcon('icon-vip'));
  zhaoMain.append(zhaoCard);
  const zhaoServices = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoServices.append(zhaoPlatformHeading('你的观演服务'));
  const zhaoGrid = zhaoUI.zhaoNode('div', 'zhao-member-services');
  for (const [zhaoTitle, zhaoText, zhaoIcon, zhaoHref] of [['想看收藏', '喜欢的演出不走散', 'icon-yanchanghui', 'profile.html#zhao-my-favorites'], ['预约管理', '查看本系统预约状态', 'icon--dianyingyuan-', 'orders.html'], ['AI 观演助手', '把观演疑问交给我', 'icon-faxian', 'assistant.html'], ['账号安全', '资料与密码自己掌握', 'icon-wode', 'profile.html']]) {
    const zhaoLink = zhaoPlatformLink('', zhaoHref); zhaoLink.append(zhaoPlatformIcon(zhaoIcon), zhaoUI.zhaoNode('h3', '', zhaoTitle), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoText)); zhaoGrid.append(zhaoLink);
  }
  zhaoServices.append(zhaoGrid); zhaoMain.append(zhaoServices);
  const zhaoNotice = zhaoUI.zhaoNode('aside', 'zhao-member-notice'); zhaoNotice.append(zhaoUI.zhaoNode('strong', '', '服务说明'), zhaoUI.zhaoNode('p', '', '当前提供账号与观演工具服务，尚未发行付费会员、积分、卡券或优先购权益，不提供充值。')); zhaoMain.append(zhaoNotice);
  await zhaoPlatformRecommend(zhaoMain, '发现你的下一场');
}

function zhaoPlatformVenueCard(zhaoVenue) {
  const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-venue-result');
  const zhaoHeading = zhaoUI.zhaoNode('div', 'zhao-panel-heading'); zhaoHeading.append(zhaoUI.zhaoNode('h2', '', zhaoVenue.zhaoName), zhaoUI.zhaoNode('span', 'zhao-venue-city-badge', zhaoVenue.zhaoCity));
  zhaoCard.append(zhaoHeading, zhaoUI.zhaoNode('p', 'zhao-muted', zhaoVenue.zhaoAddress || '详细地址待核实，出行前请查看官方说明。'), zhaoPlatformLink('查看这里的演出 ›', 'list.html?venue=' + encodeURIComponent(zhaoVenue.zhaoId)));
  const zhaoSource = zhaoUI.zhaoNode('details', 'zhao-source-details'); zhaoSource.append(zhaoUI.zhaoNode('summary', '', '场馆资料与来源'), zhaoUI.zhaoNode('p', '', zhaoVenue.zhaoDescription), zhaoUI.zhaoNode('p', 'zhao-muted', '资料来源：' + (zhaoVenue.zhaoSourceUrl || '待补充'))); zhaoCard.append(zhaoSource);
  return zhaoCard;
}

async function zhaoPlatformVenues() {
  const { zhaoMain } = zhaoPlatformPanel('影院 · 场馆', '一座城，一处舞台，一次相遇。');
  const zhaoHero = zhaoUI.zhaoNode('section', 'zhao-venue-hero');
  zhaoHero.append(zhaoPlatformIcon('icon-jingdian'), zhaoUI.zhaoNode('span', 'zhao-eyebrow', 'MEET YOUR NEXT STAGE'), zhaoUI.zhaoNode('h2', '', '好现场，从这里出发'), zhaoUI.zhaoNode('p', '', '按城市与类型寻找场馆，查看关联演出。')); zhaoMain.append(zhaoHero);
  const zhaoVenueId = new URLSearchParams(location.search).get('id');
  if (zhaoVenueId) {
    const zhaoFocus = zhaoUI.zhaoNode('section', 'zhao-surface zhao-venue-focus'); zhaoFocus.setAttribute('aria-label', '所选场馆'); zhaoMain.append(zhaoFocus);
    zhaoFocus.append(zhaoUI.zhaoNode('p', 'zhao-muted', '正在加载所选场馆…'));
    try {
      if (!/^[A-Za-z0-9_-]{1,60}$/u.test(zhaoVenueId)) throw new Error('场馆编号无效，请返回场馆列表。');
      const zhaoVenue = await zhaoUI.zhaoRequest('/api/venues/' + encodeURIComponent(zhaoVenueId));
      zhaoFocus.replaceChildren(zhaoPlatformHeading('你选择的场馆', '全部场馆 ›', 'venues.html'), zhaoPlatformVenueCard(zhaoVenue));
    } catch (zhaoError) {
      zhaoFocus.replaceChildren(zhaoUI.zhaoNode('p', '', zhaoError.zhaoStatus === 404 ? '该场馆不存在或已下架。' : zhaoError.message), zhaoPlatformLink('返回场馆列表', 'venues.html'));
    }
  }
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface zhao-venue-browser'); zhaoMain.append(zhaoSection);
  const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-venue-search'); zhaoForm.setAttribute('role', 'search');
  const zhaoLabel = zhaoUI.zhaoNode('label', '', '搜索场馆'); zhaoLabel.htmlFor = 'zhao-web-venue-search';
  const zhaoInput = zhaoUI.zhaoNode('input'); zhaoInput.id = zhaoLabel.htmlFor; zhaoInput.maxLength = 60; zhaoInput.type = 'search'; zhaoInput.placeholder = '搜影院、剧院或场馆名称';
  const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '搜索'); zhaoSubmit.type = 'submit';
  const zhaoCityLabel = zhaoUI.zhaoNode('label', '', '城市'), zhaoCity = zhaoUI.zhaoNode('select'); zhaoCity.id = 'zhao-venue-city'; zhaoCityLabel.htmlFor = zhaoCity.id;
  const zhaoTypeLabel = zhaoUI.zhaoNode('label', '', '类型'), zhaoType = zhaoUI.zhaoNode('select'); zhaoType.id = 'zhao-venue-type'; zhaoTypeLabel.htmlFor = zhaoType.id;
  for (const [zhaoName, zhaoValue] of [['全部类型', ''], ['场馆', 'venue'], ['影院', 'cinema']]) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoName); zhaoOption.value = zhaoValue; zhaoType.append(zhaoOption); }
  const zhaoFilters = zhaoUI.zhaoNode('div', 'zhao-venue-filters'); zhaoFilters.append(zhaoCityLabel, zhaoCity, zhaoTypeLabel, zhaoType);
  zhaoForm.append(zhaoLabel, zhaoInput, zhaoSubmit, zhaoFilters);
  const zhaoResults = zhaoUI.zhaoNode('div'), zhaoStatus = zhaoUI.zhaoNode('p', 'zhao-muted'); zhaoStatus.setAttribute('role', 'status'); zhaoSection.append(zhaoForm, zhaoStatus, zhaoResults);
  const zhaoAllCities = zhaoUI.zhaoNode('option', '', '全部城市'); zhaoAllCities.value = ''; zhaoCity.append(zhaoAllCities);
  try { const zhaoHome = await zhaoUI.zhaoRequest('/api/home'); for (const zhaoName of zhaoHome.zhaoCities) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoName); zhaoOption.value = zhaoName; zhaoCity.append(zhaoOption); } }
  catch { zhaoStatus.textContent = '城市选项暂不可用，仍可按名称搜索。'; }
  let zhaoPage = 1;
  let zhaoController;
  const zhaoLoad = async () => {
    zhaoController?.abort(); const zhaoCurrent = new AbortController(); zhaoController = zhaoCurrent;
    zhaoSubmit.disabled = true; zhaoResults.setAttribute('aria-busy', 'true'); zhaoStatus.textContent = '正在寻找场馆…';
    zhaoResults.replaceChildren();
    try {
      const zhaoData = await zhaoUI.zhaoRequest('/api/venues?' + new URLSearchParams({ kw: zhaoInput.value.trim(), city: zhaoCity.value, type: zhaoType.value, page: String(zhaoPage), size: '6' }), { signal: zhaoCurrent.signal });
      if (zhaoController !== zhaoCurrent) return;
      zhaoStatus.textContent = '共 ' + zhaoData.zhaoTotal + ' 个场馆 · 第 ' + zhaoPage + ' 页'; zhaoResults.replaceChildren();
      if (!zhaoData.zhaoTotal) zhaoResults.append(zhaoPlatformEmpty('暂未找到相关场馆', '试试其他名称、城市或类型；影院数据尚未录入时不编造商家。'));
      for (const zhaoVenue of zhaoData.zhaoList) {
        zhaoResults.append(zhaoPlatformVenueCard(zhaoVenue));
      }
      const zhaoPrev = zhaoUI.zhaoButton('上一页', () => { zhaoPage -= 1; zhaoLoad(); }); zhaoPrev.disabled = zhaoPage === 1;
      const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoPage += 1; zhaoLoad(); }); zhaoNext.disabled = zhaoPage * 6 >= zhaoData.zhaoTotal;
      if (zhaoData.zhaoTotal > 6) { const zhaoPages = zhaoUI.zhaoNode('nav', 'zhao-pagination'); zhaoPages.setAttribute('aria-label', '场馆分页'); zhaoPages.append(zhaoPrev, zhaoNext); zhaoResults.append(zhaoPages); }
    } catch (zhaoError) { if (zhaoError.name !== 'AbortError') { zhaoStatus.textContent = zhaoError.message; zhaoResults.replaceChildren(zhaoUI.zhaoButton('重新加载', zhaoLoad)); } }
    finally { if (zhaoController === zhaoCurrent) { zhaoSubmit.disabled = false; zhaoResults.setAttribute('aria-busy', 'false'); } }
  };
  zhaoForm.addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoPage = 1; zhaoLoad(); });
  zhaoFilters.addEventListener('change', () => { zhaoPage = 1; zhaoLoad(); }); await zhaoLoad();
}

function zhaoPlatformTabs(zhaoParent, zhaoItems, zhaoPrefix) {
  const zhaoTabs = zhaoUI.zhaoNode('div', 'zhao-refined-tabs'); zhaoTabs.setAttribute('role', 'tablist'); zhaoTabs.setAttribute('aria-label', '现场内容');
  const zhaoSelectTab = (zhaoIndex) => zhaoItems.forEach(([, zhaoPanel], zhaoPosition) => {
    const zhaoSelected = zhaoPosition === zhaoIndex, zhaoTab = zhaoTabs.children[zhaoPosition];
    zhaoPanel.hidden = !zhaoSelected; zhaoTab.setAttribute('aria-selected', String(zhaoSelected)); zhaoTab.tabIndex = zhaoSelected ? 0 : -1;
    if (!zhaoSelected) zhaoPanel.querySelectorAll('video').forEach((zhaoVideo) => zhaoVideo.pause());
  });
  zhaoItems.forEach(([zhaoTitle, zhaoPanel], zhaoIndex) => {
    const zhaoTab = zhaoUI.zhaoButton(zhaoTitle, () => zhaoSelectTab(zhaoIndex)); zhaoTab.id = zhaoPrefix + '-tab-' + zhaoIndex; zhaoTab.setAttribute('role', 'tab');
    zhaoPanel.id = zhaoPrefix + '-panel-' + zhaoIndex; zhaoPanel.setAttribute('role', 'tabpanel'); zhaoPanel.setAttribute('aria-labelledby', zhaoTab.id); zhaoTab.setAttribute('aria-controls', zhaoPanel.id);
    zhaoTab.addEventListener('keydown', (zhaoEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(zhaoEvent.key)) return;
      zhaoEvent.preventDefault(); const zhaoNext = zhaoEvent.key === 'Home' ? 0 : zhaoEvent.key === 'End' ? zhaoItems.length - 1 : (zhaoIndex + (zhaoEvent.key === 'ArrowRight' ? 1 : -1) + zhaoItems.length) % zhaoItems.length;
      zhaoSelectTab(zhaoNext); zhaoTabs.children[zhaoNext].focus();
    }); zhaoTabs.append(zhaoTab);
  });
  zhaoParent.append(zhaoTabs, ...zhaoItems.map(([, zhaoPanel]) => zhaoPanel)); zhaoSelectTab(0);
}

async function zhaoPlatformRecommend(zhaoParent, zhaoTitle) {
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface zhao-platform-recommend');
  zhaoSection.append(zhaoPlatformHeading(zhaoTitle, '全部 ›', 'list.html')); zhaoParent.append(zhaoSection);
  const zhaoStatus = zhaoUI.zhaoNode('p', 'zhao-muted', '正在整理演出灵感…'); zhaoStatus.setAttribute('role', 'status'); zhaoSection.append(zhaoStatus);
  const zhaoLoad = async () => {
    zhaoStatus.textContent = '正在整理演出灵感…';
    try {
      const zhaoData = await zhaoUI.zhaoRequest('/api/events?size=4');
      const zhaoGrid = zhaoUI.zhaoNode('div', 'zhao-catalog-grid'); zhaoGrid.append(...zhaoData.zhaoList.map((zhaoItem) => zhaoUI.zhaoCard(zhaoItem)));
      zhaoStatus.replaceWith(zhaoData.zhaoTotal ? zhaoGrid : zhaoPlatformEmpty('演出资料正在整理', '稍后回来，发现新的现场。'));
    } catch (zhaoError) { zhaoStatus.replaceChildren(zhaoUI.zhaoNode('span', '', zhaoError.message), zhaoUI.zhaoButton('重新加载', zhaoLoad)); }
  };
  await zhaoLoad();
}
