/*
  文件：js/detail.js
  功能：演出详情脚本：读取 id 拉取详情、场次与票档选择、数量步进、收藏切换、立即购票跳转、相关推荐
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  zhaoApi,
  zhaoQuery,
  zhaoIsLogin,
  zhaoToast,
  zhaoEscapeHtml,
  zhaoFormatPrice,
  zhaoFormatShowTime,
  zhaoCover,
  zhaoBuildHCard,
  zhaoBuildEmpty,
  zhaoBuildRetry
} from './common.js';

const ZHAO_MAX_QTY = 6;

const zhaoId = Number(zhaoQuery('id')) || 0;
const zhaoDetailBox = document.querySelector('#zhaoDetailBox');
const zhaoRelatedBox = document.querySelector('#zhaoRelatedBox');
const zhaoBuyPrice = document.querySelector('#zhaoBuyPrice');
const zhaoBuyBtn = document.querySelector('#zhaoBuyBtn');
const zhaoFavBtn = document.querySelector('#zhaoFavBtn');

let zhaoShow = null;
let zhaoSessions = [];
let zhaoTickets = [];
let zhaoSession = '';
let zhaoTicket = '';
let zhaoQty = 1;
let zhaoFavorited = false;

function zhaoPad(zhaoValue) {
  return String(zhaoValue).padStart(2, '0');
}

/**
 * 由演出时间生成 3 个场次（当天与后两天）
 */
function zhaoBuildSessions(zhaoShowTime) {
  const zhaoMatched = String(zhaoShowTime || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!zhaoMatched) return [{ value: zhaoShowTime, label: zhaoShowTime }];

  const zhaoBase = new Date(
    Number(zhaoMatched[1]),
    Number(zhaoMatched[2]) - 1,
    Number(zhaoMatched[3]),
    Number(zhaoMatched[4]),
    Number(zhaoMatched[5])
  );

  return [0, 1, 2].map((zhaoOffset) => {
    const zhaoDate = new Date(zhaoBase.getTime() + zhaoOffset * 86400000);
    const zhaoValue = `${zhaoDate.getFullYear()}-${zhaoPad(zhaoDate.getMonth() + 1)}-${zhaoPad(
      zhaoDate.getDate()
    )} ${zhaoPad(zhaoDate.getHours())}:${zhaoPad(zhaoDate.getMinutes())}`;
    return { value: zhaoValue, label: zhaoFormatShowTime(zhaoValue) };
  });
}

/**
 * 详情主体渲染
 */
function zhaoRenderDetail() {
  if (!zhaoShow || !zhaoDetailBox) return;

  zhaoSessions = zhaoBuildSessions(zhaoShow.showTime);
  zhaoTickets = [
    { name: '看台票', desc: '看台区域' },
    { name: '内场票', desc: '内场区域' },
    { name: 'VIP 票', desc: '前排尊享' }
  ];
  zhaoSession = zhaoSessions[0] ? zhaoSessions[0].value : '';
  zhaoTicket = zhaoTickets[0].name;

  const zhaoCoverUrl = zhaoCover(zhaoShow.cover, zhaoShow.id);
  const zhaoTitle = zhaoEscapeHtml(zhaoShow.title);
  const zhaoPageTitle = document.querySelector('#zhaoPageTitle');
  if (zhaoPageTitle) zhaoPageTitle.textContent = zhaoShow.title;
  document.title = `${zhaoShow.title} · 大麦网移动端`;
  const zhaoCategory = zhaoEscapeHtml(zhaoShow.categoryName || '演出');
  const zhaoCity = zhaoEscapeHtml(zhaoShow.city);
  const zhaoVenue = zhaoEscapeHtml(zhaoShow.venue);
  const zhaoTime = zhaoFormatShowTime(zhaoShow.showTime);

  zhaoDetailBox.innerHTML = `
    <section class="zhao-detail-cover" aria-label="演出封面">
      <img class="zhao-detail-cover__img" src="${zhaoCoverUrl}" alt="${zhaoTitle} 封面" />
      <span class="zhao-detail-cover__mask"></span>
      <a class="zhao-detail-back" href="list.html" aria-label="返回演出列表"><i class="ri-arrow-left-line"></i></a>
      <div class="zhao-detail-cover__info">
        <span class="zhao-detail-cover__tag">${zhaoCategory}</span>
        <p class="zhao-detail-cover__title">${zhaoTitle}</p>
        <div class="zhao-detail-cover__sub">
          <span><i class="ri-map-pin-line"></i>${zhaoCity}</span>
          <span><i class="ri-eye-line"></i>${Number(zhaoShow.views) || 0} 次浏览</span>
        </div>
      </div>
    </section>

    <div class="zhao-info">
      <div class="zhao-detail-price">
        <p class="zhao-detail-price__num">¥${zhaoFormatPrice(zhaoShow.priceMin)}<small>起</small></p>
        <p class="zhao-detail-price__range">价格区间 ¥${zhaoFormatPrice(zhaoShow.priceMin)} - ¥${zhaoFormatPrice(
    zhaoShow.priceMax
  )}</p>
      </div>
      <div class="zhao-info__row">
        <i class="ri-map-pin-line"></i><span class="zhao-info__label">场馆</span>
        <span class="zhao-info__value">${zhaoVenue}</span>
      </div>
      <div class="zhao-info__row">
        <i class="ri-time-line"></i><span class="zhao-info__label">时间</span>
        <span class="zhao-info__value">${zhaoTime}</span>
      </div>
      <div class="zhao-info__row">
        <i class="ri-bookmark-line"></i><span class="zhao-info__label">分类</span>
        <span class="zhao-info__value">${zhaoCategory} · ${zhaoCity}</span>
      </div>
    </div>

    <section class="zhao-block" aria-labelledby="zhaoSelTitle">
      <div class="zhao-block__head">
        <h2 class="zhao-block__title" id="zhaoSelTitle">选择场次与票档</h2>
        <span class="zhao-block__hint" id="zhaoPickHint"></span>
      </div>
      <p class="zhao-field__label">场次</p>
      <div class="zhao-chips zhao-chips--wrap" id="zhaoSessions"></div>
      <p class="zhao-field__label" style="margin-top: 12px">票档</p>
      <div class="zhao-tiers" id="zhaoTickets"></div>
      <div class="zhao-row" style="margin-top: 14px; padding-top: 0">
        <span class="zhao-row__label"><i class="ri-shopping-bag-line"></i>购买数量</span>
        <div class="zhao-quantity">
          <button class="zhao-quantity__btn" id="zhaoMinus" type="button" aria-label="减少购买数量" disabled>
            <i class="ri-subtract-line"></i>
          </button>
          <span class="zhao-quantity__num" id="zhaoQty">1</span>
          <button class="zhao-quantity__btn" id="zhaoPlus" type="button" aria-label="增加购买数量">
            <i class="ri-add-line"></i>
          </button>
        </div>
      </div>
      <p class="zhao-block__hint" style="margin-top: 8px">单笔订单限购 1-6 张，实际支付以下单页结算为准。</p>
    </section>

    <section class="zhao-block" aria-labelledby="zhaoIntroTitle">
      <div class="zhao-block__head">
        <h2 class="zhao-block__title" id="zhaoIntroTitle">演出介绍</h2>
      </div>
      <p class="zhao-intro">${zhaoEscapeHtml(zhaoShow.description)}</p>
      <p class="zhao-intro">购票须知：请携带购票时使用的有效证件入场；演出票一经售出不退不换；建议提前 30 分钟到场检票。</p>
    </section>
  `;

  zhaoRenderSessions();
  zhaoRenderTickets();
  zhaoRenderQty();
  zhaoRenderFav();

  if (zhaoBuyPrice) {
    zhaoBuyPrice.innerHTML = `¥${zhaoFormatPrice(zhaoShow.priceMin)}<small>起</small>`;
  }
  if (zhaoBuyBtn) zhaoBuyBtn.disabled = false;
}

function zhaoRenderSessions() {
  const zhaoBox = document.querySelector('#zhaoSessions');
  if (!zhaoBox) return;

  zhaoBox.innerHTML = zhaoSessions
    .map(
      (zhaoItem) =>
        `<button class="zhao-chip ${
          zhaoItem.value === zhaoSession ? 'zhao-chip--active' : ''
        }" type="button" data-zhao-session="${zhaoEscapeHtml(zhaoItem.value)}">${zhaoEscapeHtml(
          zhaoItem.label
        )}</button>`
    )
    .join('');

  zhaoBox.querySelectorAll('[data-zhao-session]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      zhaoSession = zhaoBtn.getAttribute('data-zhao-session') || '';
      zhaoRenderSessions();
      zhaoRenderPickHint();
    });
  });

  zhaoRenderPickHint();
}

function zhaoRenderTickets() {
  const zhaoBox = document.querySelector('#zhaoTickets');
  if (!zhaoBox) return;

  zhaoBox.innerHTML = zhaoTickets
    .map(
      (zhaoItem) =>
        `<button class="zhao-tier ${zhaoItem.name === zhaoTicket ? 'zhao-tier--active' : ''}" type="button" data-zhao-ticket="${zhaoEscapeHtml(
          zhaoItem.name
        )}">
          <span class="zhao-tier__name">${zhaoEscapeHtml(zhaoItem.name)}</span>
          <span class="zhao-tier__desc">${zhaoEscapeHtml(zhaoItem.desc)}</span>
        </button>`
    )
    .join('');

  zhaoBox.querySelectorAll('[data-zhao-ticket]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      zhaoTicket = zhaoBtn.getAttribute('data-zhao-ticket') || '';
      zhaoRenderTickets();
      zhaoRenderPickHint();
    });
  });
}

function zhaoRenderPickHint() {
  const zhaoHint = document.querySelector('#zhaoPickHint');
  if (!zhaoHint) return;
  const zhaoSelected = zhaoSessions.find((zhaoItem) => zhaoItem.value === zhaoSession);
  zhaoHint.textContent = `${zhaoSelected ? zhaoSelected.label : '请选择场次'} · ${zhaoTicket || '请选择票档'}`;
}

function zhaoRenderQty() {
  const zhaoQtyEl = document.querySelector('#zhaoQty');
  const zhaoMinus = document.querySelector('#zhaoMinus');
  const zhaoPlus = document.querySelector('#zhaoPlus');
  if (zhaoQtyEl) zhaoQtyEl.textContent = String(zhaoQty);
  if (zhaoMinus) zhaoMinus.disabled = zhaoQty <= 1;
  if (zhaoPlus) zhaoPlus.disabled = zhaoQty >= ZHAO_MAX_QTY;
}

function zhaoRenderFav() {
  if (!zhaoFavBtn) return;
  zhaoFavBtn.classList.toggle('zhao-fav-btn--active', zhaoFavorited);
  zhaoFavBtn.setAttribute('aria-pressed', zhaoFavorited ? 'true' : 'false');
  zhaoFavBtn.innerHTML = `<i class="${zhaoFavorited ? 'ri-heart-fill' : 'ri-heart-line'}"></i><span id="zhaoFavText">${
    zhaoFavorited ? '已收藏' : '收藏'
  }</span>`;
}

/**
 * 收藏状态：登录后查询收藏列表判断当前演出是否已收藏
 */
async function zhaoLoadFavorite() {
  if (!zhaoIsLogin()) return;
  try {
    const zhaoList = await zhaoApi('/api/favorites');
    zhaoFavorited = (Array.isArray(zhaoList) ? zhaoList : []).some(
      (zhaoItem) => Number(zhaoItem.showId) === zhaoId
    );
    zhaoRenderFav();
  } catch {
    // 收藏状态失败不影响详情浏览
  }
}

async function zhaoToggleFavorite() {
  if (!zhaoIsLogin()) {
    zhaoToast('请先登录后再收藏', 'info');
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent(`detail.html?id=${zhaoId}`)}`;
    }, 900);
    return;
  }

  if (!zhaoFavBtn) return;
  zhaoFavBtn.disabled = true;
  try {
    if (zhaoFavorited) {
      await zhaoApi(`/api/favorites/${zhaoId}`, { method: 'DELETE' });
      zhaoFavorited = false;
      zhaoToast('已取消收藏', 'success');
    } else {
      await zhaoApi('/api/favorites', {
        method: 'POST',
        body: JSON.stringify({ showId: zhaoId })
      });
      zhaoFavorited = true;
      zhaoToast('收藏成功', 'success');
    }
  } catch (zhaoError) {
    zhaoToast(zhaoError.message, 'error');
  } finally {
    zhaoFavBtn.disabled = false;
    zhaoRenderFav();
  }
}

/**
 * 相关推荐
 */
async function zhaoLoadRelated() {
  if (!zhaoRelatedBox) return;
  zhaoRelatedBox.innerHTML = '';
  try {
    const zhaoList = await zhaoApi(`/api/shows/${zhaoId}/related`);
    if (!Array.isArray(zhaoList) || !zhaoList.length) return;

    zhaoRelatedBox.innerHTML = `
      <section class="zhao-section" aria-labelledby="zhaoRelatedTitle">
        <div class="zhao-section__head">
          <h2 class="zhao-section__title" id="zhaoRelatedTitle"><i class="ri-compass-line"></i>相关推荐</h2>
          <a class="zhao-section__more" href="list.html">更多 <i class="ri-arrow-right-s-line"></i></a>
        </div>
        <div class="zhao-hscroll">${zhaoList.map(zhaoBuildHCard).join('')}</div>
      </section>`;
  } catch (zhaoError) {
    zhaoRelatedBox.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoRelatedBox.querySelector('[data-zhao-retry]');
    if (zhaoRetry) {
      zhaoRetry.addEventListener('click', zhaoLoadRelated);
    }
  }
}

async function zhaoLoadDetail() {
  if (!zhaoDetailBox) return;
  try {
    zhaoShow = await zhaoApi(`/api/shows/${zhaoId}`);
    zhaoRenderDetail();
    zhaoLoadFavorite();
    zhaoLoadRelated();
  } catch (zhaoError) {
    zhaoDetailBox.innerHTML =
      zhaoBuildEmpty('ri-error-warning-line', '演出不存在或已下架', zhaoError.message) +
      '<div style="text-align: center; margin-bottom: 20px"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">返回演出列表</a></div>';
    if (zhaoBuyBtn) zhaoBuyBtn.disabled = true;
  }
}

/**
 * 立即购票：携带 id、场次、票档、数量跳转订单页
 */
function zhaoHandleBuy() {
  if (!zhaoShow) return;
  if (!zhaoSession) {
    zhaoToast('请先选择场次', 'error');
    return;
  }
  if (!zhaoTicket) {
    zhaoToast('请先选择票档', 'error');
    return;
  }

  const zhaoParams = new URLSearchParams({
    id: String(zhaoId),
    session: zhaoSession,
    ticket: zhaoTicket,
    qty: String(zhaoQty)
  });
  window.location.href = `order.html?${zhaoParams.toString()}`;
}

function zhaoBindQuantity() {
  document.addEventListener('click', (zhaoEvent) => {
    const zhaoMinus = zhaoEvent.target.closest('#zhaoMinus');
    const zhaoPlus = zhaoEvent.target.closest('#zhaoPlus');
    if (!zhaoMinus && !zhaoPlus) return;

    if (zhaoMinus && zhaoQty > 1) zhaoQty -= 1;
    if (zhaoPlus && zhaoQty < ZHAO_MAX_QTY) zhaoQty += 1;
    zhaoRenderQty();
  });
}

if (zhaoBuyBtn) zhaoBuyBtn.addEventListener('click', zhaoHandleBuy);
if (zhaoFavBtn) zhaoFavBtn.addEventListener('click', zhaoToggleFavorite);
zhaoBindQuantity();

if (zhaoId > 0) {
  zhaoLoadDetail();
} else if (zhaoDetailBox) {
  zhaoDetailBox.innerHTML =
    zhaoBuildEmpty('ri-error-warning-line', '缺少演出参数', '请从演出列表或首页进入详情页') +
    '<div style="text-align: center; margin-bottom: 20px"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">返回演出列表</a></div>';
}
