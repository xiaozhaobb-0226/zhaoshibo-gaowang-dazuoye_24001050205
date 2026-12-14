// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

const zhaoSelect = (zhaoSelector) => document.querySelector(zhaoSelector);
const zhaoState = { zhaoData: null, zhaoCategory: '', zhaoKeyword: '', zhaoCity: '大连', zhaoCityFilter: false, zhaoFavorites: [], zhaoActiveItem: null };
let zhaoToastTimer;

function zhaoReadStorage(zhaoKey, zhaoFallback) {
  try { return JSON.parse(localStorage.getItem(zhaoKey)) ?? zhaoFallback; }
  catch { return zhaoFallback; }
}

function zhaoWriteStorage(zhaoKey, zhaoValue) {
  try { localStorage.setItem(zhaoKey, JSON.stringify(zhaoValue)); }
  catch { zhaoToast('浏览器未允许本地存储，本次操作仅在当前页面生效'); }
}

function zhaoElement(zhaoTag, zhaoClass = '', zhaoText = '') {
  const zhaoNode = document.createElement(zhaoTag);
  if (zhaoClass) zhaoNode.className = zhaoClass;
  if (zhaoText) zhaoNode.textContent = zhaoText;
  return zhaoNode;
}

function zhaoButton(zhaoClass, zhaoText, zhaoHandler) {
  const zhaoNode = zhaoElement('button', zhaoClass, zhaoText);
  zhaoNode.type = 'button';
  zhaoNode.addEventListener('click', zhaoHandler);
  return zhaoNode;
}

function zhaoImage(zhaoItem, zhaoClass = '') {
  const zhaoNode = zhaoElement('img', zhaoClass);
  zhaoNode.src = `assests/images/${zhaoItem.zhaoImage}`;
  zhaoNode.alt = `${zhaoItem.zhaoTitle}海报`;
  zhaoNode.loading = 'lazy';
  zhaoNode.decoding = 'async';
  zhaoNode.width = 180;
  zhaoNode.height = 240;
  return zhaoNode;
}

function zhaoToast(zhaoMessage) {
  const zhaoNode = zhaoSelect('#zhao-toast');
  clearTimeout(zhaoToastTimer);
  zhaoNode.textContent = zhaoMessage;
  zhaoNode.hidden = false;
  zhaoToastTimer = setTimeout(() => { zhaoNode.hidden = true; }, 3000);
}

function zhaoGetItems() {
  return zhaoState.zhaoData ? [...zhaoState.zhaoData.zhaoEvents, ...zhaoState.zhaoData.zhaoMovies] : [];
}

function zhaoOpenDialog(zhaoTitle, zhaoContent) {
  zhaoSelect('#zhao-dialog-title').textContent = zhaoTitle;
  zhaoSelect('#zhao-dialog-body').replaceChildren(zhaoContent);
  const zhaoDialog = zhaoSelect('#zhao-dialog');
  if (!zhaoDialog.open) zhaoDialog.showModal();
  zhaoDialog.scrollTop = 0;
}

function zhaoSetDetailUrl(zhaoId) {
  const zhaoUrl = new URL(window.location.href);
  if (zhaoId) zhaoUrl.searchParams.set('id', zhaoId);
  else zhaoUrl.searchParams.delete('id');
  history.replaceState(null, '', zhaoUrl);
}

function zhaoShowDetails(zhaoId) {
  const zhaoItem = zhaoGetItems().find((zhaoEntry) => zhaoEntry.zhaoId === zhaoId);
  if (!zhaoItem) { zhaoToast('该内容暂未加载，请稍后重试'); return; }
  zhaoState.zhaoActiveItem = zhaoItem;
  const zhaoContent = zhaoElement('div');
  const zhaoSummary = zhaoElement('div', 'zhao-dialog-detail');
  zhaoSummary.append(zhaoImage(zhaoItem, 'zhao-dialog-poster'));
  const zhaoInfo = zhaoElement('div');
  zhaoInfo.append(zhaoElement('h3', '', zhaoItem.zhaoTitle));
  zhaoInfo.append(zhaoElement('div', 'zhao-detail-meta', zhaoItem.zhaoTag));
  if (zhaoItem.zhaoCity) zhaoInfo.append(zhaoElement('div', 'zhao-detail-meta', `${zhaoItem.zhaoCity} · ${zhaoItem.zhaoVenue}`));
  if (zhaoItem.zhaoDate) zhaoInfo.append(zhaoElement('div', 'zhao-detail-meta', zhaoItem.zhaoDate));
  zhaoInfo.append(zhaoElement('div', 'zhao-dialog-price', zhaoItem.zhaoPrice ? `¥${zhaoItem.zhaoPrice} 起` : '19.9元起观影优惠'));
  zhaoSummary.append(zhaoInfo);
  zhaoContent.append(zhaoSummary, zhaoElement('p', '', zhaoItem.zhaoDescription));
  const zhaoFavoriteButton = zhaoButton('zhao-secondary-button', '', () => {
    const zhaoFavoriteIndex = zhaoState.zhaoFavorites.indexOf(zhaoId);
    if (zhaoFavoriteIndex === -1) zhaoState.zhaoFavorites.push(zhaoId);
    else zhaoState.zhaoFavorites.splice(zhaoFavoriteIndex, 1);
    zhaoWriteStorage('zhao-favorites', zhaoState.zhaoFavorites);
    zhaoFavoriteButton.textContent = zhaoState.zhaoFavorites.includes(zhaoId) ? '♥ 已收藏 · 点击取消' : '♡ 收藏这场热爱';
    zhaoToast(zhaoState.zhaoFavorites.includes(zhaoId) ? '已加入我的收藏' : '已取消收藏');
  });
  zhaoFavoriteButton.textContent = zhaoState.zhaoFavorites.includes(zhaoId) ? '♥ 已收藏 · 点击取消' : '♡ 收藏这场热爱';
  zhaoContent.append(zhaoFavoriteButton);
  zhaoContent.append(zhaoButton('zhao-primary-button', zhaoItem.zhaoPresale ? '预售详情（演示）' : '选票体验（演示）', () => {
    zhaoToast('这是课程演示，不提供真实售票，不产生订单或付款');
  }));
  zhaoContent.append(zhaoElement('p', '', '温馨提示：以上为课程演示信息，档期、票价与海报仅供页面展示，请以官方平台为准。'));
  zhaoOpenDialog(zhaoItem.zhaoCategory === 'movie' ? '电影详情' : '演出详情', zhaoContent);
  zhaoSetDetailUrl(zhaoId);
}

function zhaoCreateCard(zhaoItem, zhaoIsMovie = false) {
  const zhaoCard = zhaoElement('article', 'zhao-card');
  const zhaoPoster = zhaoButton('zhao-poster-button', '', () => zhaoShowDetails(zhaoItem.zhaoId));
  zhaoPoster.setAttribute('aria-label', `查看${zhaoItem.zhaoTitle}详情`);
  zhaoPoster.append(zhaoImage(zhaoItem));
  const zhaoTag = zhaoElement('span', 'zhao-card-tag', zhaoItem.zhaoTag);
  if (zhaoIsMovie && zhaoItem.zhaoBadge) zhaoTag.append(zhaoElement('span', 'zhao-movie-badge', zhaoItem.zhaoBadge));
  zhaoPoster.append(zhaoTag);
  if (zhaoItem.zhaoWant) zhaoPoster.append(zhaoElement('span', 'zhao-movie-want', zhaoItem.zhaoWant));
  zhaoCard.append(zhaoPoster, zhaoButton('zhao-card-title', zhaoItem.zhaoTitle, () => zhaoShowDetails(zhaoItem.zhaoId)));
  if (zhaoIsMovie) {
    zhaoCard.append(zhaoButton(`zhao-buy-button${zhaoItem.zhaoPresale ? ' zhao-presale' : ''}`, zhaoItem.zhaoAction, () => zhaoShowDetails(zhaoItem.zhaoId)));
  } else {
    const zhaoPrice = zhaoElement('div', 'zhao-card-price');
    zhaoPrice.append(zhaoElement('span', '', '¥'), zhaoElement('strong', '', String(zhaoItem.zhaoPrice)), zhaoElement('small', '', '起'));
    if (zhaoItem.zhaoBadge) zhaoPrice.append(zhaoElement('em', '', zhaoItem.zhaoBadge));
    zhaoCard.append(zhaoPrice);
  }
  return zhaoCard;
}

function zhaoRenderTrack(zhaoSelector, zhaoItems, zhaoIsMovie) {
  const zhaoTrack = zhaoSelect(zhaoSelector);
  zhaoTrack.replaceChildren(...zhaoItems.map((zhaoItem) => zhaoCreateCard(zhaoItem, zhaoIsMovie)));
  if (!zhaoItems.length) zhaoTrack.append(zhaoElement('div', 'zhao-empty', '暂时没有符合条件的内容，换个分类或关键词试试吧。'));
  zhaoTrack.scrollLeft = 0;
}

function zhaoMatchesSearch(zhaoItem) {
  const zhaoText = [zhaoItem.zhaoTitle, zhaoItem.zhaoTag, zhaoItem.zhaoCity, zhaoItem.zhaoVenue].filter(Boolean).join(' ').toLocaleLowerCase();
  return zhaoText.includes(zhaoState.zhaoKeyword.toLocaleLowerCase());
}

function zhaoRenderHome() {
  if (!zhaoState.zhaoData) return;
  const zhaoEvents = zhaoState.zhaoData.zhaoEvents.filter((zhaoItem) => {
    const zhaoCategoryMatches = !zhaoState.zhaoCategory || zhaoState.zhaoCategory === 'movie' || zhaoItem.zhaoCategory === zhaoState.zhaoCategory;
    return zhaoCategoryMatches && (!zhaoState.zhaoCityFilter || zhaoItem.zhaoCity === zhaoState.zhaoCity) && zhaoMatchesSearch(zhaoItem);
  });
  const zhaoMovies = zhaoState.zhaoData.zhaoMovies.filter(zhaoMatchesSearch);
  zhaoRenderTrack('#zhao-show-track', zhaoEvents, false);
  zhaoRenderTrack('#zhao-movie-track', zhaoMovies, true);
  const zhaoLabels = [];
  if (zhaoState.zhaoCityFilter) zhaoLabels.push(zhaoState.zhaoCity);
  if (zhaoState.zhaoKeyword) zhaoLabels.push(`“${zhaoState.zhaoKeyword}”`);
  if (zhaoState.zhaoCategory && zhaoState.zhaoCategory !== 'movie') {
    const zhaoCategoryButton = zhaoSelect(`[data-zhao-category="${zhaoState.zhaoCategory}"]`);
    zhaoLabels.push(zhaoCategoryButton.lastElementChild.textContent);
  }
  zhaoSelect('#zhao-filter-status').hidden = !zhaoLabels.length;
  zhaoSelect('#zhao-filter-label').textContent = `${zhaoLabels.join(' · ')} · ${zhaoEvents.length}场演出`;
  document.querySelectorAll('[data-zhao-category]').forEach((zhaoButtonNode) => {
    zhaoButtonNode.setAttribute('aria-pressed', String(zhaoButtonNode.dataset.zhaoCategory === zhaoState.zhaoCategory));
  });
}

function zhaoResetFilters() {
  zhaoState.zhaoCategory = '';
  zhaoState.zhaoKeyword = '';
  zhaoState.zhaoCityFilter = false;
  zhaoSelect('#zhao-search-input').value = '';
  zhaoWriteStorage('zhao-city-filter', false);
  zhaoRenderHome();
}

function zhaoShowCityPicker() {
  if (!zhaoState.zhaoData) { zhaoToast('城市列表正在加载'); return; }
  zhaoState.zhaoActiveItem = null;
  zhaoSetDetailUrl(null);
  const zhaoContent = zhaoElement('div');
  zhaoContent.append(zhaoElement('p', '', `当前城市：${zhaoState.zhaoCity}。选择城市后显示当地演出，电影区域保留全国推荐。`));
  const zhaoGrid = zhaoElement('div', 'zhao-city-grid');
  zhaoState.zhaoData.zhaoCities.forEach((zhaoCity) => {
    const zhaoChoice = zhaoButton('zhao-city-choice', zhaoCity, () => {
      zhaoState.zhaoCity = zhaoCity;
      zhaoState.zhaoCityFilter = true;
      zhaoWriteStorage('zhao-city', zhaoCity);
      zhaoWriteStorage('zhao-city-filter', true);
      zhaoSelect('#zhao-city-name').textContent = zhaoCity;
      zhaoSelect('#zhao-dialog').close();
      zhaoRenderHome();
      zhaoToast(`已切换到${zhaoCity}`);
    });
    zhaoChoice.setAttribute('aria-pressed', String(zhaoCity === zhaoState.zhaoCity));
    zhaoGrid.append(zhaoChoice);
  });
  zhaoContent.append(zhaoGrid, zhaoButton('zhao-secondary-button', '查看全国推荐', () => { zhaoResetFilters(); zhaoSelect('#zhao-dialog').close(); }));
  zhaoOpenDialog('选择城市', zhaoContent);
}

function zhaoShowList(zhaoTitle, zhaoItems) {
  const zhaoContent = zhaoElement('div', 'zhao-dialog-list');
  zhaoItems.forEach((zhaoItem) => {
    const zhaoRow = zhaoButton('zhao-list-button', '', () => zhaoShowDetails(zhaoItem.zhaoId));
    const zhaoText = zhaoElement('span', '', zhaoItem.zhaoTitle);
    zhaoText.append(zhaoElement('small', '', zhaoItem.zhaoPrice ? `¥${zhaoItem.zhaoPrice}起 · ${zhaoItem.zhaoCity}` : '查看电影详情'));
    zhaoRow.append(zhaoImage(zhaoItem), zhaoText);
    zhaoContent.append(zhaoRow);
  });
  if (!zhaoItems.length) zhaoContent.append(zhaoElement('p', '', '还没有收藏。打开感兴趣的演出或电影详情，点击收藏即可在这里找到它。'));
  zhaoOpenDialog(zhaoTitle, zhaoContent);
}

function zhaoShowAssistant() {
  const zhaoContent = zhaoElement('div');
  zhaoContent.append(zhaoElement('p', '', '你好呀，今天想奔赴怎样的现场？选择一个偏好，为你筛选首页中的演出。'));
  const zhaoOptions = zhaoElement('div', 'zhao-assistant-options');
  [['演唱会', 'concert'], ['摇滚现场', 'live'], ['看场相声', 'crosstalk'], ['舞剧之夜', 'dance']].forEach((zhaoOption) => {
    zhaoOptions.append(zhaoButton('zhao-assistant-option', zhaoOption[0], () => {
      zhaoResetFilters();
      zhaoState.zhaoCategory = zhaoOption[1];
      zhaoRenderHome();
      zhaoSelect('#zhao-dialog').close();
      zhaoSelect('.zhao-shows').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  });
  zhaoContent.append(zhaoOptions, zhaoElement('p', '', '本地观演指南：提前确认场次和场馆，携带有效证件，适当提前到场。本功能使用本地筛选规则，尚未接入 AI 大模型。'));
  zhaoOpenDialog('观演小助手', zhaoContent);
}

function zhaoHandleAction(zhaoAction) {
  zhaoState.zhaoActiveItem = null;
  zhaoSetDetailUrl(null);
  if (zhaoAction === 'assistant') { zhaoShowAssistant(); return; }
  if (zhaoAction === 'all-shows' || zhaoAction === 'all-movies') {
    if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
    zhaoShowList(zhaoAction === 'all-shows' ? '全部演出' : '全部电影', zhaoAction === 'all-shows' ? zhaoState.zhaoData.zhaoEvents : zhaoState.zhaoData.zhaoMovies);
    return;
  }
  const zhaoMessages = {
    scan: ['扫一扫', '当前为本地课程演示，暂未接入摄像头扫码。你可以通过搜索框查找演出、艺人或场馆。'],
    about: ['关于这个项目', '赵士渤 · 24001050205 ·《高级网页设计I》课程项目。当前实现范围为大麦移动端首页，使用原生 HTML、CSS、JavaScript，本地 SVG 图标和 JSON 接口驱动内容。非官方售票平台。'],
    help: ['观演指南', '① 确认场次、日期与场馆。② 仔细阅读实名制与入场要求。③ 携带有效证件，提前规划交通。④ 理性购票，通过官方渠道核实票价与退改规则。']
  };
  if (zhaoMessages[zhaoAction]) zhaoOpenDialog(zhaoMessages[zhaoAction][0], zhaoElement('p', '', zhaoMessages[zhaoAction][1]));
}

function zhaoHandleTab(zhaoTab) {
  if (zhaoTab === 'profile') { location.replace('profile.html'); return; }
  if (zhaoTab === 'live') { location.replace('live.html'); return; }
  zhaoState.zhaoActiveItem = null;
  zhaoSetDetailUrl(null);
  if (zhaoTab === 'home') { zhaoResetFilters(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
  if (zhaoTab === 'profile') {
    zhaoShowList('我的收藏', zhaoGetItems().filter((zhaoItem) => zhaoState.zhaoFavorites.includes(zhaoItem.zhaoId)));
    return;
  }
  if (zhaoTab === 'live') {
    zhaoShowList('发现现场', zhaoState.zhaoData.zhaoEvents.filter((zhaoItem) => zhaoItem.zhaoCategory === 'live'));
    return;
  }
  zhaoOpenDialog('大麦 VIP', zhaoElement('p', '', '热爱不设限，每次相聚都值得珍藏。当前为会员权益展示入口，尚未接入会员账号与付费服务，不会产生扣款。'));
}

function zhaoBindEvents() {
  zhaoSelect('#zhao-city-button').addEventListener('click', zhaoShowCityPicker);
  zhaoSelect('#zhao-search-form').addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
    zhaoState.zhaoKeyword = zhaoSelect('#zhao-search-input').value.trim();
    zhaoState.zhaoCategory = '';
    zhaoWriteStorage('zhao-last-search', zhaoState.zhaoKeyword);
    zhaoRenderHome();
    zhaoSelect('#zhao-search-input').blur();
    zhaoSelect('.zhao-shows').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  zhaoSelect('#zhao-search-input').addEventListener('input', () => {
    if (!zhaoSelect('#zhao-search-input').value && zhaoState.zhaoKeyword) {
      zhaoState.zhaoKeyword = '';
      zhaoWriteStorage('zhao-last-search', '');
      zhaoRenderHome();
    }
  });
  zhaoSelect('#zhao-search-input').addEventListener('focus', () => {
    const zhaoLastSearch = zhaoReadStorage('zhao-last-search', '');
    if (!zhaoSelect('#zhao-search-input').value && typeof zhaoLastSearch === 'string' && zhaoLastSearch) zhaoSelect('#zhao-search-input').placeholder = `上次搜索：${zhaoLastSearch}`;
  });
  document.querySelectorAll('[data-zhao-category]').forEach((zhaoButtonNode) => {
    zhaoButtonNode.setAttribute('aria-pressed', 'false');
    zhaoButtonNode.addEventListener('click', () => {
      if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
      zhaoState.zhaoCategory = zhaoState.zhaoCategory === zhaoButtonNode.dataset.zhaoCategory ? '' : zhaoButtonNode.dataset.zhaoCategory;
      zhaoState.zhaoKeyword = '';
      zhaoSelect('#zhao-search-input').value = '';
      zhaoRenderHome();
      zhaoSelect(zhaoState.zhaoCategory === 'movie' ? '.zhao-movies' : '.zhao-shows').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  document.querySelectorAll('[data-zhao-action]').forEach((zhaoButtonNode) => zhaoButtonNode.addEventListener('click', () => zhaoHandleAction(zhaoButtonNode.dataset.zhaoAction)));
  document.querySelectorAll('[data-zhao-tab]').forEach((zhaoButtonNode) => zhaoButtonNode.addEventListener('click', () => zhaoHandleTab(zhaoButtonNode.dataset.zhaoTab)));
  zhaoSelect('#zhao-reset-filter').addEventListener('click', zhaoResetFilters);
  zhaoSelect('#zhao-ticket-promo').addEventListener('click', () => zhaoShowDetails(zhaoState.zhaoData?.zhaoPromotions.zhaoTicketId));
  zhaoSelect('#zhao-sale-promo').addEventListener('click', () => zhaoShowDetails(zhaoState.zhaoData?.zhaoPromotions.zhaoSaleId));
  zhaoSelect('.zhao-dialog-close').addEventListener('click', () => zhaoSelect('#zhao-dialog').close());
  zhaoSelect('#zhao-dialog').addEventListener('click', (zhaoEvent) => {
    if (zhaoEvent.target !== zhaoSelect('#zhao-dialog')) return;
    const zhaoBounds = zhaoSelect('#zhao-dialog').getBoundingClientRect();
    if (zhaoEvent.clientX < zhaoBounds.left || zhaoEvent.clientX > zhaoBounds.right || zhaoEvent.clientY < zhaoBounds.top || zhaoEvent.clientY > zhaoBounds.bottom) zhaoSelect('#zhao-dialog').close();
  });
  zhaoSelect('#zhao-dialog').addEventListener('close', () => { zhaoState.zhaoActiveItem = null; zhaoSetDetailUrl(null); });
  zhaoSelect('#zhao-back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => { zhaoSelect('#zhao-back-top').hidden = window.scrollY < 180; }, { passive: true });
  document.querySelectorAll('.zhao-card-track').forEach((zhaoTrack) => zhaoTrack.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.target !== zhaoTrack || !['ArrowLeft', 'ArrowRight'].includes(zhaoEvent.key)) return;
    zhaoEvent.preventDefault();
    zhaoTrack.scrollBy({ left: zhaoEvent.key === 'ArrowRight' ? 150 : -150, behavior: 'smooth' });
  }));
}

async function zhaoLoadHome() {
  zhaoBindEvents();
  const zhaoSavedFavorites = zhaoReadStorage('zhao-favorites', []);
  zhaoState.zhaoFavorites = Array.isArray(zhaoSavedFavorites) ? [...new Set(zhaoSavedFavorites.filter((zhaoId) => typeof zhaoId === 'string'))] : [];
  try {
    const zhaoResponse = await fetch('/api/home');
    if (!zhaoResponse.ok) throw new Error('接口请求失败');
    const zhaoPayload = await zhaoResponse.json();
    if (zhaoPayload.code !== 0 || !Array.isArray(zhaoPayload.data?.zhaoEvents) || !Array.isArray(zhaoPayload.data?.zhaoMovies) || !Array.isArray(zhaoPayload.data?.zhaoCities)) throw new Error('接口数据格式错误');
    zhaoState.zhaoData = zhaoPayload.data;
    const zhaoSavedCity = zhaoReadStorage('zhao-city', '大连');
    zhaoState.zhaoCity = zhaoState.zhaoData.zhaoCities.includes(zhaoSavedCity) ? zhaoSavedCity : '大连';
    zhaoState.zhaoCityFilter = zhaoReadStorage('zhao-city-filter', false) === true;
    zhaoSelect('#zhao-city-name').textContent = zhaoState.zhaoCity;
    const zhaoTicket = zhaoState.zhaoData.zhaoEvents.find((zhaoItem) => zhaoItem.zhaoId === zhaoState.zhaoData.zhaoPromotions.zhaoTicketId);
    const zhaoSale = zhaoState.zhaoData.zhaoEvents.find((zhaoItem) => zhaoItem.zhaoId === zhaoState.zhaoData.zhaoPromotions.zhaoSaleId);
    if (zhaoTicket && zhaoSale) {
      zhaoSelect('#zhao-ticket-image').src = `assests/images/${zhaoTicket.zhaoImage}`;
      zhaoSelect('#zhao-ticket-image').alt = `${zhaoTicket.zhaoTitle}海报`;
      zhaoSelect('#zhao-ticket-title').textContent = zhaoTicket.zhaoTitle;
      zhaoSelect('#zhao-sale-image').src = `assests/images/${zhaoSale.zhaoImage}`;
      zhaoSelect('#zhao-sale-image').alt = `${zhaoSale.zhaoTitle}海报`;
      zhaoSelect('#zhao-sale-title').textContent = zhaoSale.zhaoTitle;
      zhaoSelect('#zhao-sale-price').textContent = `¥${zhaoSale.zhaoPrice}`;
    }
    zhaoSelect('#zhao-load-status').hidden = true;
    zhaoRenderHome();
    const zhaoDetailId = new URLSearchParams(window.location.search).get('id');
    if (zhaoDetailId) zhaoShowDetails(zhaoDetailId);
    else {
      const zhaoInitialTab = new URLSearchParams(window.location.search).get('tab');
      if (['vip', 'live', 'profile'].includes(zhaoInitialTab)) zhaoHandleTab(zhaoInitialTab);
    }
  } catch {
    const zhaoStatus = zhaoSelect('#zhao-load-status');
    zhaoStatus.classList.add('zhao-has-error');
    zhaoStatus.replaceChildren(zhaoElement('p', '', '加载失败。请使用 node backend/zhao-server.js 启动项目后访问首页。'), zhaoButton('zhao-secondary-button', '重新加载', () => window.location.reload()));
  }
}

zhaoLoadHome();
