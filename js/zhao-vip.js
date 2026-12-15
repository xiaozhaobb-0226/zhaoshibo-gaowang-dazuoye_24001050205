// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

const zhaoVipState = { zhaoData: null, zhaoCategory: 'points', zhaoKeyword: '', zhaoSlide: 0, zhaoRecords: [], zhaoTimer: null, zhaoPaused: false };

function zhaoVipSvg(zhaoId) {
  const zhaoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const zhaoUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  zhaoUse.setAttribute('href', 'assests/images/zhao-vip-art.svg#' + zhaoId);
  zhaoSvg.setAttribute('aria-hidden', 'true'); zhaoSvg.append(zhaoUse); return zhaoSvg;
}

function zhaoVipPoints() { return zhaoVipState.zhaoData.zhaoMember.zhaoPoints - zhaoVipState.zhaoRecords.reduce((zhaoTotal, zhaoRecord) => zhaoTotal + zhaoRecord.zhaoCost, 0); }
function zhaoVipCount(zhaoId) { return zhaoVipState.zhaoRecords.filter((zhaoRecord) => zhaoRecord.zhaoId === zhaoId).length; }
function zhaoVipInfo(zhaoTitle, zhaoText) { zhaoUI.zhaoDialog(zhaoTitle, zhaoUI.zhaoNode('p', '', zhaoText)); }

function zhaoVipReadRecords() {
  const zhaoSaved = zhaoUI.zhaoRead('zhao-vip-records', []);
  const zhaoValid = [];
  let zhaoCost = 0;
  if (Array.isArray(zhaoSaved)) for (const zhaoRecord of zhaoSaved.slice(0, 20)) {
    const zhaoProduct = zhaoVipState.zhaoData.zhaoProducts.find((zhaoItem) => zhaoItem.zhaoId === zhaoRecord?.zhaoId);
    if (!zhaoProduct || !Number.isFinite(Date.parse(zhaoRecord.zhaoTime)) || zhaoValid.filter((zhaoEntry) => zhaoEntry.zhaoId === zhaoProduct.zhaoId).length >= zhaoProduct.zhaoLimit || zhaoCost + zhaoProduct.zhaoCost > zhaoVipState.zhaoData.zhaoMember.zhaoPoints) continue;
    zhaoValid.push({ zhaoId: zhaoProduct.zhaoId, zhaoCost: zhaoProduct.zhaoCost, zhaoTime: zhaoRecord.zhaoTime }); zhaoCost += zhaoProduct.zhaoCost;
  }
  zhaoVipState.zhaoRecords = zhaoValid;
}

function zhaoVipRedeem(zhaoProduct) {
  if (zhaoVipPoints() < zhaoProduct.zhaoCost) { zhaoVipInfo('积分不足', '当前演示积分不足，未扣除积分。可在页脚重置本地演示。'); return; }
  if (zhaoVipCount(zhaoProduct.zhaoId) >= zhaoProduct.zhaoLimit) { zhaoVipInfo('已达兑换上限', '当前商品的本地演示次数已用完。'); return; }
  const zhaoBody = zhaoUI.zhaoNode('div');
  zhaoBody.append(zhaoUI.zhaoNode('p', '', zhaoProduct.zhaoDescription), zhaoUI.zhaoNode('p', '', '将扣除 ' + zhaoProduct.zhaoCost + ' 演示积分。仅存本机，不是真实门票或优惠券。'));
  const zhaoConfirm = zhaoUI.zhaoButton('确认模拟兑换', () => {
    zhaoConfirm.disabled = true;
    zhaoVipReadRecords();
    if (zhaoVipPoints() < zhaoProduct.zhaoCost || zhaoVipCount(zhaoProduct.zhaoId) >= zhaoProduct.zhaoLimit) { zhaoVipInfo('兑换状态已更新', '积分或次数已变化，请关闭后重新查看。'); zhaoVipRenderShop(); return; }
    zhaoVipState.zhaoRecords.push({ zhaoId: zhaoProduct.zhaoId, zhaoCost: zhaoProduct.zhaoCost, zhaoTime: new Date().toISOString() });
    if (!zhaoUI.zhaoWrite('zhao-vip-records', zhaoVipState.zhaoRecords)) { zhaoVipState.zhaoRecords.pop(); zhaoVipInfo('未能保存', '浏览器存储不可用，本次没有扣除积分。'); return; }
    zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoVipRenderShop(); zhaoUI.zhaoToast('模拟兑换成功 · 不生成真实票券');
  }, 'zhao-primary-button');
  zhaoBody.append(zhaoConfirm); zhaoUI.zhaoDialog('确认兑换（演示）', zhaoBody);
}

function zhaoVipRenderShop() {
  zhaoUI.zhaoSelect('#zhao-vip-points').textContent = String(zhaoVipPoints());
  const zhaoDiscount = zhaoVipState.zhaoData.zhaoProducts.find((zhaoProduct) => zhaoProduct.zhaoId === 'movie-discount');
  zhaoUI.zhaoSelect('#zhao-vip-discount-times').textContent = '可用' + (zhaoDiscount.zhaoLimit - zhaoVipCount(zhaoDiscount.zhaoId)) + '次';
  const zhaoProducts = zhaoVipState.zhaoData.zhaoProducts.filter((zhaoProduct) => zhaoProduct.zhaoCategory === zhaoVipState.zhaoCategory && zhaoProduct.zhaoTitle.includes(zhaoVipState.zhaoKeyword));
  const zhaoCards = zhaoProducts.map((zhaoProduct) => {
    const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-vip-product');
    const zhaoButton = zhaoUI.zhaoButton('', () => zhaoVipRedeem(zhaoProduct), 'zhao-vip-product-cover');
    zhaoButton.setAttribute('aria-label', '兑换' + zhaoProduct.zhaoTitle);
    if (zhaoProduct.zhaoImage) zhaoButton.append(zhaoUI.zhaoImage(zhaoProduct));
    else {
      zhaoButton.classList.add('zhao-vip-art-' + zhaoProduct.zhaoTheme);
      zhaoButton.append(zhaoUI.zhaoNode('small', '', 'DAMAI · VIP'), zhaoUI.zhaoNode('strong', '', zhaoProduct.zhaoArtTitle), zhaoUI.zhaoNode('span', '', zhaoProduct.zhaoArtSubtitle), zhaoVipSvg('zhao-gift'));
    }
    zhaoCard.append(zhaoButton, zhaoUI.zhaoNode('h3', '', zhaoProduct.zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoProduct.zhaoCost + '积分 · 剩余' + (zhaoProduct.zhaoLimit - zhaoVipCount(zhaoProduct.zhaoId)) + '次'));
    return zhaoCard;
  });
  zhaoUI.zhaoSelect('#zhao-vip-products').replaceChildren(...(zhaoCards.length ? zhaoCards : [zhaoUI.zhaoNode('p', 'zhao-load-status', '暂无匹配商品，请清除搜索词。')]));
  document.querySelectorAll('[data-zhao-vip-category]').forEach((zhaoButton) => {
    const zhaoActive = zhaoButton.dataset.zhaoVipCategory === zhaoVipState.zhaoCategory;
    zhaoButton.setAttribute('aria-selected', String(zhaoActive)); zhaoButton.tabIndex = zhaoActive ? 0 : -1; zhaoButton.classList.toggle('zhao-is-selected', zhaoActive);
  });
  zhaoUI.zhaoSelect('#zhao-vip-products').setAttribute('aria-labelledby', zhaoVipState.zhaoCategory === 'points' ? 'zhao-vip-shop-tab' : 'zhao-vip-fans-tab');
  const zhaoSearch = zhaoUI.zhaoSelect('#zhao-vip-search-status');
  zhaoSearch.hidden = !zhaoVipState.zhaoKeyword; zhaoSearch.querySelector('span').textContent = '正在搜索：' + zhaoVipState.zhaoKeyword;
}

function zhaoVipSlide(zhaoIndex) {
  zhaoVipState.zhaoSlide = zhaoIndex;
  const zhaoSlide = zhaoVipState.zhaoData.zhaoSlides[zhaoIndex];
  zhaoUI.zhaoSelect('#zhao-vip-slide-title').textContent = zhaoSlide.zhaoTitle;
  zhaoUI.zhaoSelect('#zhao-vip-slide-subtitle').textContent = zhaoSlide.zhaoSubtitle;
  zhaoUI.zhaoSelect('.zhao-vip-carousel').classList.toggle('zhao-vip-carousel-alt', zhaoIndex === 1);
  zhaoUI.zhaoSelect('#zhao-vip-slide-dots').replaceChildren(...zhaoVipState.zhaoData.zhaoSlides.map((zhaoEntry, zhaoSlideIndex) => {
    const zhaoButton = zhaoUI.zhaoButton('', () => { zhaoVipSlide(zhaoSlideIndex); zhaoVipState.zhaoPaused = true; zhaoUI.zhaoSelect('#zhao-vip-carousel-pause').textContent = '播放'; }, 'zhao-vip-dot');
    zhaoButton.setAttribute('aria-label', '切换至活动' + (zhaoSlideIndex + 1)); zhaoButton.setAttribute('aria-pressed', String(zhaoSlideIndex === zhaoIndex)); return zhaoButton;
  }));
}

function zhaoVipAction(zhaoAction) {
  const zhaoMessages = {
    membership: ['演示会员', '会员卡是参考图原型资料，不代表当前登录账号的真实会员。未接入付费开通服务。'],
    growth: ['成长值说明', '346/800 为教学原型数据，不会通过本项目购票或兑换增加真实成长值。'],
    upgrade: ['开通说明', '¥388为界面展示价格。本项目不提供会员购买，不产生扣款。'],
    movie: ['电影权益', '体验模拟优惠券兑换或查看电影介绍。所有权益不可用于真实影院。'],
    show: ['演出权益', '下方展示课程演出体验券，可体验本地积分兑换流程，不提供真实入场资格。']
  };
  if (zhaoMessages[zhaoAction]) { zhaoVipInfo(...zhaoMessages[zhaoAction]); return; }
  if (zhaoAction === 'records') {
    const zhaoBody = zhaoUI.zhaoNode('div');
    zhaoBody.append(zhaoUI.zhaoNode('p', '', '本机演示记录，不代表真实订单。'));
    for (const zhaoRecord of zhaoVipState.zhaoRecords) {
      const zhaoProduct = zhaoVipState.zhaoData.zhaoProducts.find((zhaoItem) => zhaoItem.zhaoId === zhaoRecord.zhaoId);
      zhaoBody.append(zhaoUI.zhaoNode('p', '', zhaoProduct.zhaoTitle + ' · −' + zhaoRecord.zhaoCost + '积分 · ' + new Date(zhaoRecord.zhaoTime).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })));
    }
    if (!zhaoVipState.zhaoRecords.length) zhaoBody.append(zhaoUI.zhaoNode('p', '', '暂无兑换记录。'));
    zhaoUI.zhaoDialog('兑换记录', zhaoBody);
  }
  if (zhaoAction === 'reset') {
    const zhaoBody = zhaoUI.zhaoNode('div');
    zhaoBody.append(zhaoUI.zhaoNode('p', '', '仅清除本机VIP演示记录并恢复630积分，不影响真实账号收藏。'), zhaoUI.zhaoButton('确认重置演示', () => {
      if (!zhaoUI.zhaoWrite('zhao-vip-records', [])) { zhaoVipInfo('重置失败', '浏览器存储不可用。'); return; }
      zhaoVipState.zhaoRecords = []; zhaoVipRenderShop(); zhaoUI.zhaoSelect('#zhao-common-dialog').close();
    }, 'zhao-primary-button')); zhaoUI.zhaoDialog('重置演示', zhaoBody);
  }
  if (zhaoAction === 'search') {
    const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-auth-form');
    const zhaoLabel = zhaoUI.zhaoNode('label', '', '商城关键词'); zhaoLabel.htmlFor = 'zhao-vip-keyword';
    const zhaoInput = zhaoUI.zhaoNode('input'); zhaoInput.id = 'zhao-vip-keyword'; zhaoInput.type = 'search'; zhaoInput.maxLength = 60; zhaoInput.value = zhaoVipState.zhaoKeyword;
    const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '搜索商品'); zhaoSubmit.type = 'submit';
    zhaoForm.append(zhaoLabel, zhaoInput, zhaoSubmit); zhaoForm.addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoVipState.zhaoKeyword = zhaoInput.value.trim(); zhaoVipRenderShop(); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); });
    zhaoUI.zhaoDialog('搜索商城', zhaoForm); zhaoInput.focus();
  }
}

async function zhaoVipInit() {
  if (await zhaoPlatformReady) { await zhaoPlatformVip(); return; }
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/vip'); zhaoVipState.zhaoData = zhaoData; zhaoVipReadRecords();
    for (const [zhaoId, zhaoValue] of Object.entries({ name: zhaoData.zhaoMember.zhaoName, level: zhaoData.zhaoMember.zhaoLevel, expiry: zhaoData.zhaoMember.zhaoExpiry + '到期 ›', 'growth-value': zhaoData.zhaoMember.zhaoGrowth, 'growth-target': '/' + zhaoData.zhaoMember.zhaoTarget, 'upgrade-price': '¥' + zhaoData.zhaoMember.zhaoUpgradePrice })) zhaoUI.zhaoSelect('#zhao-vip-' + zhaoId).textContent = String(zhaoValue);
    zhaoUI.zhaoSelect('#zhao-vip-progress-fill').style.width = (100 * zhaoData.zhaoMember.zhaoGrowth / zhaoData.zhaoMember.zhaoTarget) + '%';
    const zhaoProgress = zhaoUI.zhaoSelect('.zhao-vip-progress'); zhaoProgress.setAttribute('aria-valuenow', zhaoData.zhaoMember.zhaoGrowth); zhaoProgress.setAttribute('aria-valuemax', zhaoData.zhaoMember.zhaoTarget);
    zhaoUI.zhaoSelect('#zhao-vip-benefits').replaceChildren(...zhaoData.zhaoBenefits.map((zhaoBenefit) => {
      const zhaoButton = zhaoUI.zhaoButton('', () => zhaoVipInfo(zhaoBenefit.zhaoTitle, zhaoBenefit.zhaoDescription), 'zhao-vip-benefit');
      const zhaoCircle = zhaoUI.zhaoNode('span'); zhaoCircle.append(zhaoVipSvg(zhaoBenefit.zhaoIcon)); zhaoButton.append(zhaoCircle, zhaoUI.zhaoNode('span', '', zhaoBenefit.zhaoTitle)); return zhaoButton;
    }));
    for (const zhaoKind of ['movie', 'show']) {
      const zhaoItem = zhaoKind === 'movie' ? zhaoData.zhaoMovie : zhaoData.zhaoShow;
      const zhaoImage = zhaoUI.zhaoSelect('#zhao-vip-' + zhaoKind + '-image'); zhaoImage.src = 'assests/images/' + zhaoItem.zhaoImage; zhaoImage.alt = zhaoItem.zhaoTitle + '海报';
      zhaoUI.zhaoSelect('#zhao-vip-' + zhaoKind + '-title').textContent = zhaoItem.zhaoTitle;
    }
    document.querySelectorAll('[data-zhao-vip-action]').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => zhaoVipAction(zhaoButton.dataset.zhaoVipAction)));
    zhaoUI.zhaoSelect('#zhao-vip-discount').addEventListener('click', () => zhaoVipRedeem(zhaoData.zhaoProducts.find((zhaoItem) => zhaoItem.zhaoId === 'movie-discount')));
    zhaoUI.zhaoSelect('#zhao-vip-show-redeem').addEventListener('click', () => zhaoVipRedeem(zhaoData.zhaoProducts.find((zhaoItem) => zhaoItem.zhaoId === zhaoData.zhaoShow.zhaoProductId)));
    zhaoUI.zhaoSelect('#zhao-vip-movie-ticket').addEventListener('click', () => { location.href = 'detail.html?id=avengers'; });
    zhaoUI.zhaoSelect('#zhao-vip-slide-action').addEventListener('click', () => zhaoVipInfo('活动预览', zhaoData.zhaoSlides[zhaoVipState.zhaoSlide].zhaoDescription));
    const zhaoTabs = [...document.querySelectorAll('[data-zhao-vip-category]')];
    zhaoTabs.forEach((zhaoTab) => {
      zhaoTab.addEventListener('click', () => { zhaoVipState.zhaoCategory = zhaoTab.dataset.zhaoVipCategory; zhaoVipRenderShop(); });
      zhaoTab.addEventListener('keydown', (zhaoEvent) => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(zhaoEvent.key)) { zhaoEvent.preventDefault(); const zhaoNext = zhaoEvent.key === 'Home' ? zhaoTabs[0] : zhaoEvent.key === 'End' ? zhaoTabs[1] : zhaoTabs[1 - zhaoTabs.indexOf(zhaoTab)]; zhaoNext.focus(); zhaoNext.click(); } });
    });
    zhaoUI.zhaoSelect('#zhao-vip-search-clear').addEventListener('click', () => { zhaoVipState.zhaoKeyword = ''; zhaoVipRenderShop(); });
    zhaoUI.zhaoSelect('#zhao-vip-carousel-pause').addEventListener('click', (zhaoEvent) => { zhaoVipState.zhaoPaused = !zhaoVipState.zhaoPaused; zhaoEvent.currentTarget.textContent = zhaoVipState.zhaoPaused ? '播放' : '暂停'; });
    const zhaoCarousel = zhaoUI.zhaoSelect('.zhao-vip-carousel');
    zhaoVipState.zhaoTimer = setInterval(() => {
      if (zhaoVipState.zhaoPaused || document.hidden || zhaoCarousel.matches(':hover') || zhaoCarousel.contains(document.activeElement) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      zhaoVipSlide((zhaoVipState.zhaoSlide + 1) % zhaoData.zhaoSlides.length);
    }, 6000);
    window.addEventListener('pagehide', () => clearInterval(zhaoVipState.zhaoTimer));
    window.addEventListener('storage', () => { zhaoVipReadRecords(); zhaoVipRenderShop(); });
    zhaoVipSlide(0); zhaoVipRenderShop(); zhaoUI.zhaoSelect('#zhao-vip-status').hidden = true;
  } catch (zhaoError) { zhaoUI.zhaoError(zhaoUI.zhaoSelect('#zhao-vip-status'), zhaoError, () => location.reload()); }
}

zhaoVipInit();
