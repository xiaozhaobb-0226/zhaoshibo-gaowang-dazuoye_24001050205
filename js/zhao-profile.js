// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoProfileSelect = (zhaoSelector) => document.querySelector(zhaoSelector);
const zhaoProfileState = { zhaoData: null, zhaoEvents: [], zhaoPosts: [], zhaoTab: 'recommended', zhaoPreferences: {}, zhaoUser: null, zhaoFavorites: [] };
let zhaoProfileToastTimer;

function zhaoProfileElement(zhaoTag, zhaoClass = '', zhaoText = '') {
  const zhaoNode = document.createElement(zhaoTag);
  if (zhaoClass) zhaoNode.className = zhaoClass;
  zhaoNode.textContent = zhaoText;
  return zhaoNode;
}

function zhaoProfileButton(zhaoClass, zhaoText, zhaoHandler) {
  const zhaoNode = zhaoProfileElement('button', zhaoClass, zhaoText);
  zhaoNode.type = 'button';
  zhaoNode.addEventListener('click', zhaoHandler);
  return zhaoNode;
}

function zhaoProfileRead(zhaoKey, zhaoFallback) {
  try { return JSON.parse(localStorage.getItem(zhaoKey)) ?? zhaoFallback; }
  catch { return zhaoFallback; }
}

function zhaoProfileStore(zhaoKey, zhaoValue) {
  try { localStorage.setItem(zhaoKey, JSON.stringify(zhaoValue)); }
  catch { zhaoProfileToast('浏览器未允许存储，本次修改仅在当前页面生效'); }
}

function zhaoProfileIds(zhaoKey, zhaoKnownIds) {
  const zhaoValues = zhaoProfileRead(zhaoKey, []);
  return Array.isArray(zhaoValues) ? [...new Set(zhaoValues.filter((zhaoId) => zhaoKnownIds.includes(zhaoId)))] : [];
}

function zhaoProfileToast(zhaoMessage) {
  clearTimeout(zhaoProfileToastTimer);
  zhaoProfileSelect('#zhao-profile-toast').textContent = zhaoMessage;
  zhaoProfileSelect('#zhao-profile-toast').hidden = false;
  zhaoProfileToastTimer = setTimeout(() => { zhaoProfileSelect('#zhao-profile-toast').hidden = true; }, 2700);
}

function zhaoProfileOpen(zhaoTitle, zhaoContent) {
  zhaoProfileSelect('#zhao-profile-dialog-title').textContent = zhaoTitle;
  zhaoProfileSelect('#zhao-profile-dialog-body').replaceChildren(zhaoContent);
  const zhaoDialog = zhaoProfileSelect('#zhao-profile-dialog');
  if (!zhaoDialog.open) zhaoDialog.showModal();
  zhaoDialog.scrollTop = 0;
}

function zhaoProfileLink(zhaoText, zhaoHref) {
  const zhaoLink = zhaoProfileElement('a', 'zhao-primary-button', zhaoText);
  zhaoLink.href = zhaoHref;
  return zhaoLink;
}

function zhaoProfileImage(zhaoEvent) {
  const zhaoImage = zhaoProfileElement('img');
  zhaoImage.src = `assests/images/${zhaoEvent.zhaoImage}`;
  zhaoImage.alt = `${zhaoEvent.zhaoTitle}海报`;
  zhaoImage.loading = 'lazy';
  zhaoImage.width = 180;
  zhaoImage.height = 240;
  return zhaoImage;
}

function zhaoProfileEvent(zhaoId) { return zhaoProfileState.zhaoEvents.find((zhaoEvent) => zhaoEvent.zhaoId === zhaoId); }

function zhaoProfileFavorites() { return zhaoProfileState.zhaoUser ? zhaoProfileState.zhaoFavorites : []; }
function zhaoProfileFollowing() { return zhaoProfileIds('zhao-live-following', zhaoProfileState.zhaoPosts.map((zhaoPost) => zhaoPost.zhaoAuthorId)); }

function zhaoProfileRender() {
  if (!zhaoProfileState.zhaoData) return;
  const zhaoData = zhaoProfileState.zhaoData;
  const zhaoName = zhaoProfileState.zhaoPreferences.zhaoName;
  zhaoProfileSelect('#zhao-profile-name').textContent = zhaoProfileState.zhaoUser?.zhaoDisplayName || (typeof zhaoName === 'string' && zhaoName.trim() ? zhaoName.slice(0, 16) : zhaoData.zhaoUser.zhaoName);
  zhaoProfileSelect('#zhao-profile-level').textContent = zhaoProfileState.zhaoUser ? '课程账号' : zhaoData.zhaoUser.zhaoLevel + ' · 示例';
  zhaoProfileSelect('#zhao-profile-following').textContent = String(zhaoProfileFollowing().length);
  zhaoProfileSelect('#zhao-profile-fans').textContent = String(zhaoData.zhaoUser.zhaoFans);
  zhaoProfileSelect('#zhao-profile-likes').textContent = String(zhaoData.zhaoUser.zhaoLikes);
  zhaoProfileSelect('#zhao-profile-footprints-count').textContent = String(zhaoData.zhaoFootprints.length);
  zhaoProfileSelect('#zhao-profile-souvenir-count').textContent = String(zhaoData.zhaoSouvenirs.length);
  zhaoProfileSelect('#zhao-profile-coupon-count').textContent = String(zhaoData.zhaoCoupons.length);
  zhaoProfileSelect('#zhao-profile-favorite-count').textContent = String(zhaoProfileFavorites().length);
  zhaoProfileSelect('#zhao-profile-city').textContent = zhaoData.zhaoUser.zhaoCity;
  zhaoProfileSelect('#zhao-profile-badge-status').textContent = zhaoProfileState.zhaoPreferences.zhaoBadges === true ? '已授权' : '待授权';
  zhaoProfileSelect('#zhao-profile-vip-description').textContent = zhaoData.zhaoVipDescription;
  zhaoProfileSelect('#zhao-profile-activity-count').textContent = String(zhaoData.zhaoActivities.length);
  const zhaoCover = zhaoProfileEvent(zhaoData.zhaoFootprints[0]?.zhaoEventId);
  if (zhaoCover) zhaoProfileSelect('#zhao-profile-memory-cover').src = `assests/images/${zhaoCover.zhaoImage}`;
  const zhaoUnread = zhaoProfileState.zhaoPreferences.zhaoRead === true ? 0 : zhaoData.zhaoMessages.length;
  zhaoProfileSelect('#zhao-profile-unread').textContent = zhaoUnread > 9 ? '9+' : String(zhaoUnread);
  zhaoProfileSelect('#zhao-profile-unread').hidden = !zhaoUnread;
  zhaoProfileSelect('#zhao-profile-nav-dot').hidden = !zhaoUnread;
  zhaoProfileRenderContent();
}

function zhaoProfileRenderContent() {
  const zhaoData = zhaoProfileState.zhaoData;
  const zhaoEntries = zhaoProfileState.zhaoTab === 'recommended' ? zhaoData.zhaoRecommendations.map((zhaoId) => ({ zhaoEventId: zhaoId })) : zhaoData.zhaoActivities;
  const zhaoCards = zhaoEntries.flatMap((zhaoEntry) => {
    const zhaoEvent = zhaoProfileEvent(zhaoEntry.zhaoEventId);
    if (!zhaoEvent) return [];
    const zhaoCard = zhaoProfileButton('zhao-profile-recommendation', '', () => { location.href = `detail.html?id=${encodeURIComponent(zhaoEvent.zhaoId)}`; });
    zhaoCard.setAttribute('aria-label', `查看${zhaoEvent.zhaoTitle}`);
    const zhaoCopy = zhaoProfileElement('span', '', zhaoEntry.zhaoTitle || zhaoEvent.zhaoTitle);
    zhaoCopy.append(zhaoProfileElement('small', '', zhaoProfileState.zhaoTab === 'activities' ? '课程动态示例 · 非真实观演记录' : `¥${zhaoEvent.zhaoPrice}起 · 演示推荐`));
    zhaoCard.append(zhaoProfileImage(zhaoEvent), zhaoCopy);
    return [zhaoCard];
  });
  zhaoProfileSelect('#zhao-profile-content').replaceChildren(...zhaoCards);
  document.querySelectorAll('[data-zhao-profile-tab]').forEach((zhaoTab) => {
    const zhaoSelected = zhaoTab.dataset.zhaoProfileTab === zhaoProfileState.zhaoTab;
    zhaoTab.classList.toggle('zhao-is-selected', zhaoSelected);
    zhaoTab.setAttribute('aria-selected', String(zhaoSelected));
    zhaoTab.tabIndex = zhaoSelected ? 0 : -1;
  });
  zhaoProfileSelect('#zhao-profile-content').setAttribute('aria-labelledby', `zhao-profile-${zhaoProfileState.zhaoTab}-tab`);
}

function zhaoProfileShowEvents(zhaoTitle, zhaoEntries, zhaoMode = '') {
  const zhaoContent = zhaoProfileElement('div', 'zhao-profile-dialog-list');
  zhaoContent.append(zhaoProfileElement('p', 'zhao-profile-dialog-note', zhaoMode === 'favorites' ? '以下收藏来自当前登录账号的数据库，与详情页想看同步。' : '以下为课程演示记录，不代表真实订单、入场资格或观演履历。'));
  zhaoEntries.forEach((zhaoEntry) => {
    const zhaoEvent = zhaoProfileEvent(zhaoEntry.zhaoEventId);
    if (!zhaoEvent) return;
    const zhaoRow = zhaoProfileElement('div');
    const zhaoLink = zhaoProfileElement('a', 'zhao-profile-list-item');
    zhaoLink.href = `detail.html?id=${encodeURIComponent(zhaoEvent.zhaoId)}`;
    const zhaoText = zhaoProfileElement('span', '', zhaoEvent.zhaoTitle);
    zhaoText.append(zhaoProfileElement('small', '', zhaoEntry.zhaoNote || zhaoEntry.zhaoCode || zhaoEntry.zhaoDate || '查看演出详情'));
    zhaoLink.append(zhaoProfileImage(zhaoEvent), zhaoText);
    zhaoRow.append(zhaoLink);
    if (zhaoMode === 'favorites') zhaoRow.append(zhaoProfileButton('zhao-secondary-button', '取消收藏', async (zhaoClick) => {
      zhaoClick.currentTarget.disabled = true;
      try {
        await zhaoUI.zhaoRequest('/api/me/favorites/' + encodeURIComponent(zhaoEvent.zhaoId), { method: 'DELETE' });
        zhaoProfileState.zhaoFavorites = zhaoProfileFavorites().filter((zhaoId) => zhaoId !== zhaoEvent.zhaoId);
        zhaoProfileRender();
        zhaoProfileShowEvents('想看 · 我的收藏', zhaoProfileFavorites().map((zhaoId) => ({ zhaoEventId: zhaoId })), 'favorites');
      } catch (zhaoError) { if (zhaoError.zhaoStatus === 401) zhaoUI.zhaoLogin(); else zhaoProfileToast('取消失败，请关闭弹窗后重试。'); }
    }));
    zhaoContent.append(zhaoRow);
  });
  if (!zhaoEntries.length) zhaoContent.append(zhaoProfileElement('p', '', '还没有收藏，去首页挑选喜欢的演出吧。'), zhaoProfileLink('发现演出', 'index.html'));
  zhaoProfileOpen(zhaoTitle, zhaoContent);
}

function zhaoProfileShowFollowing() {
  const zhaoContent = zhaoProfileElement('div', 'zhao-profile-dialog-list');
  const zhaoAuthors = zhaoProfileFollowing();
  zhaoAuthors.forEach((zhaoId) => {
    const zhaoPost = zhaoProfileState.zhaoPosts.find((zhaoEntry) => zhaoEntry.zhaoAuthorId === zhaoId);
    zhaoContent.append(zhaoProfileButton('zhao-secondary-button', `${zhaoPost.zhaoAuthor} · 取消关注`, () => { zhaoProfileStore('zhao-live-following', zhaoProfileFollowing().filter((zhaoAuthorId) => zhaoAuthorId !== zhaoId)); zhaoProfileRender(); zhaoProfileShowFollowing(); }));
  });
  if (!zhaoAuthors.length) zhaoContent.append(zhaoProfileElement('p', '', '尚未关注作者，可以在现场图文详情中关注喜欢的作者。'));
  zhaoContent.append(zhaoProfileLink('去现场发现', 'live.html'));
  zhaoProfileOpen('我的关注', zhaoContent);
}

function zhaoProfileForm(zhaoAddress = false) {
  const zhaoForm = zhaoProfileElement('form');
  zhaoForm.append(zhaoProfileElement('p', 'zhao-profile-dialog-note', zhaoAddress ? '仅演示收件资料，不进行实名认证。请勿填写身份证、真实住址、手机号等敏感信息。' : '这是课程演示账号，只修改本机昵称，不代表登录或实名认证。'));
  const zhaoLabel = zhaoProfileElement('label', '', zhaoAddress ? '演示收件称呼' : '演示昵称（2–16个字符）');
  const zhaoInput = zhaoProfileElement('input');
  zhaoInput.name = 'zhaoName';
  zhaoInput.required = true;
  zhaoInput.minLength = 2;
  zhaoInput.maxLength = 16;
  zhaoInput.autocomplete = 'off';
  zhaoInput.value = zhaoProfileSelect('#zhao-profile-name').textContent;
  zhaoLabel.append(zhaoInput);
  zhaoForm.append(zhaoLabel);
  let zhaoAddressInput;
  if (zhaoAddress) {
    const zhaoAddressLabel = zhaoProfileElement('label', '', '演示地址备注（仅填虚构地址）');
    zhaoAddressInput = zhaoProfileElement('input');
    zhaoAddressInput.name = 'zhaoAddress';
    zhaoAddressInput.required = true;
    zhaoAddressInput.maxLength = 80;
    zhaoAddressInput.autocomplete = 'off';
    zhaoAddressInput.placeholder = '例如：大连市示例路1号（虚构）';
    zhaoAddressInput.value = typeof zhaoProfileState.zhaoPreferences.zhaoAddress === 'string' ? zhaoProfileState.zhaoPreferences.zhaoAddress : '';
    zhaoAddressLabel.append(zhaoAddressInput);
    zhaoForm.append(zhaoAddressLabel);
  }
  const zhaoError = zhaoProfileElement('p', 'zhao-profile-form-error');
  zhaoError.setAttribute('role', 'alert');
  const zhaoSubmit = zhaoProfileElement('button', 'zhao-primary-button', '保存到本机');
  zhaoSubmit.type = 'submit';
  zhaoForm.append(zhaoError, zhaoSubmit);
  zhaoForm.addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    const zhaoName = zhaoInput.value.trim();
    if (zhaoName.length < 2 || zhaoName.length > 16) { zhaoError.textContent = '请输入2–16个字符的昵称'; return; }
    if (zhaoAddress && !zhaoAddressInput.value.trim()) { zhaoError.textContent = '请输入虚构的演示地址'; return; }
    zhaoProfileState.zhaoPreferences.zhaoName = zhaoName;
    if (zhaoAddress) zhaoProfileState.zhaoPreferences.zhaoAddress = zhaoAddressInput.value.trim();
    zhaoProfileStore('zhao-profile-preferences', zhaoProfileState.zhaoPreferences);
    zhaoProfileRender();
    zhaoProfileSelect('#zhao-profile-dialog').close();
    zhaoProfileToast('演示资料已保存到本机');
  });
  zhaoProfileOpen(zhaoAddress ? '观演人 / 演示地址' : '编辑演示资料', zhaoForm);
}

function zhaoProfileAction(zhaoAction) {
  if (!zhaoProfileState.zhaoData) { zhaoProfileToast('资料正在加载，请稍后重试'); return; }
  const zhaoData = zhaoProfileState.zhaoData;
  if (zhaoAction === 'edit' || zhaoAction === 'address') { zhaoProfileForm(zhaoAction === 'address'); return; }
  if (zhaoAction === 'following') { zhaoProfileShowFollowing(); return; }
  if (zhaoAction === 'favorites') { zhaoProfileAccountFavorites(); return; }
  if (zhaoAction === 'footprints') { zhaoProfileShowEvents('现场足迹 · 示例', zhaoData.zhaoFootprints); return; }
  if (zhaoAction === 'souvenirs') { zhaoProfileShowEvents('电子纪念票 · 示例', zhaoData.zhaoSouvenirs); return; }
  if (zhaoAction === 'messages') {
    const zhaoContent = zhaoProfileElement('div');
    zhaoData.zhaoMessages.forEach((zhaoMessage) => zhaoContent.append(zhaoProfileElement('h3', '', zhaoMessage.zhaoTitle), zhaoProfileElement('p', '', zhaoMessage.zhaoBody)));
    zhaoContent.append(zhaoProfileButton('zhao-primary-button', '全部标为已读', () => { zhaoProfileState.zhaoPreferences.zhaoRead = true; zhaoProfileStore('zhao-profile-preferences', zhaoProfileState.zhaoPreferences); zhaoProfileRender(); zhaoProfileSelect('#zhao-profile-dialog').close(); }));
    zhaoProfileOpen('消息中心', zhaoContent);
    return;
  }
  if (zhaoAction === 'coupons') {
    const zhaoContent = zhaoProfileElement('div', 'zhao-profile-dialog-list');
    zhaoContent.append(zhaoProfileElement('p', 'zhao-profile-dialog-note', '以下均为课程优惠券样例，没有可核销的真实券码。'));
    zhaoData.zhaoCoupons.forEach((zhaoCoupon) => { const zhaoCard = zhaoProfileElement('div', 'zhao-profile-coupon'); zhaoCard.append(zhaoProfileElement('h3', '', zhaoCoupon.zhaoTitle), zhaoProfileElement('p', '', zhaoCoupon.zhaoDescription)); zhaoContent.append(zhaoCard); });
    zhaoProfileOpen('优惠卡券 · 演示', zhaoContent);
    return;
  }
  if (zhaoAction === 'badges') {
    const zhaoContent = zhaoProfileElement('div');
    zhaoContent.append(zhaoProfileElement('p', '', '徽章为课程展示，授权仅改变本机展示状态，不请求真实账号权限，不访问任何第三方资料。'), zhaoProfileButton('zhao-primary-button', zhaoProfileState.zhaoPreferences.zhaoBadges === true ? '撤销本地展示授权' : '同意本地展示', () => { zhaoProfileState.zhaoPreferences.zhaoBadges = zhaoProfileState.zhaoPreferences.zhaoBadges !== true; zhaoProfileStore('zhao-profile-preferences', zhaoProfileState.zhaoPreferences); zhaoProfileRender(); zhaoProfileSelect('#zhao-profile-dialog').close(); }));
    zhaoProfileOpen('徽章展示授权', zhaoContent);
    return;
  }
  if (zhaoAction === 'settings') {
    const zhaoContent = zhaoProfileElement('div');
    zhaoContent.append(zhaoProfileElement('p', '', '账号登录和想看收藏由本项目后端验证并保存在数据库。此处修改的演示昵称、虚构地址及已读偏好仅保存在当前浏览器，不修改真实账号资料，也不涉及支付或实名认证。'), zhaoProfileButton('zhao-secondary-button', '编辑演示昵称', () => zhaoProfileForm()), zhaoProfileButton('zhao-secondary-button', '重置本页演示资料', () => { zhaoProfileOpen('确认重置', zhaoProfileButton('zhao-primary-button', '确认重置昵称、演示地址及已读状态', () => { zhaoProfileState.zhaoPreferences = {}; zhaoProfileStore('zhao-profile-preferences', {}); zhaoProfileRender(); zhaoProfileSelect('#zhao-profile-dialog').close(); zhaoProfileToast('已重置；收藏与现场关注保持不变'); })); }));
    zhaoProfileOpen('设置', zhaoContent);
    return;
  }
  const zhaoDescriptions = {
    fans: ['我的粉丝', '当前为本地演示账号，暂无真实粉丝，未接入真实社交关系。'],
    likes: ['获赞', '获赞表示演示账号收到的赞，目前为0；这与您在现场页给其他图文点的赞不同。'],
    orders: ['我的订单', '暂无订单。本项目尚未接入下单、支付与退票服务，不会产生真实订单。'],
    reservations: ['抢票预约', '暂无预约。未接入真实抢票提醒或库存锁定，可以前往首页发现演出。'],
    wallet: ['我的票夹', '暂无待观看的票。上方足迹及纪念票为课程样例，不代表真实入场资格。'],
    support: ['在线客服 · 帮助指南', '本页为本地帮助，不是真人在线客服。常见问题：收藏可在首页详情中操作；关注可在现场图文中操作；本地修改不会同步至真实大麦账号。'],
    shop: ['周边商城', '周边商城尚未接入真实商品和交易服务，不提供实物购买、配送或售后。'],
    group: ['观演团', '观演团功能说明：发现共同热爱的朋友。当前没有真实群组、社交匹配或联系方式收集。'],
    creator: ['大麦创作者 · 活动说明', '参考图中的激励计划界面演示。当前不接受视频上传，不发放现金奖励，也不要求绑定支付账号。请以真实官方活动规则为准。'],
    record: ['记录现场', '当前可浏览本地现场图文，尚未接入发布、照片或视频上传。这里不会伪造发布成功。']
  };
  const zhaoDescription = zhaoDescriptions[zhaoAction];
  if (zhaoDescription) {
    const zhaoContent = zhaoProfileElement('div');
    zhaoContent.append(zhaoProfileElement('p', '', zhaoDescription[1]));
    if (['record', 'creator', 'group'].includes(zhaoAction)) zhaoContent.append(zhaoProfileLink('去大麦现场', 'live.html'));
    if (['orders', 'reservations', 'wallet'].includes(zhaoAction)) zhaoContent.append(zhaoProfileLink('发现演出', 'index.html'));
    zhaoProfileOpen(zhaoDescription[0], zhaoContent);
  }
}

async function zhaoProfileRequest(zhaoPath) {
  const zhaoResponse = await fetch(zhaoPath);
  if (!zhaoResponse.ok) throw new Error('接口不可用');
  const zhaoPayload = await zhaoResponse.json();
  if (zhaoPayload.code !== 0 || !zhaoPayload.data) throw new Error('接口格式异常');
  return zhaoPayload.data;
}

async function zhaoProfileAccountFavorites() {
  if (!zhaoUI.zhaoSession()) { zhaoUI.zhaoLogin(); return; }
  try {
    zhaoProfileState.zhaoUser = await zhaoUI.zhaoRequest('/api/me');
    const zhaoData = await zhaoUI.zhaoRequest('/api/me/favorites');
    zhaoProfileState.zhaoFavorites = zhaoData.zhaoList.map((zhaoItem) => zhaoItem.zhaoId);
    for (const zhaoItem of zhaoData.zhaoList) if (!zhaoProfileEvent(zhaoItem.zhaoId)) zhaoProfileState.zhaoEvents.push(zhaoItem);
    zhaoProfileRender();
    zhaoProfileShowEvents('想看 · 我的收藏', zhaoProfileFavorites().map((zhaoId) => ({ zhaoEventId: zhaoId })), 'favorites');
  } catch (zhaoError) { if (zhaoError.zhaoStatus === 401) zhaoUI.zhaoLogin(); else zhaoProfileToast('收藏暂时无法加载，请稍后重试。'); }
}

async function zhaoProfileAccountInit() {
  const zhaoPanel = zhaoProfileSelect('#zhao-account-panel');
  zhaoPanel.replaceChildren();
  if (zhaoUI.zhaoSession()) {
    try {
      zhaoProfileState.zhaoUser = await zhaoUI.zhaoRequest('/api/me');
      const zhaoFavorites = await zhaoUI.zhaoRequest('/api/me/favorites');
      zhaoProfileState.zhaoFavorites = zhaoFavorites.zhaoList.map((zhaoItem) => zhaoItem.zhaoId);
      zhaoPanel.append(zhaoProfileElement('span', '', '已登录 · ' + zhaoProfileState.zhaoUser.zhaoDisplayName + '（收藏为账号数据，其他为原型演示）'), zhaoProfileButton('', '退出登录', async (zhaoClick) => {
        const zhaoButton = zhaoClick.currentTarget; zhaoButton.disabled = true;
        try { await zhaoUI.zhaoRequest('/api/auth/logout', { method: 'POST' }); zhaoUI.zhaoClearSession(); location.replace('profile.html'); }
        catch (zhaoError) { if (zhaoError.zhaoStatus === 401) location.replace('profile.html'); else { zhaoProfileToast('退出失败，请检查网络后重试。'); zhaoButton.disabled = false; } }
      }));
      if (zhaoProfileState.zhaoUser.zhaoRole === 'admin') {
        const zhaoAdminLink = zhaoProfileElement('a', '', '管理后台'); zhaoAdminLink.href = 'admin/index.html'; zhaoPanel.append(zhaoAdminLink);
      }
      return;
    } catch (zhaoError) {
      zhaoProfileState.zhaoUser = null; zhaoProfileState.zhaoFavorites = [];
      if (zhaoError.zhaoStatus !== 401) {
        zhaoPanel.append(zhaoProfileElement('span', '', '账号服务暂不可用，下方仅为演示资料'), zhaoProfileButton('', '重试', () => location.reload())); return;
      }
    }
  }
  const zhaoLoginLink = zhaoProfileElement('a', '', '登录 / 注册'); zhaoLoginLink.href = 'login.html?return=profile.html';
  zhaoPanel.append(zhaoProfileElement('span', '', '游客浏览 · 下方赵士渤资料为原型示例，并未登录'), zhaoLoginLink);
}

async function zhaoProfileInit() {
  if (await zhaoPlatformReady) { await zhaoPlatformProfile(); return; }
  document.querySelectorAll('[data-zhao-profile-action]').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => zhaoProfileAction(zhaoButton.dataset.zhaoProfileAction)));
  const zhaoTabs = [...document.querySelectorAll('[data-zhao-profile-tab]')];
  zhaoTabs.forEach((zhaoTab) => {
    zhaoTab.addEventListener('click', () => { if (!zhaoProfileState.zhaoData) return; zhaoProfileState.zhaoTab = zhaoTab.dataset.zhaoProfileTab; zhaoProfileRenderContent(); });
    zhaoTab.addEventListener('keydown', (zhaoEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(zhaoEvent.key)) return;
      zhaoEvent.preventDefault();
      const zhaoNext = zhaoEvent.key === 'Home' ? zhaoTabs[0] : zhaoEvent.key === 'End' ? zhaoTabs[1] : zhaoTabs[1 - zhaoTabs.indexOf(zhaoTab)];
      zhaoNext.focus(); zhaoNext.click();
    });
  });
  const zhaoDialog = zhaoProfileSelect('#zhao-profile-dialog');
  zhaoProfileSelect('.zhao-profile-dialog .zhao-dialog-close').addEventListener('click', () => zhaoDialog.close());
  zhaoDialog.addEventListener('click', (zhaoEvent) => {
    if (zhaoEvent.target !== zhaoDialog) return;
    const zhaoBounds = zhaoDialog.getBoundingClientRect();
    if (zhaoEvent.clientX < zhaoBounds.left || zhaoEvent.clientX > zhaoBounds.right || zhaoEvent.clientY < zhaoBounds.top || zhaoEvent.clientY > zhaoBounds.bottom) zhaoDialog.close();
  });
  try {
    const [zhaoData, zhaoHome, zhaoLive] = await Promise.all([zhaoProfileRequest('/api/profile'), zhaoProfileRequest('/api/home'), zhaoProfileRequest('/api/live')]);
    zhaoProfileState.zhaoData = zhaoData;
    zhaoProfileState.zhaoEvents = [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies];
    zhaoProfileState.zhaoPosts = zhaoLive.zhaoPosts;
    const zhaoPreferences = zhaoProfileRead('zhao-profile-preferences', {});
    zhaoProfileState.zhaoPreferences = zhaoPreferences && typeof zhaoPreferences === 'object' && !Array.isArray(zhaoPreferences) ? zhaoPreferences : {};
    await zhaoProfileAccountInit();
    zhaoProfileRender();
    zhaoProfileSelect('#zhao-profile-status').hidden = true;
    const zhaoInitialAction = new URLSearchParams(location.search).get('action');
    if (['favorites', 'following', 'messages'].includes(zhaoInitialAction)) zhaoProfileAction(zhaoInitialAction);
    window.addEventListener('storage', () => { const zhaoUpdated = zhaoProfileRead('zhao-profile-preferences', {}); zhaoProfileState.zhaoPreferences = zhaoUpdated && typeof zhaoUpdated === 'object' && !Array.isArray(zhaoUpdated) ? zhaoUpdated : {}; zhaoProfileRender(); });
  } catch {
    const zhaoStatus = zhaoProfileSelect('#zhao-profile-status');
    zhaoProfileState.zhaoData = null;
    zhaoStatus.hidden = false;
    zhaoStatus.replaceChildren(zhaoProfileElement('p', '', '加载失败，请通过 node backend/zhao-server.js 启动本地服务。'), zhaoProfileButton('zhao-secondary-button', '重新加载', () => location.reload()));
  }
}

zhaoProfileInit();
