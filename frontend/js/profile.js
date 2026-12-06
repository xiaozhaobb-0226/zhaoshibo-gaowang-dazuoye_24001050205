/*
  文件：js/profile.js
  功能：个人中心脚本：登录态渲染、J2 订单/收藏选项卡、订单与收藏接口渲染、取消收藏、退出登录
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  zhaoApi,
  zhaoGetUser,
  zhaoIsLogin,
  zhaoLogout,
  zhaoToast,
  zhaoEscapeHtml,
  zhaoFormatPrice,
  zhaoFormatShowTime,
  zhaoCover,
  zhaoBuildEmpty,
  zhaoBuildRetry
} from './common.js';

const ZHAO_STATUS_MAP = {
  pending: { label: '待支付', className: 'pending' },
  paid: { label: '已支付', className: 'paid' },
  cancelled: { label: '已取消', className: 'cancelled' }
};

const zhaoGuestBox = document.querySelector('#zhaoGuestBox');
const zhaoProfileBox = document.querySelector('#zhaoProfileBox');
const zhaoProfileSub = document.querySelector('#zhaoProfileSub');
const zhaoAvatar = document.querySelector('#zhaoAvatar');
const zhaoProfileName = document.querySelector('#zhaoProfileName');
const zhaoProfilePhone = document.querySelector('#zhaoProfilePhone');
const zhaoOrderCount = document.querySelector('#zhaoOrderCount');
const zhaoFavCount = document.querySelector('#zhaoFavCount');
const zhaoOrdersPanel = document.querySelector('#zhaoOrdersPanel');
const zhaoFavPanel = document.querySelector('#zhaoFavPanel');
const zhaoOrdersList = document.querySelector('#zhaoOrdersList');
const zhaoFavList = document.querySelector('#zhaoFavList');
const zhaoLogoutBtn = document.querySelector('#zhaoLogoutBtn');

function zhaoFormatDateTime(zhaoValue) {
  if (!zhaoValue) return '--';
  return String(zhaoValue).replace('T', ' ').slice(0, 16);
}

function zhaoRenderUser() {
  const zhaoUser = zhaoGetUser() || {};
  const zhaoName = zhaoUser.nickname || zhaoUser.username || '大麦用户';

  if (zhaoAvatar) zhaoAvatar.textContent = zhaoName.slice(0, 1).toUpperCase();
  if (zhaoProfileName) zhaoProfileName.textContent = zhaoName;
  if (zhaoProfilePhone) zhaoProfilePhone.textContent = zhaoUser.phone || '未绑定手机号';
  if (zhaoProfileSub) zhaoProfileSub.textContent = `你好，${zhaoName}`;
  document.title = `${zhaoName} · 个人中心 · 大麦网移动端`;
}

/**
 * J2：订单 / 收藏选项卡切换
 */
function zhaoBindTabs() {
  const zhaoButtons = document.querySelectorAll('.zhao-tabs [data-zhao-tab]');
  zhaoButtons.forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      const zhaoTab = zhaoBtn.getAttribute('data-zhao-tab');
      zhaoButtons.forEach((zhaoItem) => {
        const zhaoActive = zhaoItem === zhaoBtn;
        zhaoItem.classList.toggle('zhao-tabs__btn--active', zhaoActive);
        zhaoItem.setAttribute('aria-selected', zhaoActive ? 'true' : 'false');
      });
      if (zhaoOrdersPanel) zhaoOrdersPanel.classList.toggle('zhao-panel--hidden', zhaoTab !== 'orders');
      if (zhaoFavPanel) zhaoFavPanel.classList.toggle('zhao-panel--hidden', zhaoTab !== 'favorites');
    });
  });
}

function zhaoBuildOrderItem(zhaoOrder) {
  const zhaoStatus = ZHAO_STATUS_MAP[zhaoOrder.status] || {
    label: zhaoEscapeHtml(zhaoOrder.status || '未知状态'),
    className: 'pending'
  };

  return `
    <article class="zhao-order">
      <a class="zhao-order__cover" href="detail.html?id=${Number(zhaoOrder.showId) || 1}" aria-label="查看演出">
        <img src="${zhaoCover(zhaoOrder.cover, zhaoOrder.showId)}" alt="${zhaoEscapeHtml(
    zhaoOrder.showTitle
  )} 封面" loading="lazy" />
      </a>
      <div class="zhao-order__main">
        <a href="detail.html?id=${Number(zhaoOrder.showId) || 1}">
          <h3 class="zhao-order__title">${zhaoEscapeHtml(zhaoOrder.showTitle)}</h3>
        </a>
        <p class="zhao-order__meta">${zhaoEscapeHtml(zhaoOrder.city || '')} · ${zhaoEscapeHtml(
    zhaoOrder.venue || ''
  )}</p>
        <p class="zhao-order__meta">${zhaoFormatShowTime(zhaoOrder.sessionTime)} · ${zhaoEscapeHtml(
    zhaoOrder.ticketType
  )} × ${Number(zhaoOrder.quantity) || 1}</p>
        <p class="zhao-order__meta">订单号 ${zhaoEscapeHtml(zhaoOrder.orderNo)} · ${zhaoFormatDateTime(
    zhaoOrder.createdAt
  )}</p>
        <div class="zhao-order__row">
          <span class="zhao-status zhao-status--${zhaoStatus.className}">${zhaoStatus.label}</span>
          <span class="zhao-order__amount">¥${zhaoFormatPrice(zhaoOrder.amount)}<small> / ${
    Number(zhaoOrder.quantity) || 1
  } 张</small></span>
        </div>
      </div>
    </article>`;
}

async function zhaoLoadOrders() {
  if (!zhaoOrdersList) return;
  zhaoOrdersList.innerHTML = '<p class="zhao-loading"><i class="ri-loader-4-line"></i>正在加载订单</p>';

  try {
    const zhaoData = await zhaoApi('/api/orders?page=1&size=20');
    const zhaoList = (zhaoData && zhaoData.list) || [];
    if (zhaoOrderCount) zhaoOrderCount.textContent = String(Number(zhaoData && zhaoData.total) || zhaoList.length);

    if (!zhaoList.length) {
      zhaoOrdersList.innerHTML =
        zhaoBuildEmpty('ri-file-list-line', '还没有订单', '去挑选一场喜欢的演出，开启你的观演计划') +
        '<div style="text-align: center; margin-bottom: 8px"><a class="zhao-btn zhao-btn--primary zhao-btn--sm" href="list.html">去逛演出</a></div>';
      return;
    }
    zhaoOrdersList.innerHTML = zhaoList.map(zhaoBuildOrderItem).join('');
  } catch (zhaoError) {
    zhaoOrdersList.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoOrdersList.querySelector('[data-zhao-retry]');
    if (zhaoRetry) zhaoRetry.addEventListener('click', zhaoLoadOrders);
  }
}

function zhaoBuildFavoriteItem(zhaoItem) {
  return `
    <article class="zhao-fav">
      <a class="zhao-fav__cover" href="detail.html?id=${Number(zhaoItem.showId) || 1}" aria-label="查看演出">
        <img src="${zhaoCover(zhaoItem.cover, zhaoItem.showId)}" alt="${zhaoEscapeHtml(
    zhaoItem.title
  )} 封面" loading="lazy" />
      </a>
      <div class="zhao-fav__main">
        <a href="detail.html?id=${Number(zhaoItem.showId) || 1}">
          <h3 class="zhao-fav__title">${zhaoEscapeHtml(zhaoItem.title)}</h3>
        </a>
        <p class="zhao-fav__meta">${zhaoEscapeHtml(zhaoItem.categoryName || '演出')} · ${zhaoEscapeHtml(
    zhaoItem.city
  )} · ${zhaoEscapeHtml(zhaoItem.venue)}</p>
        <p class="zhao-fav__meta">${zhaoFormatShowTime(zhaoItem.showTime)}</p>
        <div class="zhao-fav__foot">
          <span class="zhao-price">¥${zhaoFormatPrice(zhaoItem.priceMin)}<small>起</small></span>
          <button class="zhao-btn zhao-btn--ghost zhao-btn--sm" type="button" data-zhao-unfav="${Number(
            zhaoItem.showId
          ) || 1}">
            <i class="ri-heart-fill"></i>取消收藏
          </button>
        </div>
      </div>
    </article>`;
}

async function zhaoLoadFavorites() {
  if (!zhaoFavList) return;
  zhaoFavList.innerHTML = '<p class="zhao-loading"><i class="ri-loader-4-line"></i>正在加载收藏</p>';

  try {
    const zhaoList = await zhaoApi('/api/favorites');
    const zhaoItems = Array.isArray(zhaoList) ? zhaoList : [];
    if (zhaoFavCount) zhaoFavCount.textContent = String(zhaoItems.length);

    if (!zhaoItems.length) {
      zhaoFavList.innerHTML =
        zhaoBuildEmpty('ri-heart-3-line', '还没有收藏', '在演出详情页点击爱心，收藏喜欢的演出') +
        '<div style="text-align: center; margin-bottom: 8px"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">发现演出</a></div>';
      return;
    }
    zhaoFavList.innerHTML = zhaoItems.map(zhaoBuildFavoriteItem).join('');
  } catch (zhaoError) {
    zhaoFavList.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoFavList.querySelector('[data-zhao-retry]');
    if (zhaoRetry) zhaoRetry.addEventListener('click', zhaoLoadFavorites);
  }
}

/**
 * 取消收藏（事件委托）
 */
function zhaoBindFavActions() {
  if (!zhaoFavList) return;
  zhaoFavList.addEventListener('click', async (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-zhao-unfav]');
    if (!zhaoBtn) return;

    const zhaoShowId = Number(zhaoBtn.getAttribute('data-zhao-unfav')) || 0;
    if (!zhaoShowId) return;

    zhaoBtn.disabled = true;
    zhaoBtn.innerHTML = '<i class="ri-loader-4-line"></i>处理中';
    try {
      await zhaoApi(`/api/favorites/${zhaoShowId}`, { method: 'DELETE' });
      zhaoToast('已取消收藏', 'success');
      zhaoLoadFavorites();
    } catch (zhaoError) {
      zhaoToast(zhaoError.message, 'error');
      zhaoBtn.disabled = false;
      zhaoBtn.innerHTML = '<i class="ri-heart-fill"></i>取消收藏';
    }
  });
}

function zhaoBindLogout() {
  if (!zhaoLogoutBtn) return;
  zhaoLogoutBtn.addEventListener('click', async () => {
    zhaoLogoutBtn.disabled = true;
    zhaoLogoutBtn.innerHTML = '<i class="ri-loader-4-line"></i>正在退出';
    await zhaoLogout();
    zhaoToast('已退出登录', 'success');
    setTimeout(() => window.location.reload(), 500);
  });
}

function zhaoShowGuest() {
  if (zhaoGuestBox) zhaoGuestBox.classList.remove('zhao-hidden');
  if (zhaoProfileBox) zhaoProfileBox.classList.add('zhao-hidden');
  if (zhaoProfileSub) zhaoProfileSub.textContent = '登录后管理订单与收藏';
}

function zhaoInitProfile() {
  zhaoBindTabs();
  zhaoBindFavActions();
  zhaoBindLogout();

  if (!zhaoIsLogin()) {
    zhaoShowGuest();
    return;
  }

  if (zhaoGuestBox) zhaoGuestBox.classList.add('zhao-hidden');
  if (zhaoProfileBox) zhaoProfileBox.classList.remove('zhao-hidden');
  zhaoRenderUser();
  zhaoLoadOrders();
  zhaoLoadFavorites();
}

zhaoInitProfile();
