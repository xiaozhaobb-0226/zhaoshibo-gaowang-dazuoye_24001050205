/*
  文件：admin/js/orders.js
  功能：订单管理：列表、搜索、状态筛选、分页、修改订单状态、删除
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

const ZHAO_ORDER_STATUS_MAP = {
  pending: { label: '待支付', tag: 'zhao-tag--orange' },
  paid: { label: '已支付', tag: 'zhao-tag--green' },
  cancelled: { label: '已取消', tag: 'zhao-tag--gray' },
  refunded: { label: '已退款', tag: 'zhao-tag--blue' }
};

const zhaoState = { page: 1, kw: '', status: '', size: 10, rows: [] };
let zhaoContent = null;

function zhaoStatusTag(zhaoStatus) {
  const zhaoInfo = ZHAO_ORDER_STATUS_MAP[zhaoStatus] || { label: zhaoStatus || '-', tag: 'zhao-tag--gray' };
  return `<span class="zhao-tag ${zhaoInfo.tag}">${zhaoAdminEscape(zhaoInfo.label)}</span>`;
}

function zhaoRenderTable(zhaoList) {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (!zhaoTbody) return;
  if (!zhaoList || zhaoList.length === 0) {
    zhaoTbody.innerHTML = `<tr><td colspan="9"><div class="zhao-empty"><div class="zhao-empty__icon"><i class="ri-inbox-line"></i></div><div class="zhao-empty__title">暂无订单数据</div></div></td></tr>`;
    return;
  }
  zhaoTbody.innerHTML = zhaoList
    .map(
      (o) => `
      <tr>
        <td><span class="zhao-table__mono" title="${zhaoAdminEscape(o.orderNo)}">${zhaoAdminEscape(o.orderNo)}</span></td>
        <td>${zhaoAdminEscape(o.nickname || o.username || '-')}<div class="zhao-table__sub">${zhaoAdminEscape(o.username || '')}</div></td>
        <td><span class="zhao-table__title" title="${zhaoAdminEscape(o.showTitle)}">${zhaoAdminEscape(o.showTitle)}</span></td>
        <td>${zhaoAdminFormatTime(o.sessionTime)}</td>
        <td>${zhaoAdminEscape(o.ticketType)} × ${zhaoAdminEscape(o.quantity)}</td>
        <td><b>¥${zhaoAdminEscape(o.amount)}</b></td>
        <td>${zhaoStatusTag(o.status)}</td>
        <td>${zhaoAdminFormatTime(o.createdAt)}</td>
        <td>
          <div class="zhao-table__actions">
            <button class="zhao-btn zhao-btn--sm" type="button" data-edit="${o.id}"><i class="ri-edit-line"></i>改状态</button>
            <button class="zhao-btn zhao-btn--sm zhao-btn--danger" type="button" data-del="${o.id}"><i class="ri-delete-bin-line"></i>删除</button>
          </div>
        </td>
      </tr>`
    )
    .join('');

  zhaoTbody.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => zhaoOpenForm(Number(b.getAttribute('data-edit'))))
  );
  zhaoTbody.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => zhaoDeleteOrder(Number(b.getAttribute('data-del'))))
  );
}

async function zhaoLoad() {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (zhaoTbody) zhaoTbody.innerHTML = `<tr><td colspan="9"><div class="zhao-table-loading"><i class="ri-loader-4-line"></i> 加载中…</div></td></tr>`;
  try {
    const zhaoParams = new URLSearchParams({ page: zhaoState.page, size: zhaoState.size });
    if (zhaoState.kw) zhaoParams.set('kw', zhaoState.kw);
    if (zhaoState.status) zhaoParams.set('status', zhaoState.status);
    const zhaoData = await zhaoAdminApi(`/api/admin/orders?${zhaoParams.toString()}`);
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
 * 打开修改订单状态模态框
 */
function zhaoOpenForm(zhaoOrderId) {
  const zhaoOrder = zhaoState.rows.find((o) => o.id === zhaoOrderId) || { status: 'pending', orderNo: '' };
  const zhaoOptions = Object.keys(ZHAO_ORDER_STATUS_MAP)
    .map(
      (k) =>
        `<option value="${k}" ${zhaoOrder.status === k ? 'selected' : ''}>${ZHAO_ORDER_STATUS_MAP[k].label}</option>`
    )
    .join('');

  const zhaoBody = `
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">订单号</label>
      <input class="zhao-form-row__input" value="${zhaoAdminEscape(zhaoOrder.orderNo)}" disabled />
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">订单状态<span class="zhao-required">*</span></label>
      <select class="zhao-form-row__select" id="f_status">${zhaoOptions}</select>
    </div>
    <div class="zhao-form-row__error" id="f_error"></div>`;

  zhaoAdminOpenModal('修改订单状态', zhaoBody, async (zhaoMaskEl) => {
    const zhaoPayload = { status: zhaoMaskEl.querySelector('#f_status').value };
    const zhaoErrorEl = zhaoMaskEl.querySelector('#f_error');
    try {
      await zhaoAdminApi(`/api/admin/orders/${zhaoOrderId}`, { method: 'PUT', body: JSON.stringify(zhaoPayload) });
      zhaoAdminToast('订单状态已更新', 'success');
      zhaoLoad();
      return true;
    } catch (zhaoError) {
      zhaoErrorEl.textContent = zhaoError.message || '保存失败';
      return false;
    }
  });
}

async function zhaoDeleteOrder(zhaoId) {
  const zhaoOk = await zhaoAdminConfirm('确定删除该订单吗？此操作不可恢复。');
  if (!zhaoOk) return;
  try {
    await zhaoAdminApi(`/api/admin/orders/${zhaoId}`, { method: 'DELETE' });
    zhaoAdminToast('订单已删除', 'success');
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
  const zhaoStatusSelect = zhaoContent.querySelector('#zhaoStatus');
  zhaoStatusSelect.addEventListener('change', () => {
    zhaoState.status = zhaoStatusSelect.value;
    zhaoState.page = 1;
    zhaoLoad();
  });
}

async function zhaoInit() {
  const zhaoResult = await zhaoAdminStart('orders');
  if (!zhaoResult) return;
  zhaoContent = zhaoResult.content;

  zhaoContent.innerHTML = `
    <div class="zhao-card-box">
      <div class="zhao-toolbar">
        <div class="zhao-toolbar__search">
          <i class="ri-search-line"></i>
          <input id="zhaoKw" type="text" placeholder="搜索订单号 / 用户名 / 演出" />
        </div>
        <select class="zhao-toolbar__select" id="zhaoStatus">
          <option value="">全部状态</option>
          <option value="pending">待支付</option>
          <option value="paid">已支付</option>
          <option value="cancelled">已取消</option>
          <option value="refunded">已退款</option>
        </select>
        <div class="zhao-toolbar__spacer"></div>
      </div>
      <div class="zhao-table-wrap">
        <table class="zhao-table">
          <thead>
            <tr>
              <th>订单号</th><th>下单人</th><th>演出</th><th>场次</th>
              <th>票档 / 数量</th><th>金额</th><th>状态</th><th>下单时间</th><th style="width:150px;">操作</th>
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
