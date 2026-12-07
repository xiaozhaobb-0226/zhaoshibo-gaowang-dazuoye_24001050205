/*
  文件：admin/js/users.js
  功能：用户管理：列表、搜索、分页、编辑（昵称/状态）、删除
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
let zhaoSelfId = 0;

function zhaoInitial(zhaoUser) {
  const zhaoName = zhaoUser.nickname || zhaoUser.username || 'U';
  return zhaoAdminEscape(String(zhaoName).charAt(0).toUpperCase());
}

function zhaoRoleTag(zhaoRole) {
  return zhaoRole === 'admin'
    ? '<span class="zhao-tag zhao-tag--red">管理员</span>'
    : '<span class="zhao-tag zhao-tag--blue">普通用户</span>';
}

function zhaoStatusTag(zhaoStatus) {
  return Number(zhaoStatus) === 1
    ? '<span class="zhao-tag zhao-tag--green">正常</span>'
    : '<span class="zhao-tag zhao-tag--gray">已禁用</span>';
}

function zhaoRenderTable(zhaoList) {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (!zhaoTbody) return;
  if (!zhaoList || zhaoList.length === 0) {
    zhaoTbody.innerHTML = `<tr><td colspan="8"><div class="zhao-empty"><div class="zhao-empty__icon"><i class="ri-inbox-line"></i></div><div class="zhao-empty__title">暂无用户数据</div></div></td></tr>`;
    return;
  }
  zhaoTbody.innerHTML = zhaoList
    .map(
      (u) => {
        const zhaoIsSelf = u.id === zhaoSelfId;
        return `
      <tr>
        <td><span class="zhao-avatar">${zhaoInitial(u)}</span></td>
        <td>${zhaoAdminEscape(u.username)}${zhaoIsSelf ? ' <span class="zhao-tag zhao-tag--gray">自己</span>' : ''}</td>
        <td>${zhaoAdminEscape(u.nickname || '-')}</td>
        <td>${zhaoAdminEscape(u.phone || '-')}</td>
        <td>${zhaoRoleTag(u.role)}</td>
        <td>${zhaoStatusTag(u.status)}</td>
        <td>${zhaoAdminFormatTime(u.createdAt)}</td>
        <td>
          <div class="zhao-table__actions">
            <button class="zhao-btn zhao-btn--sm" type="button" data-edit="${u.id}"><i class="ri-edit-line"></i>编辑</button>
            <button class="zhao-btn zhao-btn--sm zhao-btn--danger" type="button" data-del="${u.id}" ${zhaoIsSelf ? 'disabled' : ''}><i class="ri-delete-bin-line"></i>删除</button>
          </div>
        </td>
      </tr>`;
      }
    )
    .join('');

  zhaoTbody.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => zhaoOpenForm(Number(b.getAttribute('data-edit'))))
  );
  zhaoTbody.querySelectorAll('[data-del]').forEach((b) => {
    if (b.disabled) return;
    b.addEventListener('click', () => zhaoDeleteUser(Number(b.getAttribute('data-del'))));
  });
}

async function zhaoLoad() {
  const zhaoTbody = zhaoContent.querySelector('#zhaoTableBody');
  if (zhaoTbody) zhaoTbody.innerHTML = `<tr><td colspan="8"><div class="zhao-table-loading"><i class="ri-loader-4-line"></i> 加载中…</div></td></tr>`;
  try {
    const zhaoParams = new URLSearchParams({ page: zhaoState.page, size: zhaoState.size });
    if (zhaoState.kw) zhaoParams.set('kw', zhaoState.kw);
    const zhaoData = await zhaoAdminApi(`/api/admin/users?${zhaoParams.toString()}`);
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
 * 打开编辑用户模态框（仅昵称 + 状态，角色不可改）
 */
function zhaoOpenForm(zhaoUserId) {
  const zhaoUser = zhaoState.rows.find((u) => u.id === zhaoUserId) || { nickname: '', status: 1, role: 'user', username: '' };
  const zhaoBody = `
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">用户名</label>
      <input class="zhao-form-row__input" value="${zhaoAdminEscape(zhaoUser.username)}" disabled />
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">角色</label>
      <input class="zhao-form-row__input" value="${zhaoUser.role === 'admin' ? '管理员' : '普通用户'}" disabled />
      <div class="zhao-form-row__error" style="color:#6b7280;">角色不可在后台修改</div>
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">昵称<span class="zhao-required">*</span></label>
      <input class="zhao-form-row__input" id="f_nickname" value="${zhaoAdminEscape(zhaoUser.nickname || '')}" maxlength="20" />
    </div>
    <div class="zhao-form-row">
      <label class="zhao-form-row__label">状态<span class="zhao-required">*</span></label>
      <select class="zhao-form-row__select" id="f_status">
        <option value="1" ${Number(zhaoUser.status) === 1 ? 'selected' : ''}>正常</option>
        <option value="0" ${Number(zhaoUser.status) === 0 ? 'selected' : ''}>禁用</option>
      </select>
    </div>
    <div class="zhao-form-row__error" id="f_error"></div>`;

  zhaoAdminOpenModal('编辑用户', zhaoBody, async (zhaoMaskEl) => {
    const zhaoPayload = {
      nickname: zhaoMaskEl.querySelector('#f_nickname').value.trim(),
      status: Number(zhaoMaskEl.querySelector('#f_status').value)
    };
    const zhaoErrorEl = zhaoMaskEl.querySelector('#f_error');
    if (!zhaoPayload.nickname) { zhaoErrorEl.textContent = '昵称不能为空'; return false; }
    if (zhaoPayload.nickname.length > 20) { zhaoErrorEl.textContent = '昵称不能超过 20 个字符'; return false; }
    zhaoErrorEl.textContent = '';
    try {
      await zhaoAdminApi(`/api/admin/users/${zhaoUserId}`, { method: 'PUT', body: JSON.stringify(zhaoPayload) });
      zhaoAdminToast('用户已更新', 'success');
      zhaoLoad();
      return true;
    } catch (zhaoError) {
      zhaoErrorEl.textContent = zhaoError.message || '保存失败';
      return false;
    }
  });
}

async function zhaoDeleteUser(zhaoId) {
  if (zhaoId === zhaoSelfId) {
    zhaoAdminToast('不能删除当前登录的管理员自己', 'error');
    return;
  }
  const zhaoOk = await zhaoAdminConfirm('确定删除该用户吗？存在订单的用户无法删除。');
  if (!zhaoOk) return;
  try {
    await zhaoAdminApi(`/api/admin/users/${zhaoId}`, { method: 'DELETE' });
    zhaoAdminToast('用户已删除', 'success');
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
}

async function zhaoInit() {
  const zhaoResult = await zhaoAdminStart('users');
  if (!zhaoResult) return;
  zhaoContent = zhaoResult.content;
  zhaoSelfId = (zhaoResult.user && zhaoResult.user.id) || 0;

  zhaoContent.innerHTML = `
    <div class="zhao-card-box">
      <div class="zhao-toolbar">
        <div class="zhao-toolbar__search">
          <i class="ri-search-line"></i>
          <input id="zhaoKw" type="text" placeholder="搜索用户名 / 昵称 / 手机号" />
        </div>
        <div class="zhao-toolbar__spacer"></div>
      </div>
      <div class="zhao-table-wrap">
        <table class="zhao-table">
          <thead>
            <tr>
              <th style="width:56px;">头像</th><th>用户名</th><th>昵称</th><th>手机号</th>
              <th>角色</th><th>状态</th><th>注册时间</th><th style="width:140px;">操作</th>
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
