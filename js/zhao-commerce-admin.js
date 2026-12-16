// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoCommerceState = { zhaoPage: 1, zhaoReady: false, zhaoController: null, zhaoEditorVersion: 0 };
const zhaoCommerceEntity = () => zhaoUI.zhaoSelect('#zhao-commerce-entity').value;

function zhaoCommerceHide() {
  zhaoCommerceState.zhaoReady = false;
  zhaoCommerceState.zhaoController?.abort();
  zhaoCommerceState.zhaoEditorVersion += 1;
  zhaoUI.zhaoSelect('#zhao-commerce-search').hidden = true;
  zhaoUI.zhaoSelect('#zhao-commerce-results').replaceChildren();
  zhaoUI.zhaoSelect('#zhao-commerce-pages').replaceChildren();
  document.querySelectorAll('dialog[open]').forEach((zhaoDialog) => zhaoDialog.close());
}
document.addEventListener('zhao-auth-expired', zhaoCommerceHide);
document.addEventListener('zhao-auth-denied', () => { zhaoCommerceHide(); zhaoUI.zhaoSelect('#zhao-commerce-status').textContent = '403 · 当前账号不是管理员'; });
zhaoCommerceHide();

async function zhaoCommerceSupplement(zhaoItem = null) {
  const zhaoEntity = zhaoCommerceEntity();
  const zhaoDefinitions = {
    videos: [['zhaoTitle', '视频标题', 'text', 200], ['zhaoDescription', '内容说明（不得冒充其他演出现场）', 'textarea', 4000], ['zhaoFilename', '本地视频文件名（先放入assests/videos/）', 'text', 150], ['zhaoPoster', '本地封面文件名', 'text', 150], ['zhaoSourceUrl', '原始来源HTTPS', 'url', 1000], ['zhaoCreator', '作者/拍摄单位', 'text', 200], ['zhaoLicense', '授权与使用限制', 'text', 200], ['zhaoLicenseUrl', '授权说明HTTPS', 'url', 1000], ['zhaoSort', '排序', 'number', 10000], ['zhaoActive', '启用', 'checkbox']]
  };
  try {
    const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-web-form');
    zhaoForm.append(zhaoUI.zhaoNode('p', 'zhao-muted', '只登记有来源与使用授权的本地视频，不支持盗链或绕过付费限制。'));
    for (const [zhaoName, zhaoText, zhaoType, zhaoMax] of zhaoDefinitions[zhaoEntity]) {
      const zhaoLabel = zhaoUI.zhaoNode('label', '', zhaoText), zhaoInput = zhaoUI.zhaoNode(['textarea', 'select'].includes(zhaoType) ? zhaoType : 'input');
      zhaoInput.name = zhaoName; zhaoInput.id = 'zhao-supplement-' + zhaoName; zhaoLabel.htmlFor = zhaoInput.id;
      if (!['textarea', 'select'].includes(zhaoType)) zhaoInput.type = zhaoType;
      if (zhaoType === 'checkbox') zhaoInput.checked = zhaoItem?.[zhaoName] ?? true;
      else { zhaoInput.required = true; zhaoInput.value = zhaoItem?.[zhaoName] ?? (zhaoType === 'number' ? 0 : zhaoInput.value); }
      if (zhaoType === 'number') { zhaoInput.min = 0; zhaoInput.max = zhaoMax; zhaoInput.step = '1'; }
      else if (zhaoMax) zhaoInput.maxLength = zhaoMax;
      zhaoForm.append(zhaoLabel, zhaoInput);
    }
    const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.setAttribute('role', 'status');
    const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '保存'); zhaoSubmit.type = 'submit'; zhaoForm.append(zhaoMessage, zhaoSubmit);
    zhaoForm.addEventListener('submit', async (zhaoEvent) => {
      zhaoEvent.preventDefault(); if (zhaoSubmit.disabled) return; zhaoSubmit.disabled = true;
      const zhaoBody = {};
      for (const [zhaoName, , zhaoType] of zhaoDefinitions[zhaoEntity]) { const zhaoInput = zhaoForm.elements[zhaoName]; zhaoBody[zhaoName] = zhaoType === 'checkbox' ? zhaoInput.checked : zhaoType === 'number' ? Number(zhaoInput.value) : zhaoInput.value.trim(); }
      try { await zhaoUI.zhaoRequest('/api/admin/' + zhaoEntity + (zhaoItem ? '/' + encodeURIComponent(zhaoItem.zhaoId) : ''), { method: zhaoItem ? 'PUT' : 'POST', body: JSON.stringify(zhaoBody) }); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoCommerceLoad(); }
      catch (zhaoError) { zhaoMessage.textContent = zhaoError.message; zhaoSubmit.disabled = false; }
    });
    zhaoUI.zhaoDialog(zhaoItem ? '编辑资料' : '新增资料', zhaoForm);
  } catch (zhaoError) { zhaoUI.zhaoToast(zhaoError.message); }
}

async function zhaoCommerceBanner(zhaoBanner = null) {
  const zhaoVersion = ++zhaoCommerceState.zhaoEditorVersion;
  try {
    const zhaoOptions = await zhaoUI.zhaoRequest('/api/admin/options');
    if (!zhaoCommerceState.zhaoReady || zhaoVersion !== zhaoCommerceState.zhaoEditorVersion || zhaoCommerceEntity() !== 'banners') return;
    const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-web-form');
    for (const [zhaoName, zhaoLabelText, zhaoType, zhaoChoices] of [['zhaoTitle', '轮播标题', 'text'], ['zhaoImage', '本地图片（可先在演出管理上传）', 'select', zhaoOptions.zhaoImages.map((zhaoImage) => [zhaoImage, zhaoImage])], ['zhaoEventId', '关联实际内容', 'select', zhaoOptions.zhaoEvents.map((zhaoEvent) => [zhaoEvent.zhaoId, zhaoEvent.zhaoName])], ['zhaoSort', '排序', 'number'], ['zhaoActive', '启用', 'checkbox']]) {
      const zhaoLabel = zhaoUI.zhaoNode('label', '', zhaoLabelText), zhaoInput = zhaoUI.zhaoNode(zhaoType === 'select' ? 'select' : 'input');
      zhaoInput.id = 'zhao-banner-' + zhaoName; zhaoLabel.htmlFor = zhaoInput.id; zhaoInput.name = zhaoName;
      if (zhaoType === 'select') for (const [zhaoValue, zhaoText] of zhaoChoices) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoText); zhaoOption.value = zhaoValue; zhaoInput.append(zhaoOption); }
      else zhaoInput.type = zhaoType;
      if (zhaoType === 'checkbox') zhaoInput.checked = zhaoBanner?.[zhaoName] ?? true;
      else zhaoInput.value = zhaoBanner?.[zhaoName] ?? (zhaoType === 'number' ? '0' : zhaoInput.value);
      if (zhaoType !== 'checkbox') zhaoInput.required = true;
      if (zhaoType === 'number') { zhaoInput.min = 0; zhaoInput.max = 10000; }
      if (zhaoType === 'text') zhaoInput.maxLength = 100;
      zhaoForm.append(zhaoLabel, zhaoInput);
    }
    const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.setAttribute('role', 'status');
    const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '保存轮播图'); zhaoSubmit.type = 'submit'; zhaoForm.append(zhaoMessage, zhaoSubmit);
    zhaoForm.addEventListener('submit', async (zhaoEvent) => {
      zhaoEvent.preventDefault(); if (zhaoSubmit.disabled) return; zhaoSubmit.disabled = true;
      const zhaoBody = Object.fromEntries(new FormData(zhaoForm)); zhaoBody.zhaoSort = Number(zhaoBody.zhaoSort); zhaoBody.zhaoActive = zhaoForm.elements.zhaoActive.checked;
      try {
        await zhaoUI.zhaoRequest('/api/admin/banners' + (zhaoBanner ? '/' + encodeURIComponent(zhaoBanner.zhaoId) : ''), { method: zhaoBanner ? 'PUT' : 'POST', body: JSON.stringify(zhaoBody) }); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoCommerceLoad();
      } catch (zhaoError) { zhaoMessage.textContent = zhaoError.message; zhaoSubmit.disabled = false; }
    }); zhaoUI.zhaoDialog(zhaoBanner ? '编辑轮播图' : '新增轮播图', zhaoForm);
  } catch (zhaoError) { zhaoUI.zhaoToast(zhaoError.message); }
}

function zhaoCommerceConfirm(zhaoTitle, zhaoExplanation, zhaoAction) {
  const zhaoBody = zhaoUI.zhaoNode('div'); zhaoBody.append(zhaoUI.zhaoNode('p', '', zhaoExplanation));
  const zhaoConfirm = zhaoUI.zhaoButton('确认操作', async () => {
    zhaoConfirm.disabled = true;
    try { await zhaoAction(); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoCommerceLoad(); }
    catch (zhaoError) { zhaoBody.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); zhaoConfirm.disabled = false; }
  }, 'zhao-primary-button'); zhaoBody.append(zhaoConfirm); zhaoUI.zhaoDialog(zhaoTitle, zhaoBody);
}

async function zhaoCommerceLoad() {
  if (!zhaoCommerceState.zhaoReady) return;
  zhaoCommerceState.zhaoController?.abort();
  const zhaoController = new AbortController(); zhaoCommerceState.zhaoController = zhaoController;
  const zhaoEntity = zhaoCommerceEntity(), zhaoStatus = zhaoUI.zhaoSelect('#zhao-commerce-status'); zhaoStatus.textContent = '正在读取数据库…';
  zhaoUI.zhaoSelect('#zhao-commerce-add').hidden = ['orders', 'reviews'].includes(zhaoEntity);
  zhaoUI.zhaoSelect('#zhao-commerce-add').textContent = zhaoEntity === 'videos' ? '登记本地视频' : '新增轮播图';
  const zhaoResults = zhaoUI.zhaoSelect('#zhao-commerce-results'); zhaoResults.replaceChildren(); zhaoResults.setAttribute('aria-busy', 'true');
  zhaoUI.zhaoSelect('#zhao-commerce-pages').replaceChildren();
  const zhaoParams = new URLSearchParams({ page: String(zhaoCommerceState.zhaoPage), size: '6', kw: zhaoUI.zhaoSelect('#zhao-commerce-keyword').value.trim() });
  history.replaceState(null, '', location.pathname + '?' + new URLSearchParams({ entity: zhaoEntity, ...Object.fromEntries(zhaoParams) }));
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/admin/' + zhaoEntity + '?' + zhaoParams, { signal: zhaoController.signal });
    if (zhaoController.signal.aborted || !zhaoCommerceState.zhaoReady) return;
    const zhaoPages = Math.max(1, Math.ceil(zhaoData.zhaoTotal / 6));
    if (zhaoCommerceState.zhaoPage > zhaoPages) { zhaoCommerceState.zhaoPage = zhaoPages; return zhaoCommerceLoad(); }
    for (const zhaoItem of zhaoData.zhaoList) {
      const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-surface'); zhaoCard.dataset.zhaoId = zhaoItem.zhaoId; zhaoCard.append(zhaoUI.zhaoNode('h2', '', zhaoItem.zhaoTitle || '用户评价'), zhaoUI.zhaoNode('p', 'zhao-muted', '编号：' + zhaoItem.zhaoId));
      if (zhaoEntity === 'banners') {
        const zhaoImage = zhaoUI.zhaoNode('img', 'zhao-admin-image-preview'); zhaoImage.src = '/assests/images/' + zhaoItem.zhaoImage; zhaoImage.alt = zhaoItem.zhaoTitle;
        zhaoCard.append(zhaoImage, zhaoUI.zhaoNode('p', '', '关联内容：' + zhaoItem.zhaoEventId + ' · 排序：' + zhaoItem.zhaoSort + ' · ' + (zhaoItem.zhaoActive ? '启用' : '停用')), zhaoUI.zhaoButton('编辑', () => zhaoCommerceBanner(zhaoItem)));
      } else if (zhaoEntity === 'orders') {
        zhaoCard.append(zhaoUI.zhaoNode('p', '', '用户：' + zhaoItem.zhaoUserId + ' · 人数：' + zhaoItem.zhaoQuantity + ' · ¥' + zhaoItem.zhaoAmount), zhaoUI.zhaoNode('p', '', '状态：' + zhaoItem.zhaoStatus), zhaoUI.zhaoNode('p', '', '备注：' + zhaoItem.zhaoNote));
        const zhaoTransitions = zhaoItem.zhaoStatus === 'submitted' ? [['confirmed', '确认预约'], ['cancelled', '取消预约']] : zhaoItem.zhaoStatus === 'confirmed' ? [['completed', '完成预约'], ['cancelled', '取消预约']] : [];
        for (const [zhaoStatusValue, zhaoLabel] of zhaoTransitions) zhaoCard.append(zhaoUI.zhaoButton(zhaoLabel, () => zhaoCommerceConfirm(zhaoLabel, '请确认已核实实际预约情况。此操作不代表付款或官方出票。', () => zhaoUI.zhaoRequest('/api/admin/orders/' + encodeURIComponent(zhaoItem.zhaoId) + '/status', { method: 'PUT', body: JSON.stringify({ zhaoStatus: zhaoStatusValue }) }))));
      } else if (zhaoEntity === 'videos') zhaoCard.append(zhaoUI.zhaoNode('p', '', zhaoItem.zhaoCreator + ' · ' + zhaoItem.zhaoLicense), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoDescription), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoSourceUrl), zhaoUI.zhaoButton('编辑', () => zhaoCommerceSupplement(zhaoItem)));
      else zhaoCard.append(zhaoUI.zhaoNode('p', '', '评分：' + zhaoItem.zhaoRating + ' · 订单：' + zhaoItem.zhaoOrderId), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoContent));
      if (zhaoEntity !== 'orders') zhaoCard.append(zhaoUI.zhaoButton('删除', () => zhaoCommerceConfirm('删除记录', '确认删除此数据库记录？不可撤销。', () => zhaoUI.zhaoRequest('/api/admin/' + zhaoEntity + '/' + encodeURIComponent(zhaoItem.zhaoId), { method: 'DELETE' }))));
      zhaoResults.append(zhaoCard);
    }
    zhaoStatus.textContent = zhaoData.zhaoTotal ? '共 ' + zhaoData.zhaoTotal + ' 条 · 第 ' + zhaoData.zhaoPage + ' / ' + zhaoPages + ' 页' : '暂无匹配记录，可清除搜索或切换管理类型。';
    const zhaoPrev = zhaoUI.zhaoButton('上一页', () => { zhaoCommerceState.zhaoPage -= 1; zhaoCommerceLoad(); }); zhaoPrev.disabled = zhaoCommerceState.zhaoPage === 1;
    const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoCommerceState.zhaoPage += 1; zhaoCommerceLoad(); }); zhaoNext.disabled = zhaoCommerceState.zhaoPage * 6 >= zhaoData.zhaoTotal;
    zhaoUI.zhaoSelect('#zhao-commerce-pages').replaceChildren(zhaoPrev, zhaoNext);
  } catch (zhaoError) {
    if (zhaoController.signal.aborted || [401, 403].includes(zhaoError.zhaoStatus)) return;
    zhaoUI.zhaoError(zhaoStatus, zhaoError, zhaoCommerceLoad);
  } finally { if (zhaoCommerceState.zhaoController === zhaoController) zhaoResults.setAttribute('aria-busy', 'false'); }
}

async function zhaoCommerceInit() {
  if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(true); return; }
  try {
    await zhaoUI.zhaoReady();
    const zhaoEntities = [['videos', '真实演出影像']];
    for (const [zhaoValue, zhaoText] of zhaoEntities) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoText); zhaoOption.value = zhaoValue; zhaoUI.zhaoSelect('#zhao-commerce-entity').append(zhaoOption); }
    const zhaoParams = new URLSearchParams(location.search), zhaoInitialEntity = zhaoParams.get('entity');
    zhaoCommerceState.zhaoPage = Math.min(1000000, Math.max(1, Math.floor(Number(zhaoParams.get('page')) || 1)));
    zhaoUI.zhaoSelect('#zhao-commerce-keyword').value = (zhaoParams.get('kw') || '').slice(0, 60);
    if ([...zhaoUI.zhaoSelect('#zhao-commerce-entity').options].some((zhaoOption) => zhaoOption.value === zhaoInitialEntity)) zhaoUI.zhaoSelect('#zhao-commerce-entity').value = zhaoInitialEntity;
    const zhaoUser = await zhaoUI.zhaoRequest('/api/me');
    if (zhaoUser.zhaoRole !== 'admin') { zhaoUI.zhaoSelect('#zhao-commerce-status').textContent = '403 · 当前账号不是管理员'; return; }
    zhaoCommerceState.zhaoReady = true; zhaoUI.zhaoSelect('#zhao-commerce-search').hidden = false; zhaoUI.zhaoSelect('#zhao-commerce-account').textContent = zhaoUser.zhaoDisplayName;
    zhaoUI.zhaoSelect('#zhao-commerce-search').addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoCommerceState.zhaoPage = 1; zhaoCommerceLoad(); });
    zhaoUI.zhaoSelect('#zhao-commerce-entity').addEventListener('change', () => { zhaoCommerceState.zhaoEditorVersion += 1; zhaoCommerceState.zhaoPage = 1; zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoCommerceLoad(); });
    zhaoUI.zhaoSelect('#zhao-commerce-add').addEventListener('click', () => zhaoCommerceEntity() === 'banners' ? zhaoCommerceBanner() : zhaoCommerceSupplement()); await zhaoCommerceLoad();
  } catch (zhaoError) { if (![401, 403].includes(zhaoError.zhaoStatus)) zhaoUI.zhaoError(zhaoUI.zhaoSelect('#zhao-commerce-status'), zhaoError, () => location.reload()); }
}
zhaoCommerceInit();
