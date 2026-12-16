// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

async function zhaoShowcaseVideos(zhaoParent, zhaoBefore = null) {
  const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface zhao-video-section');
  zhaoSection.append(zhaoUI.zhaoNode('h2', '', '真实影像 · 舞台之外'), zhaoUI.zhaoNode('p', 'zhao-muted', '独立开放影像欣赏，保留作者、来源与授权说明。点击播放，默认不自动下载整段视频。'));
  const zhaoGrid = zhaoUI.zhaoNode('div', 'zhao-video-grid'); zhaoSection.append(zhaoGrid); zhaoParent.insertBefore(zhaoSection, zhaoBefore);
  zhaoGrid.append(zhaoUI.zhaoNode('p', 'zhao-muted', '正在加载现场影像…'));
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/videos?size=20');
    zhaoGrid.replaceChildren();
    if (!zhaoData.zhaoTotal) zhaoGrid.append(zhaoUI.zhaoNode('p', '', '暂无已核验来源的视频。'));
    for (const zhaoItem of zhaoData.zhaoList) {
      const zhaoCard = zhaoUI.zhaoNode('article', 'zhao-video-card');
      const zhaoVideo = zhaoUI.zhaoNode('video'); zhaoVideo.controls = true; zhaoVideo.preload = 'none'; zhaoVideo.playsInline = true;
      zhaoVideo.src = '/assests/videos/' + encodeURIComponent(zhaoItem.zhaoFilename); zhaoVideo.poster = '/assests/images/' + encodeURIComponent(zhaoItem.zhaoPoster); zhaoVideo.setAttribute('aria-label', zhaoItem.zhaoTitle);
      const zhaoFeedback = zhaoUI.zhaoNode('p', 'zhao-muted'); zhaoFeedback.setAttribute('role', 'status');
      zhaoVideo.addEventListener('error', () => { zhaoFeedback.textContent = '视频暂时无法播放，请重试或访问原始来源。'; });
      zhaoVideo.addEventListener('play', () => { zhaoFeedback.textContent = ''; document.querySelectorAll('video').forEach((zhaoOther) => { if (zhaoOther !== zhaoVideo) zhaoOther.pause(); }); });
      const zhaoLinks = zhaoUI.zhaoNode('p', 'zhao-video-links');
      for (const [zhaoText, zhaoHref] of [['原始来源', zhaoItem.zhaoSourceUrl], ['授权说明', zhaoItem.zhaoLicenseUrl]]) {
        if (!/^https:\/\//u.test(zhaoHref)) continue;
        const zhaoLink = zhaoUI.zhaoNode('a', '', zhaoText); zhaoLink.href = zhaoHref; zhaoLink.target = '_blank'; zhaoLink.rel = 'noopener noreferrer'; zhaoLinks.append(zhaoLink);
      }
      zhaoCard.append(zhaoVideo, zhaoUI.zhaoNode('h3', '', zhaoItem.zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoItem.zhaoDescription), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoItem.zhaoCreator), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoItem.zhaoLicense), zhaoLinks, zhaoFeedback); zhaoGrid.append(zhaoCard);
    }
  } catch (zhaoError) { zhaoGrid.replaceChildren(zhaoUI.zhaoNode('p', '', '视频加载失败：' + zhaoError.message), zhaoUI.zhaoButton('重新加载', () => { const zhaoNext = zhaoSection.nextSibling; zhaoSection.remove(); zhaoShowcaseVideos(zhaoParent, zhaoNext); })); }
}
