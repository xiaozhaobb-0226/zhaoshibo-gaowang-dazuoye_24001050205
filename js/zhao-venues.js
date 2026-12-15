// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

const zhaoVenueSelect = (zhaoSelector) => document.querySelector(zhaoSelector);
const zhaoVenueParams = new URLSearchParams(location.search);
const zhaoVenueState = { zhaoType: zhaoVenueParams.get('type') === 'venue' ? 'venue' : 'cinema', zhaoCity: '大连', zhaoDistrict: zhaoVenueParams.get('district') || '', zhaoBrand: zhaoVenueParams.get('brand') || '', zhaoServices: (zhaoVenueParams.get('services') || '').split(',').filter(Boolean), zhaoSort: ['distance', 'price'].includes(zhaoVenueParams.get('sort')) ? zhaoVenueParams.get('sort') : 'recommended', zhaoKeyword: (zhaoVenueParams.get('kw') || '').slice(0, 60), zhaoPage: 1, zhaoTotal: 0, zhaoCount: 0, zhaoOptions: null, zhaoListController: null, zhaoOptionsController: null, zhaoDialogVersion: 0 };
let zhaoVenueToastTimer;

function zhaoVenueElement(zhaoTag, zhaoClass = '', zhaoText = '') {
  const zhaoNode = document.createElement(zhaoTag);
  if (zhaoClass) zhaoNode.className = zhaoClass;
  if (zhaoText) zhaoNode.textContent = zhaoText;
  return zhaoNode;
}

function zhaoVenueButton(zhaoClass, zhaoText, zhaoHandler) {
  const zhaoNode = zhaoVenueElement('button', zhaoClass, zhaoText);
  zhaoNode.type = 'button';
  zhaoNode.addEventListener('click', zhaoHandler);
  return zhaoNode;
}

function zhaoVenueToast(zhaoText) {
  clearTimeout(zhaoVenueToastTimer);
  zhaoVenueSelect('#zhao-venue-toast').textContent = zhaoText;
  zhaoVenueSelect('#zhao-venue-toast').hidden = false;
  zhaoVenueToastTimer = setTimeout(() => { zhaoVenueSelect('#zhao-venue-toast').hidden = true; }, 3000);
}

function zhaoVenueReadStorage(zhaoKey, zhaoFallback) {
  try { return JSON.parse(localStorage.getItem(zhaoKey)) ?? zhaoFallback; }
  catch { return zhaoFallback; }
}

function zhaoVenueStore(zhaoKey, zhaoValue) {
  try { localStorage.setItem(zhaoKey, JSON.stringify(zhaoValue)); }
  catch { zhaoVenueToast('本地存储不可用，偏好仅在本次浏览生效'); }
}

async function zhaoVenueRequest(zhaoPath, zhaoSignal) {
  const zhaoResponse = await fetch(zhaoPath, { signal: zhaoSignal });
  const zhaoPayload = await zhaoResponse.json();
  if (!zhaoResponse.ok || zhaoPayload.code !== 0) throw new Error(zhaoPayload.message || '数据加载失败');
  return zhaoPayload.data;
}

function zhaoVenueUpdateUrl(zhaoId = null) {
  const zhaoUrl = new URL(location.href);
  zhaoUrl.search = '';
  if (zhaoVenueState.zhaoType !== 'cinema') zhaoUrl.searchParams.set('type', zhaoVenueState.zhaoType);
  if (zhaoVenueState.zhaoCity !== '大连') zhaoUrl.searchParams.set('city', zhaoVenueState.zhaoCity);
  for (const zhaoPair of [['district', zhaoVenueState.zhaoDistrict], ['brand', zhaoVenueState.zhaoBrand], ['services', zhaoVenueState.zhaoServices.join(',')], ['kw', zhaoVenueState.zhaoKeyword]]) {
    if (zhaoPair[1]) zhaoUrl.searchParams.set(zhaoPair[0], zhaoPair[1]);
  }
  if (zhaoVenueState.zhaoSort !== 'recommended') zhaoUrl.searchParams.set('sort', zhaoVenueState.zhaoSort);
  if (zhaoId) zhaoUrl.searchParams.set('id', zhaoId);
  history.replaceState(null, '', zhaoUrl);
}

function zhaoVenueOpen(zhaoTitle, zhaoContent) {
  zhaoVenueState.zhaoDialogVersion += 1;
  zhaoVenueUpdateUrl();
  zhaoVenueSelect('#zhao-venue-dialog-title').textContent = zhaoTitle;
  zhaoVenueSelect('#zhao-venue-dialog-body').replaceChildren(zhaoContent);
  const zhaoDialog = zhaoVenueSelect('#zhao-venue-dialog');
  if (!zhaoDialog.open) zhaoDialog.showModal();
  zhaoDialog.scrollTop = 0;
  return zhaoVenueState.zhaoDialogVersion;
}

function zhaoVenueTags(zhaoItem) {
  const zhaoTags = zhaoVenueElement('div', 'zhao-place-tags');
  zhaoItem.zhaoOffers.forEach((zhaoOffer) => zhaoTags.append(zhaoVenueElement('span', 'zhao-place-tag zhao-tag-offer', zhaoOffer.replaceAll('·', ' · '))));
  if (zhaoItem.zhaoRecommended) zhaoTags.append(zhaoVenueElement('span', 'zhao-place-tag-break'));
  zhaoItem.zhaoServices.forEach((zhaoService) => zhaoTags.append(zhaoVenueElement('span', `zhao-place-tag${['退票', '改签'].includes(zhaoService) ? ' zhao-tag-service' : ''}`, zhaoService)));
  return zhaoTags;
}

function zhaoVenueCard(zhaoItem) {
  const zhaoCard = zhaoVenueButton('zhao-place-card', '', () => zhaoVenueShowDetails(zhaoItem.zhaoId));
  zhaoCard.dataset.zhaoId = zhaoItem.zhaoId;
  zhaoCard.setAttribute('aria-label', `查看${zhaoItem.zhaoName}详情，${zhaoItem.zhaoPrice}元起`);
  const zhaoTitleRow = zhaoVenueElement('div', 'zhao-place-title-row');
  const zhaoName = zhaoVenueElement('span', 'zhao-place-name-wrap');
  zhaoName.append(zhaoVenueElement('span', 'zhao-place-name', zhaoItem.zhaoName));
  if (zhaoItem.zhaoRecommended) zhaoName.append(zhaoVenueElement('span', 'zhao-place-recommend', '推荐'));
  const zhaoPrice = zhaoVenueElement('span', 'zhao-place-price', '¥');
  zhaoPrice.append(zhaoVenueElement('strong', '', String(zhaoItem.zhaoPrice)), zhaoVenueElement('small', '', '起'));
  zhaoTitleRow.append(zhaoName, zhaoPrice);
  const zhaoAddress = zhaoVenueElement('div', 'zhao-place-address-row');
  zhaoAddress.append(zhaoVenueElement('span', 'zhao-place-address', zhaoItem.zhaoAddress), zhaoVenueElement('span', 'zhao-place-distance', `${zhaoItem.zhaoDistance.toFixed(1)}km`));
  if (zhaoItem.zhaoMemberPrice) zhaoAddress.append(zhaoVenueElement('span', 'zhao-place-member', `铂金 ¥${zhaoItem.zhaoMemberPrice}起`));
  zhaoCard.append(zhaoTitleRow, zhaoAddress, zhaoVenueTags(zhaoItem));
  if (!zhaoItem.zhaoRecommended || zhaoVenueState.zhaoType !== 'cinema') return zhaoCard;
  const zhaoFeatured = zhaoVenueElement('div', 'zhao-place-featured');
  const zhaoHeading = zhaoVenueElement('div', 'zhao-platinum-heading');
  zhaoHeading.append(zhaoVenueElement('strong', '', '铂金 · 买一赠一'), zhaoVenueElement('span', '', '已推荐最近支持的影城，可筛选查看全部哦'));
  zhaoFeatured.append(zhaoHeading, zhaoCard);
  return zhaoFeatured;
}

function zhaoVenueRenderFilters() {
  zhaoVenueSelect('#zhao-venues-city-name').textContent = zhaoVenueState.zhaoCity;
  zhaoVenueSelect('#zhao-venues-keyword').value = zhaoVenueState.zhaoKeyword;
  zhaoVenueSelect('#zhao-district-filter > span').textContent = zhaoVenueState.zhaoDistrict || `${zhaoVenueState.zhaoCity}全城`;
  zhaoVenueSelect('#zhao-brand-filter > span').textContent = zhaoVenueState.zhaoBrand || (zhaoVenueState.zhaoType === 'cinema' ? '影城品牌' : '场馆类型');
  zhaoVenueSelect('#zhao-service-filter > span').textContent = zhaoVenueState.zhaoServices.length ? `筛选(${zhaoVenueState.zhaoServices.length})` : '筛选';
  zhaoVenueSelect('#zhao-sort-filter > span:nth-child(2)').textContent = { recommended: '综合排序', distance: '距离最近', price: '价格最低' }[zhaoVenueState.zhaoSort];
  const zhaoSelections = [zhaoVenueState.zhaoKeyword, zhaoVenueState.zhaoDistrict, zhaoVenueState.zhaoBrand, ...zhaoVenueState.zhaoServices].filter(Boolean);
  zhaoVenueSelect('#zhao-venue-active-filters').hidden = !zhaoSelections.length;
  zhaoVenueSelect('#zhao-venue-filter-text').textContent = zhaoSelections.join(' · ');
  for (const zhaoPair of [['district', zhaoVenueState.zhaoDistrict], ['brand', zhaoVenueState.zhaoBrand], ['service', zhaoVenueState.zhaoServices.length], ['sort', zhaoVenueState.zhaoSort !== 'recommended']]) {
    zhaoVenueSelect(`[data-zhao-filter="${zhaoPair[0]}"]`).classList.toggle('zhao-filter-selected', Boolean(zhaoPair[1]));
  }
  document.querySelectorAll('[data-zhao-kind]').forEach((zhaoTab) => {
    const zhaoSelected = zhaoTab.dataset.zhaoKind === zhaoVenueState.zhaoType;
    zhaoTab.setAttribute('aria-selected', String(zhaoSelected));
    zhaoTab.tabIndex = zhaoSelected ? 0 : -1;
    zhaoTab.classList.toggle('zhao-is-selected', zhaoSelected);
  });
  zhaoVenueSelect('#zhao-venue-panel').setAttribute('aria-labelledby', zhaoVenueState.zhaoType === 'cinema' ? 'zhao-cinema-tab' : 'zhao-venue-tab');
}

function zhaoVenueShowError(zhaoMessage, zhaoRetry) {
  const zhaoStatus = zhaoVenueSelect('#zhao-venue-status');
  zhaoStatus.hidden = false;
  zhaoStatus.replaceChildren(zhaoVenueElement('div', '', zhaoMessage), zhaoVenueButton('', '重新加载', zhaoRetry));
}

async function zhaoVenueLoadList(zhaoAppend = false) {
  zhaoVenueState.zhaoListController?.abort();
  const zhaoController = new AbortController();
  zhaoVenueState.zhaoListController = zhaoController;
  if (!zhaoAppend) zhaoVenueState.zhaoPage = 1;
  const zhaoParams = new URLSearchParams({ type: zhaoVenueState.zhaoType, city: zhaoVenueState.zhaoCity, page: String(zhaoVenueState.zhaoPage), size: '4', sort: zhaoVenueState.zhaoSort, kw: zhaoVenueState.zhaoKeyword, district: zhaoVenueState.zhaoDistrict, brand: zhaoVenueState.zhaoBrand, services: zhaoVenueState.zhaoServices.join(',') });
  zhaoVenueRenderFilters();
  zhaoVenueUpdateUrl();
  zhaoVenueSelect('#zhao-venue-panel').setAttribute('aria-busy', 'true');
  zhaoVenueSelect('#zhao-venues-more').disabled = true;
  zhaoVenueSelect('#zhao-venue-list-end').hidden = true;
  const zhaoStatus = zhaoVenueSelect('#zhao-venue-status');
  zhaoStatus.textContent = '正在加载附近好去处…';
  zhaoStatus.hidden = zhaoAppend;
  try {
    const zhaoData = await zhaoVenueRequest(`/api/venues${zhaoVenueState.zhaoKeyword ? '/search' : ''}?${zhaoParams}`, zhaoController.signal);
    const zhaoList = zhaoVenueSelect('#zhao-venue-list');
    if (!zhaoAppend) { zhaoList.replaceChildren(); zhaoVenueState.zhaoCount = 0; }
    zhaoList.append(...zhaoData.zhaoList.map(zhaoVenueCard));
    zhaoVenueState.zhaoCount += zhaoData.zhaoList.length;
    zhaoVenueState.zhaoTotal = zhaoData.zhaoTotal;
    zhaoStatus.hidden = zhaoData.zhaoTotal > 0;
    if (!zhaoData.zhaoTotal) zhaoStatus.replaceChildren(zhaoVenueElement('div', '', '暂时没有符合条件的影院或场馆，试试切换城市或清除筛选。'), zhaoVenueButton('', '清除筛选', zhaoVenueReset));
    zhaoVenueSelect('#zhao-venues-more').hidden = zhaoVenueState.zhaoCount >= zhaoData.zhaoTotal;
    zhaoVenueSelect('#zhao-venue-list-end').hidden = !zhaoData.zhaoTotal || zhaoVenueState.zhaoCount < zhaoData.zhaoTotal;
    zhaoVenueSelect('#zhao-venue-list-end').textContent = `共 ${zhaoData.zhaoTotal} 家${zhaoVenueState.zhaoType === 'cinema' ? '影院' : '场馆'} · 已全部展示`;
  } catch (zhaoError) {
    if (zhaoError.name === 'AbortError') return;
    if (!zhaoAppend) zhaoVenueSelect('#zhao-venue-list').replaceChildren();
    zhaoVenueSelect('#zhao-venues-more').hidden = true;
    zhaoVenueShowError('列表加载失败，请确认本地服务正常运行。', () => zhaoVenueLoadList(zhaoAppend));
  } finally {
    if (zhaoVenueState.zhaoListController === zhaoController) {
      zhaoVenueSelect('#zhao-venue-panel').setAttribute('aria-busy', 'false');
      zhaoVenueSelect('#zhao-venues-more').disabled = false;
    }
  }
}

function zhaoVenueRenderBrands() {
  const zhaoList = zhaoVenueSelect('#zhao-brand-list');
  zhaoList.replaceChildren();
  zhaoVenueState.zhaoOptions.zhaoBrands.forEach((zhaoBrand) => {
    const zhaoRow = zhaoVenueButton('zhao-brand-row', '', () => zhaoVenueShowBrand(zhaoBrand));
    const zhaoLogo = zhaoVenueElement('span', 'zhao-brand-logo');
    const zhaoImage = zhaoVenueElement('img');
    zhaoImage.src = `assests/images/${zhaoBrand.zhaoLogo}`;
    zhaoImage.alt = '';
    zhaoImage.width = 42;
    zhaoImage.height = 32;
    zhaoLogo.append(zhaoImage, zhaoVenueElement('b', '', zhaoBrand.zhaoName));
    if (zhaoBrand.zhaoId === 'huixiao') zhaoLogo.append(zhaoVenueElement('small', '', 'HUI XIAO COMEDY'));
    const zhaoCopy = zhaoVenueElement('span', 'zhao-brand-copy');
    zhaoCopy.append(zhaoVenueElement('strong', '', zhaoBrand.zhaoName), zhaoVenueElement('span', '', `${zhaoBrand.zhaoEvents.length}场在售演出`));
    zhaoRow.append(zhaoLogo, zhaoCopy);
    zhaoList.append(zhaoRow);
  });
}

async function zhaoVenueLoadOptions() {
  zhaoVenueState.zhaoOptionsController?.abort();
  zhaoVenueState.zhaoOptions = null;
  const zhaoController = new AbortController();
  zhaoVenueState.zhaoOptionsController = zhaoController;
  try {
    zhaoVenueState.zhaoOptions = await zhaoVenueRequest(`/api/venues/options?${new URLSearchParams({ city: zhaoVenueState.zhaoCity, type: zhaoVenueState.zhaoType })}`, zhaoController.signal);
    zhaoVenueSelect('#zhao-location-text').textContent = zhaoVenueState.zhaoOptions.zhaoLocation;
    zhaoVenueRenderBrands();
    return true;
  } catch (zhaoError) {
    if (zhaoError.name !== 'AbortError') zhaoVenueShowError('筛选选项加载失败，请重试。', async () => { if (await zhaoVenueLoadOptions()) zhaoVenueLoadList(); });
    return false;
  }
}

function zhaoVenueReset() {
  zhaoVenueState.zhaoKeyword = '';
  zhaoVenueState.zhaoDistrict = '';
  zhaoVenueState.zhaoBrand = '';
  zhaoVenueState.zhaoServices = [];
  zhaoVenueState.zhaoSort = 'recommended';
  zhaoVenueLoadList();
}

async function zhaoVenueSwitchType(zhaoType) {
  if (zhaoType === zhaoVenueState.zhaoType) return;
  zhaoVenueState.zhaoType = zhaoType;
  zhaoVenueState.zhaoDistrict = '';
  zhaoVenueState.zhaoBrand = '';
  zhaoVenueState.zhaoServices = [];
  zhaoVenueState.zhaoListController?.abort();
  zhaoVenueRenderFilters();
  if (await zhaoVenueLoadOptions()) zhaoVenueLoadList();
}

function zhaoVenueChoices(zhaoTitle, zhaoValues, zhaoSelected, zhaoChoose) {
  const zhaoGrid = zhaoVenueElement('div', 'zhao-venue-choices');
  zhaoValues.forEach((zhaoValue) => {
    const zhaoChoice = zhaoVenueButton('zhao-venue-choice', zhaoValue[1], () => { zhaoVenueSelect('#zhao-venue-dialog').close(); zhaoChoose(zhaoValue[0]); });
    zhaoChoice.setAttribute('aria-pressed', String(zhaoValue[0] === zhaoSelected));
    zhaoGrid.append(zhaoChoice);
  });
  zhaoVenueOpen(zhaoTitle, zhaoGrid);
}

function zhaoVenueShowFilter(zhaoKind) {
  if (!zhaoVenueState.zhaoOptions) { zhaoVenueToast('筛选选项正在加载'); return; }
  if (zhaoKind === 'service') {
    const zhaoContent = zhaoVenueElement('form');
    zhaoVenueState.zhaoOptions.zhaoServices.forEach((zhaoService) => {
      const zhaoLabel = zhaoVenueElement('label', 'zhao-service-option');
      const zhaoInput = zhaoVenueElement('input');
      zhaoInput.type = 'checkbox';
      zhaoInput.name = 'zhaoService';
      zhaoInput.value = zhaoService;
      zhaoInput.checked = zhaoVenueState.zhaoServices.includes(zhaoService);
      zhaoLabel.append(zhaoInput, document.createTextNode(zhaoService));
      zhaoContent.append(zhaoLabel);
    });
    if (!zhaoVenueState.zhaoOptions.zhaoServices.length) zhaoContent.append(zhaoVenueElement('p', '', '当前城市暂无可选服务。'));
    const zhaoSubmit = zhaoVenueElement('button', 'zhao-primary-button', '确定筛选');
    zhaoSubmit.type = 'submit';
    zhaoContent.append(zhaoSubmit, zhaoVenueButton('zhao-secondary-button', '重置服务', () => { zhaoContent.querySelectorAll('input').forEach((zhaoInput) => { zhaoInput.checked = false; }); }));
    zhaoContent.addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoVenueState.zhaoServices = [...new FormData(zhaoContent).getAll('zhaoService')]; zhaoVenueSelect('#zhao-venue-dialog').close(); zhaoVenueLoadList(); });
    zhaoVenueOpen('服务筛选', zhaoContent);
    return;
  }
  if (zhaoKind === 'sort') {
    zhaoVenueChoices('排序方式', [['recommended', '综合排序'], ['distance', '距离最近'], ['price', '价格最低']], zhaoVenueState.zhaoSort, (zhaoValue) => { zhaoVenueState.zhaoSort = zhaoValue; zhaoVenueLoadList(); });
    return;
  }
  const zhaoIsDistrict = zhaoKind === 'district';
  const zhaoValues = zhaoIsDistrict ? zhaoVenueState.zhaoOptions.zhaoDistricts : zhaoVenueState.zhaoOptions.zhaoCinemaBrands;
  zhaoVenueChoices(zhaoIsDistrict ? '选择区域' : zhaoVenueState.zhaoType === 'cinema' ? '影城品牌' : '场馆类型', [['', '全部'], ...zhaoValues.map((zhaoValue) => [zhaoValue, zhaoValue])], zhaoIsDistrict ? zhaoVenueState.zhaoDistrict : zhaoVenueState.zhaoBrand, (zhaoValue) => { if (zhaoIsDistrict) zhaoVenueState.zhaoDistrict = zhaoValue; else zhaoVenueState.zhaoBrand = zhaoValue; zhaoVenueLoadList(); });
}

function zhaoVenueShowBrand(zhaoBrand) {
  const zhaoContent = zhaoVenueElement('div');
  zhaoContent.append(zhaoVenueElement('p', '', `${zhaoBrand.zhaoEvents.length}场演出 · 以下为课程演示节目，不代表实时在售场次。`));
  zhaoBrand.zhaoEvents.forEach((zhaoTitle) => zhaoContent.append(zhaoVenueElement('p', '', `· ${zhaoTitle}`)));
  zhaoVenueOpen(zhaoBrand.zhaoName, zhaoContent);
}

async function zhaoVenueShowDetails(zhaoId) {
  const zhaoVersion = zhaoVenueOpen('影院 · 场馆详情', zhaoVenueElement('p', '', '正在加载详情…'));
  try {
    const zhaoItem = await zhaoVenueRequest(`/api/venues/${encodeURIComponent(zhaoId)}`);
    if (zhaoVersion !== zhaoVenueState.zhaoDialogVersion) return;
    const zhaoContent = zhaoVenueElement('div');
    zhaoContent.append(zhaoVenueElement('h3', '', zhaoItem.zhaoName), zhaoVenueElement('div', 'zhao-venue-detail-price', `¥${zhaoItem.zhaoPrice} 起`), zhaoVenueElement('p', '', `${zhaoItem.zhaoCity} · ${zhaoItem.zhaoAddress}`), zhaoVenueElement('p', '', `距离 ${zhaoItem.zhaoDistance}km（演示） · ${zhaoItem.zhaoHours}`), zhaoVenueTags(zhaoItem), zhaoVenueElement('p', '', zhaoItem.zhaoDescription));
    zhaoContent.append(zhaoVenueButton('zhao-secondary-button', '复制地址', async () => {
      try { await navigator.clipboard.writeText(zhaoItem.zhaoAddress); zhaoVenueToast('地址已复制'); }
      catch { zhaoVenueToast('无法访问剪贴板，请手动复制详情中的地址'); }
    }));
    zhaoContent.append(zhaoVenueButton('zhao-primary-button', zhaoItem.zhaoType === 'cinema' ? '查看首页电影' : '查看首页演出', () => { location.href = 'index.html'; }), zhaoVenueElement('p', 'zhao-venue-detail-notice', '课程演示：不提供实际购票、会员开通、停车券或导航服务。请通过官方渠道核实营业时间与权益。'));
    zhaoVenueSelect('#zhao-venue-dialog-body').replaceChildren(zhaoContent);
    zhaoVenueUpdateUrl(zhaoId);
  } catch {
    if (zhaoVersion === zhaoVenueState.zhaoDialogVersion) zhaoVenueSelect('#zhao-venue-dialog-body').replaceChildren(zhaoVenueElement('p', '', '详情加载失败，或该场馆不存在。'), zhaoVenueButton('zhao-secondary-button', '重试', () => zhaoVenueShowDetails(zhaoId)));
  }
}

function zhaoVenueBindEvents() {
  zhaoVenueSelect('#zhao-venues-search').addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoVenueState.zhaoKeyword = zhaoVenueSelect('#zhao-venues-keyword').value.trim(); zhaoVenueLoadList(); zhaoVenueSelect('#zhao-venues-keyword').blur(); });
  zhaoVenueSelect('#zhao-venues-keyword').addEventListener('input', () => { if (!zhaoVenueSelect('#zhao-venues-keyword').value && zhaoVenueState.zhaoKeyword) { zhaoVenueState.zhaoKeyword = ''; zhaoVenueLoadList(); } });
  zhaoVenueSelect('#zhao-venue-clear').addEventListener('click', zhaoVenueReset);
  document.querySelectorAll('[data-zhao-kind]').forEach((zhaoTab) => {
    zhaoTab.addEventListener('click', () => zhaoVenueSwitchType(zhaoTab.dataset.zhaoKind));
    zhaoTab.addEventListener('keydown', (zhaoEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(zhaoEvent.key)) return;
      zhaoEvent.preventDefault();
      const zhaoType = zhaoEvent.key === 'Home' ? 'cinema' : zhaoEvent.key === 'End' ? 'venue' : zhaoVenueState.zhaoType === 'cinema' ? 'venue' : 'cinema';
      zhaoVenueSelect(`[data-zhao-kind="${zhaoType}"]`).focus();
      zhaoVenueSwitchType(zhaoType);
    });
  });
  document.querySelectorAll('[data-zhao-filter]').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => zhaoVenueShowFilter(zhaoButton.dataset.zhaoFilter)));
  zhaoVenueSelect('#zhao-venues-more').addEventListener('click', () => { zhaoVenueState.zhaoPage += 1; zhaoVenueLoadList(true); });
  zhaoVenueSelect('#zhao-venues-city').addEventListener('click', () => {
    if (!zhaoVenueState.zhaoOptions) { zhaoVenueToast('城市正在加载'); return; }
    zhaoVenueChoices('选择城市', zhaoVenueState.zhaoOptions.zhaoCities.map((zhaoCity) => [zhaoCity, zhaoCity]), zhaoVenueState.zhaoCity, async (zhaoCity) => {
      zhaoVenueState.zhaoCity = zhaoCity;
      zhaoVenueState.zhaoDistrict = '';
      zhaoVenueState.zhaoBrand = '';
      zhaoVenueState.zhaoServices = [];
      zhaoVenueState.zhaoListController?.abort();
      zhaoVenueStore('zhao-city', zhaoCity);
      zhaoVenueRenderFilters();
      if (await zhaoVenueLoadOptions()) zhaoVenueLoadList();
    });
  });
  zhaoVenueSelect('#zhao-venue-dialog-close').addEventListener('click', () => zhaoVenueSelect('#zhao-venue-dialog').close());
  zhaoVenueSelect('#zhao-venue-dialog').addEventListener('close', () => { zhaoVenueState.zhaoDialogVersion += 1; zhaoVenueUpdateUrl(); });
  zhaoVenueSelect('#zhao-venue-dialog').addEventListener('click', (zhaoEvent) => {
    const zhaoDialog = zhaoVenueSelect('#zhao-venue-dialog');
    if (zhaoEvent.target !== zhaoDialog) return;
    const zhaoRect = zhaoDialog.getBoundingClientRect();
    if (zhaoEvent.clientX < zhaoRect.left || zhaoEvent.clientX > zhaoRect.right || zhaoEvent.clientY < zhaoRect.top || zhaoEvent.clientY > zhaoRect.bottom) zhaoDialog.close();
  });
  zhaoVenueSelect('#zhao-coupon-banner').addEventListener('click', () => zhaoVenueOpen('影院卡券包', zhaoVenueElement('p', '', '参考图中的“影院卡券包”权益展示。当前为课程演示，未接入卡券购买、兑换或会员支付服务，不会产生扣款；实际优惠请以官方平台为准。')));
  zhaoVenueSelect('#zhao-brands-all').addEventListener('click', () => {
    if (!zhaoVenueState.zhaoOptions) { zhaoVenueToast('厂牌正在加载'); return; }
    const zhaoContent = zhaoVenueElement('div');
    zhaoVenueState.zhaoOptions.zhaoBrands.forEach((zhaoBrand) => zhaoContent.append(zhaoVenueButton('zhao-secondary-button', `${zhaoBrand.zhaoName} · ${zhaoBrand.zhaoEvents.length}场演出`, () => zhaoVenueShowBrand(zhaoBrand))));
    zhaoVenueOpen('必看厂牌', zhaoContent);
  });
  zhaoVenueSelect('#zhao-location-bar').addEventListener('click', () => zhaoVenueOpen('当前位置说明', zhaoVenueElement('p', '', `当前展示：${zhaoVenueState.zhaoOptions?.zhaoLocation || '演示位置'}。本项目未申请浏览器定位权限，距离为固定样例数据，切换城市后更新演示地址。`)));
}

async function zhaoVenueInit() {
  if (await zhaoPlatformReady) { await zhaoPlatformVenues(); return; }
  zhaoVenueBindEvents();
  zhaoVenueRenderFilters();
  const zhaoInitialId = zhaoVenueParams.get('id');
  try {
    const zhaoDefaults = await zhaoVenueRequest('/api/venues/options');
    const zhaoSavedCity = zhaoVenueParams.get('city') || zhaoVenueReadStorage('zhao-city', '大连');
    zhaoVenueState.zhaoCity = zhaoDefaults.zhaoCities.includes(zhaoSavedCity) ? zhaoSavedCity : '大连';
    if (await zhaoVenueLoadOptions()) {
      await zhaoVenueLoadList();
      if (zhaoInitialId) zhaoVenueShowDetails(zhaoInitialId);
    }
  } catch {
    zhaoVenueShowError('加载失败，请通过 node backend/zhao-server.js 启动本地服务后重试。', () => location.reload());
  }
}

zhaoVenueInit();
