/*
  文件：admin/js/admin-common.js
  功能：后台公共脚本：统一请求（401/403 拦截跳登录）、鉴权守卫、侧栏与顶栏注入、分页/模态框/确认框/Toast 工具
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-07
*/

import { ZHAO_API_BASE, ZHAO_TOKEN_KEY, ZHAO_USER_KEY } from '../../js/config.js';

const ZHAO_ADMIN_LOGIN = 'login.html';

// 侧栏菜单
const ZHAO_ADMIN_NAV = [
  { key: 'dashboard', label: '仪表盘', icon: 'ri-dashboard-line', href: 'dashboard.html' },
  { key: 'shows', label: '演出管理', icon: 'ri-ticket-line', href: 'shows.html' },
  { key: 'orders', label: '订单管理', icon: 'ri-file-list-3-line', href: 'orders.html' },
  { key: 'users', label: '用户管理', icon: 'ri-user-settings-line', href: 'users.html' },
  { key: 'categories', label: '分类管理', icon: 'ri-apps-line', href: 'categories.html' }
];

let zhaoAdminCurrentUser = null;

/**
 * 是否处于登录页（避免 401 时循环跳转）
 */
function zhaoAdminOnLoginPage() {
  const zhaoPage = (location.pathname.split('/').pop() || '').toLowerCase();
  return zhaoPage === ZHAO_ADMIN_LOGIN;
}

/**
 * 跳转后台登录页（带上当前地址作为回跳）
 */
function zhaoAdminRedirectLogin() {
  if (zhaoAdminOnLoginPage()) return;
  const zhaoRedirect = (location.pathname.split('/').pop() || 'dashboard.html') + location.search;
  localStorage.removeItem(ZHAO_TOKEN_KEY);
  localStorage.removeItem(ZHAO_USER_KEY);
  window.location.replace(`${ZHAO_ADMIN_LOGIN}?redirect=${encodeURIComponent(zhaoRedirect)}`);
}

/**
 * 转义 HTML
 */
function zhaoAdminEscape(zhaoValue) {
  return String(zhaoValue === null || zhaoValue === undefined ? '' : zhaoValue)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Toast 轻提示
 */
function zhaoAdminToast(zhaoMessage, zhaoType = 'info') {
  if (!zhaoMessage) return;
  let zhaoWrap = document.querySelector('.zhao-toast-wrap');
  if (!zhaoWrap) {
    zhaoWrap = document.createElement('div');
    zhaoWrap.className = 'zhao-toast-wrap';
    document.body.appendChild(zhaoWrap);
  }
  const zhaoItem = document.createElement('div');
  zhaoItem.className = `zhao-toast zhao-toast--${zhaoType}`;
  zhaoItem.innerHTML = `<i class="ri-${zhaoType === 'success' ? 'check' : zhaoType === 'error' ? 'error-warning' : 'information'}-line"></i><span>${zhaoAdminEscape(
    zhaoMessage
  )}</span>`;
  zhaoWrap.appendChild(zhaoItem);
  requestAnimationFrame(() => zhaoItem.classList.add('zhao-toast--show'));
  setTimeout(() => {
    zhaoItem.classList.remove('zhao-toast--show');
    setTimeout(() => zhaoItem.remove(), 260);
  }, 2200);
}

/**
 * 统一请求：自动带 token，401 清登录态跳后台登录，403 提示并跳登录
 */
async function zhaoAdminApi(zhaoPath, zhaoOptions = {}) {
  const zhaoUrl = /^https?:\/\//i.test(zhaoPath) ? zhaoPath : `${ZHAO_API_BASE}${zhaoPath}`;
  const zhaoHeaders = Object.assign({ Accept: 'application/json' }, zhaoOptions.headers || {});
  if (
    zhaoOptions.body !== undefined &&
    zhaoOptions.body !== null &&
    typeof zhaoOptions.body === 'string' &&
    !zhaoHeaders['Content-Type']
  ) {
    zhaoHeaders['Content-Type'] = 'application/json';
  }
  const zhaoToken = localStorage.getItem(ZHAO_TOKEN_KEY);
  if (zhaoToken && !zhaoHeaders.Authorization) {
    zhaoHeaders.Authorization = `Bearer ${zhaoToken}`;
  }

  let zhaoRes;
  try {
    zhaoRes = await fetch(zhaoUrl, Object.assign({}, zhaoOptions, { headers: zhaoHeaders }));
  } catch {
    throw new Error('网络连接失败，请确认后端服务已启动');
  }

  let zhaoBody = null;
  try {
    zhaoBody = await zhaoRes.json();
  } catch {
    zhaoBody = null;
  }

  if (zhaoRes.status === 401 || zhaoRes.status === 403) {
    const zhaoMessage = (zhaoBody && zhaoBody.message) || (zhaoRes.status === 403 ? '无权限访问' : '登录状态已失效');
    zhaoAdminToast(zhaoMessage, 'error');
    zhaoAdminRedirectLogin();
    throw new Error(zhaoMessage);
  }
  if (!zhaoBody || typeof zhaoBody.code !== 'number') {
    throw new Error(`请求失败（HTTP ${zhaoRes.status}）`);
  }
  if (zhaoBody.code !== 0) {
    throw new Error(zhaoBody.message || '请求失败，请稍后重试');
  }
  return zhaoBody.data;
}

/**
 * 鉴权守卫：校验本地 token 并拉取当前用户，非管理员则退出并跳转登录
 * @returns {Promise<object|null>} 当前管理员用户，失败返回 null（已跳转）
 */
async function zhaoAdminGuard() {
  const zhaoToken = localStorage.getItem(ZHAO_TOKEN_KEY);
  if (!zhaoToken) {
    zhaoAdminRedirectLogin();
    return null;
  }
  try {
    const zhaoUser = await zhaoAdminApi('/api/auth/me');
    if (!zhaoUser || zhaoUser.role !== 'admin') {
      zhaoAdminToast('该账号无管理员权限', 'error');
      localStorage.removeItem(ZHAO_TOKEN_KEY);
      localStorage.removeItem(ZHAO_USER_KEY);
      zhaoAdminRedirectLogin();
      return null;
    }
    zhaoAdminCurrentUser = zhaoUser;
    return zhaoUser;
  } catch {
    return null;
  }
}

/**
 * 注入侧栏与顶栏
 */
function zhaoAdminShell(zhaoActive) {
  const zhaoUser = zhaoAdminCurrentUser || {};
  const zhaoNavHtml = ZHAO_ADMIN_NAV.map(
    (zhaoItem) =>
      `<a class="zhao-admin__nav-item ${zhaoItem.key === zhaoActive ? 'zhao-admin__nav-item--active' : ''}" href="${zhaoItem.href}">
        <i class="${zhaoItem.icon}"></i><span>${zhaoItem.label}</span>
      </a>`
  ).join('');

  const zhaoHtml = `
    <aside class="zhao-admin__sidebar">
      <a class="zhao-admin__brand" href="dashboard.html">
        <span class="zhao-admin__logo">大麦</span>
        <span class="zhao-admin__brand-text">大麦网后台<small>管理控制台</small></span>
      </a>
      <nav class="zhao-admin__nav" aria-label="后台导航">
        <div class="zhao-admin__nav-title">管理</div>
        ${zhaoNavHtml}
      </nav>
      <div class="zhao-admin__sidebar-foot">© 2026 课程作业演示<br />作者 zhaoshibo · 24001050205</div>
    </aside>
    <div class="zhao-admin__main">
      <header class="zhao-admin__topbar">
        <div class="zhao-admin__topbar-title">${(ZHAO_ADMIN_NAV.find((i) => i.key === zhaoActive) || {}).label || '后台管理'}</div>
        <div class="zhao-admin__topbar-right">
          <span class="zhao-admin__greet">你好，<b>${zhaoAdminEscape(zhaoUser.nickname || zhaoUser.username || '管理员')}</b></span>
          <button class="zhao-btn zhao-btn--sm" id="zhaoAdminLogoutBtn" type="button"><i class="ri-logout-box-r-line"></i>退出</button>
        </div>
      </header>
      <main class="zhao-admin__content" id="zhaoAdminContent"></main>
    </div>`;

  const zhaoShell = document.createElement('div');
  zhaoShell.className = 'zhao-admin';
  zhaoShell.innerHTML = zhaoHtml;
  document.body.insertBefore(zhaoShell, document.body.firstChild);

  // 顶栏标题需要放到 .zhao-admin__main 内；页面内容容器是 #zhaoAdminContent
  const zhaoLogoutBtn = zhaoShell.querySelector('#zhaoAdminLogoutBtn');
  if (zhaoLogoutBtn) {
    zhaoLogoutBtn.addEventListener('click', async () => {
      try {
        await zhaoAdminApi('/api/auth/logout', { method: 'POST' });
      } catch {
        /* ignore */
      }
      localStorage.removeItem(ZHAO_TOKEN_KEY);
      localStorage.removeItem(ZHAO_USER_KEY);
      window.location.href = ZHAO_ADMIN_LOGIN;
    });
  }
}

/**
 * 页面初始化：守卫 + 注入壳，返回内容容器与当前用户
 */
async function zhaoAdminStart(zhaoActive) {
  const zhaoUser = await zhaoAdminGuard();
  if (!zhaoUser) return null;
  zhaoAdminShell(zhaoActive);
  return { user: zhaoUser, content: document.querySelector('#zhaoAdminContent') };
}

/**
 * 生成分页按钮 HTML（含首页/末页/相邻页），并绑定点击
 */
function zhaoAdminRenderPagination(zhaoContainer, zhaoData, zhaoOnChange) {
  if (!zhaoContainer) return;
  const { page = 1, total = 0, size = 10 } = zhaoData;
  const zhaoPages = Math.max(1, Math.ceil(total / size));
  const zhaoPage = Math.min(Math.max(1, Number(page) || 1), zhaoPages);

  let zhaoBtns = '';
  zhaoBtns += `<button class="zhao-page-btn" type="button" data-page="1" ${zhaoPage === 1 ? 'disabled' : ''}><i class="ri-skip-back-line"></i></button>`;
  zhaoBtns += `<button class="zhao-page-btn" type="button" data-page="${zhaoPage - 1}" ${zhaoPage === 1 ? 'disabled' : ''}><i class="ri-arrow-left-s-line"></i></button>`;

  const zhaoWindow = [];
  for (let zhaoP = Math.max(1, zhaoPage - 2); zhaoP <= Math.min(zhaoPages, zhaoPage + 2); zhaoP++) {
    zhaoWindow.push(zhaoP);
  }
  if (zhaoWindow[0] > 1) zhaoBtns += `<span class="zhao-page-ellipsis">...</span>`;
  zhaoWindow.forEach((zhaoP) => {
    zhaoBtns += `<button class="zhao-page-btn ${zhaoP === zhaoPage ? 'zhao-page-btn--active' : ''}" type="button" data-page="${zhaoP}">${zhaoP}</button>`;
  });
  if (zhaoWindow[zhaoWindow.length - 1] < zhaoPages) zhaoBtns += `<span class="zhao-page-ellipsis">...</span>`;

  zhaoBtns += `<button class="zhao-page-btn" type="button" data-page="${zhaoPage + 1}" ${zhaoPage === zhaoPages ? 'disabled' : ''}><i class="ri-arrow-right-s-line"></i></button>`;
  zhaoBtns += `<button class="zhao-page-btn" type="button" data-page="${zhaoPages}" ${zhaoPage === zhaoPages ? 'disabled' : ''}><i class="ri-skip-forward-line"></i></button>`;

  const zhaoFrom = total === 0 ? 0 : (zhaoPage - 1) * size + 1;
  const zhaoTo = Math.min(zhaoPage * size, total);
  zhaoContainer.innerHTML = `
    <span class="zhao-pagination__info">共 ${total} 条，第 ${zhaoPage}/${zhaoPages} 页（${zhaoFrom}-${zhaoTo}）</span>
    <div class="zhao-pagination__btns">${zhaoBtns}</div>`;

  zhaoContainer.querySelectorAll('.zhao-page-btn').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      if (zhaoBtn.disabled) return;
      const zhaoTarget = Number(zhaoBtn.getAttribute('data-page'));
      if (Number.isFinite(zhaoTarget) && zhaoTarget !== zhaoPage) zhaoOnChange(zhaoTarget);
    });
  });
}

/**
 * 打开模态框，返回控制对象
 */
function zhaoAdminOpenModal(zhaoTitle, zhaoBodyHtml, zhaoOnConfirm) {
  const zhaoMask = document.createElement('div');
  zhaoMask.className = 'zhao-modal-mask';
  zhaoMask.innerHTML = `
    <div class="zhao-modal" role="dialog" aria-modal="true">
      <div class="zhao-modal__head">
        <h3 class="zhao-modal__title">${zhaoAdminEscape(zhaoTitle)}</h3>
        <button class="zhao-modal__close" type="button" aria-label="关闭"><i class="ri-close-line"></i></button>
      </div>
      <div class="zhao-modal__body">${zhaoBodyHtml}</div>
      <div class="zhao-modal__foot">
        <button class="zhao-btn" type="button" data-modal-cancel>取消</button>
        <button class="zhao-btn zhao-btn--primary" type="button" data-modal-ok>确定</button>
      </div>
    </div>`;
  document.body.appendChild(zhaoMask);
  requestAnimationFrame(() => zhaoMask.classList.add('zhao-modal-mask--show'));

  const zhaoClose = () => {
    zhaoMask.classList.remove('zhao-modal-mask--show');
    setTimeout(() => zhaoMask.remove(), 200);
  };
  zhaoMask.querySelector('.zhao-modal__close').addEventListener('click', zhaoClose);
  zhaoMask.querySelector('[data-modal-cancel]').addEventListener('click', zhaoClose);
  zhaoMask.addEventListener('click', (zhaoEvent) => {
    if (zhaoEvent.target === zhaoMask) zhaoClose();
  });
  const zhaoOkBtn = zhaoMask.querySelector('[data-modal-ok]');
  if (zhaoOnConfirm) {
    zhaoOkBtn.addEventListener('click', async () => {
      const zhaoResult = await zhaoOnConfirm(zhaoMask);
      if (zhaoResult !== false) zhaoClose();
    });
  } else {
    zhaoOkBtn.addEventListener('click', zhaoClose);
  }
  return { close: zhaoClose, el: zhaoMask };
}

/**
 * 确认框：返回 Promise<boolean>
 */
function zhaoAdminConfirm(zhaoMessage) {
  return new Promise((zhaoResolve) => {
    const zhaoBody = `<p style="margin:0;font-size:13px;line-height:1.7;color:var(--zhao-text);">${zhaoAdminEscape(
      zhaoMessage
    )}</p>`;
    const zhaoModal = zhaoAdminOpenModal('操作确认', zhaoBody, () => {
      zhaoResolve(true);
      return true;
    });
    zhaoModal.el.querySelector('[data-modal-cancel]').addEventListener('click', () => zhaoResolve(false));
    zhaoModal.el.querySelector('.zhao-modal__close').addEventListener('click', () => zhaoResolve(false));
    zhaoModal.el.addEventListener('click', (zhaoEvent) => {
      if (zhaoEvent.target === zhaoModal.el) zhaoResolve(false);
    });
  });
}

/**
 * 格式化时间：2026-12-19 19:30:00 → 2026-12-19 19:30
 */
function zhaoAdminFormatTime(zhaoValue) {
  const zhaoMatched = String(zhaoValue || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/);
  if (!zhaoMatched) return String(zhaoValue || '-');
  return `${zhaoMatched[1]} ${zhaoMatched[2]}`;
}

// 暴露到全局，便于各页面脚本（非模块场景）与调试
window.zhaoAdminApi = zhaoAdminApi;
window.zhaoAdminGuard = zhaoAdminGuard;
window.zhaoAdminStart = zhaoAdminStart;
window.zhaoAdminToast = zhaoAdminToast;
window.zhaoAdminEscape = zhaoAdminEscape;
window.zhaoAdminRenderPagination = zhaoAdminRenderPagination;
window.zhaoAdminOpenModal = zhaoAdminOpenModal;
window.zhaoAdminConfirm = zhaoAdminConfirm;
window.zhaoAdminFormatTime = zhaoAdminFormatTime;

export {
  zhaoAdminApi,
  zhaoAdminGuard,
  zhaoAdminStart,
  zhaoAdminToast,
  zhaoAdminEscape,
  zhaoAdminRenderPagination,
  zhaoAdminOpenModal,
  zhaoAdminConfirm,
  zhaoAdminFormatTime
};
