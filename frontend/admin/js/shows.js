/*
  文件：admin/js/shows.js
  功能：演出管理：列表、搜索、分页、新增、编辑、删除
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

const zhaoState = { page: 1, kw: '', size: 10, categories: [] };
let zhaoContent = null;

/**
 * 后台存储时间 2026-12-19 19:30 → 2026-12-19T19:30（datetime-local 控件值）
 */
function zhaoToLocalInput(zhaoValue) {
  const zhaoMatched = String(zhaoValue || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/);
  return zhaoMatched ? `${zhaoMatched[1]}T${zhaoMatched[2]}` : '';
}

/**
 * datetime-local 控件值 2026-12-19T19:30 → 2026-12-19 19:30
 */
function zhaoFromLocalInput(zhaoValue) {
  return String(zhaoValue || '').replace('T', ' ');
}

/**
 * 状态徽章
 */
function zhaoStatusTag(zhaoStatus) {
  return Number(zhaoStatus) === 1
    ? '<span class="zhao-tag zhao-tag--green">已上架</span>'
    : '<span class="zhao-tag zhao-tag--gray">已下架</span>';
}

/**
 * 加载分类下拉数据（只加载一次）
 */
async function zhaoLoadCategories() {
  if (zhaoState.categories.length) return zhaoState.categories;
  try {
    const zhaoData = await zhaoAdminApi('/api/admin/categories?page=1&size=100');
    zhaoState.categories = zhaoData.list || [];
  } catch (zhaoError) {
    zhaoAdminToast(zhaoError.message || '分类加载失败', 'error');
  }
  return zhaoState.categories;
}

function zhaoRenderTable(zhaoList) {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (!zhaoTbody) return;
  if (!zhaoList || zhaoList.length === 0) {
    zhaoTbody.innerHTML = `<tr><td colspan="8"><div class="zhao-empty"><div class="zhao-empty__icon"><i class="ri-inbox-line"></i></div><div class="zhao-empty__title">暂无演出数据</div></div></td></tr>`;
    return;
  }
  zhaoTbody.innerHTML = zhaoList
    .map(
      (s) => `
      <tr>
        <td><img class="zhao-table__cover" src="${zhaoAdminEscape(s.cover)}" alt="封面" onerror="this.src='../images/covers/damai/show-01.jpg'" /></td>
        <td><span class="zhao-table__title" title="${zhaoAdminEscape(s.title)}">${zhaoAdminEscape(s.title)}</span></td>
        <td>${zhaoAdminEscape(s.categoryName || '-')}</td>
        <td>${zhaoAdminEscape(s.city)} · ${zhaoAdminEscape(s.venue)}</td>
        <td>${zhaoAdminFormatTime(s.showTime)}</td>
        <td>¥${zhaoAdminEscape(s.priceMin)} - ¥${zhaoAdminEscape(s.priceMax)}</td>
        <td>${zhaoStatusTag(s.status)}</td>
        <td>
          <div class="zhao-table__actions">
            <button class="zhao-btn zhao-btn--sm" type="button" data-edit="${s.id}"><i class="ri-edit-line"></i>编辑</button>
            <button class="zhao-btn zhao-btn--sm zhao-btn--danger" type="button" data-del="${s.id}"><i class="ri-delete-bin-line"></i>删除</button>
          </div>
        </td>
      </tr>`
    )
    .join('');

  zhaoTbody.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => zhaoOpenForm(Number(b.getAttribute('data-edit'))))
  );
  zhaoTbody.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => zhaoDeleteShow(Number(b.getAttribute('data-del'))))
  );
}

async function zhaoLoad() {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (zhaoTbody) zhaoTbody.innerHTML = `<tr><td colspan="8"><div class="zhao-table-loading"><i class="ri-loader-4-line"></i> 加载中…</div></td></tr>`;
  try {
    const zhaoParams = new URLSearchParams({ page: zhaoState.page, size: zhaoState.size });
    if (zhaoState.kw) zhaoParams.set('kw', zhaoState.kw);
    const zhaoData = await zhaoAdminApi(`/api/admin/shows?${zhaoParams.toString()}`);
    zhaoRenderTable(zhaoData.list || []);
    zhaoAdminRenderPagination(zhaoContent.querySelector('#zhaoPagination'), zhaoData, (zhaoP) => {
      zhaoState.page = zhaoP;
      zhaoLoad();
    });
  } catch (zhaoError) {
    zhaoAdminToast(zhaoError.message || '加载失败', 'error');
  }
}

/**
 * 打开新增 / 编辑表单模态框
 */
async function zhaoOpenForm(zhaoEditId) {
  await zhaoLoadCategories();
  const zhaoIsEdit = Boolean(zhaoEditId);
  let zhaoShow = { title: '', categoryId: '', city: '', venue: '', showTime: '', priceMin: '', priceMax: '', cover: '', description: '', status: 1 };
  if (zhaoIsEdit) {
    // 从列表中取已有行（避免额外请求）；若找不到则请求详情
    const zhaoRows = zhaoContent.querySelectorAll('#zhaoTableBody tr');
    // 简单起见重新拉取当前页数据中匹配的行
    try {
      const zhaoParams = new URLSearchParams({ page: 1, size: 100 });
      const zhaoData = await zhaoAdminApi(`/api/admin/shows?${zhaoParams.toString()}`);
      zhaoShow = (zhaoData.list || []).find((s) => s.id === zhaoEditId) || zhaoShow;
    } catch {
      /* 保持空对象 */
    }
  }

  const zhaoCategoryOptions = zhaoState.categories
    .map((c) => `<option value="${c.id}" ${Number(c.id) === Number(zhaoShow.categoryId) ? 'selected' : ''}>${zhaoAdminEscape(c.name)}</option>`)
    .join('');

  const zhaoBody = `
    <div class="zhao-form-grid">
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">演出标题<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_title" value="${zhaoAdminEscape(zhaoShow.title)}" maxlength="60" />
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">分类<span class="zhao-required">*</span></label>
        <select class="zhao-form-row__select" id="f_categoryId">${zhaoCategoryOptions}</select>
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">城市<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_city" value="${zhaoAdminEscape(zhaoShow.city)}" maxlength="20" />
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">场馆<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_venue" value="${zhaoAdminEscape(zhaoShow.venue)}" maxlength="40" />
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">演出时间<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_showTime" type="datetime-local" value="${zhaoToLocalInput(zhaoShow.showTime)}" />
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">状态<span class="zhao-required">*</span></label>
        <select class="zhao-form-row__select" id="f_status">
          <option value="1" ${Number(zhaoShow.status) === 1 ? 'selected' : ''}>上架</option>
          <option value="0" ${Number(zhaoShow.status) === 0 ? 'selected' : ''}>下架</option>
        </select>
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">最低价(元)<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_priceMin" type="number" min="0" step="0.01" value="${zhaoAdminEscape(zhaoShow.priceMin)}" />
      </div>
      <div class="zhao-form-row">
        <label class="zhao-form-row__label">最高价(元)<span class="zhao-required">*</span></label>
        <input class="zhao-form-row__input" id="f_priceMax" type="number" min="0" step="0.01" value="${zhaoAdminEscape(zhaoShow.priceMax)}" />
      </div>
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">封面路径</label>
      <input class="zhao-form-row__input" id="f_cover" value="${zhaoAdminEscape(zhaoShow.cover)}" placeholder="/images/covers/damai/show-01.jpg" />
      <div class="zhao-form-row__error" style="color:#6b7280;">填写站内图片相对路径，留空使用默认封面</div>
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">演出介绍</label>
      <textarea class="zhao-form-row__textarea" id="f_description" maxlength="300">${zhaoAdminEscape(zhaoShow.description)}</textarea>
    </div>
    <div class="zhao-form-row__error" id="f_error"></div>`;

  const zhaoModal = zhaoAdminOpenModal(zhaoIsEdit ? '编辑演出' : '新增演出', zhaoBody, async (zhaoMaskEl) => {
    const zhaoPayload = {
      title: zhaoMaskEl.querySelector('#f_title').value.trim(),
      categoryId: Number(zhaoMaskEl.querySelector('#f_categoryId').value),
      city: zhaoMaskEl.querySelector('#f_city').value.trim(),
      venue: zhaoMaskEl.querySelector('#f_venue').value.trim(),
      showTime: zhaoFromLocalInput(zhaoMaskEl.querySelector('#f_showTime').value),
      priceMin: Number(zhaoMaskEl.querySelector('#f_priceMin').value),
      priceMax: Number(zhaoMaskEl.querySelector('#f_priceMax').value),
      cover: zhaoMaskEl.querySelector('#f_cover').value.trim(),
      description: zhaoMaskEl.querySelector('#f_description').value.trim(),
      status: Number(zhaoMaskEl.querySelector('#f_status').value)
    };
    const zhaoErrorEl = zhaoMaskEl.querySelector('#f_error');
    if (!zhaoPayload.title) { zhaoErrorEl.textContent = '请输入演出标题'; return false; }
    if (!zhaoPayload.city || !zhaoPayload.venue) { zhaoErrorEl.textContent = '城市和场馆不能为空'; return false; }
    if (!zhaoPayload.showTime) { zhaoErrorEl.textContent = '请选择演出时间'; return false; }
    if (!Number.isFinite(zhaoPayload.priceMin) || zhaoPayload.priceMin < 0) { zhaoErrorEl.textContent = '最低价不合法'; return false; }
    if (!Number.isFinite(zhaoPayload.priceMax) || zhaoPayload.priceMax < zhaoPayload.priceMin) { zhaoErrorEl.textContent = '最高价需不小于最低价'; return false; }
    zhaoErrorEl.textContent = '';

    try {
      if (zhaoIsEdit) {
        await zhaoAdminApi(`/api/admin/shows/${zhaoEditId}`, { method: 'PUT', body: JSON.stringify(zhaoPayload) });
        zhaoAdminToast('演出已更新', 'success');
      } else {
        await zhaoAdminApi('/api/admin/shows', { method: 'POST', body: JSON.stringify(zhaoPayload) });
        zhaoAdminToast('演出已新增', 'success');
        zhaoState.page = 1;
      }
      zhaoLoad();
      return true;
    } catch (zhaoError) {
      zhaoErrorEl.textContent = zhaoError.message || '保存失败';
      return false;
    }
  });
  return zhaoModal;
}

async function zhaoDeleteShow(zhaoId) {
  const zhaoOk = await zhaoAdminConfirm('确定删除该演出吗？已有订单的演出无法删除。');
  if (!zhaoOk) return;
  try {
    await zhaoAdminApi(`/api/admin/shows/${zhaoId}`, { method: 'DELETE' });
    zhaoAdminToast('演出已删除', 'success');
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
  const zhaoResult = await zhaoAdminStart('shows');
  if (!zhaoResult) return;
  zhaoContent = zhaoResult.content;

  zhaoContent.innerHTML = `
    <div class="zhao-card-box">
      <div class="zhao-toolbar">
        <div class="zhao-toolbar__search">
          <i class="ri-search-line"></i>
          <input id="zhaoKw" type="text" placeholder="搜索演出标题 / 城市 / 场馆" />
        </div>
        <div class="zhao-toolbar__spacer"></div>
        <button class="zhao-btn zhao-btn--primary" id="zhaoAddBtn" type="button"><i class="ri-add-line"></i>新增演出</button>
      </div>
      <div class="zhao-table-wrap">
        <table class="zhao-table">
          <thead>
            <tr>
              <th style="width:64px;">封面</th><th>演出标题</th><th>分类</th><th>城市 / 场馆</th>
              <th>演出时间</th><th>票价</th><th>状态</th><th style="width:140px;">操作</th>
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
