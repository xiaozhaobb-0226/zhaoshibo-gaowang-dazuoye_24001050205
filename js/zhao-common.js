// 姓名：赵士渤；学号：24001050205；时间：2026-12-17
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
      if (window.visualViewport) {
        const zhaoViewport = window.visualViewport;
        const zhaoKeyboard = () => {
          const zhaoEditing = zhaoComposer.contains(document.activeElement);
          const zhaoInset = zhaoEditing && zhaoViewport.scale === 1 ? Math.max(0, window.innerHeight - zhaoViewport.height - zhaoViewport.offsetTop) : 0;
          zhaoApp.style.setProperty('--zhao-keyboard-inset', zhaoInset + 'px');
        };
        zhaoViewport.addEventListener('resize', zhaoKeyboard);
        zhaoViewport.addEventListener('scroll', zhaoKeyboard);
        zhaoComposer.addEventListener('focusin', zhaoKeyboard);
        zhaoComposer.addEventListener('focusout', () => requestAnimationFrame(zhaoKeyboard));
        zhaoKeyboard();
      }
    }
  },
  zhaoSelect(zhaoSelector) { return document.querySelector(zhaoSelector); },
  zhaoScrollBehavior() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'; },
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
        if (zhaoSession && typeof zhaoSession.zhaoToken === 'string' && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(zhaoSession.zhaoToken) && zhaoSession.zhaoToken.length < 2048 && Number.isFinite(zhaoSession.zhaoExpiresAt) && zhaoSession.zhaoExpiresAt > Date.now()) return zhaoSession;
        window[zhaoStorageName].removeItem('zhao-session');
      } catch { continue; }
    }
    return null;
  },
  zhaoClearSession() {
    for (const zhaoStorageName of ['localStorage', 'sessionStorage']) {
      try { window[zhaoStorageName].removeItem('zhao-session'); } catch { continue; }
    }
  },
  zhaoSaveSession(zhaoSession, zhaoRemember) {
    if (!zhaoSession || typeof zhaoSession.zhaoToken !== 'string' || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(zhaoSession.zhaoToken) || zhaoSession.zhaoToken.length >= 2048 || !Number.isFinite(zhaoSession.zhaoExpiresAt) || zhaoSession.zhaoExpiresAt <= Date.now()) throw new Error('登录响应不完整，请重新登录。');
    this.zhaoClearSession();
    try { return this.zhaoWrite('zhao-session', { zhaoToken: zhaoSession.zhaoToken, zhaoExpiresAt: zhaoSession.zhaoExpiresAt }, zhaoRemember ? localStorage : sessionStorage); } catch { return false; }
  },
  zhaoExpire(zhaoToken) {
    const zhaoCurrent = this.zhaoSession();
    if (zhaoCurrent && zhaoCurrent.zhaoToken !== zhaoToken) return;
    this.zhaoClearSession();
    document.dispatchEvent(new Event('zhao-auth-expired'));
    if (!this.zhaoRedirecting) { this.zhaoRedirecting = true; this.zhaoLogin(true); }
  },
  zhaoPrivatePage() {
    return ['/profile.html', '/orders.html'].includes(location.pathname) || document.body.hasAttribute('data-zhao-admin');
  },
  async zhaoRequest(zhaoPath, zhaoOptions = {}) {
    const zhaoUrl = new URL(zhaoPath, location.href);
    if (zhaoUrl.origin !== location.origin || !zhaoUrl.pathname.startsWith('/api/') || zhaoUrl.username || zhaoUrl.password || zhaoUrl.hash) throw new Error('只允许调用本项目同源接口。');
    const zhaoHeaders = new Headers(zhaoOptions.headers);
    const zhaoSession = this.zhaoSession();
    zhaoHeaders.delete('Authorization');
    if (zhaoSession) zhaoHeaders.set('Authorization', 'Bearer ' + zhaoSession.zhaoToken);
    if (zhaoOptions.body && !(zhaoOptions.body instanceof FormData)) zhaoHeaders.set('Content-Type', 'application/json');
    const zhaoResponse = await fetch(zhaoUrl.pathname + zhaoUrl.search, { ...zhaoOptions, headers: zhaoHeaders, redirect: 'error', cache: 'no-store' });
    if (zhaoResponse.status === 401 && zhaoUrl.pathname !== '/api/auth/login') this.zhaoExpire(zhaoSession?.zhaoToken);
    if (zhaoResponse.status === 403 && document.body.hasAttribute('data-zhao-admin') && zhaoUrl.pathname.startsWith('/api/admin/')) document.dispatchEvent(new Event('zhao-auth-denied'));
    let zhaoPayload;
    try { zhaoPayload = await zhaoResponse.json(); } catch (zhaoError) { if (zhaoError.name === 'AbortError') throw zhaoError; zhaoPayload = null; }
    if (!zhaoResponse.ok || !zhaoPayload || zhaoPayload.code !== 0 || !Object.hasOwn(zhaoPayload, 'data')) {
      const zhaoMessage = typeof zhaoPayload?.message === 'string' ? zhaoPayload.message : zhaoResponse.status === 401 ? '登录已失效，请重新登录。' : zhaoResponse.status === 403 ? '当前账号无权执行此操作。' : '接口响应异常，请稍后重试。';
      const zhaoError = new Error(zhaoMessage);
      zhaoError.zhaoStatus = zhaoResponse.status;
      throw zhaoError;
    }
    return zhaoPayload.data;
  },
  zhaoSafeReturn(zhaoValue) {
    try {
      const zhaoUrl = new URL(zhaoValue || 'profile.html', location.origin + '/');
      const zhaoAllowed = ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'list.html', 'detail.html', 'search.html', 'about.html', 'assistant.html', 'orders.html', 'admin/index.html', 'admin/events.html', 'admin/categories.html', 'admin/users.html', 'admin/venues.html', 'admin/commerce.html'];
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
    zhaoImage.alt = zhaoItem.zhaoTitle + ' · ' + (zhaoItem.zhaoTag || '封面资料');
    if (zhaoItem.zhaoImage.startsWith('zhao-real-')) zhaoImage.classList.add('zhao-real-cover');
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
  if (location.hostname === 'hilarious-tarsier-f9f4bd.netlify.app' || location.hostname.endsWith('--hilarious-tarsier-f9f4bd.netlify.app')) {
    const zhaoNotice = zhaoUI.zhaoNode('aside', 'zhao-deployment-notice');
    zhaoNotice.setAttribute('role', 'status');
    zhaoNotice.append(zhaoUI.zhaoNode('strong', '', '静态前端已发布 · 后端未上线'), zhaoUI.zhaoNode('span', '', '登录、管理、预约、数据库资料和AI暂不可用；此站不使用虚构数据替代。完整功能请在已配置的本机8081服务中使用。'));
    document.body.prepend(zhaoNotice);
  }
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

window.addEventListener('storage', (zhaoEvent) => {
  if (zhaoEvent.storageArea !== localStorage || (zhaoEvent.key !== 'zhao-session' && zhaoEvent.key !== null)) return;
  if (zhaoUI.zhaoPrivatePage()) {
    document.dispatchEvent(new Event('zhao-auth-expired'));
    location.reload();
  }
});
window.addEventListener('pageshow', (zhaoEvent) => {
  if (zhaoEvent.persisted && zhaoUI.zhaoPrivatePage()) location.reload();
});
