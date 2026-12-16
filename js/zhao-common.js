// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

const zhaoUI = {
  async zhaoReady() {
    if (!this.zhaoReadyPromise) {
      this.zhaoReadyPromise = this.zhaoRequest('/api/system').then((zhaoSystem) => {
        if (zhaoSystem?.zhaoPlatform !== 'java') throw new Error('请通过本项目统一服务访问页面。');
        document.body.dataset.zhaoPlatform = 'java';
        return zhaoSystem;
      }).catch((zhaoError) => { this.zhaoReadyPromise = null; throw zhaoError; });
    }
    return this.zhaoReadyPromise;
  },
  zhaoLayout() {
    if (document.body.hasAttribute('data-zhao-admin')) return;
    const zhaoApp = this.zhaoSelect('.zhao-app');
    if (!zhaoApp) return;
    const zhaoRoute = location.pathname.split('/').pop() || 'index.html';
    const zhaoParent = ['orders.html', 'login.html', 'register.html'].includes(zhaoRoute) ? 'profile.html' : ['list.html', 'search.html', 'detail.html', 'assistant.html'].includes(zhaoRoute) ? 'index.html' : zhaoRoute;
    const zhaoNav = this.zhaoSelect('.zhao-bottom-nav') || this.zhaoNode('nav', 'zhao-bottom-nav');
    zhaoNav.setAttribute('aria-label', '底部导航');
    zhaoNav.replaceChildren(...[['index.html', '首页', 'icon-shouye'], ['venues.html', '影院 · 场馆', 'icon-dingwei'], ['vip.html', '大麦 VIP', 'icon-vip'], ['live.html', '现场', 'icon-faxian'], ['profile.html', '我的', 'icon-wode']].map(([zhaoHref, zhaoText, zhaoIcon]) => {
      const zhaoLink = this.zhaoNode('a', 'zhao-bottom-item'); zhaoLink.href = zhaoHref;
      if (zhaoHref === zhaoParent) { zhaoLink.classList.add('zhao-is-active'); zhaoLink.setAttribute('aria-current', zhaoRoute === zhaoHref ? 'page' : 'location'); }
      const zhaoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), zhaoUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      zhaoSvg.classList.add('zhao-bottom-icon'); zhaoSvg.setAttribute('aria-hidden', 'true');
      zhaoUse.setAttribute('href', zhaoIcon === 'icon-vip' ? 'assests/fonts/zhao-navigation.svg#zhao-vip' : '#' + zhaoIcon);
      zhaoSvg.append(zhaoUse); zhaoLink.append(zhaoSvg, this.zhaoNode('span', '', zhaoText)); return zhaoLink;
    }));
    if (!zhaoNav.isConnected) zhaoApp.append(zhaoNav);
    zhaoApp.classList.add('zhao-has-bottom-nav');
    const zhaoComposer = this.zhaoSelect('.zhao-ai-composer');
    if (zhaoComposer) {
      const zhaoResize = new ResizeObserver(() => zhaoApp.style.setProperty('--zhao-composer-height', zhaoComposer.getBoundingClientRect().height + 'px'));
      zhaoResize.observe(zhaoComposer);
    }
  },
  zhaoSelect(zhaoSelector) { return document.querySelector(zhaoSelector); },
  zhaoNode(zhaoTag, zhaoClass = '', zhaoText = '') {
    const zhaoNode = document.createElement(zhaoTag);
    zhaoNode.className = zhaoClass;
    zhaoNode.textContent = zhaoText;
    return zhaoNode;
  },
  zhaoButton(zhaoText, zhaoAction, zhaoClass = 'zhao-secondary-button') {
    const zhaoButton = this.zhaoNode('button', zhaoClass, zhaoText);
    zhaoButton.type = 'button';
    zhaoButton.addEventListener('click', zhaoAction);
    return zhaoButton;
  },
  zhaoCarouselPlayback(zhaoContainer, zhaoButton, zhaoAdvance, zhaoName = '轮播') {
    const zhaoReduced = matchMedia('(prefers-reduced-motion: reduce)');
    let zhaoPaused = zhaoReduced.matches, zhaoExplicitPlay = false, zhaoTimer;
    const zhaoRenderControl = () => {
      zhaoButton.disabled = false; zhaoButton.textContent = zhaoPaused ? '播放' : '暂停';
      zhaoButton.setAttribute('aria-label', (zhaoPaused ? '播放' : '暂停') + zhaoName);
      zhaoButton.setAttribute('aria-pressed', String(zhaoPaused));
    };
    const zhaoStartTimer = () => {
      clearInterval(zhaoTimer);
      if (zhaoPaused) return;
      zhaoTimer = setInterval(() => {
        if (zhaoPaused || document.hidden || (!zhaoExplicitPlay && (zhaoContainer.matches(':hover') || zhaoContainer.contains(document.activeElement)))) return;
        zhaoAdvance();
      }, 6000);
    };
    const zhaoPause = () => { zhaoPaused = true; zhaoExplicitPlay = false; clearInterval(zhaoTimer); zhaoRenderControl(); };
    zhaoButton.addEventListener('click', () => {
      if (!zhaoPaused) { zhaoPause(); return; }
      zhaoPaused = false; zhaoExplicitPlay = true; zhaoRenderControl(); zhaoStartTimer();
    });
    zhaoContainer.addEventListener('mouseenter', () => { zhaoExplicitPlay = false; });
    zhaoContainer.addEventListener('focusin', (zhaoEvent) => { if (zhaoEvent.target !== zhaoButton) zhaoExplicitPlay = false; });
    zhaoReduced.addEventListener('change', () => { if (zhaoReduced.matches) zhaoPause(); });
    window.addEventListener('pagehide', () => clearInterval(zhaoTimer));
    window.addEventListener('pageshow', (zhaoEvent) => { if (zhaoEvent.persisted) zhaoStartTimer(); });
    zhaoRenderControl(); zhaoStartTimer();
    return { zhaoPause };
  },
  zhaoRead(zhaoKey, zhaoFallback, zhaoStorage = localStorage) {
    try { return JSON.parse(zhaoStorage.getItem(zhaoKey)) ?? zhaoFallback; } catch { return zhaoFallback; }
  },
  zhaoWrite(zhaoKey, zhaoValue, zhaoStorage = localStorage) {
    try { zhaoStorage.setItem(zhaoKey, JSON.stringify(zhaoValue)); return true; } catch { return false; }
  },
  zhaoSession() {
    for (const zhaoStorageName of ['sessionStorage', 'localStorage']) {
      try {
        const zhaoSession = this.zhaoRead('zhao-session', null, window[zhaoStorageName]);
        if (zhaoSession && typeof zhaoSession.zhaoToken === 'string' && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(zhaoSession.zhaoToken) && zhaoSession.zhaoToken.length < 2048) return zhaoSession;
      } catch { continue; }
    }
    return null;
  },
  zhaoClearSession() {
    for (const zhaoStorageName of ['localStorage', 'sessionStorage']) {
      try { window[zhaoStorageName].removeItem('zhao-session'); } catch { continue; }
    }
  },
  async zhaoRequest(zhaoPath, zhaoOptions = {}) {
    const zhaoHeaders = { ...zhaoOptions.headers };
    const zhaoSession = this.zhaoSession();
    if (zhaoSession) zhaoHeaders.Authorization = 'Bearer ' + zhaoSession.zhaoToken;
    if (zhaoOptions.body && !(zhaoOptions.body instanceof FormData)) zhaoHeaders['Content-Type'] = 'application/json';
    const zhaoResponse = await fetch(zhaoPath, { ...zhaoOptions, headers: zhaoHeaders });
    const zhaoPayload = await zhaoResponse.json();
    if (!zhaoResponse.ok || zhaoPayload.code !== 0) {
      if (zhaoResponse.status === 401 && !zhaoPath.startsWith('/api/auth/login')) {
        this.zhaoClearSession();
        if (document.body.hasAttribute('data-zhao-admin')) {
          document.dispatchEvent(new Event('zhao-auth-expired'));
        }
        this.zhaoLogin(true);
      }
      const zhaoError = new Error(zhaoPayload.message || '接口请求失败');
      zhaoError.zhaoStatus = zhaoResponse.status;
      throw zhaoError;
    }
    return zhaoPayload.data;
  },
  zhaoSafeReturn(zhaoValue) {
    try {
      const zhaoUrl = new URL(zhaoValue || 'profile.html', location.origin + '/');
      const zhaoAllowed = ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'list.html', 'detail.html', 'login.html', 'register.html', 'search.html', 'about.html', 'assistant.html', 'orders.html', 'admin/index.html', 'admin/events.html', 'admin/categories.html', 'admin/users.html', 'admin/venues.html', 'admin/commerce.html'];
      if (zhaoUrl.origin === location.origin && zhaoAllowed.includes(zhaoUrl.pathname.slice(1))) return zhaoUrl.pathname.slice(1) + zhaoUrl.search;
    } catch { return 'profile.html'; }
    return 'profile.html';
  },
  zhaoLogin(zhaoReplace = false) {
    const zhaoTarget = '/login.html?return=' + encodeURIComponent(this.zhaoSafeReturn(location.href));
    if (zhaoReplace) location.replace(zhaoTarget);
    else location.href = zhaoTarget;
  },
  zhaoImage(zhaoItem, zhaoClass = '') {
    const zhaoImage = this.zhaoNode('img', zhaoClass);
    zhaoImage.src = 'assests/images/' + zhaoItem.zhaoImage;
    zhaoImage.alt = zhaoItem.zhaoTitle + '海报';
    zhaoImage.width = 180; zhaoImage.height = 240; zhaoImage.loading = 'lazy';
    return zhaoImage;
  },
  zhaoCard(zhaoItem) {
    const zhaoCard = this.zhaoNode('article', 'zhao-catalog-card');
    const zhaoLink = this.zhaoNode('a');
    zhaoLink.href = 'detail.html?id=' + encodeURIComponent(zhaoItem.zhaoId);
    zhaoLink.append(this.zhaoImage(zhaoItem), this.zhaoNode('span', 'zhao-catalog-tag', zhaoItem.zhaoTag), this.zhaoNode('h2', '', zhaoItem.zhaoTitle));
    zhaoCard.append(zhaoLink, this.zhaoNode('p', 'zhao-muted', [zhaoItem.zhaoCity, zhaoItem.zhaoSchedule || zhaoItem.zhaoDate || '档期以官方为准'].filter(Boolean).join(' · ')), this.zhaoNode('strong', 'zhao-catalog-price', this.zhaoPriceLabel(zhaoItem)));
    return zhaoCard;
  },
  zhaoPriceLabel(zhaoItem) {
    return this.zhaoHasPrice(zhaoItem) ? '¥' + zhaoItem.zhaoPrice + ' 起' : '票价待核实';
  },
  zhaoHasPrice(zhaoItem) {
    return zhaoItem.zhaoPriceKnown === true && Number.isFinite(zhaoItem.zhaoPrice) && zhaoItem.zhaoPrice >= 0;
  },
  zhaoError(zhaoTarget, zhaoError, zhaoRetry) {
    zhaoTarget.hidden = false;
    zhaoTarget.replaceChildren(this.zhaoNode('p', '', zhaoError.message || '网络异常，请稍后重试'), this.zhaoButton('重新加载', zhaoRetry));
  },
  zhaoDialog(zhaoTitle, zhaoBody) {
    this.zhaoSelect('#zhao-common-dialog-title').textContent = zhaoTitle;
    this.zhaoSelect('#zhao-common-dialog-body').replaceChildren(zhaoBody);
    const zhaoDialog = this.zhaoSelect('#zhao-common-dialog');
    if (!zhaoDialog.open) zhaoDialog.showModal();
  },
  zhaoToast(zhaoMessage) {
    const zhaoToast = this.zhaoSelect('#zhao-common-toast');
    zhaoToast.textContent = zhaoMessage; zhaoToast.hidden = false;
    clearTimeout(this.zhaoToastTimer);
    this.zhaoToastTimer = setTimeout(() => { zhaoToast.hidden = true; }, 3000);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  zhaoUI.zhaoLayout();
  document.querySelectorAll('use[href="#icon-vip"]').forEach((zhaoUse) => zhaoUse.setAttribute('href', (location.pathname.startsWith('/admin/') ? '../' : '') + 'assests/fonts/zhao-navigation.svg#zhao-vip'));
  const zhaoDialog = zhaoUI.zhaoSelect('#zhao-common-dialog');
  if (!zhaoDialog) return;
  zhaoDialog.querySelector('button').addEventListener('click', () => zhaoDialog.close());
  zhaoDialog.addEventListener('click', (zhaoEvent) => {
    if (zhaoEvent.target !== zhaoDialog) return;
    const zhaoRect = zhaoDialog.getBoundingClientRect();
    if (zhaoEvent.clientX < zhaoRect.left || zhaoEvent.clientX > zhaoRect.right || zhaoEvent.clientY < zhaoRect.top || zhaoEvent.clientY > zhaoRect.bottom) zhaoDialog.close();
  });
});
