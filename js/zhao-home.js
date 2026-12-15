// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoSelect = (zhaoSelector) => document.querySelector(zhaoSelector);
const zhaoState = { zhaoData: null, zhaoCategory: '', zhaoKeyword: '', zhaoCity: '大连', zhaoCityFilter: false, zhaoActiveItem: null, zhaoDiscovery: 'city' };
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
  if (zhaoId) location.href = 'detail.html?id=' + encodeURIComponent(zhaoId);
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
    zhaoCard.append(zhaoButton(`zhao-buy-button${zhaoItem.zhaoPresale ? ' zhao-presale' : ''}`, zhaoState.zhaoData.zhaoPlatform === 'java' ? '查看资料' : zhaoItem.zhaoAction, () => zhaoShowDetails(zhaoItem.zhaoId)));
  } else {
    const zhaoPrice = zhaoElement('div', 'zhao-card-price');
    if (zhaoItem.zhaoPriceKnown === false) { zhaoPrice.classList.add('zhao-price-pending'); zhaoPrice.append(zhaoElement('strong', '', '票价待核实')); }
    else zhaoPrice.append(zhaoElement('span', '', '¥'), zhaoElement('strong', '', String(zhaoItem.zhaoPrice)), zhaoElement('small', '', '起'));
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

function zhaoRenderDiscovery() {
  const zhaoMode = zhaoState.zhaoDiscovery;
  const zhaoItems = zhaoState.zhaoData.zhaoEvents.filter((zhaoItem) => zhaoMode === 'city' ? zhaoItem.zhaoCity === zhaoState.zhaoCity : zhaoMode === 'budget' ? zhaoItem.zhaoPriceKnown !== false && zhaoItem.zhaoPrice > 0 && zhaoItem.zhaoPrice <= 100 : true);
  zhaoItems.sort((zhaoFirst, zhaoSecond) => zhaoMode === 'budget' ? zhaoFirst.zhaoPrice - zhaoSecond.zhaoPrice : (zhaoFirst.zhaoDate || '9999').localeCompare(zhaoSecond.zhaoDate || '9999'));
  const zhaoCards = zhaoItems.slice(0, 4).map((zhaoItem) => {
    const zhaoCard = zhaoElement('a', 'zhao-discovery-card');
    zhaoCard.href = 'detail.html?id=' + encodeURIComponent(zhaoItem.zhaoId);
    const zhaoArt = zhaoElement('div', 'zhao-discovery-art');
    zhaoArt.append(zhaoImage(zhaoItem), zhaoElement('span', '', zhaoItem.zhaoTag));
    const zhaoCopy = zhaoElement('div', 'zhao-discovery-copy');
    zhaoCopy.append(zhaoElement('h3', '', zhaoItem.zhaoTitle), zhaoElement('p', '', [zhaoItem.zhaoCity, zhaoItem.zhaoSchedule || zhaoItem.zhaoDate || '档期待定'].filter(Boolean).join(' · ')), zhaoElement('strong', '', zhaoUI.zhaoPriceLabel(zhaoItem)));
    zhaoCard.append(zhaoArt, zhaoCopy);
    return zhaoCard;
  });
  const zhaoGrid = zhaoSelect('#zhao-discovery-grid');
  zhaoGrid.replaceChildren(...zhaoCards);
  if (!zhaoCards.length) zhaoGrid.append(zhaoElement('p', 'zhao-empty', '暂时没有符合条件的演出，试试全国推荐，或前往列表继续查找。'));
  zhaoSelect('#zhao-discovery-status').textContent = (zhaoMode === 'city' ? zhaoState.zhaoCity + '精选' : zhaoMode === 'budget' ? '100元以内的轻松选择' : '全国演出灵感') + ' · 共' + zhaoItems.length + '场，展示' + zhaoCards.length + '场';
  document.querySelectorAll('[data-zhao-discovery]').forEach((zhaoButtonNode) => zhaoButtonNode.setAttribute('aria-pressed', String(zhaoButtonNode.dataset.zhaoDiscovery === zhaoMode)));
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
  zhaoRenderDiscovery();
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

function zhaoShowAssistant() {
  location.href = 'assistant.html';
}

function zhaoHandleAction(zhaoAction) {
  zhaoState.zhaoActiveItem = null;
  zhaoSetDetailUrl(null);
  if (zhaoAction === 'about' || zhaoAction === 'help') { location.href = 'about.html'; return; }
  if (zhaoAction === 'assistant') { zhaoShowAssistant(); return; }
  if (zhaoAction === 'all-shows' || zhaoAction === 'all-movies') {
    if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
    location.href = 'list.html?kind=' + (zhaoAction === 'all-movies' ? 'movie' : 'event');
    return;
  }
  const zhaoMessages = {
    scan: ['扫一扫', '当前为本地课程演示，暂未接入摄像头扫码。你可以通过搜索框查找演出、艺人或场馆。']
  };
  if (zhaoMessages[zhaoAction]) zhaoOpenDialog(zhaoMessages[zhaoAction][0], zhaoElement('p', '', zhaoMessages[zhaoAction][1]));
}

function zhaoHandleTab(zhaoTab) {
  if (zhaoTab === 'vip') { location.href = 'vip.html'; return; }
  if (zhaoTab === 'profile') { location.replace('profile.html'); return; }
  if (zhaoTab === 'live') { location.replace('live.html'); return; }
  zhaoState.zhaoActiveItem = null;
  zhaoSetDetailUrl(null);
  if (zhaoTab === 'home') { zhaoResetFilters(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
}

function zhaoBindEvents() {
  document.querySelectorAll('[data-zhao-discovery]').forEach((zhaoButtonNode) => zhaoButtonNode.addEventListener('click', () => {
    if (!zhaoState.zhaoData) return;
    zhaoState.zhaoDiscovery = zhaoButtonNode.dataset.zhaoDiscovery;
    zhaoRenderDiscovery();
  }));
  zhaoSelect('#zhao-city-button').addEventListener('click', zhaoShowCityPicker);
  zhaoSelect('#zhao-search-form').addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    if (!zhaoState.zhaoData) { zhaoToast('内容正在加载'); return; }
    location.href = 'search.html?kw=' + encodeURIComponent(zhaoSelect('#zhao-search-input').value.trim());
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
      const zhaoCategory = zhaoState.zhaoData.zhaoCategoryIds?.[zhaoButtonNode.lastElementChild.textContent] || zhaoButtonNode.dataset.zhaoCategory;
      location.href = 'list.html?kind=' + (zhaoCategory === 'movie' ? 'movie' : 'event') + '&category=' + encodeURIComponent(zhaoCategory);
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
  try {
    const zhaoResponse = await fetch('/api/home');
    if (!zhaoResponse.ok) throw new Error('接口请求失败');
    const zhaoPayload = await zhaoResponse.json();
    if (zhaoPayload.code !== 0 || !Array.isArray(zhaoPayload.data?.zhaoEvents) || !Array.isArray(zhaoPayload.data?.zhaoMovies) || !Array.isArray(zhaoPayload.data?.zhaoCities)) throw new Error('接口数据格式错误');
    zhaoState.zhaoData = zhaoPayload.data;
    if (zhaoPayload.data.zhaoPlatform === 'java') zhaoCommerceHome(zhaoPayload.data);
    const zhaoSavedCity = zhaoReadStorage('zhao-city', '大连');
    zhaoState.zhaoCity = zhaoState.zhaoData.zhaoCities.includes(zhaoSavedCity) ? zhaoSavedCity : (zhaoState.zhaoData.zhaoCities[0] || '大连');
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
    zhaoSelect('#zhao-discovery-status').textContent = '精选内容暂不可用，请使用上方重新加载。';
    zhaoStatus.replaceChildren(zhaoElement('p', '', '加载失败。请使用 node backend/zhao-server.js 启动项目后访问首页。'), zhaoButton('zhao-secondary-button', '重新加载', () => window.location.reload()));
  }
}

zhaoLoadHome();
