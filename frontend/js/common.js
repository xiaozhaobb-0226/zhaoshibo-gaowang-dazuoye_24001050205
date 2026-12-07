/*
  文件：js/common.js
  功能：全站公共脚本：统一请求封装（token、401 拦截）、登录态与工具函数、toast、页头滚动监听、TabBar 高亮
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  ZHAO_API_BASE,
  ZHAO_PAGE_SIZE,
  ZHAO_SEARCH_HISTORY_KEY,
  ZHAO_TOKEN_KEY,
  ZHAO_USER_KEY
} from './config.js';

const ZHAO_LOGIN_PAGE = 'login.html';
const ZHAO_LOCAL_PAGE_RE = /^[a-z0-9-]+\.html(\?[^#]*)?$/i;
const ZHAO_WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

/**
 * 转义 HTML，避免接口数据破坏页面结构
 */
function zhaoEscapeHtml(zhaoValue) {
  return String(zhaoValue === null || zhaoValue === undefined ? '' : zhaoValue)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 读取 URL 查询参数
 */
function zhaoQuery(zhaoName) {
  return new URLSearchParams(location.search).get(zhaoName);
}

/**
 * J5：保存登录态（localStorage）
 */
function zhaoSaveAuth(zhaoToken, zhaoUser) {
  if (zhaoToken) {
    localStorage.setItem(ZHAO_TOKEN_KEY, zhaoToken);
  }
  if (zhaoUser) {
    localStorage.setItem(ZHAO_USER_KEY, JSON.stringify(zhaoUser));
  }
}

/**
 * J5：读取本地登录用户
 */
function zhaoGetUser() {
  const zhaoRaw = localStorage.getItem(ZHAO_USER_KEY);
  if (!zhaoRaw) return null;
  try {
    const zhaoUser = JSON.parse(zhaoRaw);
    return zhaoUser && typeof zhaoUser === 'object' ? zhaoUser : null;
  } catch {
    localStorage.removeItem(ZHAO_USER_KEY);
    return null;
  }
}

function zhaoIsLogin() {
  return Boolean(localStorage.getItem(ZHAO_TOKEN_KEY));
}

/**
 * 退出登录：先通知后端，再清除本地登录态
 */
async function zhaoLogout() {
  try {
    await zhaoApi('/api/auth/logout', { method: 'POST' });
  } catch {
    // 网络失败或 token 已过期时仍然清除本地登录态
  }
  localStorage.removeItem(ZHAO_TOKEN_KEY);
  localStorage.removeItem(ZHAO_USER_KEY);
}

/**
 * 统一请求封装：自动携带 Bearer token，解析 {code,message,data}，401 清除登录态并跳登录页
 */
async function zhaoApi(zhaoPath, zhaoOptions = {}) {
  const zhaoUrl = /^https?:\/\//i.test(zhaoPath) ? zhaoPath : `${ZHAO_API_BASE}${zhaoPath}`;
  const zhaoHeaders = Object.assign({ Accept: 'application/json' }, zhaoOptions.headers || {});

  if (zhaoOptions.body !== undefined && zhaoOptions.body !== null && typeof zhaoOptions.body === 'string' && !zhaoHeaders['Content-Type']) {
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

  if (zhaoRes.status === 401) {
    const zhaoMessage = (zhaoBody && zhaoBody.message) || '登录状态已失效，请重新登录';
    const zhaoPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const zhaoOnAuthPage = zhaoPage.startsWith('login') || zhaoPage.startsWith('register');
    if (!zhaoOnAuthPage) {
      localStorage.removeItem(ZHAO_TOKEN_KEY);
      localStorage.removeItem(ZHAO_USER_KEY);
      const zhaoRedirect = zhaoPage + location.search;
      window.location.replace(`${ZHAO_LOGIN_PAGE}?redirect=${encodeURIComponent(zhaoRedirect)}`);
    }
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
 * 轻提示（顶部居中，支持 success / error / info）
 */
function zhaoToast(zhaoMessage, zhaoType = 'info') {
  if (!zhaoMessage) return;
  let zhaoWrap = document.querySelector('.zhao-toast-wrap');
  if (!zhaoWrap) {
    zhaoWrap = document.createElement('div');
    zhaoWrap.className = 'zhao-toast-wrap';
    document.body.appendChild(zhaoWrap);
  }

  const zhaoIconMap = {
    success: 'ri-check-line',
    error: 'ri-error-warning-line',
    info: 'ri-information-line'
  };
  const zhaoItem = document.createElement('div');
  zhaoItem.className = `zhao-toast zhao-toast--${zhaoType}`;
  zhaoItem.innerHTML = `<i class="${zhaoIconMap[zhaoType] || zhaoIconMap.info}"></i><span>${zhaoEscapeHtml(
    zhaoMessage
  )}</span>`;
  zhaoWrap.appendChild(zhaoItem);

  requestAnimationFrame(() => zhaoItem.classList.add('zhao-toast--show'));
  setTimeout(() => {
    zhaoItem.classList.remove('zhao-toast--show');
    setTimeout(() => zhaoItem.remove(), 320);
  }, 2200);
}

/**
 * 价格格式化：返回不带货币符号的数字字符串，调用处补 ¥
 */
function zhaoFormatPrice(zhaoValue) {
  const zhaoNumber = Number(zhaoValue);
  if (!Number.isFinite(zhaoNumber)) return '0';
  return Number.isInteger(zhaoNumber) ? String(zhaoNumber) : zhaoNumber.toFixed(2);
}

/**
 * 时间格式化：2026-12-19 19:30 → 12月19日 周六 19:30
 */
function zhaoFormatShowTime(zhaoValue) {
  const zhaoMatched = String(zhaoValue || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!zhaoMatched) return String(zhaoValue || '时间待定');
  const zhaoDate = new Date(Number(zhaoMatched[1]), Number(zhaoMatched[2]) - 1, Number(zhaoMatched[3]));
  return `${Number(zhaoMatched[2])}月${Number(zhaoMatched[3])}日 ${ZHAO_WEEK[zhaoDate.getDay()]} ${zhaoMatched[4]}:${
    zhaoMatched[5]
  }`;
}

/**
 * 防抖
 */
function zhaoDebounce(zhaoFn, zhaoDelay = 300) {
  let zhaoTimer = null;
  return function zhaoDebounced(...zhaoArgs) {
    clearTimeout(zhaoTimer);
    zhaoTimer = setTimeout(() => zhaoFn.apply(this, zhaoArgs), zhaoDelay);
  };
}

/**
 * 骨架屏（A2）：按双列卡片数量渲染占位
 */
function zhaoRenderSkeleton(zhaoContainer, zhaoCount = 4) {
  if (!zhaoContainer) return;
  let zhaoHtml = '';
  for (let zhaoIndex = 0; zhaoIndex < zhaoCount; zhaoIndex += 1) {
    zhaoHtml += `
      <div class="zhao-skeleton-card">
        <div class="zhao-skeleton zhao-skeleton--cover"></div>
        <div class="zhao-skeleton zhao-skeleton--line"></div>
        <div class="zhao-skeleton zhao-skeleton--line zhao-skeleton--short"></div>
        <div class="zhao-skeleton zhao-skeleton--line zhao-skeleton--price"></div>
      </div>`;
  }
  zhaoContainer.innerHTML = `<div class="zhao-grid">${zhaoHtml}</div>`;
}

/**
 * 封面地址映射：优先使用后端返回的本地封面路径，缺省时按演出 ID 回退到本地 JPG 封面
 */
function zhaoCover(zhaoUrl, zhaoId) {
  const zhaoPath = String(zhaoUrl || '').trim();
  if (zhaoPath) {
    return zhaoPath.startsWith('/') ? zhaoPath : `/${zhaoPath}`;
  }
  const zhaoNum = String(((Number(zhaoId) - 1 + 12) % 12) + 1).padStart(2, '0');
  return `/images/covers/damai/show-${zhaoNum}.jpg`;
}

/**
 * 演出双列卡片模板
 */
function zhaoBuildShowCard(zhaoShow) {
  return `
    <a class="zhao-card" href="detail.html?id=${Number(zhaoShow.id) || 1}">
      <div class="zhao-card__cover">
        <img class="zhao-card__img" src="${zhaoCover(zhaoShow.cover, zhaoShow.id)}" alt="${zhaoEscapeHtml(
    zhaoShow.title
  )} 封面" loading="lazy" />
        <span class="zhao-card__badge">${zhaoEscapeHtml(zhaoShow.categoryName || '演出')}</span>
      </div>
      <div class="zhao-card__body">
        <h3 class="zhao-card__title">${zhaoEscapeHtml(zhaoShow.title)}</h3>
        <p class="zhao-card__meta"><i class="ri-map-pin-line"></i>${zhaoEscapeHtml(zhaoShow.city)} · ${zhaoEscapeHtml(
    zhaoShow.venue
  )}</p>
        <p class="zhao-card__meta"><i class="ri-time-line"></i>${zhaoFormatShowTime(zhaoShow.showTime)}</p>
        <p class="zhao-card__price"><span class="zhao-price">¥${zhaoFormatPrice(
          zhaoShow.priceMin
        )}</span><small>起</small></p>
      </div>
    </a>`;
}

/**
 * 演出横向卡片模板
 */
function zhaoBuildHCard(zhaoShow) {
  return `
    <a class="zhao-hcard" href="detail.html?id=${Number(zhaoShow.id) || 1}">
      <div class="zhao-hcard__cover">
        <img class="zhao-hcard__img" src="${zhaoCover(zhaoShow.cover, zhaoShow.id)}" alt="${zhaoEscapeHtml(
    zhaoShow.title
  )} 封面" loading="lazy" />
      </div>
      <div class="zhao-hcard__body">
        <h3 class="zhao-hcard__title">${zhaoEscapeHtml(zhaoShow.title)}</h3>
        <p class="zhao-hcard__meta">${zhaoEscapeHtml(zhaoShow.city)} · ${zhaoEscapeHtml(zhaoShow.venue)}</p>
        <p class="zhao-hcard__price">¥${zhaoFormatPrice(zhaoShow.priceMin)} <small>起</small></p>
      </div>
    </a>`;
}

/**
 * 首页「必看演出」横向海报卡片模板
 */
function zhaoBuildPosterCard(zhaoShow) {
  return `
    <a class="zhao-poster" href="detail.html?id=${Number(zhaoShow.id) || 1}">
      <div class="zhao-poster__cover">
        <img class="zhao-poster__img" src="${zhaoCover(zhaoShow.cover, zhaoShow.id)}" alt="${zhaoEscapeHtml(
    zhaoShow.title
  )} 封面" loading="lazy" />
        <span class="zhao-poster__tag">${zhaoEscapeHtml(zhaoShow.categoryName || '演出')}</span>
      </div>
      <h3 class="zhao-poster__title">${zhaoEscapeHtml(zhaoShow.title)}</h3>
      <p class="zhao-poster__meta"><i class="ri-fire-line"></i>${Number(zhaoShow.views) || 0} 人想看</p>
      <p class="zhao-poster__price">¥${zhaoFormatPrice(zhaoShow.priceMin)}<small>起</small></p>
    </a>`;
}

/**
 * 空状态模板
 */
function zhaoBuildEmpty(zhaoIcon, zhaoTitle, zhaoDesc) {
  return `
    <div class="zhao-empty">
      <div class="zhao-empty__icon"><i class="${zhaoIcon}"></i></div>
      <p class="zhao-empty__title">${zhaoEscapeHtml(zhaoTitle)}</p>
      <p class="zhao-empty__desc">${zhaoEscapeHtml(zhaoDesc)}</p>
    </div>`;
}

/**
 * 请求失败重试模板，需在容器上监听 [data-zhao-retry] 点击
 */
function zhaoBuildRetry(zhaoMessage) {
  return `
    <div class="zhao-retry">
      <p>${zhaoEscapeHtml(zhaoMessage || '加载失败，请稍后重试')}</p>
      <button class="zhao-btn zhao-btn--ghost zhao-btn--sm" type="button" data-zhao-retry>
        <i class="ri-refresh-line"></i>重新加载
      </button>
    </div>`;
}

/**
 * 登录后回跳地址：只接受站内 html 页面，避免开放重定向
 */
function zhaoGetRedirect(zhaoDefault = 'profile.html') {
  const zhaoRaw = zhaoQuery('redirect');
  if (!zhaoRaw) return zhaoDefault;
  const zhaoDecoded = String(zhaoRaw).trim();
  return ZHAO_LOCAL_PAGE_RE.test(zhaoDecoded) ? zhaoDecoded : zhaoDefault;
}

/**
 * 底部 TabBar 高亮
 */
function zhaoUpdateTabbar() {
  const zhaoPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.zhao-tabbar__item').forEach((zhaoItem) => {
    const zhaoHref = (zhaoItem.getAttribute('href') || '').toLowerCase();
    zhaoItem.classList.toggle('zhao-tabbar__item--active', zhaoHref === zhaoPage);
  });
}

/**
 * J4：滚动监听 —— 页头阴影 + 返回顶部按钮
 */
function zhaoInitScroll() {
  const zhaoHeader = document.querySelector('.zhao-header');
  const zhaoBackTop = document.querySelector('#zhaoBackTop');

  const zhaoOnScroll = () => {
    const zhaoTop = window.scrollY || document.documentElement.scrollTop || 0;
    if (zhaoHeader) {
      zhaoHeader.classList.toggle('zhao-header--scrolled', zhaoTop > 8);
    }
    if (zhaoBackTop) {
      zhaoBackTop.classList.toggle('zhao-backtop--show', zhaoTop > 320);
    }
  };

  window.addEventListener('scroll', zhaoOnScroll, { passive: true });
  zhaoOnScroll();

  if (zhaoBackTop) {
    zhaoBackTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// 暴露到全局，便于调试与页面脚本复用
window.zhaoApi = zhaoApi;
window.zhaoSaveAuth = zhaoSaveAuth;
window.zhaoGetUser = zhaoGetUser;
window.zhaoIsLogin = zhaoIsLogin;
window.zhaoLogout = zhaoLogout;
window.zhaoToast = zhaoToast;
window.zhaoFormatPrice = zhaoFormatPrice;
window.zhaoFormatShowTime = zhaoFormatShowTime;
window.zhaoQuery = zhaoQuery;
window.zhaoDebounce = zhaoDebounce;
window.zhaoRenderSkeleton = zhaoRenderSkeleton;
window.zhaoUpdateTabbar = zhaoUpdateTabbar;
window.zhaoEscapeHtml = zhaoEscapeHtml;
window.zhaoCover = zhaoCover;
window.zhaoBuildShowCard = zhaoBuildShowCard;
window.zhaoBuildHCard = zhaoBuildHCard;
window.zhaoBuildPosterCard = zhaoBuildPosterCard;
window.zhaoBuildEmpty = zhaoBuildEmpty;
window.zhaoBuildRetry = zhaoBuildRetry;
window.zhaoGetRedirect = zhaoGetRedirect;

zhaoUpdateTabbar();
zhaoInitScroll();

export {
  ZHAO_PAGE_SIZE,
  ZHAO_SEARCH_HISTORY_KEY,
  zhaoApi,
  zhaoSaveAuth,
  zhaoGetUser,
  zhaoIsLogin,
  zhaoLogout,
  zhaoToast,
  zhaoFormatPrice,
  zhaoFormatShowTime,
  zhaoQuery,
  zhaoDebounce,
  zhaoRenderSkeleton,
  zhaoUpdateTabbar,
  zhaoEscapeHtml,
  zhaoCover,
  zhaoBuildShowCard,
  zhaoBuildHCard,
  zhaoBuildPosterCard,
  zhaoBuildEmpty,
  zhaoBuildRetry,
  zhaoGetRedirect
};
