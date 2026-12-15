// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoPlatformReady = fetch('/api/system').then(async (zhaoResponse) => {
  if (!zhaoResponse.ok) return false;
  const zhaoPayload = await zhaoResponse.json();
  const zhaoJava = zhaoPayload.code === 0 && zhaoPayload.data?.zhaoPlatform === 'java';
  if (zhaoJava) document.querySelectorAll('.zhao-notification-dot').forEach((zhaoNode) => { zhaoNode.hidden = true; });
  return zhaoJava;
}).catch(() => false);

function zhaoPlatformLink(zhaoText, zhaoHref) {
  const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-secondary-button', zhaoText); zhaoLink.href = zhaoHref; return zhaoLink;
}

function zhaoPlatformPanel(zhaoTitle) {
  const zhaoMain = document.querySelector('main');
  zhaoMain.replaceChildren(); zhaoMain.classList.add('zhao-web-main');
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface');
  zhaoSection.append(zhaoUI.zhaoNode('h1', '', zhaoTitle)); zhaoMain.append(zhaoSection);
  return { zhaoMain, zhaoSection };
}

async function zhaoPlatformProfile() {
  const { zhaoMain, zhaoSection } = zhaoPlatformPanel('我的大麦');
  document.querySelector('.zhao-profile-header').hidden = true;
  zhaoSection.append(zhaoUI.zhaoNode('p', 'zhao-muted', '管理你的账号资料、想看收藏与预约记录。'));
  const zhaoFooter = document.querySelector('.zhao-footer p'); if (zhaoFooter) zhaoFooter.textContent = '本系统独立账号 · 非大麦官方账号 · 不提供官方出票或支付';
  if (!zhaoUI.zhaoSession()) { zhaoSection.append(zhaoPlatformLink('登录 / 注册', 'login.html')); return; }
  try {
    const [zhaoUser, zhaoFavorites, zhaoOrders] = await Promise.all([zhaoUI.zhaoRequest('/api/me'), zhaoUI.zhaoRequest('/api/me/favorites'), zhaoUI.zhaoRequest('/api/orders?size=1')]);
    zhaoSection.append(zhaoUI.zhaoNode('h2', '', zhaoUser.zhaoDisplayName), zhaoUI.zhaoNode('p', '', '账号：' + zhaoUser.zhaoUsername), zhaoUI.zhaoNode('p', '', '我的预约 ' + zhaoOrders.zhaoTotal + ' · 想看 ' + zhaoFavorites.zhaoTotal), zhaoPlatformLink('我的订单', 'orders.html'));
    zhaoSection.append(zhaoUI.zhaoNode('p', 'zhao-muted', '联系邮箱：' + (zhaoUser.zhaoEmail || '尚未设置') + '（未验证）'), zhaoUI.zhaoNode('p', 'zhao-muted', '注册时间：' + (zhaoUser.zhaoCreatedAt || '').replace('T', ' ')), zhaoUI.zhaoButton('编辑资料', () => zhaoAccountEdit(zhaoUser, 'profile')), zhaoUI.zhaoButton('修改密码', () => zhaoAccountEdit(zhaoUser, 'password')));
    if (zhaoUser.zhaoRole === 'admin') zhaoSection.append(zhaoPlatformLink('管理工作台', 'admin/index.html'));
    const zhaoLogout = zhaoUI.zhaoButton('退出登录', async () => {
      zhaoLogout.disabled = true;
      try { await zhaoUI.zhaoRequest('/api/auth/logout', { method: 'POST' }); zhaoUI.zhaoClearSession(); location.reload(); }
      catch (zhaoError) { zhaoLogout.disabled = false; zhaoSection.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); }
    });
    zhaoSection.append(zhaoLogout);
    const zhaoGrid = zhaoUI.zhaoNode('section', 'zhao-catalog-grid'); zhaoGrid.append(...zhaoFavorites.zhaoList.map((zhaoItem) => zhaoUI.zhaoCard(zhaoItem))); zhaoMain.append(zhaoGrid);
    if (!zhaoFavorites.zhaoTotal) zhaoGrid.append(zhaoUI.zhaoNode('p', 'zhao-muted', '还没有想看的演出，去详情页点亮收藏吧。'), zhaoPlatformLink('发现演出', 'list.html'));
    const zhaoServices = zhaoUI.zhaoNode('section', 'zhao-profile-services zhao-profile-panel');
    const zhaoServiceGrid = zhaoUI.zhaoNode('div', 'zhao-profile-service-grid');
    for (const [zhaoTitle, zhaoIcon, zhaoHref] of [['观演人/地址', 'zhao-person', 'about.html'], ['在线客服', 'zhao-headset', 'assistant.html'], ['周边商城', 'zhao-shop', 'about.html'], ['观演团', 'zhao-group', 'live.html']]) {
      const zhaoLink = zhaoPlatformLink(zhaoTitle, zhaoHref); const zhaoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const zhaoUse = document.createElementNS('http://www.w3.org/2000/svg', 'use'); zhaoUse.setAttribute('href', 'assests/images/zhao-profile-icons.svg#' + zhaoIcon); zhaoSvg.setAttribute('aria-hidden', 'true'); zhaoSvg.append(zhaoUse); zhaoLink.prepend(zhaoSvg); zhaoServiceGrid.append(zhaoLink);
    }
    zhaoServices.append(zhaoServiceGrid, zhaoUI.zhaoNode('p', 'zhao-muted', '实名地址、周边商城及组团服务暂未开放；不收集身份证和收货地址。')); zhaoMain.append(zhaoServices);
  } catch (zhaoError) { zhaoSection.append(zhaoUI.zhaoNode('p', '', zhaoError.message), zhaoPlatformLink('重新登录', 'login.html')); }
}

async function zhaoPlatformLive() {
  const { zhaoMain, zhaoSection } = zhaoPlatformPanel('大麦现场 · 观演评价');
  await zhaoShowcaseVideos(zhaoMain);
  zhaoSection.append(zhaoUI.zhaoNode('p', 'zhao-muted', '仅展示用户对本人已完成预约订单提交的评价，不生成虚构点赞、热度或中奖信息。'));
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/reviews?size=20');
    if (!zhaoData.zhaoTotal) zhaoSection.append(zhaoUI.zhaoNode('p', '', '暂无观演评价，完成预约后可在我的订单中评价。'));
    for (const zhaoReview of zhaoData.zhaoList) {
      const zhaoArticle = zhaoUI.zhaoNode('article', 'zhao-surface'); zhaoArticle.append(zhaoUI.zhaoNode('h2', '', zhaoReview.zhaoTitle), zhaoUI.zhaoNode('p', '', '★'.repeat(zhaoReview.zhaoRating) + ' · ' + zhaoReview.zhaoAuthor), zhaoUI.zhaoNode('p', '', zhaoReview.zhaoContent), zhaoPlatformLink('查看内容', 'detail.html?id=' + encodeURIComponent(zhaoReview.zhaoEventId))); zhaoMain.append(zhaoArticle);
    }
  } catch (zhaoError) { zhaoSection.append(zhaoUI.zhaoNode('p', '', zhaoError.message)); }
  await zhaoShowcaseSamples(zhaoMain, 'reviews');
}

async function zhaoPlatformVip() {
  const { zhaoSection } = zhaoPlatformPanel('会员中心');
  document.querySelector('.zhao-vip-header').hidden = true;
  zhaoSection.append(zhaoUI.zhaoNode('p', '', '本系统尚未发行付费会员、积分或电影卡券，因此不展示虚构积分和权益，不提供充值。'), zhaoPlatformLink('查看我的账号', 'profile.html'), zhaoPlatformLink('浏览演出', 'list.html'));
}

async function zhaoPlatformVenues() {
  const { zhaoSection } = zhaoPlatformPanel('影院 · 场馆');
  document.querySelector('.zhao-venues-header').hidden = true;
  const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-admin-search');
  const zhaoLabel = zhaoUI.zhaoNode('label', '', '搜索场馆'); zhaoLabel.htmlFor = 'zhao-web-venue-search';
  const zhaoInput = zhaoUI.zhaoNode('input'); zhaoInput.id = zhaoLabel.htmlFor; zhaoInput.maxLength = 60; zhaoInput.type = 'search';
  const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', '搜索'); zhaoSubmit.type = 'submit'; zhaoForm.append(zhaoLabel, zhaoInput, zhaoSubmit);
  const zhaoResults = zhaoUI.zhaoNode('div'); zhaoSection.append(zhaoForm, zhaoResults);
  let zhaoPage = 1;
  const zhaoLoad = async () => {
    zhaoSubmit.disabled = true;
    try {
      const zhaoData = await zhaoUI.zhaoRequest('/api/venues?' + new URLSearchParams({ kw: zhaoInput.value.trim(), page: String(zhaoPage), size: '6' }));
      zhaoResults.replaceChildren(zhaoUI.zhaoNode('p', 'zhao-muted', '共 ' + zhaoData.zhaoTotal + ' 个场馆 · 地址资料以来源网站为准，不展示虚构距离及票价。'));
      for (const zhaoVenue of zhaoData.zhaoList) {
        const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-surface'); zhaoCard.append(zhaoUI.zhaoNode('h2', '', zhaoVenue.zhaoName), zhaoUI.zhaoNode('p', '', zhaoVenue.zhaoCity + ' · ' + (zhaoVenue.zhaoAddress || '详细地址待核实')), zhaoUI.zhaoNode('p', '', zhaoVenue.zhaoDescription), zhaoUI.zhaoNode('p', 'zhao-muted', '资料来源：' + zhaoVenue.zhaoSourceUrl)); zhaoResults.append(zhaoCard);
      }
      const zhaoPrev = zhaoUI.zhaoButton('上一页', () => { zhaoPage -= 1; zhaoLoad(); }); zhaoPrev.disabled = zhaoPage === 1;
      const zhaoNext = zhaoUI.zhaoButton('下一页', () => { zhaoPage += 1; zhaoLoad(); }); zhaoNext.disabled = zhaoPage * 6 >= zhaoData.zhaoTotal;
      zhaoResults.append(zhaoPrev, zhaoNext);
    } catch (zhaoError) { zhaoResults.textContent = zhaoError.message; } finally { zhaoSubmit.disabled = false; }
  };
  zhaoForm.addEventListener('submit', (zhaoEvent) => { zhaoEvent.preventDefault(); zhaoPage = 1; zhaoLoad(); }); await zhaoLoad();
}
