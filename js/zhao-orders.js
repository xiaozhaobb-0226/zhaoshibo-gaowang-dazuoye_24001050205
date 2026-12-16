// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoOrderState = { zhaoPage: 1, zhaoKeyword: '', zhaoController: null };
const zhaoOrderLabels = { submitted: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消' };

function zhaoOrderReview(zhaoOrder) {
  const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-web-form');
  const zhaoRatingLabel = zhaoUI.zhaoNode('label', '', '评分'), zhaoRating = zhaoUI.zhaoNode('select'); zhaoRating.id = 'zhao-review-rating'; zhaoRatingLabel.htmlFor = zhaoRating.id;
  for (let zhaoValue = 5; zhaoValue >= 1; zhaoValue -= 1) { const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoValue + '星'); zhaoOption.value = String(zhaoValue); zhaoRating.append(zhaoOption); }
  const zhaoLabel = zhaoUI.zhaoNode('label', '', '真实体验（2-1000字）'), zhaoInput = zhaoUI.zhaoNode('textarea'); zhaoInput.id = 'zhao-review-content'; zhaoLabel.htmlFor = zhaoInput.id; zhaoInput.required = true; zhaoInput.minLength = 2; zhaoInput.maxLength = 1000;
  const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '提交评价'); zhaoSubmit.type = 'submit'; const zhaoStatus = zhaoUI.zhaoNode('p'); zhaoStatus.setAttribute('role', 'status');
  zhaoForm.append(zhaoRatingLabel, zhaoRating, zhaoLabel, zhaoInput, zhaoStatus, zhaoSubmit);
  zhaoForm.addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault(); if (zhaoSubmit.disabled) return; zhaoSubmit.disabled = true;
    try { await zhaoUI.zhaoRequest('/api/reviews', { method: 'POST', body: JSON.stringify({ zhaoOrderId: zhaoOrder.zhaoId, zhaoRating: Number(zhaoRating.value), zhaoContent: zhaoInput.value }) }); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoUI.zhaoToast('评价已保存到数据库'); }
    catch (zhaoError) { zhaoStatus.textContent = zhaoError.message; zhaoSubmit.disabled = false; }
  });
  zhaoUI.zhaoDialog('评价 ' + zhaoOrder.zhaoTitle, zhaoForm);
}

async function zhaoOrdersLoad() {
  if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(true); return; }
  zhaoOrderState.zhaoController?.abort();
  const zhaoController = new AbortController(); zhaoOrderState.zhaoController = zhaoController;
  const zhaoStatus = zhaoUI.zhaoSelect('#zhao-order-status'); zhaoStatus.textContent = '正在加载…';
  const zhaoList = zhaoUI.zhaoSelect('#zhao-order-list'); zhaoList.replaceChildren(); zhaoList.setAttribute('aria-busy', 'true');
  zhaoUI.zhaoSelect('#zhao-order-pages').replaceChildren();
  try {
    await zhaoUI.zhaoReady();
    if (zhaoController.signal.aborted) return;
    const zhaoData = await zhaoUI.zhaoRequest('/api/orders?' + new URLSearchParams({ kw: zhaoOrderState.zhaoKeyword, page: String(zhaoOrderState.zhaoPage), size: '6' }), { signal: zhaoController.signal });
    if (zhaoController.signal.aborted) return;
    const zhaoPages = Math.max(1, Math.ceil(zhaoData.zhaoTotal / 6));
    if (zhaoOrderState.zhaoPage > zhaoPages) { zhaoOrderState.zhaoPage = zhaoPages; return zhaoOrdersLoad(); }
    zhaoStatus.textContent = zhaoData.zhaoTotal ? '共 ' + zhaoData.zhaoTotal + ' 笔预约' : '暂无订单，可先到演出详情查看是否开放预约。';
    for (const zhaoOrder of zhaoData.zhaoList) {
      const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-surface zhao-order-card'); zhaoCard.dataset.zhaoId = zhaoOrder.zhaoId;
      const zhaoLink = zhaoUI.zhaoNode('a'); zhaoLink.href = 'detail.html?id=' + encodeURIComponent(zhaoOrder.zhaoEventId); zhaoLink.append(zhaoUI.zhaoImage(zhaoOrder), zhaoUI.zhaoNode('h2', '', zhaoOrder.zhaoTitle));
      zhaoCard.append(zhaoLink, zhaoUI.zhaoNode('p', '', '编号：' + zhaoOrder.zhaoId), zhaoUI.zhaoNode('p', '', zhaoOrderLabels[zhaoOrder.zhaoStatus] + ' · ' + zhaoOrder.zhaoQuantity + '人 · ¥' + zhaoOrder.zhaoAmount), zhaoUI.zhaoNode('p', 'zhao-muted', '创建时间：' + zhaoOrder.zhaoCreatedAt.replace('T', ' ')));
      if (zhaoOrder.zhaoStatus === 'submitted') zhaoCard.append(zhaoUI.zhaoButton('取消预约', () => {
        const zhaoBody = zhaoUI.zhaoNode('div'); zhaoBody.append(zhaoUI.zhaoNode('p', '', '确认取消？取消后归还本系统可预约名额。'));
        const zhaoConfirm = zhaoUI.zhaoButton('确认取消', async () => {
          zhaoConfirm.disabled = true;
          try { await zhaoUI.zhaoRequest('/api/orders/' + encodeURIComponent(zhaoOrder.zhaoId) + '/cancel', { method: 'POST' }); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoOrdersLoad(); }
          catch (zhaoError) { zhaoBody.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); zhaoConfirm.disabled = false; }
        }, 'zhao-primary-button'); zhaoBody.append(zhaoConfirm); zhaoUI.zhaoDialog('取消预约', zhaoBody);
      }));
      if (zhaoOrder.zhaoStatus === 'completed') zhaoCard.append(zhaoUI.zhaoButton('提交评价', () => zhaoOrderReview(zhaoOrder)));
      zhaoList.append(zhaoCard);
    }
    const zhaoPrev = zhaoUI.zhaoButton('上一页', () => { zhaoOrderState.zhaoPage -= 1; zhaoOrdersLoad(); }); zhaoPrev.disabled = zhaoOrderState.zhaoPage === 1;
    const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoOrderState.zhaoPage += 1; zhaoOrdersLoad(); }); zhaoNext.disabled = zhaoOrderState.zhaoPage * 6 >= zhaoData.zhaoTotal;
    zhaoUI.zhaoSelect('#zhao-order-pages').replaceChildren(zhaoPrev, zhaoNext);
  } catch (zhaoError) { if (!zhaoController.signal.aborted && zhaoError.zhaoStatus !== 401) zhaoUI.zhaoError(zhaoStatus, zhaoError, zhaoOrdersLoad); }
  finally { if (zhaoOrderState.zhaoController === zhaoController) zhaoList.setAttribute('aria-busy', 'false'); }
}
zhaoUI.zhaoSelect('#zhao-order-search').addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoOrderState.zhaoPage = 1; zhaoOrderState.zhaoKeyword = zhaoUI.zhaoSelect('#zhao-order-keyword').value.trim(); zhaoOrdersLoad(); });
zhaoOrdersLoad();
