// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

function zhaoStartCanvas(zhaoParent) {
  const zhaoCanvas = document.createElement('canvas'); zhaoCanvas.className = 'zhao-ambient-canvas'; zhaoCanvas.setAttribute('aria-hidden', 'true'); zhaoParent.prepend(zhaoCanvas);
  const zhaoContext = zhaoCanvas.getContext('2d'); if (!zhaoContext) { zhaoCanvas.remove(); return; }
  const zhaoReduced = matchMedia('(prefers-reduced-motion: reduce)');
  let zhaoWidth = 0, zhaoHeight = 0, zhaoFrame = 0, zhaoVisible = true, zhaoDisposed = false, zhaoTime = 0;
  const zhaoParticles = Array.from({ length: 14 }, (_, zhaoIndex) => ({ zhaoX: ((zhaoIndex * 73 + 17) % 100) / 100, zhaoY: ((zhaoIndex * 37 + 11) % 100) / 100, zhaoRadius: 1 + zhaoIndex % 3 }));
  const zhaoDraw = () => {
    zhaoContext.clearRect(0, 0, zhaoWidth, zhaoHeight); zhaoContext.fillStyle = 'rgba(255, 255, 255, .55)';
    for (const zhaoParticle of zhaoParticles) { zhaoContext.beginPath(); zhaoContext.arc(zhaoParticle.zhaoX * zhaoWidth, ((zhaoParticle.zhaoY + zhaoTime / 60000) % 1) * zhaoHeight, zhaoParticle.zhaoRadius, 0, Math.PI * 2); zhaoContext.fill(); }
  };
  const zhaoTick = (zhaoNow) => { zhaoFrame = 0; if (!zhaoVisible || document.hidden || zhaoReduced.matches || zhaoDisposed) return; zhaoTime = zhaoNow; zhaoDraw(); zhaoFrame = requestAnimationFrame(zhaoTick); };
  const zhaoResume = () => { cancelAnimationFrame(zhaoFrame); zhaoFrame = 0; zhaoDraw(); if (zhaoVisible && !document.hidden && !zhaoReduced.matches && !zhaoDisposed) zhaoFrame = requestAnimationFrame(zhaoTick); };
  const zhaoResize = new ResizeObserver(() => {
    zhaoWidth = zhaoParent.clientWidth; zhaoHeight = zhaoParent.clientHeight; const zhaoScale = Math.min(devicePixelRatio || 1, 2);
    zhaoCanvas.width = Math.round(zhaoWidth * zhaoScale); zhaoCanvas.height = Math.round(zhaoHeight * zhaoScale); zhaoContext.setTransform(zhaoScale, 0, 0, zhaoScale, 0, 0); zhaoDraw();
  }); zhaoResize.observe(zhaoParent);
  const zhaoObserver = new IntersectionObserver(([zhaoEntry]) => { zhaoVisible = zhaoEntry.isIntersecting; zhaoResume(); }); zhaoObserver.observe(zhaoParent);
  document.addEventListener('visibilitychange', zhaoResume); zhaoReduced.addEventListener('change', zhaoResume);
  window.addEventListener('pagehide', () => { zhaoDisposed = true; cancelAnimationFrame(zhaoFrame); zhaoResize.disconnect(); zhaoObserver.disconnect(); document.removeEventListener('visibilitychange', zhaoResume); zhaoReduced.removeEventListener('change', zhaoResume); }, { once: true });
  const zhaoRestore = (zhaoEvent) => { if (zhaoEvent.persisted && zhaoDisposed) { window.removeEventListener('pageshow', zhaoRestore); zhaoCanvas.remove(); zhaoStartCanvas(zhaoParent); } };
  window.addEventListener('pageshow', zhaoRestore);
  zhaoResume();
}
