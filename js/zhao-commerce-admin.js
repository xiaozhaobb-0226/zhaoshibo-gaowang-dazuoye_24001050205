// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoCommerceState = { zhaoPage: 1, zhaoReady: false, zhaoBusy: false };
const zhaoCommerceEntity = () => zhaoUI.zhaoSelect('#zhao-commerce-entity').value;

async function zhaoCommerceBanner(zhaoBanner = null) {
  try {
    const zhaoOptions = await zhaoUI.zhaoRequest('/api/admin/options');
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
  if (!zhaoCommerceState.zhaoReady || zhaoCommerceState.zhaoBusy) return; zhaoCommerceState.zhaoBusy = true;
  const zhaoEntity = zhaoCommerceEntity(), zhaoStatus = zhaoUI.zhaoSelect('#zhao-commerce-status'); zhaoStatus.textContent = '正在读取数据库…';
  zhaoUI.zhaoSelect('#zhao-commerce-add').hidden = zhaoEntity !== 'banners';
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/admin/' + zhaoEntity + '?' + new URLSearchParams({ page: String(zhaoCommerceState.zhaoPage), size: '6', kw: zhaoUI.zhaoSelect('#zhao-commerce-keyword').value.trim() }));
    const zhaoResults = zhaoUI.zhaoSelect('#zhao-commerce-results'); zhaoResults.replaceChildren();
    for (const zhaoItem of zhaoData.zhaoList) {
      const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-surface'); zhaoCard.dataset.zhaoId = zhaoItem.zhaoId; zhaoCard.append(zhaoUI.zhaoNode('h2', '', zhaoItem.zhaoTitle || '用户评价'), zhaoUI.zhaoNode('p', 'zhao-muted', '编号：' + zhaoItem.zhaoId));
      if (zhaoEntity === 'banners') {
        const zhaoImage = zhaoUI.zhaoNode('img', 'zhao-admin-image-preview'); zhaoImage.src = '/assests/images/' + zhaoItem.zhaoImage; zhaoImage.alt = zhaoItem.zhaoTitle;
        zhaoCard.append(zhaoImage, zhaoUI.zhaoNode('p', '', '关联内容：' + zhaoItem.zhaoEventId + ' · 排序：' + zhaoItem.zhaoSort + ' · ' + (zhaoItem.zhaoActive ? '启用' : '停用')), zhaoUI.zhaoButton('编辑', () => zhaoCommerceBanner(zhaoItem)));
      } else if (zhaoEntity === 'orders') {
        zhaoCard.append(zhaoUI.zhaoNode('p', '', '用户：' + zhaoItem.zhaoUserId + ' · 人数：' + zhaoItem.zhaoQuantity + ' · ¥' + zhaoItem.zhaoAmount), zhaoUI.zhaoNode('p', '', '状态：' + zhaoItem.zhaoStatus), zhaoUI.zhaoNode('p', '', '备注：' + zhaoItem.zhaoNote));
        const zhaoTransitions = zhaoItem.zhaoStatus === 'submitted' ? [['confirmed', '确认预约'], ['cancelled', '取消预约']] : zhaoItem.zhaoStatus === 'confirmed' ? [['completed', '完成预约'], ['cancelled', '取消预约']] : [];
        for (const [zhaoStatusValue, zhaoLabel] of zhaoTransitions) zhaoCard.append(zhaoUI.zhaoButton(zhaoLabel, () => zhaoCommerceConfirm(zhaoLabel, '请确认已核实实际预约情况。此操作不代表付款或官方出票。', () => zhaoUI.zhaoRequest('/api/admin/orders/' + encodeURIComponent(zhaoItem.zhaoId) + '/status', { method: 'PUT', body: JSON.stringify({ zhaoStatus: zhaoStatusValue }) }))));
      } else zhaoCard.append(zhaoUI.zhaoNode('p', '', '评分：' + zhaoItem.zhaoRating + ' · 订单：' + zhaoItem.zhaoOrderId), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoContent));
      if (zhaoEntity !== 'orders') zhaoCard.append(zhaoUI.zhaoButton('删除', () => zhaoCommerceConfirm('删除记录', '确认删除此数据库记录？不可撤销。', () => zhaoUI.zhaoRequest('/api/admin/' + zhaoEntity + '/' + encodeURIComponent(zhaoItem.zhaoId), { method: 'DELETE' }))));
      zhaoResults.append(zhaoCard);
    }
    zhaoStatus.textContent = '共 ' + zhaoData.zhaoTotal + ' 条 · 第 ' + zhaoCommerceState.zhaoPage + ' 页';
    const zhaoPrev = zhaoUI.zhaoButton('上一页', () => { zhaoCommerceState.zhaoPage -= 1; zhaoCommerceLoad(); }); zhaoPrev.disabled = zhaoCommerceState.zhaoPage === 1;
    const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoCommerceState.zhaoPage += 1; zhaoCommerceLoad(); }); zhaoNext.disabled = zhaoCommerceState.zhaoPage * 6 >= zhaoData.zhaoTotal;
    zhaoUI.zhaoSelect('#zhao-commerce-pages').replaceChildren(zhaoPrev, zhaoNext);
  } catch (zhaoError) { zhaoStatus.textContent = zhaoError.message; } finally { zhaoCommerceState.zhaoBusy = false; }
}

async function zhaoCommerceInit() {
  const zhaoInitialEntity = new URLSearchParams(location.search).get('entity');
  if (['banners', 'orders', 'reviews'].includes(zhaoInitialEntity)) zhaoUI.zhaoSelect('#zhao-commerce-entity').value = zhaoInitialEntity;
  if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(true); return; }
  try {
    const zhaoUser = await zhaoUI.zhaoRequest('/api/me');
    if (zhaoUser.zhaoRole !== 'admin') { zhaoUI.zhaoSelect('#zhao-commerce-status').textContent = '403 · 当前账号不是管理员'; return; }
    zhaoCommerceState.zhaoReady = true; zhaoUI.zhaoSelect('#zhao-commerce-account').textContent = zhaoUser.zhaoDisplayName;
    zhaoUI.zhaoSelect('#zhao-commerce-search').addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoCommerceState.zhaoPage = 1; zhaoCommerceLoad(); });
    zhaoUI.zhaoSelect('#zhao-commerce-entity').addEventListener('change', () => { zhaoCommerceState.zhaoPage = 1; zhaoCommerceLoad(); });
    zhaoUI.zhaoSelect('#zhao-commerce-add').addEventListener('click', () => zhaoCommerceBanner()); await zhaoCommerceLoad();
  } catch (zhaoError) { zhaoUI.zhaoSelect('#zhao-commerce-status').textContent = zhaoError.message; }
}
zhaoCommerceInit();
