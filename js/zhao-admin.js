// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

const zhaoAdminState = { zhaoEntity: document.body.dataset.zhaoAdmin, zhaoUser: null, zhaoPage: 1, zhaoSize: 5, zhaoKeyword: '', zhaoController: null, zhaoEditing: null, zhaoOptions: null, zhaoSaving: false, zhaoEditorVersion: 0 };
const zhaoAdminDefinition = zhaoAdminDefinitions[zhaoAdminState.zhaoEntity];

function zhaoAdminLink(zhaoTitle, zhaoHref, zhaoClass = '') {
  const zhaoLink = zhaoUI.zhaoNode('a', zhaoClass, zhaoTitle); zhaoLink.href = zhaoHref; return zhaoLink;
}

function zhaoAdminHide() {
  zhaoUI.zhaoSelect('#zhao-admin-workspace').hidden = true;
  document.querySelectorAll('dialog[open]').forEach((zhaoDialog) => zhaoDialog.close());
}

function zhaoAdminDenied() {
  zhaoAdminHide();
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-admin-status'); zhaoStatus.hidden = false;
  zhaoStatus.replaceChildren(zhaoUI.zhaoNode('h1', '', '403 · 无管理权限'), zhaoUI.zhaoNode('p', '', '当前账号不是管理员。公开注册只创建普通用户，不能通过修改本地标记获取管理权限。'), zhaoAdminLink('返回个人中心', '/profile.html', 'zhao-secondary-button'));
}

function zhaoAdminError(zhaoTarget, zhaoError, zhaoRetry) {
  if (zhaoError.name === 'AbortError' || zhaoError.zhaoStatus === 401) return;
  if (zhaoError.zhaoStatus === 403) { zhaoAdminDenied(); return; }
  zhaoUI.zhaoError(zhaoTarget, zhaoError, zhaoRetry);
}

async function zhaoAdminVerify() {
  if (!zhaoUI.zhaoSession()) { zhaoAdminHide(); zhaoUI.zhaoLogin(true); return false; }
  zhaoAdminState.zhaoUser = await zhaoUI.zhaoRequest('/api/me');
  if (zhaoAdminState.zhaoUser.zhaoRole !== 'admin') { zhaoUI.zhaoSelect('#zhao-admin-account').textContent = zhaoAdminState.zhaoUser.zhaoDisplayName + ' · 普通用户'; zhaoAdminDenied(); return false; }
  zhaoUI.zhaoSelect('#zhao-admin-account').textContent = zhaoAdminState.zhaoUser.zhaoDisplayName + ' · 管理员';
  return true;
}

function zhaoAdminSvg(zhaoTag, zhaoAttributes = {}, zhaoText = '') {
  const zhaoNode = document.createElementNS('http://www.w3.org/2000/svg', zhaoTag);
  for (const [zhaoKey, zhaoValue] of Object.entries(zhaoAttributes)) zhaoNode.setAttribute(zhaoKey, String(zhaoValue));
  zhaoNode.textContent = zhaoText; return zhaoNode;
}

function zhaoAdminRenderChart(zhaoCategories) {
  const zhaoHeight = Math.max(170, zhaoCategories.length * 43 + 52);
  const zhaoMaximum = Math.max(1, ...zhaoCategories.map((zhaoCategory) => zhaoCategory.zhaoCount));
  const zhaoSvg = zhaoAdminSvg('svg', { viewBox: '0 0 860 ' + zhaoHeight, role: 'img', 'aria-labelledby': 'zhao-stats-chart-title zhao-stats-chart-desc' });
  zhaoSvg.append(zhaoAdminSvg('title', { id: 'zhao-stats-chart-title' }, '各分类内容数量柱状图'), zhaoAdminSvg('desc', { id: 'zhao-stats-chart-desc' }, '来自数据库统计接口的分类及演出电影数量；完整数据也可在下方表格阅读。'));
  for (let zhaoTick = 0; zhaoTick <= zhaoMaximum; zhaoTick += Math.max(1, Math.ceil(zhaoMaximum / 5))) {
    const zhaoX = 145 + zhaoTick / zhaoMaximum * 630;
    zhaoSvg.append(zhaoAdminSvg('line', { x1: zhaoX, x2: zhaoX, y1: 12, y2: zhaoHeight - 35, class: 'zhao-chart-grid' }), zhaoAdminSvg('text', { x: zhaoX, y: zhaoHeight - 12, 'text-anchor': 'middle', class: 'zhao-chart-tick' }, String(zhaoTick)));
  }
  zhaoCategories.forEach((zhaoCategory, zhaoIndex) => {
    const zhaoY = 16 + zhaoIndex * 43;
    const zhaoGroup = zhaoAdminSvg('g', { class: 'zhao-chart-row', tabindex: '0', 'aria-label': zhaoCategory.zhaoName + '：' + zhaoCategory.zhaoCount + '项' });
    const zhaoWidth = zhaoCategory.zhaoCount / zhaoMaximum * 630;
    zhaoGroup.append(zhaoAdminSvg('title', {}, zhaoCategory.zhaoName + '：' + zhaoCategory.zhaoCount + '项'), zhaoAdminSvg('text', { x: 130, y: zhaoY + 19, 'text-anchor': 'end', class: 'zhao-chart-label' }, zhaoCategory.zhaoName.slice(0, 12)), zhaoAdminSvg('rect', { x: 145, y: zhaoY, width: zhaoWidth, height: 27, rx: 6, class: 'zhao-chart-bar', 'data-zhao-count': zhaoCategory.zhaoCount }), zhaoAdminSvg('text', { x: 155 + zhaoWidth, y: zhaoY + 19, class: 'zhao-chart-value' }, String(zhaoCategory.zhaoCount)));
    zhaoSvg.append(zhaoGroup);
  });
  const zhaoChart = zhaoUI.zhaoSelect('#zhao-admin-chart');
  zhaoChart.replaceChildren(zhaoSvg);
  if (!zhaoCategories.length) zhaoChart.append(zhaoUI.zhaoNode('p', '', '暂无分类，先在分类管理中添加。'));
  const zhaoTable = zhaoUI.zhaoNode('table', 'zhao-admin-table');
  zhaoTable.append(zhaoUI.zhaoNode('caption', 'zhao-sr-only', '各分类内容数量统计表'));
  const zhaoHead = zhaoUI.zhaoNode('thead'), zhaoHeadRow = zhaoUI.zhaoNode('tr');
  for (const zhaoLabel of ['分类ID', '分类名称', '内容数量']) { const zhaoCell = zhaoUI.zhaoNode('th', '', zhaoLabel); zhaoCell.scope = 'col'; zhaoHeadRow.append(zhaoCell); }
  zhaoHead.append(zhaoHeadRow);
  const zhaoBody = zhaoUI.zhaoNode('tbody');
  for (const zhaoCategory of zhaoCategories) { const zhaoRow = zhaoUI.zhaoNode('tr'); for (const zhaoValue of [zhaoCategory.zhaoId, zhaoCategory.zhaoName, zhaoCategory.zhaoCount]) zhaoRow.append(zhaoUI.zhaoNode('td', '', String(zhaoValue))); zhaoBody.append(zhaoRow); }
  zhaoTable.append(zhaoHead, zhaoBody); zhaoUI.zhaoSelect('#zhao-admin-chart-table').replaceChildren(zhaoTable);
}

async function zhaoAdminDashboard() {
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-admin-status');
  const zhaoRefresh = zhaoUI.zhaoSelect('#zhao-admin-refresh'); zhaoRefresh.disabled = true;
  zhaoUI.zhaoSelect('#zhao-admin-chart-time').textContent = '正在获取数据库统计…';
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/admin/stat/overview');
    const zhaoStats = [['events', '演出与电影', 'zhaoEvents'], ['categories', '内容分类', 'zhaoCategories'], ['users', '注册用户', 'zhaoUsers'], ['venues', '影院与场馆', 'zhaoVenues']].map(([zhaoEntity, zhaoTitle, zhaoKey]) => {
      const zhaoCard = zhaoAdminLink('', '/admin/' + zhaoEntity + '.html', 'zhao-admin-stat-card');
      zhaoCard.append(zhaoUI.zhaoNode('span', '', zhaoTitle), zhaoUI.zhaoNode('strong', '', String(zhaoData.zhaoTotals[zhaoKey])), zhaoUI.zhaoNode('small', '', '查看与管理 ›')); return zhaoCard;
    });
    if (document.body.dataset.zhaoPlatform === 'java') for (const [zhaoTitle, zhaoKey, zhaoEntity] of [['预约订单', 'zhaoOrders', 'orders'], ['观演评价', 'zhaoReviews', 'reviews']]) {
      const zhaoCard = zhaoAdminLink('', '/admin/commerce.html?entity=' + zhaoEntity, 'zhao-admin-stat-card');
      zhaoCard.append(zhaoUI.zhaoNode('span', '', zhaoTitle), zhaoUI.zhaoNode('strong', '', String(zhaoData.zhaoTotals[zhaoKey])), zhaoUI.zhaoNode('small', '', '查看与管理 ›')); zhaoStats.push(zhaoCard);
    }
    zhaoUI.zhaoSelect('#zhao-admin-stats').replaceChildren(...zhaoStats);
    zhaoAdminRenderChart(zhaoData.zhaoCategories);
    zhaoUI.zhaoSelect('#zhao-admin-chart-time').textContent = '更新时间：' + new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) + '（中国标准时间）';
    zhaoStatus.hidden = true;
  } catch (zhaoError) {
    zhaoUI.zhaoSelect('#zhao-admin-chart-time').textContent = '本次统计获取失败，不显示旧数据作为最新结果。';
    zhaoUI.zhaoSelect('#zhao-admin-stats').replaceChildren(); zhaoUI.zhaoSelect('#zhao-admin-chart').replaceChildren(); zhaoUI.zhaoSelect('#zhao-admin-chart-table').replaceChildren();
    zhaoAdminError(zhaoStatus, zhaoError, zhaoAdminDashboard);
  } finally { zhaoRefresh.disabled = false; }
}

function zhaoAdminCell(zhaoPrimary, zhaoSecondary = '') {
  const zhaoCell = zhaoUI.zhaoNode('td');
  zhaoCell.append(zhaoUI.zhaoNode('span', '', String(zhaoPrimary ?? '—')));
  if (zhaoSecondary) zhaoCell.append(zhaoUI.zhaoNode('small', '', String(zhaoSecondary)));
  return zhaoCell;
}

function zhaoAdminRow(zhaoItem) {
  const zhaoRow = zhaoUI.zhaoNode('tr'); zhaoRow.dataset.zhaoId = zhaoItem.zhaoId;
  if (zhaoAdminState.zhaoEntity === 'events') {
    const zhaoCell = zhaoUI.zhaoNode('td'), zhaoSummary = zhaoUI.zhaoNode('div', 'zhao-admin-event-cell');
    const zhaoImage = zhaoUI.zhaoImage(zhaoItem); zhaoImage.src = '/assests/images/' + zhaoItem.zhaoImage;
    const zhaoCopy = zhaoUI.zhaoNode('div'); zhaoCopy.append(zhaoAdminLink(zhaoItem.zhaoTitle, '/detail.html?id=' + encodeURIComponent(zhaoItem.zhaoId)), zhaoUI.zhaoNode('small', '', zhaoItem.zhaoId)); zhaoSummary.append(zhaoImage, zhaoCopy); zhaoCell.append(zhaoSummary);
    zhaoRow.append(zhaoCell, zhaoAdminCell(zhaoItem.zhaoTag, zhaoItem.zhaoKind === 'movie' ? '电影' : '演出'), zhaoAdminCell(zhaoUI.zhaoPriceLabel(zhaoItem), zhaoItem.zhaoCity), zhaoAdminCell(zhaoItem.zhaoVenue || '未指定', zhaoItem.zhaoSchedule || zhaoItem.zhaoDate || '日期待定'));
  } else if (zhaoAdminState.zhaoEntity === 'categories') {
    zhaoRow.append(zhaoAdminCell(zhaoItem.zhaoName), zhaoAdminCell(zhaoItem.zhaoId), zhaoAdminCell(zhaoItem.zhaoSort));
  } else if (zhaoAdminState.zhaoEntity === 'users') {
    zhaoRow.append(zhaoAdminCell(zhaoItem.zhaoDisplayName, zhaoItem.zhaoUsername), zhaoAdminCell(zhaoItem.zhaoEmail), zhaoAdminCell(zhaoItem.zhaoRole === 'admin' ? '管理员' : '普通用户', zhaoItem.zhaoActive ? '启用' : '已禁用'), zhaoAdminCell(new Date(zhaoItem.zhaoCreatedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })));
  } else {
    zhaoRow.append(zhaoAdminCell(zhaoItem.zhaoName, zhaoItem.zhaoType === 'cinema' ? '影院' : '演出场馆'), zhaoAdminCell(zhaoItem.zhaoCity, zhaoItem.zhaoDistrict), zhaoAdminCell(zhaoItem.zhaoSourceUrl || zhaoItem.zhaoBrand, zhaoItem.zhaoAddress), document.body.dataset.zhaoPlatform === 'java' ? zhaoAdminCell(zhaoItem.zhaoHours) : zhaoAdminCell('¥' + zhaoItem.zhaoPrice + '起', zhaoItem.zhaoDistance + 'km（演示）'));
  }
  const zhaoActions = zhaoUI.zhaoNode('td', 'zhao-admin-row-actions');
  const zhaoEdit = zhaoUI.zhaoButton('编辑', () => zhaoAdminOpenEditor(zhaoItem.zhaoId), 'zhao-admin-edit'); zhaoEdit.setAttribute('aria-label', '编辑' + (zhaoItem.zhaoTitle || zhaoItem.zhaoName || zhaoItem.zhaoUsername));
  const zhaoDelete = zhaoUI.zhaoButton('删除', () => zhaoAdminDelete(zhaoItem), 'zhao-admin-delete'); zhaoDelete.setAttribute('aria-label', '删除' + (zhaoItem.zhaoTitle || zhaoItem.zhaoName || zhaoItem.zhaoUsername));
  if (zhaoAdminState.zhaoEntity === 'users' && zhaoItem.zhaoId === zhaoAdminState.zhaoUser.zhaoId) { zhaoDelete.disabled = true; zhaoDelete.title = '不能删除当前管理员'; }
  zhaoActions.append(zhaoEdit, zhaoDelete); zhaoRow.append(zhaoActions); return zhaoRow;
}

async function zhaoAdminLoad() {
  zhaoAdminState.zhaoController?.abort(); const zhaoController = new AbortController(); zhaoAdminState.zhaoController = zhaoController;
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-admin-list-status'); zhaoStatus.textContent = '正在加载…';
  const zhaoWrapper = zhaoUI.zhaoSelect('#zhao-admin-table-wrap'); zhaoWrapper.setAttribute('aria-busy', 'true');
  zhaoUI.zhaoSelect('#zhao-admin-pagination').replaceChildren(); zhaoUI.zhaoSelect('#zhao-admin-table-body').replaceChildren();
  const zhaoParams = new URLSearchParams({ page: String(zhaoAdminState.zhaoPage), size: String(zhaoAdminState.zhaoSize) });
  if (zhaoAdminState.zhaoKeyword) zhaoParams.set('kw', zhaoAdminState.zhaoKeyword);
  history.replaceState(null, '', location.pathname + '?' + zhaoParams);
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/admin/' + zhaoAdminState.zhaoEntity + '?' + zhaoParams, { signal: zhaoController.signal });
    const zhaoPages = Math.max(1, Math.ceil(zhaoData.zhaoTotal / zhaoAdminState.zhaoSize));
    if (zhaoAdminState.zhaoPage > zhaoPages) { zhaoAdminState.zhaoPage = zhaoPages; return zhaoAdminLoad(); }
    zhaoUI.zhaoSelect('#zhao-admin-table-body').replaceChildren(...zhaoData.zhaoList.map(zhaoAdminRow));
    zhaoStatus.textContent = zhaoData.zhaoTotal ? '共 ' + zhaoData.zhaoTotal + ' 条 · 第 ' + zhaoData.zhaoPage + ' / ' + zhaoPages + ' 页' : '暂无匹配记录，可清除搜索或新增数据。';
    const zhaoPrevious = zhaoUI.zhaoButton('上一页', () => { zhaoAdminState.zhaoPage -= 1; zhaoAdminLoad(); }); zhaoPrevious.id = 'zhao-admin-prev'; zhaoPrevious.disabled = zhaoData.zhaoPage <= 1;
    const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoAdminState.zhaoPage += 1; zhaoAdminLoad(); }); zhaoNext.id = 'zhao-admin-next'; zhaoNext.disabled = zhaoData.zhaoPage >= zhaoPages;
    zhaoUI.zhaoSelect('#zhao-admin-pagination').append(zhaoPrevious, zhaoUI.zhaoNode('span', '', zhaoData.zhaoPage + ' / ' + zhaoPages), zhaoNext);
  } catch (zhaoError) { zhaoAdminError(zhaoStatus, zhaoError, zhaoAdminLoad); }
  finally { if (zhaoAdminState.zhaoController === zhaoController) zhaoWrapper.setAttribute('aria-busy', 'false'); }
}

function zhaoAdminRenderFields(zhaoItem) {
  const zhaoFields = zhaoUI.zhaoSelect('#zhao-admin-fields'); zhaoFields.replaceChildren();
  for (const zhaoField of zhaoAdminDefinition.zhaoFields) {
    const zhaoWrapper = zhaoUI.zhaoNode('div', 'zhao-admin-field' + (zhaoField.zhaoType === 'textarea' ? ' zhao-admin-field-wide' : ''));
    const zhaoLabel = zhaoUI.zhaoNode('label', '', zhaoField.zhaoLabel + (zhaoField.zhaoRequired ? ' *' : '')); zhaoLabel.htmlFor = 'zhao-field-' + zhaoField.zhaoName;
    const zhaoInput = zhaoUI.zhaoNode(zhaoField.zhaoType === 'select' ? 'select' : zhaoField.zhaoType === 'textarea' ? 'textarea' : 'input');
    zhaoInput.id = zhaoLabel.htmlFor; zhaoInput.name = zhaoField.zhaoName;
    if (!['select', 'textarea'].includes(zhaoField.zhaoType)) zhaoInput.type = zhaoField.zhaoType;
    zhaoInput.required = zhaoField.zhaoRequired;
    zhaoInput.autocomplete = zhaoField.zhaoType === 'password' ? 'new-password' : 'off';
    if (zhaoField.zhaoMax !== undefined) { if (zhaoField.zhaoType === 'number') zhaoInput.max = zhaoField.zhaoMax; else zhaoInput.maxLength = zhaoField.zhaoMax; }
    if (zhaoField.zhaoMin !== undefined) { if (zhaoField.zhaoType === 'number') zhaoInput.min = zhaoField.zhaoMin; else zhaoInput.minLength = zhaoField.zhaoMin; }
    if (zhaoField.zhaoStep) zhaoInput.step = zhaoField.zhaoStep;
    if (zhaoField.zhaoPattern) zhaoInput.pattern = zhaoField.zhaoPattern;
    if (zhaoField.zhaoType === 'textarea') zhaoInput.rows = zhaoField.zhaoName === 'zhaoDescription' ? 5 : 3;
    if (zhaoField.zhaoType === 'select') {
      let zhaoOptions = zhaoField.zhaoOptions || zhaoAdminState.zhaoOptions[zhaoField.zhaoSource].map((zhaoOption) => typeof zhaoOption === 'string' ? [zhaoOption, zhaoOption] : [zhaoOption.zhaoId, zhaoOption.zhaoName]);
      if (!zhaoField.zhaoRequired) zhaoOptions = [['', '不关联'], ...zhaoOptions];
      for (const [zhaoValue, zhaoTitle] of zhaoOptions) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoTitle); zhaoOption.value = zhaoValue; zhaoInput.append(zhaoOption); }
    }
    const zhaoValue = zhaoItem?.[zhaoField.zhaoName] ?? zhaoField.zhaoDefault;
    if (zhaoField.zhaoType === 'select' && zhaoValue && ![...zhaoInput.options].some((zhaoOption) => zhaoOption.value === String(zhaoValue))) {
      const zhaoOption = zhaoUI.zhaoNode('option', '', String(zhaoValue) + '（当前值）'); zhaoOption.value = String(zhaoValue); zhaoInput.append(zhaoOption);
    }
    if (zhaoField.zhaoType === 'checkbox') zhaoInput.checked = Boolean(zhaoValue);
    else if (zhaoValue !== undefined && zhaoValue !== null) zhaoInput.value = Array.isArray(zhaoValue) ? zhaoValue.join('\n') : String(zhaoValue);
    if (zhaoItem && zhaoField.zhaoName === 'zhaoId') zhaoInput.readOnly = true;
    if (zhaoField.zhaoName === 'zhaoPassword' && zhaoItem) zhaoInput.required = false;
    if (zhaoAdminState.zhaoEntity === 'users' && zhaoItem?.zhaoId === zhaoAdminState.zhaoUser.zhaoId && ['zhaoRole', 'zhaoActive'].includes(zhaoField.zhaoName)) zhaoInput.disabled = true;
    zhaoWrapper.append(zhaoLabel, zhaoInput);
    if (zhaoField.zhaoHint) { const zhaoHint = zhaoUI.zhaoNode('small', '', zhaoField.zhaoHint); zhaoHint.id = zhaoInput.id + '-hint'; zhaoInput.setAttribute('aria-describedby', zhaoHint.id); zhaoWrapper.append(zhaoHint); }
    zhaoFields.append(zhaoWrapper);
  }
  if (zhaoAdminState.zhaoEntity === 'events') {
    const zhaoImage = zhaoUI.zhaoNode('img', 'zhao-admin-image-preview'); zhaoImage.alt = '选中本地海报预览'; zhaoImage.width = 75; zhaoImage.height = 100;
    const zhaoSelect = zhaoUI.zhaoSelect('#zhao-field-zhaoImage');
    const zhaoPreview = () => { zhaoImage.hidden = !zhaoSelect.value; if (zhaoSelect.value) zhaoImage.src = '/assests/images/' + zhaoSelect.value; };
    zhaoSelect.addEventListener('change', zhaoPreview); zhaoSelect.after(zhaoImage); zhaoPreview();
    if (typeof zhaoAdminJavaUpload === 'function') zhaoAdminJavaUpload(zhaoSelect);
    zhaoUI.zhaoSelect('#zhao-field-zhaoVenueId').addEventListener('change', (zhaoEvent) => {
      const zhaoVenue = zhaoAdminState.zhaoOptions.zhaoVenues.find((zhaoEntry) => zhaoEntry.zhaoId === zhaoEvent.target.value);
      if (zhaoVenue) { zhaoUI.zhaoSelect('#zhao-field-zhaoCity').value = zhaoVenue.zhaoCity; zhaoUI.zhaoSelect('#zhao-field-zhaoVenue').value = zhaoVenue.zhaoName; }
    });
  }
}

async function zhaoAdminOpenEditor(zhaoId = null) {
  const zhaoVersion = ++zhaoAdminState.zhaoEditorVersion;
  const zhaoEditor = zhaoUI.zhaoSelect('#zhao-admin-editor');
  zhaoAdminState.zhaoEditing = null; zhaoAdminState.zhaoSaving = false;
  zhaoUI.zhaoSelect('#zhao-admin-fields').replaceChildren(); zhaoUI.zhaoSelect('#zhao-admin-form-message').textContent = '正在加载表单…';
  zhaoUI.zhaoSelect('#zhao-admin-editor-title').textContent = (zhaoId ? '编辑' : '新增') + zhaoAdminDefinition.zhaoTitle;
  zhaoUI.zhaoSelect('#zhao-admin-save').disabled = true;
  if (!zhaoEditor.open) zhaoEditor.showModal();
  try {
    const [zhaoOptions, zhaoItem] = await Promise.all([zhaoUI.zhaoRequest('/api/admin/options'), zhaoId ? zhaoUI.zhaoRequest('/api/admin/' + zhaoAdminState.zhaoEntity + '/' + encodeURIComponent(zhaoId)) : Promise.resolve(null)]);
    if (!zhaoEditor.open || zhaoVersion !== zhaoAdminState.zhaoEditorVersion) return;
    zhaoAdminState.zhaoOptions = zhaoOptions; zhaoAdminState.zhaoEditing = zhaoItem; zhaoAdminRenderFields(zhaoItem);
    zhaoUI.zhaoSelect('#zhao-admin-form-message').textContent = ''; zhaoUI.zhaoSelect('#zhao-admin-save').disabled = false;
    zhaoEditor.scrollTop = 0; zhaoEditor.querySelector('input:not([readonly]):not([disabled]), select, textarea')?.focus();
  } catch (zhaoError) { if (zhaoVersion === zhaoAdminState.zhaoEditorVersion) zhaoAdminError(zhaoUI.zhaoSelect('#zhao-admin-form-message'), zhaoError, () => zhaoAdminOpenEditor(zhaoId)); }
}

function zhaoAdminCollect() {
  const zhaoBody = {};
  for (const zhaoField of zhaoAdminDefinition.zhaoFields) {
    const zhaoInput = zhaoUI.zhaoSelect('#zhao-field-' + zhaoField.zhaoName);
    if (zhaoInput.disabled && document.body.dataset.zhaoPlatform !== 'java') continue;
    let zhaoValue = zhaoField.zhaoType === 'checkbox' ? zhaoInput.checked : zhaoInput.value;
    if (zhaoField.zhaoType !== 'password' && typeof zhaoValue === 'string') zhaoValue = zhaoValue.trim();
    if (zhaoField.zhaoName === 'zhaoPassword' && !zhaoValue) continue;
    if (zhaoField.zhaoName === 'zhaoId' && (!zhaoValue || zhaoAdminState.zhaoEditing)) continue;
    if (zhaoField.zhaoType === 'number') zhaoValue = zhaoValue === '' ? null : Number(zhaoValue);
    if (['zhaoDate', 'zhaoVenueId'].includes(zhaoField.zhaoName) && !zhaoValue) zhaoValue = null;
    if (['zhaoOffers', 'zhaoServices'].includes(zhaoField.zhaoName)) {
      zhaoValue = zhaoValue.split(/[\n,，]/).map((zhaoText) => zhaoText.trim()).filter(Boolean);
      if (zhaoValue.length > 20 || zhaoValue.some((zhaoText) => zhaoText.length > 40)) throw new Error(zhaoField.zhaoLabel + '最多20项，每项不超过40字');
    }
    if (['zhaoAction', 'zhaoWant'].includes(zhaoField.zhaoName) && !zhaoValue) continue;
    if (document.body.dataset.zhaoPlatform === 'java' && zhaoField.zhaoName === 'zhaoDate' && !zhaoValue) zhaoValue = null;
    if (document.body.dataset.zhaoPlatform !== 'java' && zhaoAdminState.zhaoEntity === 'users' && zhaoAdminState.zhaoEditing && zhaoValue === zhaoAdminState.zhaoEditing[zhaoField.zhaoName]) continue;
    zhaoBody[zhaoField.zhaoName] = zhaoValue;
  }
  return zhaoBody;
}

async function zhaoAdminSave(zhaoEvent) {
  zhaoEvent.preventDefault(); if (zhaoAdminState.zhaoSaving) return;
  const zhaoForm = zhaoUI.zhaoSelect('#zhao-admin-edit-form');
  if (!zhaoForm.reportValidity()) return;
  const zhaoMessage = zhaoUI.zhaoSelect('#zhao-admin-form-message');
  try {
    const zhaoBody = zhaoAdminCollect();
    if (!Object.keys(zhaoBody).length) { zhaoMessage.textContent = '没有更改内容，无需保存。'; return; }
    zhaoAdminState.zhaoSaving = true; zhaoUI.zhaoSelect('#zhao-admin-save').disabled = true; zhaoMessage.textContent = '正在保存，请勿重复提交…';
    const zhaoId = zhaoAdminState.zhaoEditing?.zhaoId;
    await zhaoUI.zhaoRequest('/api/admin/' + zhaoAdminState.zhaoEntity + (zhaoId ? '/' + encodeURIComponent(zhaoId) : ''), { method: zhaoId ? 'PUT' : 'POST', body: JSON.stringify(zhaoBody) });
    zhaoUI.zhaoSelect('#zhao-admin-editor').close(); zhaoUI.zhaoToast(zhaoId ? '修改已保存到数据库' : '已新增并保存到数据库');
    await zhaoAdminLoad();
    if (zhaoAdminState.zhaoEntity === 'users' && zhaoId === zhaoAdminState.zhaoUser.zhaoId) await zhaoAdminVerify();
  } catch (zhaoError) {
    if (zhaoError.zhaoStatus === 401) return;
    if (zhaoError.zhaoStatus === 403) { zhaoAdminDenied(); return; }
    zhaoMessage.textContent = zhaoError.message || '网络异常，保存失败，请重试。';
  } finally { zhaoAdminState.zhaoSaving = false; zhaoUI.zhaoSelect('#zhao-admin-save').disabled = false; }
}

function zhaoAdminDelete(zhaoItem) {
  const zhaoBody = zhaoUI.zhaoNode('div');
  zhaoBody.append(zhaoUI.zhaoNode('p', '', '确定删除“' + (zhaoItem.zhaoTitle || zhaoItem.zhaoName || zhaoItem.zhaoUsername) + '”？此操作会删除数据库记录，无法撤销。'), zhaoUI.zhaoNode('p', 'zhao-muted', '有关联引用的记录会由服务端拒绝删除；不会假装操作成功。'));
  const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.id = 'zhao-admin-delete-message'; zhaoMessage.setAttribute('role', 'status');
  const zhaoConfirm = zhaoUI.zhaoButton('确认删除', async () => {
    zhaoConfirm.disabled = true; zhaoMessage.textContent = '正在删除…';
    try {
      await zhaoUI.zhaoRequest('/api/admin/' + zhaoAdminState.zhaoEntity + '/' + encodeURIComponent(zhaoItem.zhaoId), { method: 'DELETE' });
      zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoUI.zhaoToast('已从数据库删除'); await zhaoAdminLoad();
    } catch (zhaoError) {
      if (zhaoError.zhaoStatus === 401) return;
      if (zhaoError.zhaoStatus === 403) { zhaoAdminDenied(); return; }
      zhaoMessage.textContent = zhaoError.message || '网络异常，删除失败，请重试。'; zhaoConfirm.disabled = false;
    }
  }, 'zhao-primary-button');
  zhaoConfirm.id = 'zhao-admin-delete-confirm';
  zhaoBody.append(zhaoMessage, zhaoUI.zhaoButton('取消', () => zhaoUI.zhaoSelect('#zhao-common-dialog').close()), zhaoConfirm);
  zhaoUI.zhaoDialog('删除' + zhaoAdminDefinition.zhaoTitle, zhaoBody);
}

function zhaoAdminBindManager() {
  const zhaoParams = new URLSearchParams(location.search);
  zhaoAdminState.zhaoPage = Math.min(1000000, Math.max(1, Math.floor(Number(zhaoParams.get('page')) || 1)));
  zhaoAdminState.zhaoSize = [5, 10, 20].includes(Number(zhaoParams.get('size'))) ? Number(zhaoParams.get('size')) : 5;
  zhaoAdminState.zhaoKeyword = (zhaoParams.get('kw') || '').slice(0, 60);
  zhaoUI.zhaoSelect('#zhao-admin-keyword').value = zhaoAdminState.zhaoKeyword; zhaoUI.zhaoSelect('#zhao-admin-size').value = String(zhaoAdminState.zhaoSize);
  const zhaoHead = zhaoUI.zhaoNode('tr'); for (const zhaoTitle of zhaoAdminDefinition.zhaoColumns) { const zhaoCell = zhaoUI.zhaoNode('th', '', zhaoTitle); zhaoCell.scope = 'col'; zhaoHead.append(zhaoCell); }
  zhaoUI.zhaoSelect('#zhao-admin-table-head').append(zhaoHead);
  zhaoUI.zhaoSelect('#zhao-admin-add').addEventListener('click', () => zhaoAdminOpenEditor());
  zhaoUI.zhaoSelect('#zhao-admin-search').addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoAdminState.zhaoKeyword = zhaoUI.zhaoSelect('#zhao-admin-keyword').value.trim(); zhaoAdminState.zhaoPage = 1; zhaoAdminLoad(); });
  zhaoUI.zhaoSelect('#zhao-admin-size').addEventListener('change', (zhaoEvent) => { zhaoAdminState.zhaoSize = Number(zhaoEvent.target.value); zhaoAdminState.zhaoPage = 1; zhaoAdminLoad(); });
  zhaoUI.zhaoSelect('#zhao-admin-reset').addEventListener('click', () => { zhaoAdminState.zhaoKeyword = ''; zhaoAdminState.zhaoPage = 1; zhaoUI.zhaoSelect('#zhao-admin-keyword').value = ''; zhaoAdminLoad(); });
  zhaoUI.zhaoSelect('#zhao-admin-edit-form').addEventListener('submit', zhaoAdminSave);
  for (const zhaoId of ['#zhao-admin-cancel', '#zhao-admin-editor-close']) zhaoUI.zhaoSelect(zhaoId).addEventListener('click', () => { if (!zhaoAdminState.zhaoSaving) zhaoUI.zhaoSelect('#zhao-admin-editor').close(); });
  zhaoUI.zhaoSelect('#zhao-admin-editor').addEventListener('cancel', (zhaoEvent) => { if (zhaoAdminState.zhaoSaving) zhaoEvent.preventDefault(); });
}

async function zhaoAdminInit() {
  document.addEventListener('zhao-auth-expired', zhaoAdminHide);
  document.addEventListener('zhao-auth-denied', zhaoAdminDenied);
  try {
    if (typeof zhaoAdminJavaConfigure === 'function') await zhaoAdminJavaConfigure();
    if (!await zhaoAdminVerify()) return;
    zhaoUI.zhaoSelect('#zhao-admin-status').hidden = true; zhaoUI.zhaoSelect('#zhao-admin-workspace').hidden = false;
    const zhaoLogout = zhaoUI.zhaoSelect('#zhao-admin-logout'); zhaoLogout.hidden = false;
    zhaoLogout.addEventListener('click', async () => {
      zhaoLogout.disabled = true;
      try { await zhaoUI.zhaoRequest('/api/auth/logout', { method: 'POST' }); zhaoUI.zhaoClearSession(); zhaoAdminHide(); zhaoUI.zhaoLogin(true); }
      catch (zhaoError) { if (zhaoError.zhaoStatus !== 401) { zhaoUI.zhaoToast('退出失败，请检查网络后重试。'); zhaoLogout.disabled = false; } }
    });
    if (zhaoAdminState.zhaoEntity === 'index') { zhaoUI.zhaoSelect('#zhao-admin-refresh').addEventListener('click', zhaoAdminDashboard); await zhaoAdminDashboard(); }
    else { zhaoAdminBindManager(); await zhaoAdminLoad(); }
    const zhaoRecheck = () => { if (!document.hidden) zhaoAdminVerify().catch((zhaoError) => zhaoAdminError(zhaoUI.zhaoSelect('#zhao-admin-status'), zhaoError, () => location.reload())); };
    document.addEventListener('visibilitychange', zhaoRecheck);
    window.addEventListener('storage', (zhaoEvent) => { if (zhaoEvent.key === 'zhao-session') zhaoRecheck(); });
  } catch (zhaoError) { zhaoAdminError(zhaoUI.zhaoSelect('#zhao-admin-status'), zhaoError, () => location.reload()); }
}

zhaoAdminInit();
