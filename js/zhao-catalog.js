// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

const zhaoCatalogForm = zhaoUI.zhaoSelect('#zhao-catalog-form');
const zhaoCatalogState = { zhaoPage: 1, zhaoSize: 6, zhaoController: null, zhaoReady: false };
let zhaoCatalogTimer;

function zhaoCatalogHistory() {
  const zhaoHistory = zhaoUI.zhaoRead('zhao-search-history', []);
  return Array.isArray(zhaoHistory) ? zhaoHistory.filter((zhaoText) => typeof zhaoText === 'string' && zhaoText.length <= 60).slice(0, 8) : [];
}

function zhaoRenderHistory(zhaoKeyword = '') {
  let zhaoHistory = zhaoCatalogHistory();
  if (zhaoKeyword) { zhaoHistory = [zhaoKeyword, ...zhaoHistory.filter((zhaoText) => zhaoText !== zhaoKeyword)].slice(0, 8); zhaoUI.zhaoWrite('zhao-search-history', zhaoHistory); }
  zhaoUI.zhaoSelect('#zhao-history-panel').hidden = document.body.dataset.zhaoPage !== 'search' || !zhaoHistory.length;
  zhaoUI.zhaoSelect('#zhao-history').replaceChildren(...zhaoHistory.map((zhaoText) => zhaoUI.zhaoButton(zhaoText, () => {
    zhaoCatalogForm.elements.kw.value = zhaoText; zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad();
  }, 'zhao-history-chip')));
}

function zhaoCatalogParams() {
  const zhaoParams = new URLSearchParams(new FormData(zhaoCatalogForm));
  zhaoParams.set('kw', zhaoParams.get('kw').trim());
  for (const [zhaoKey, zhaoValue] of [...zhaoParams]) if (!zhaoValue) zhaoParams.delete(zhaoKey);
  zhaoParams.set('page', String(zhaoCatalogState.zhaoPage));
  zhaoParams.set('size', String(zhaoCatalogState.zhaoSize));
  return zhaoParams;
}

async function zhaoCatalogLoad(zhaoSaveHistory = false) {
  if (!zhaoCatalogState.zhaoReady) return;
  clearTimeout(zhaoCatalogTimer);
  zhaoCatalogState.zhaoController?.abort();
  const zhaoController = new AbortController();
  zhaoCatalogState.zhaoController = zhaoController;
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-catalog-status');
  const zhaoResults = zhaoUI.zhaoSelect('#zhao-catalog-results');
  const zhaoParams = zhaoCatalogParams();
  history.replaceState(null, '', location.pathname + '?' + zhaoParams);
  zhaoStatus.textContent = '正在寻找热爱…'; zhaoStatus.hidden = false;
  zhaoResults.replaceChildren();
  zhaoResults.setAttribute('aria-busy', 'true');
  zhaoUI.zhaoSelect('#zhao-pagination').replaceChildren();
  if (zhaoSaveHistory) zhaoRenderHistory(zhaoParams.get('kw') || '');
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/events/search?' + zhaoParams, { signal: zhaoController.signal });
    if (zhaoCatalogState.zhaoController !== zhaoController) return;
    if (zhaoCatalogState.zhaoPage > 1 && !zhaoData.zhaoList.length && zhaoData.zhaoTotal) {
      zhaoCatalogState.zhaoPage = Math.ceil(zhaoData.zhaoTotal / zhaoCatalogState.zhaoSize); return zhaoCatalogLoad();
    }
    zhaoResults.replaceChildren(...zhaoData.zhaoList.map((zhaoItem) => zhaoUI.zhaoCard(zhaoItem)));
    zhaoStatus.textContent = zhaoData.zhaoTotal ? '找到 ' + zhaoData.zhaoTotal + ' 项热爱 · 第 ' + zhaoData.zhaoPage + ' 页' : '没有找到相关内容，试试其他关键词或清除筛选。';
    if (!zhaoData.zhaoTotal) zhaoStatus.append(zhaoUI.zhaoButton('清除筛选', () => { zhaoCatalogForm.reset(); zhaoCatalogForm.querySelector('input[name="venue"]')?.remove(); zhaoCatalogForm.querySelector('.zhao-venue-filter-note')?.remove(); zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad(); }));
    const zhaoPages = Math.ceil(zhaoData.zhaoTotal / zhaoCatalogState.zhaoSize);
    const zhaoPagination = zhaoUI.zhaoSelect('#zhao-pagination');
    if (zhaoPages > 1) for (let zhaoPage = 1; zhaoPage <= zhaoPages; zhaoPage += 1) {
      const zhaoButton = zhaoUI.zhaoButton(String(zhaoPage), () => { zhaoCatalogState.zhaoPage = zhaoPage; zhaoCatalogLoad(); zhaoResults.scrollIntoView({ behavior: zhaoUI.zhaoScrollBehavior(), block: 'start' }); });
      zhaoButton.setAttribute('aria-label', '第' + zhaoPage + '页');
      if (zhaoPage === zhaoData.zhaoPage) zhaoButton.setAttribute('aria-current', 'page');
      zhaoPagination.append(zhaoButton);
    }
  } catch (zhaoError) {
    if (zhaoError.name === 'AbortError') return;
    zhaoResults.replaceChildren();
    zhaoUI.zhaoError(zhaoStatus, zhaoError, () => zhaoCatalogLoad());
  } finally { if (zhaoCatalogState.zhaoController === zhaoController) zhaoResults.setAttribute('aria-busy', 'false'); }
}

async function zhaoCatalogInit() {
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-catalog-status');
  try {
    await zhaoUI.zhaoReady();
    const [zhaoCategories, zhaoHome] = await Promise.all([zhaoUI.zhaoRequest('/api/categories'), zhaoUI.zhaoRequest('/api/home')]);
    for (const zhaoCategory of zhaoCategories.zhaoList) {
      const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoCategory.zhaoName); zhaoOption.value = zhaoCategory.zhaoId; zhaoCatalogForm.elements.category.append(zhaoOption);
    }
    for (const zhaoCity of zhaoHome.zhaoCities) {
      const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoCity); zhaoOption.value = zhaoCity; zhaoCatalogForm.elements.city.append(zhaoOption);
    }
    const zhaoParams = new URLSearchParams(location.search);
    const zhaoVenueId = zhaoParams.get('venue');
    if (zhaoVenueId && zhaoVenueId.length <= 60) {
      const zhaoVenueInput = zhaoUI.zhaoNode('input'); zhaoVenueInput.type = 'hidden'; zhaoVenueInput.name = 'venue'; zhaoVenueInput.value = zhaoVenueId; zhaoCatalogForm.append(zhaoVenueInput);
      const zhaoVenueFilter = zhaoUI.zhaoNode('div', 'zhao-venue-filter-note');
      zhaoVenueFilter.append(zhaoUI.zhaoNode('span', '', '正在查看该场馆的演出'), zhaoUI.zhaoButton('清除场馆筛选', () => { zhaoVenueInput.remove(); zhaoVenueFilter.remove(); zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad(); })); zhaoCatalogForm.append(zhaoVenueFilter);
    }
    for (const zhaoName of ['kw', 'kind', 'category', 'city', 'sort']) if (zhaoParams.has(zhaoName)) zhaoCatalogForm.elements[zhaoName].value = zhaoParams.get(zhaoName);
    for (const zhaoSelect of zhaoCatalogForm.querySelectorAll('select')) if (zhaoSelect.selectedIndex < 0) zhaoSelect.selectedIndex = 0;
    const zhaoRequestedPage = Number(zhaoParams.get('page'));
    zhaoCatalogState.zhaoPage = Number.isSafeInteger(zhaoRequestedPage) && zhaoRequestedPage >= 1 && zhaoRequestedPage <= 1000000 ? zhaoRequestedPage : 1;
    zhaoCatalogState.zhaoReady = true; zhaoRenderHistory(); await zhaoCatalogLoad();
  } catch (zhaoError) { zhaoUI.zhaoError(zhaoStatus, zhaoError, () => location.reload()); }
}

zhaoCatalogForm.addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad(true); });
zhaoCatalogForm.addEventListener('change', (zhaoEvent) => { if (zhaoEvent.target.tagName === 'SELECT') { zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad(); } });
zhaoCatalogForm.elements.kw.addEventListener('input', () => { clearTimeout(zhaoCatalogTimer); zhaoCatalogTimer = setTimeout(() => { zhaoCatalogState.zhaoPage = 1; zhaoCatalogLoad(); }, 350); });
zhaoUI.zhaoSelect('#zhao-history-clear').addEventListener('click', () => { zhaoUI.zhaoWrite('zhao-search-history', []); zhaoRenderHistory(); });
zhaoCatalogInit();
