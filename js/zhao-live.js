// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

const zhaoLiveSelect = (zhaoSelector) => document.querySelector(zhaoSelector);
const zhaoLiveState = { zhaoData: null, zhaoTab: 'recommended', zhaoCategory: 'all', zhaoLimit: 4, zhaoLikes: [], zhaoFollowing: [], zhaoHeats: {}, zhaoActivity: 0, zhaoTimer: null };
let zhaoLiveToastTimer;

function zhaoLiveElement(zhaoTag, zhaoClass = '', zhaoText = '') {
  const zhaoNode = document.createElement(zhaoTag);
  if (zhaoClass) zhaoNode.className = zhaoClass;
  zhaoNode.textContent = zhaoText;
  return zhaoNode;
}

function zhaoLiveButton(zhaoClass, zhaoText, zhaoHandler) {
  const zhaoNode = zhaoLiveElement('button', zhaoClass, zhaoText);
  zhaoNode.type = 'button';
  zhaoNode.addEventListener('click', zhaoHandler);
  return zhaoNode;
}

function zhaoLiveRead(zhaoKey, zhaoFallback) {
  try { return JSON.parse(localStorage.getItem(zhaoKey)) ?? zhaoFallback; }
  catch { return zhaoFallback; }
}

function zhaoLiveStore(zhaoKey, zhaoValue) {
  try { localStorage.setItem(zhaoKey, JSON.stringify(zhaoValue)); }
  catch { zhaoLiveToast('浏览器未允许存储，本次操作仅在当前页面生效'); }
}

function zhaoLiveToast(zhaoMessage) {
  clearTimeout(zhaoLiveToastTimer);
  zhaoLiveSelect('#zhao-live-toast').textContent = zhaoMessage;
  zhaoLiveSelect('#zhao-live-toast').hidden = false;
  zhaoLiveToastTimer = setTimeout(() => { zhaoLiveSelect('#zhao-live-toast').hidden = true; }, 2600);
}

function zhaoLiveImage(zhaoPost, zhaoClass = '') {
  const zhaoImage = zhaoLiveElement('img', zhaoClass);
  zhaoImage.src = `assests/images/${zhaoPost.zhaoImage}`;
  zhaoImage.alt = `${zhaoPost.zhaoEvent}海报（图文预览）`;
  zhaoImage.width = 300;
  zhaoImage.height = 400;
  zhaoImage.loading = 'lazy';
  zhaoImage.decoding = 'async';
  return zhaoImage;
}

function zhaoLiveOpen(zhaoTitle, zhaoContent) {
  zhaoLiveSelect('#zhao-live-dialog-title').textContent = zhaoTitle;
  zhaoLiveSelect('#zhao-live-dialog-body').replaceChildren(zhaoContent);
  const zhaoDialog = zhaoLiveSelect('#zhao-live-dialog');
  if (!zhaoDialog.open) zhaoDialog.showModal();
  zhaoDialog.scrollTop = 0;
}

function zhaoLiveDetailUrl(zhaoId) {
  const zhaoUrl = new URL(location.href);
  if (zhaoId) zhaoUrl.searchParams.set('id', zhaoId);
  else zhaoUrl.searchParams.delete('id');
  history.replaceState(null, '', zhaoUrl);
}

function zhaoLiveAuthor(zhaoPost) {
  const zhaoAuthor = zhaoLiveElement('span', 'zhao-live-author');
  const zhaoAvatar = zhaoLiveElement('span', 'zhao-live-avatar', zhaoPost.zhaoAuthor.slice(0, 1));
  zhaoAvatar.style.backgroundColor = zhaoPost.zhaoAvatarColor;
  zhaoAuthor.append(zhaoAvatar, zhaoLiveElement('span', '', zhaoPost.zhaoAuthor));
  return zhaoAuthor;
}

function zhaoLiveShowPost(zhaoId) {
  const zhaoPost = zhaoLiveState.zhaoData.zhaoPosts.find((zhaoItem) => zhaoItem.zhaoId === zhaoId);
  if (!zhaoPost) { zhaoLiveToast('该图文不存在'); return; }
  const zhaoContent = zhaoLiveElement('div');
  zhaoContent.append(zhaoLiveImage(zhaoPost, 'zhao-live-dialog-image'));
  const zhaoAuthorRow = zhaoLiveElement('div', 'zhao-live-dialog-author');
  const zhaoFollow = zhaoLiveButton('zhao-live-follow', '', () => {
    if (zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId)) zhaoLiveState.zhaoFollowing = zhaoLiveState.zhaoFollowing.filter((zhaoAuthorId) => zhaoAuthorId !== zhaoPost.zhaoAuthorId);
    else zhaoLiveState.zhaoFollowing.push(zhaoPost.zhaoAuthorId);
    zhaoLiveStore('zhao-live-following', zhaoLiveState.zhaoFollowing);
    zhaoFollow.textContent = zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId) ? '已关注 · 取消' : '+ 关注';
    zhaoFollow.setAttribute('aria-pressed', String(zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId)));
    zhaoLiveRenderFeed();
  });
  zhaoFollow.textContent = zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId) ? '已关注 · 取消' : '+ 关注';
  zhaoFollow.setAttribute('aria-pressed', String(zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId)));
  zhaoAuthorRow.append(zhaoLiveAuthor(zhaoPost), zhaoFollow);
  zhaoContent.append(zhaoAuthorRow, zhaoLiveElement('h3', '', zhaoPost.zhaoTitle), zhaoLiveElement('p', '', zhaoPost.zhaoBody), zhaoLiveElement('p', 'zhao-live-dialog-note', '当前为海报图文预览，没有视频文件，不提供播放。作者、点赞、热度均为课程样例，关注和点赞只保存在本机。'));
  const zhaoLink = zhaoLiveElement('a', 'zhao-primary-button', '查看相关演出');
  zhaoLink.href = `detail.html?id=${encodeURIComponent(zhaoPost.zhaoEventId)}`;
  zhaoContent.append(zhaoLink);
  zhaoLiveOpen('现场图文', zhaoContent);
  zhaoLiveDetailUrl(zhaoId);
}

function zhaoLiveLike(zhaoPost) {
  const zhaoButton = zhaoLiveButton('zhao-live-like', '', () => {
    if (zhaoLiveState.zhaoLikes.includes(zhaoPost.zhaoId)) zhaoLiveState.zhaoLikes = zhaoLiveState.zhaoLikes.filter((zhaoId) => zhaoId !== zhaoPost.zhaoId);
    else zhaoLiveState.zhaoLikes.push(zhaoPost.zhaoId);
    zhaoLiveStore('zhao-live-likes', zhaoLiveState.zhaoLikes);
    zhaoUpdate();
  });
  const zhaoSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  zhaoSvg.setAttribute('viewBox', '0 0 24 24');
  zhaoSvg.setAttribute('aria-hidden', 'true');
  const zhaoPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  zhaoPath.setAttribute('d', 'M7 10 11 3c1-2 3-1 3 1v5h5c2 0 2 2 1 4l-2 7H7zM3 10h4v10H3z');
  zhaoSvg.append(zhaoPath);
  const zhaoCount = zhaoLiveElement('span');
  zhaoButton.append(zhaoSvg, zhaoCount);
  function zhaoUpdate() {
    const zhaoLiked = zhaoLiveState.zhaoLikes.includes(zhaoPost.zhaoId);
    zhaoCount.textContent = String(zhaoPost.zhaoLikes + Number(zhaoLiked));
    zhaoButton.setAttribute('aria-pressed', String(zhaoLiked));
    zhaoButton.setAttribute('aria-label', `${zhaoLiked ? '取消点赞' : '点赞'}：${zhaoPost.zhaoTitle}`);
  }
  zhaoUpdate();
  return zhaoButton;
}

function zhaoLiveCard(zhaoPost) {
  const zhaoCard = zhaoLiveElement('article', 'zhao-live-post');
  zhaoCard.dataset.zhaoPost = zhaoPost.zhaoId;
  const zhaoCover = zhaoLiveButton('zhao-live-cover', '', () => zhaoLiveShowPost(zhaoPost.zhaoId));
  zhaoCover.setAttribute('aria-label', `查看图文：${zhaoPost.zhaoTitle}`);
  zhaoCover.append(zhaoLiveImage(zhaoPost), zhaoLiveElement('span', 'zhao-live-preview-label', '图文'));
  const zhaoStrip = zhaoLiveElement('span', 'zhao-live-event-strip');
  zhaoStrip.append(zhaoLiveImage(zhaoPost), zhaoLiveElement('span', '', zhaoPost.zhaoEvent));
  zhaoCover.append(zhaoStrip);
  const zhaoCopy = zhaoLiveElement('div', 'zhao-live-post-copy');
  if (zhaoPost.zhaoTopic) {
    const zhaoTopic = zhaoLiveButton('zhao-live-topic', `＃ ${zhaoPost.zhaoTopic}`, () => zhaoLiveOpen(zhaoPost.zhaoTopic, zhaoLiveElement('p', '', '这是课程话题示例，讨论人数为演示数据。当前没有接入真实投稿、评论或奖品发放。')));
    zhaoTopic.append(zhaoLiveElement('small', '', ` | ${zhaoPost.zhaoDiscussion}`));
    zhaoCopy.append(zhaoTopic);
  }
  zhaoCopy.append(zhaoLiveButton('zhao-live-post-title', zhaoPost.zhaoTitle, () => zhaoLiveShowPost(zhaoPost.zhaoId)));
  const zhaoRow = zhaoLiveElement('div', 'zhao-live-author-row');
  const zhaoAuthorButton = zhaoLiveButton('', '', () => zhaoLiveShowPost(zhaoPost.zhaoId));
  zhaoAuthorButton.style.minWidth = '0';
  zhaoAuthorButton.append(zhaoLiveAuthor(zhaoPost));
  zhaoRow.append(zhaoAuthorButton, zhaoLiveLike(zhaoPost));
  zhaoCopy.append(zhaoRow);
  zhaoCard.append(zhaoCover, zhaoCopy);
  return zhaoCard;
}

function zhaoLiveRenderFeed() {
  if (!zhaoLiveState.zhaoData) return;
  const zhaoPosts = zhaoLiveState.zhaoData.zhaoPosts.filter((zhaoPost) => (zhaoLiveState.zhaoCategory === 'all' || zhaoPost.zhaoCategory === zhaoLiveState.zhaoCategory) && (zhaoLiveState.zhaoTab !== 'following' || zhaoLiveState.zhaoFollowing.includes(zhaoPost.zhaoAuthorId)) && (zhaoLiveState.zhaoTab !== 'top' || zhaoPost.zhaoTop));
  if (zhaoLiveState.zhaoTab === 'top') zhaoPosts.sort((zhaoFirst, zhaoSecond) => zhaoSecond.zhaoLikes - zhaoFirst.zhaoLikes);
  const zhaoColumns = [zhaoLiveSelect('#zhao-live-column-left'), zhaoLiveSelect('#zhao-live-column-right')];
  zhaoColumns.forEach((zhaoColumn) => zhaoColumn.replaceChildren());
  zhaoPosts.slice(0, zhaoLiveState.zhaoLimit).forEach((zhaoPost, zhaoIndex) => zhaoColumns[zhaoIndex % 2].append(zhaoLiveCard(zhaoPost)));
  const zhaoStatus = zhaoLiveSelect('#zhao-live-status');
  zhaoStatus.hidden = zhaoPosts.length > 0;
  zhaoStatus.textContent = zhaoLiveState.zhaoTab === 'following' ? '还没有符合条件的关注动态。打开推荐图文，关注喜欢的作者吧。' : '这个分类暂时没有图文，试试其他分类吧。';
  zhaoLiveSelect('#zhao-live-more').hidden = zhaoPosts.length <= zhaoLiveState.zhaoLimit;
  document.querySelectorAll('[data-zhao-live-tab]').forEach((zhaoTab) => {
    const zhaoActive = zhaoTab.dataset.zhaoLiveTab === zhaoLiveState.zhaoTab;
    zhaoTab.classList.toggle('zhao-is-selected', zhaoActive);
    zhaoTab.setAttribute('aria-selected', String(zhaoActive));
    zhaoTab.tabIndex = zhaoActive ? 0 : -1;
  });
  zhaoLiveSelect('#zhao-live-feed').setAttribute('aria-labelledby', `zhao-live-tab-${zhaoLiveState.zhaoTab}`);
  document.querySelectorAll('[data-zhao-live-category]').forEach((zhaoCategory) => zhaoCategory.setAttribute('aria-pressed', String(zhaoCategory.dataset.zhaoLiveCategory === zhaoLiveState.zhaoCategory)));
}

function zhaoLiveToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }

function zhaoLiveRenderRanking() {
  zhaoLiveSelect('#zhao-live-ranking').replaceChildren(...zhaoLiveState.zhaoData.zhaoRanking.map((zhaoItem, zhaoIndex) => {
    const zhaoRow = zhaoLiveElement('li');
    const zhaoButton = zhaoLiveButton('zhao-live-rank-row', '', () => zhaoLiveShowPost(zhaoItem.zhaoId));
    const zhaoCopy = zhaoLiveElement('span', 'zhao-live-rank-copy');
    zhaoCopy.append(zhaoLiveElement('strong', '', zhaoItem.zhaoTitle));
    if (!zhaoIndex) zhaoCopy.append(zhaoLiveElement('small', '', `${((zhaoItem.zhaoHeat + Number(zhaoLiveState.zhaoHeats[zhaoItem.zhaoId] === zhaoLiveToday()) * 1000) / 10000).toFixed(1)}万热度 ↗`));
    zhaoButton.append(zhaoLiveElement('span', 'zhao-live-rank-number', String(zhaoIndex + 1)), zhaoCopy);
    zhaoRow.append(zhaoButton);
    return zhaoRow;
  }));
}

function zhaoLiveShowActivity(zhaoIndex) {
  zhaoLiveState.zhaoActivity = zhaoIndex;
  const zhaoActivity = zhaoLiveState.zhaoData.zhaoActivities[zhaoIndex];
  zhaoLiveSelect('#zhao-live-activity-title').textContent = zhaoActivity.zhaoTitle;
  zhaoLiveSelect('#zhao-live-activity-subtitle').textContent = zhaoActivity.zhaoSubtitle;
  zhaoLiveSelect('#zhao-live-activity-dots').replaceChildren(...zhaoLiveState.zhaoData.zhaoActivities.map((zhaoItem, zhaoDotIndex) => {
    const zhaoDot = zhaoLiveButton('', '', () => { zhaoLiveStopCarousel(); zhaoLiveShowActivity(zhaoDotIndex); });
    zhaoDot.setAttribute('aria-label', `活动${zhaoDotIndex + 1}：${zhaoItem.zhaoTitle}`);
    zhaoDot.setAttribute('aria-pressed', String(zhaoDotIndex === zhaoIndex));
    return zhaoDot;
  }));
}

function zhaoLiveStopCarousel() { clearInterval(zhaoLiveState.zhaoTimer); }

function zhaoLiveAction(zhaoAction) {
  if (!zhaoLiveState.zhaoData) { zhaoLiveToast('内容正在加载，请稍后重试'); return; }
  zhaoLiveDetailUrl(null);
  if (zhaoAction === 'heat') {
    const zhaoContent = zhaoLiveElement('div');
    zhaoContent.append(zhaoLiveElement('p', '', '为喜欢的现场加热，每个条目每天可体验一次。热度仅为本地演示，不影响真实平台榜单。'));
    zhaoLiveState.zhaoData.zhaoRanking.forEach((zhaoItem) => {
      const zhaoButton = zhaoLiveButton('zhao-live-heat-row', '', () => {
        if (zhaoLiveState.zhaoHeats[zhaoItem.zhaoId] === zhaoLiveToday()) { zhaoLiveToast('今天已经体验过加热啦'); return; }
        zhaoLiveState.zhaoHeats[zhaoItem.zhaoId] = zhaoLiveToday();
        zhaoLiveStore('zhao-live-heats', zhaoLiveState.zhaoHeats);
        zhaoButton.textContent = `${zhaoItem.zhaoTitle} · 今日已加热`;
        zhaoLiveRenderRanking();
        zhaoLiveToast('本地演示热度 +1000');
      });
      zhaoButton.textContent = `${zhaoItem.zhaoTitle} · ${zhaoLiveState.zhaoHeats[zhaoItem.zhaoId] === zhaoLiveToday() ? '今日已加热' : '加热 +1000'}`;
      zhaoContent.append(zhaoButton);
    });
    zhaoLiveOpen('给热爱加点温度', zhaoContent);
    return;
  }
  const zhaoContent = zhaoLiveElement('div');
  zhaoContent.append(zhaoLiveElement('p', '', '每日福利界面演示：不进行真实抽奖，不发放优惠券，不收集个人信息。体验记录只保存在本机。'));
  const zhaoButton = zhaoLiveButton('zhao-primary-button', '体验每日福利（无真实奖品）', () => {
    if (zhaoLiveRead('zhao-live-welfare-date', '') === zhaoLiveToday()) { zhaoLiveToast('今日已完成本地体验'); return; }
    zhaoLiveStore('zhao-live-welfare-date', zhaoLiveToday());
    zhaoButton.textContent = '今日体验已记录 · 无真实奖品';
    zhaoLiveToast('本地体验已完成，不产生真实优惠券');
  });
  zhaoContent.append(zhaoButton);
  zhaoLiveOpen('每日福利 · 本地演示', zhaoContent);
}

function zhaoLiveBind() {
  document.querySelectorAll('[data-zhao-live-action]').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => zhaoLiveAction(zhaoButton.dataset.zhaoLiveAction)));
  document.querySelectorAll('[data-zhao-live-tab]').forEach((zhaoTab) => {
    zhaoTab.addEventListener('click', () => { zhaoLiveState.zhaoTab = zhaoTab.dataset.zhaoLiveTab; zhaoLiveState.zhaoLimit = 4; zhaoLiveRenderFeed(); });
    zhaoTab.addEventListener('keydown', (zhaoEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(zhaoEvent.key)) return;
      zhaoEvent.preventDefault();
      const zhaoTabs = [...document.querySelectorAll('[data-zhao-live-tab]')];
      const zhaoIndex = zhaoEvent.key === 'Home' ? 0 : zhaoEvent.key === 'End' ? 2 : (zhaoTabs.indexOf(zhaoTab) + (zhaoEvent.key === 'ArrowRight' ? 1 : 2)) % 3;
      zhaoTabs[zhaoIndex].focus();
      zhaoTabs[zhaoIndex].click();
    });
  });
  zhaoLiveSelect('#zhao-live-more').addEventListener('click', () => { zhaoLiveState.zhaoLimit += 4; zhaoLiveRenderFeed(); });
  zhaoLiveSelect('.zhao-live-dialog .zhao-dialog-close').addEventListener('click', () => zhaoLiveSelect('#zhao-live-dialog').close());
  zhaoLiveSelect('#zhao-live-dialog').addEventListener('close', () => zhaoLiveDetailUrl(null));
  zhaoLiveSelect('#zhao-live-dialog').addEventListener('click', (zhaoEvent) => {
    const zhaoDialog = zhaoLiveSelect('#zhao-live-dialog');
    if (zhaoEvent.target !== zhaoDialog) return;
    const zhaoBounds = zhaoDialog.getBoundingClientRect();
    if (zhaoEvent.clientX < zhaoBounds.left || zhaoEvent.clientX > zhaoBounds.right || zhaoEvent.clientY < zhaoBounds.top || zhaoEvent.clientY > zhaoBounds.bottom) zhaoDialog.close();
  });
  zhaoLiveSelect('#zhao-live-activity-button').addEventListener('click', () => {
    if (!zhaoLiveState.zhaoData) { zhaoLiveToast('内容正在加载'); return; }
    const zhaoActivity = zhaoLiveState.zhaoData.zhaoActivities[zhaoLiveState.zhaoActivity];
    const zhaoContent = zhaoLiveElement('div');
    zhaoContent.append(zhaoLiveElement('p', '', zhaoActivity.zhaoDescription), zhaoLiveButton('zhao-primary-button', '查看相关图文', () => { zhaoLiveState.zhaoCategory = zhaoActivity.zhaoCategory; zhaoLiveState.zhaoTab = 'recommended'; zhaoLiveState.zhaoLimit = 4; zhaoLiveRenderFeed(); zhaoLiveSelect('#zhao-live-dialog').close(); zhaoLiveSelect('.zhao-live-community').scrollIntoView({ behavior: 'smooth' }); }));
    zhaoLiveOpen(zhaoActivity.zhaoTitle, zhaoContent);
  });
  zhaoLiveSelect('.zhao-live-activity').addEventListener('pointerenter', zhaoLiveStopCarousel);
  zhaoLiveSelect('.zhao-live-activity').addEventListener('focusin', zhaoLiveStopCarousel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) zhaoLiveStopCarousel(); });
  window.addEventListener('pagehide', zhaoLiveStopCarousel);
}

async function zhaoLiveInit() {
  if (await zhaoPlatformReady) { await zhaoPlatformLive(); return; }
  zhaoLiveBind();
  try {
    const zhaoResponse = await fetch('/api/live');
    if (!zhaoResponse.ok) throw new Error('接口不可用');
    const zhaoPayload = await zhaoResponse.json();
    if (zhaoPayload.code !== 0 || !Array.isArray(zhaoPayload.data?.zhaoPosts) || !zhaoPayload.data.zhaoActivities?.length) throw new Error('数据格式异常');
    zhaoLiveState.zhaoData = zhaoPayload.data;
    const zhaoLikes = zhaoLiveRead('zhao-live-likes', []);
    const zhaoFollowing = zhaoLiveRead('zhao-live-following', []);
    const zhaoHeats = zhaoLiveRead('zhao-live-heats', {});
    zhaoLiveState.zhaoLikes = Array.isArray(zhaoLikes) ? [...new Set(zhaoLikes.filter((zhaoId) => zhaoPayload.data.zhaoPosts.some((zhaoPost) => zhaoPost.zhaoId === zhaoId)))] : [];
    zhaoLiveState.zhaoFollowing = Array.isArray(zhaoFollowing) ? [...new Set(zhaoFollowing.filter((zhaoId) => zhaoPayload.data.zhaoPosts.some((zhaoPost) => zhaoPost.zhaoAuthorId === zhaoId)))] : [];
    zhaoLiveState.zhaoHeats = Object.fromEntries(zhaoPayload.data.zhaoRanking.filter((zhaoRank) => typeof zhaoHeats?.[zhaoRank.zhaoId] === 'string').map((zhaoRank) => [zhaoRank.zhaoId, zhaoHeats[zhaoRank.zhaoId]]));
    zhaoLiveSelect('#zhao-live-categories').replaceChildren(...zhaoPayload.data.zhaoCategories.map((zhaoCategory) => {
      const zhaoButton = zhaoLiveButton('', zhaoCategory.zhaoName, () => { zhaoLiveState.zhaoCategory = zhaoCategory.zhaoId; zhaoLiveState.zhaoLimit = 4; zhaoLiveRenderFeed(); });
      zhaoButton.dataset.zhaoLiveCategory = zhaoCategory.zhaoId;
      return zhaoButton;
    }));
    zhaoLiveRenderRanking();
    zhaoLiveRenderFeed();
    zhaoLiveShowActivity(0);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) zhaoLiveState.zhaoTimer = setInterval(() => { if (!zhaoLiveSelect('#zhao-live-dialog').open) zhaoLiveShowActivity((zhaoLiveState.zhaoActivity + 1) % zhaoLiveState.zhaoData.zhaoActivities.length); }, 6000);
    const zhaoInitialId = new URLSearchParams(location.search).get('id');
    if (zhaoInitialId) zhaoLiveShowPost(zhaoInitialId);
  } catch {
    const zhaoStatus = zhaoLiveSelect('#zhao-live-status');
    zhaoStatus.hidden = false;
    zhaoStatus.replaceChildren(zhaoLiveElement('p', '', '加载失败，请使用 node backend/zhao-server.js 启动服务后重试。'), zhaoLiveButton('zhao-secondary-button', '重新加载', () => location.reload()));
  }
}

zhaoLiveInit();
