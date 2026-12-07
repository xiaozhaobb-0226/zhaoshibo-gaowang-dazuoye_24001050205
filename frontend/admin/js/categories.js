/*
  文件：admin/js/categories.js
  功能：分类管理：列表、搜索、分页、新增、编辑、删除
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-07
*/

import {
  zhaoAdminStart,
  zhaoAdminApi,
  zhaoAdminToast,
  zhaoAdminEscape,
  zhaoAdminRenderPagination,
  zhaoAdminOpenModal,
  zhaoAdminConfirm,
  zhaoAdminFormatTime
} from './admin-common.js';

const zhaoState = { page: 1, kw: '', size: 10, rows: [] };
let zhaoContent = null;

function zhaoRenderTable(zhaoList) {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (!zhaoTbody) return;
  if (!zhaoList || zhaoList.length === 0) {
    zhaoTbody.innerHTML = `<tr><td colspan="6"><div class="zhao-empty"><div class="zhao-empty__icon"><i class="ri-inbox-line"></i></div><div class="zhao-empty__title">暂无分类数据</div></div></td></tr>`;
    return;
  }
  zhaoTbody.innerHTML = zhaoList
    .map(
      (c) => `
      <tr>
        <td>
          <span class="zhao-table__icon-chip"><i class="ri-apps-line"></i></span>
          <span class="zhao-table__title" title="${zhaoAdminEscape(c.name)}">${zhaoAdminEscape(c.name)}</span>
        </td>
        <td><span class="zhao-table__mono">${zhaoAdminEscape(c.icon || '-')}</span></td>
        <td>${zhaoAdminEscape(c.sort)}</td>
        <td><span class="zhao-tag zhao-tag--blue">${zhaoAdminEscape(c.showCount)} 场</span></td>
        <td>${zhaoAdminFormatTime(c.createdAt)}</td>
        <td>
          <div class="zhao-table__actions">
            <button class="zhao-btn zhao-btn--sm" type="button" data-edit="${c.id}"><i class="ri-edit-line"></i>编辑</button>
            <button class="zhao-btn zhao-btn--sm zhao-btn--danger" type="button" data-del="${c.id}"><i class="ri-delete-bin-line"></i>删除</button>
          </div>
        </td>
      </tr>`
    )
    .join('');

  zhaoTbody.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => zhaoOpenForm(Number(b.getAttribute('data-edit'))))
  );
  zhaoTbody.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => zhaoDeleteCategory(Number(b.getAttribute('data-del'))))
  );
}

async function zhaoLoad() {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (zhaoTbody) zhaoTbody.innerHTML = `<tr><td colspan="6"><div class="zhao-table-loading"><i class="ri-loader-4-line"></i> 加载中…</div></td></tr>`;
  try {
    const zhaoParams = new URLSearchParams({ page: zhaoState.page, size: zhaoState.size });
    if (zhaoState.kw) zhaoParams.set('kw', zhaoState.kw);
    const zhaoData = await zhaoAdminApi(`/api/admin/categories?${zhaoParams.toString()}`);
    zhaoState.rows = zhaoData.list || [];
    zhaoRenderTable(zhaoState.rows);
    zhaoAdminRenderPagination(zhaoContent.querySelector('#zhaoPagination'), zhaoData, (zhaoP) => {
      zhaoState.page = zhaoP;
      zhaoLoad();
    });
  } catch (zhaoError) {
    zhaoAdminToast(zhaoError.message || '加载失败', 'error');
  }
}

/**
 * 打开新增 / 编辑分类表单模态框
 */
function zhaoOpenForm(zhaoEditId) {
  const zhaoIsEdit = Boolean(zhaoEditId);
  const zhaoCat = zhaoIsEdit
    ? zhaoState.rows.find((c) => c.id === zhaoEditId) || { name: '', icon: '', sort: 0 }
    : { name: '', icon: '', sort: 0 };

  const zhaoBody = `
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">分类名称<span class="zhao-required">*</span></label>
      <input class="zhao-form-row__input" id="f_name" value="${zhaoAdminEscape(zhaoCat.name || '')}" maxlength="20" placeholder="如：演唱会" />
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">图标标识</label>
      <input class="zhao-form-row__input" id="f_icon" value="${zhaoAdminEscape(zhaoCat.icon || '')}" maxlength="40" placeholder="如：icon-concert" />
      <div class="zhao-form-row__error" style="color:#6b7280;">自定义图标类名，留空不影响前台展示</div>
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">排序<span class="zhao-required">*</span></label>
      <input class="zhao-form-row__input" id="f_sort" type="number" step="1" value="${zhaoAdminEscape(zhaoCat.sort)}" placeholder="数字越小越靠前" />
    </div>
    <div class="zhao-form-row__error" id="f_error"></div>`;

  zhaoAdminOpenModal(zhaoIsEdit ? '编辑分类' : '新增分类', zhaoBody, async (zhaoMaskEl) => {
    const zhaoName = zhaoMaskEl.querySelector('#f_name').value.trim();
    const zhaoIcon = zhaoMaskEl.querySelector('#f_icon').value.trim();
    const zhaoSortRaw = zhaoMaskEl.querySelector('#f_sort').value;
    const zhaoErrorEl = zhaoMaskEl.querySelector('#f_error');
    if (!zhaoName) { zhaoErrorEl.textContent = '请输入分类名称'; return false; }
    if (zhaoName.length > 20) { zhaoErrorEl.textContent = '分类名称不能超过 20 个字符'; return false; }
    if (zhaoSortRaw === '' || !Number.isInteger(Number(zhaoSortRaw))) { zhaoErrorEl.textContent = '排序值必须为整数'; return false; }
    zhaoErrorEl.textContent = '';

    const zhaoPayload = { name: zhaoName, icon: zhaoIcon, sort: Number(zhaoSortRaw) };
    try {
      if (zhaoIsEdit) {
        await zhaoAdminApi(`/api/admin/categories/${zhaoEditId}`, { method: 'PUT', body: JSON.stringify(zhaoPayload) });
        zhaoAdminToast('分类已更新', 'success');
      } else {
        await zhaoAdminApi('/api/admin/categories', { method: 'POST', body: JSON.stringify(zhaoPayload) });
        zhaoAdminToast('分类已新增', 'success');
        zhaoState.page = 1;
      }
      zhaoLoad();
      return true;
    } catch (zhaoError) {
      zhaoErrorEl.textContent = zhaoError.message || '保存失败';
      return false;
    }
  });
}

async function zhaoDeleteCategory(zhaoId) {
  const zhaoCat = zhaoState.rows.find((c) => c.id === zhaoId);
  const zhaoName = zhaoCat ? zhaoCat.name : '该分类';
  const zhaoOk = await zhaoAdminConfirm(`确定删除分类「${zhaoName}」吗？分类下仍有演出时无法删除。`);
  if (!zhaoOk) return;
  try {
    await zhaoAdminApi(`/api/admin/categories/${zhaoId}`, { method: 'DELETE' });
    zhaoAdminToast('分类已删除', 'success');
    zhaoLoad();
  } catch (zhaoError) {
    zhaoAdminToast(zhaoError.message || '删除失败', 'error');
  }
}

function zhaoBindToolbar() {
  const zhaoSearchInput = zhaoContent.querySelector('#zhaoKw');
  let zhaoTimer = null;
  zhaoSearchInput.addEventListener('input', () => {
    clearTimeout(zhaoTimer);
    zhaoTimer = setTimeout(() => {
      zhaoState.kw = zhaoSearchInput.value.trim();
      zhaoState.page = 1;
      zhaoLoad();
    }, 350);
  });
  zhaoContent.querySelector('#zhaoAddBtn').addEventListener('click', () => zhaoOpenForm(0));
}

async function zhaoInit() {
  const zhaoResult = await zhaoAdminStart('categories');
  if (!zhaoResult) return;
  zhaoContent = zhaoResult.content;

  zhaoContent.innerHTML = `
    <div class="zhao-card-box">
      <div class="zhao-toolbar">
        <div class="zhao-toolbar__search">
          <i class="ri-search-line"></i>
          <input id="zhaoKw" type="text" placeholder="搜索分类名称 / 图标" />
        </div>
        <div class="zhao-toolbar__spacer"></div>
        <button class="zhao-btn zhao-btn--primary" id="zhaoAddBtn" type="button"><i class="ri-add-line"></i>新增分类</button>
      </div>
      <div class="zhao-table-wrap">
        <table class="zhao-table">
          <thead>
            <tr>
              <th>分类名称</th><th>图标标识</th><th>排序</th><th>演出数量</th><th>创建时间</th><th style="width:140px;">操作</th>
            </tr>
          </thead>
          <tbody id="zhaoTableBody"></tbody>
        </table>
      </div>
      <div class="zhao-pagination" id="zhaoPagination"></div>
    </div>`;

  zhaoBindToolbar();
  zhaoLoad();
}

zhaoInit();
