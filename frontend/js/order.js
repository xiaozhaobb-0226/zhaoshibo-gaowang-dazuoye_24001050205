/*
  文件：js/order.js
  功能：确认订单脚本：登录校验、读取 id/session/ticket/qty、场次票档与数量校验（J6）、金额实时计算、提交订单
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
  zhaoBuildEmpty
} from './common.js';

const ZHAO_MAX_QTY = 6;
const ZHAO_MIN_QTY = 1;

const zhaoOrderId = Number(zhaoQuery('id')) || 0;
const zhaoOrderBox = document.querySelector('#zhaoOrderBox');
const zhaoGuestBox = document.querySelector('#zhaoGuestBox');
const zhaoPayBar = document.querySelector('#zhaoPayBar');
const zhaoPayTotal = document.querySelector('#zhaoPayTotal');
const zhaoSubmitBtn = document.querySelector('#zhaoSubmitOrder');
const zhaoOrderStep = document.querySelector('#zhaoOrderStep');
const zhaoLoginLink = document.querySelector('#zhaoOrderLogin');

let zhaoOrderShow = null;
let zhaoOrderSessions = [];
let zhaoOrderTickets = [];
let zhaoOrderSession = '';
let zhaoOrderTicket = '';
let zhaoOrderQty = 1;
let zhaoSubmitting = false;

function zhaoPad(zhaoValue) {
  return String(zhaoValue).padStart(2, '0');
}

function zhaoOrderSessionsOf(zhaoShowTime) {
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

function zhaoRenderOrder() {
  if (!zhaoOrderShow || !zhaoOrderBox) return;

  zhaoOrderSessions = zhaoOrderSessionsOf(zhaoOrderShow.showTime);
  zhaoOrderTickets = [
    { name: '看台票', desc: '看台区域' },
    { name: '内场票', desc: '内场区域' },
    { name: 'VIP 票', desc: '前排尊享' }
  ];

  const zhaoSessionParam = zhaoQuery('session') || '';
  const zhaoTicketParam = zhaoQuery('ticket') || '';
  const zhaoQtyParam = Number(zhaoQuery('qty')) || 1;

  zhaoOrderSession = zhaoOrderSessions.some((zhaoItem) => zhaoItem.value === zhaoSessionParam)
    ? zhaoSessionParam
    : zhaoOrderSessions[0].value;
  zhaoOrderTicket = zhaoOrderTickets.some((zhaoItem) => zhaoItem.name === zhaoTicketParam)
    ? zhaoTicketParam
    : zhaoOrderTickets[0].name;
  zhaoOrderQty = Math.min(ZHAO_MAX_QTY, Math.max(ZHAO_MIN_QTY, zhaoQtyParam));

  zhaoOrderBox.innerHTML = `
    <section class="zhao-order-summary" aria-label="演出信息">
      <div class="zhao-order-summary__cover">
        <img src="${zhaoCover(zhaoOrderShow.cover, zhaoOrderShow.id)}" alt="${zhaoEscapeHtml(
    zhaoOrderShow.title
  )} 封面" />
      </div>
      <div class="zhao-order-summary__info">
        <h2 class="zhao-order-summary__title">${zhaoEscapeHtml(zhaoOrderShow.title)}</h2>
        <p class="zhao-order-summary__meta"><i class="ri-map-pin-line"></i>${zhaoEscapeHtml(
          zhaoOrderShow.city
        )} · ${zhaoEscapeHtml(zhaoOrderShow.venue)}</p>
        <p class="zhao-order-summary__meta"><i class="ri-time-line"></i>${zhaoFormatShowTime(
          zhaoOrderShow.showTime
        )}</p>
        <p class="zhao-order-summary__price">¥${zhaoFormatPrice(zhaoOrderShow.priceMin)}<small>起</small></p>
      </div>
    </section>

    <section class="zhao-block" aria-labelledby="zhaoOrderOptTitle">
      <div class="zhao-block__head">
        <h2 class="zhao-block__title" id="zhaoOrderOptTitle">场次与票档</h2>
        <span class="zhao-block__hint" id="zhaoOrderHint"></span>
      </div>
      <p class="zhao-field__label">场次</p>
      <div class="zhao-chips zhao-chips--wrap" id="zhaoOrderSessions"></div>
      <p class="zhao-field__label" style="margin-top: 12px">票档</p>
      <div class="zhao-tiers" id="zhaoOrderTickets"></div>
      <div class="zhao-row" style="margin-top: 14px; padding-top: 0">
        <span class="zhao-row__label"><i class="ri-shopping-bag-line"></i>购买数量</span>
        <div class="zhao-quantity">
          <button class="zhao-quantity__btn" id="zhaoOrderMinus" type="button" aria-label="减少购买数量">
            <i class="ri-subtract-line"></i>
          </button>
          <span class="zhao-quantity__num" id="zhaoOrderQty">1</span>
          <button class="zhao-quantity__btn" id="zhaoOrderPlus" type="button" aria-label="增加购买数量">
            <i class="ri-add-line"></i>
          </button>
        </div>
      </div>
    </section>

    <section class="zhao-pricebox" aria-label="金额明细">
      <div class="zhao-pricebox__row"><span>票价</span><span id="zhaoUnitPrice">¥--</span></div>
      <div class="zhao-pricebox__row"><span>数量</span><span id="zhaoPriceQty">×1</span></div>
      <div class="zhao-pricebox__total"><span>合计</span><span class="zhao-price" id="zhaoPriceTotal">¥--</span></div>
    </section>
    <p class="zhao-hint">下单后可在「我的 - 我的订单」查看订单状态，演示环境不产生真实支付。</p>
  `;

  zhaoRenderOrderOptions();
  zhaoUpdateOrderPrice();
}

function zhaoRenderOrderOptions() {
  const zhaoSessionBox = document.querySelector('#zhaoOrderSessions');
  const zhaoTicketBox = document.querySelector('#zhaoOrderTickets');
  const zhaoHint = document.querySelector('#zhaoOrderHint');

  if (zhaoSessionBox) {
    zhaoSessionBox.innerHTML = zhaoOrderSessions
      .map(
        (zhaoItem) =>
          `<button class="zhao-chip ${
            zhaoItem.value === zhaoOrderSession ? 'zhao-chip--active' : ''
          }" type="button" data-zhao-order-session="${zhaoEscapeHtml(zhaoItem.value)}">${zhaoEscapeHtml(
            zhaoItem.label
          )}</button>`
      )
      .join('');
  }

  if (zhaoTicketBox) {
    zhaoTicketBox.innerHTML = zhaoOrderTickets
      .map(
        (zhaoItem) =>
          `<button class="zhao-tier ${
            zhaoItem.name === zhaoOrderTicket ? 'zhao-tier--active' : ''
          }" type="button" data-zhao-order-ticket="${zhaoEscapeHtml(zhaoItem.name)}">
            <span class="zhao-tier__name">${zhaoEscapeHtml(zhaoItem.name)}</span>
            <span class="zhao-tier__desc">${zhaoEscapeHtml(zhaoItem.desc)}</span>
          </button>`
      )
      .join('');
  }

  if (zhaoHint) {
    const zhaoSelected = zhaoOrderSessions.find((zhaoItem) => zhaoItem.value === zhaoOrderSession);
    zhaoHint.textContent = `${zhaoSelected ? zhaoSelected.label : '未选场次'} · ${zhaoOrderTicket || '未选票档'}`;
  }

  const zhaoQtyEl = document.querySelector('#zhaoOrderQty');
  const zhaoMinus = document.querySelector('#zhaoOrderMinus');
  const zhaoPlus = document.querySelector('#zhaoOrderPlus');
  if (zhaoQtyEl) zhaoQtyEl.textContent = String(zhaoOrderQty);
  if (zhaoMinus) zhaoMinus.disabled = zhaoOrderQty <= ZHAO_MIN_QTY;
  if (zhaoPlus) zhaoPlus.disabled = zhaoOrderQty >= ZHAO_MAX_QTY;
}

function zhaoUpdateOrderPrice() {
  if (!zhaoOrderShow) return;
  const zhaoUnit = Number(zhaoOrderShow.priceMin) || 0;
  const zhaoTotal = zhaoUnit * zhaoOrderQty;

  const zhaoUnitEl = document.querySelector('#zhaoUnitPrice');
  const zhaoQtyEl = document.querySelector('#zhaoPriceQty');
  const zhaoTotalEl = document.querySelector('#zhaoPriceTotal');

  if (zhaoUnitEl) zhaoUnitEl.textContent = `¥${zhaoFormatPrice(zhaoUnit)}`;
  if (zhaoQtyEl) zhaoQtyEl.textContent = `×${zhaoOrderQty}`;
  if (zhaoTotalEl) zhaoTotalEl.textContent = `¥${zhaoFormatPrice(zhaoTotal)}`;
  if (zhaoPayTotal) zhaoPayTotal.textContent = `¥${zhaoFormatPrice(zhaoTotal)}`;
}

/**
 * 选项与数量交互：事件委托，兼容重新渲染
 */
function zhaoBindOrderBox() {
  if (!zhaoOrderBox) return;
  zhaoOrderBox.addEventListener('click', (zhaoEvent) => {
    const zhaoSessionBtn = zhaoEvent.target.closest('[data-zhao-order-session]');
    const zhaoTicketBtn = zhaoEvent.target.closest('[data-zhao-order-ticket]');
    const zhaoMinusBtn = zhaoEvent.target.closest('#zhaoOrderMinus');
    const zhaoPlusBtn = zhaoEvent.target.closest('#zhaoOrderPlus');

    if (zhaoSessionBtn) {
      zhaoOrderSession = zhaoSessionBtn.getAttribute('data-zhao-order-session') || '';
      zhaoRenderOrderOptions();
      return;
    }
    if (zhaoTicketBtn) {
      zhaoOrderTicket = zhaoTicketBtn.getAttribute('data-zhao-order-ticket') || '';
      zhaoRenderOrderOptions();
      return;
    }
    if (zhaoMinusBtn) {
      if (zhaoOrderQty > ZHAO_MIN_QTY) zhaoOrderQty -= 1;
      zhaoRenderOrderOptions();
      zhaoUpdateOrderPrice();
      return;
    }
    if (zhaoPlusBtn) {
      if (zhaoOrderQty < ZHAO_MAX_QTY) zhaoOrderQty += 1;
      zhaoRenderOrderOptions();
      zhaoUpdateOrderPrice();
    }
  });
}

/**
 * J6：提交前表单校验 + 下单
 */
async function zhaoSubmitOrder() {
  if (zhaoSubmitting || !zhaoOrderShow) return;

  if (!zhaoOrderSession) {
    zhaoToast('请选择观演场次', 'error');
    return;
  }
  if (!zhaoOrderTicket) {
    zhaoToast('请选择票档', 'error');
    return;
  }
  if (!Number.isInteger(zhaoOrderQty) || zhaoOrderQty < ZHAO_MIN_QTY || zhaoOrderQty > ZHAO_MAX_QTY) {
    zhaoToast('购票数量需为 1-6 张', 'error');
    return;
  }

  zhaoSubmitting = true;
  if (zhaoSubmitBtn) {
    zhaoSubmitBtn.disabled = true;
    zhaoSubmitBtn.innerHTML = '<i class="ri-loader-4-line"></i>提交中…';
  }

  try {
    const zhaoOrder = await zhaoApi('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        showId: zhaoOrderShow.id,
        sessionTime: zhaoOrderSession,
        ticketType: zhaoOrderTicket,
        quantity: zhaoOrderQty
      })
    });

    zhaoToast(`下单成功，订单号 ${zhaoOrder && zhaoOrder.orderNo ? zhaoOrder.orderNo : ''}`, 'success');
    setTimeout(() => {
      window.location.href = 'profile.html';
    }, 1000);
  } catch (zhaoError) {
    zhaoSubmitting = false;
    zhaoToast(zhaoError.message, 'error');
    if (zhaoSubmitBtn) {
      zhaoSubmitBtn.disabled = false;
      zhaoSubmitBtn.innerHTML = '<i class="ri-shield-check-line"></i>提交订单';
    }
  }
}

/**
 * 未登录引导
 */
function zhaoShowGuest() {
  if (zhaoGuestBox) {
    zhaoGuestBox.classList.remove('zhao-hidden');
    zhaoGuestBox.querySelector('h2').textContent = '登录后才能下单';
  }
  if (zhaoOrderBox) zhaoOrderBox.classList.add('zhao-hidden');
  if (zhaoPayBar) zhaoPayBar.classList.add('zhao-hidden');
  if (zhaoOrderStep) zhaoOrderStep.textContent = '请登录后继续';
  if (zhaoLoginLink) {
    zhaoLoginLink.href = `login.html?redirect=${encodeURIComponent(`order.html${location.search}`)}`;
  }
}

async function zhaoLoadOrderShow() {
  if (!zhaoOrderBox) return;

  if (zhaoOrderId <= 0) {
    zhaoOrderBox.innerHTML =
      zhaoBuildEmpty('ri-error-warning-line', '缺少演出参数', '请从演出详情页点击「立即购票」进入') +
      '<div style="text-align: center; margin-bottom: 20px"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">去逛逛演出</a></div>';
    if (zhaoPayBar) zhaoPayBar.classList.add('zhao-hidden');
    return;
  }

  try {
    zhaoOrderShow = await zhaoApi(`/api/shows/${zhaoOrderId}`);
    zhaoRenderOrder();
    if (zhaoPayBar) zhaoPayBar.classList.remove('zhao-hidden');
    if (zhaoOrderStep) zhaoOrderStep.textContent = '请核对购票信息';
  } catch (zhaoError) {
    zhaoOrderBox.innerHTML =
      zhaoBuildEmpty('ri-error-warning-line', '演出信息加载失败', zhaoError.message) +
      '<div style="text-align: center; margin-bottom: 20px"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">返回演出列表</a></div>';
    if (zhaoPayBar) zhaoPayBar.classList.add('zhao-hidden');
  }
}

function zhaoInitOrder() {
  zhaoBindOrderBox();
  if (zhaoSubmitBtn) {
    zhaoSubmitBtn.addEventListener('click', zhaoSubmitOrder);
  }
  if (!zhaoIsLogin()) {
    zhaoShowGuest();
    return;
  }
  zhaoLoadOrderShow();
}

zhaoInitOrder();
