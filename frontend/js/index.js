/*
  文件：js/index.js
  功能：首页脚本：J1 轮播（自动 + 滑动 + 指示点）、A3 canvas 粒子、分类金刚区、热卖与猜你喜欢请求渲染
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  zhaoApi,
  zhaoDebounce,
  zhaoRenderSkeleton,
  zhaoBuildHCard,
  zhaoBuildPosterCard,
  zhaoBuildEmpty,
  zhaoBuildRetry,
  zhaoEscapeHtml
} from './common.js';

// 首页三张轮播，对应演出详情 id 1 / 2 / 8
const ZHAO_BANNERS = [
  {
    img: 'images/banners/banner-01.jpg',
    tag: '演唱会',
    title: '周深「深深的」巡回演唱会',
    desc: '12月19日 · 国家体育场（鸟巢）',
    link: 'detail.html?id=1'
  },
  {
    img: 'images/banners/banner-02.jpg',
    tag: '热门巡演',
    title: '五月天「回到那一天」25 周年',
    desc: '2027年1月9日 · 上海体育场',
    link: 'detail.html?id=2'
  },
  {
    img: 'images/banners/banner-03.jpg',
    tag: '音乐剧',
    title: '音乐剧《剧院魅影》中文版',
    desc: '2027年2月20日 · 上海文化广场',
    link: 'detail.html?id=8'
  }
];

// 分类图标映射，仅使用 remixicon.css 中真实存在的类名
const ZHAO_CAT_ICONS = {
  1: 'ri-mic-line',
  2: 'ri-music-line',
  3: 'ri-headphone-line',
  4: 'ri-film-line',
  5: 'ri-emotion-happy-line',
  6: 'ri-gallery-line',
  7: 'ri-group-line'
};

/* ============ J1：轮播图 ============ */
const zhaoCarouselState = {
  index: 0,
  timer: null,
  startX: 0,
  moved: false,
  total: ZHAO_BANNERS.length
};

const zhaoCarouselEl = document.querySelector('#zhaoCarousel');
const zhaoTrackEl = document.querySelector('#zhaoCarouselTrack');
const zhaoDotsEl = document.querySelector('#zhaoCarouselDots');

function zhaoRenderCarousel() {
  if (!zhaoTrackEl || !zhaoDotsEl) return;

  zhaoTrackEl.innerHTML = ZHAO_BANNERS.map(
    (zhaoItem) => `
      <a class="zhao-carousel__item" href="${zhaoItem.link}" aria-label="${zhaoEscapeHtml(zhaoItem.title)}">
        <img class="zhao-carousel__img" src="${zhaoItem.img}" alt="${zhaoEscapeHtml(zhaoItem.title)} 宣传图" />
        <span class="zhao-carousel__mask"></span>
        <div class="zhao-carousel__info">
          <span class="zhao-carousel__tag">${zhaoEscapeHtml(zhaoItem.tag)}</span>
          <p class="zhao-carousel__title">${zhaoEscapeHtml(zhaoItem.title)}</p>
          <p class="zhao-carousel__desc">${zhaoEscapeHtml(zhaoItem.desc)}</p>
        </div>
      </a>`
  ).join('');

  zhaoDotsEl.innerHTML = ZHAO_BANNERS.map(
    (zhaoItem, zhaoIndex) =>
      `<button class="zhao-dot" type="button" data-zhao-dot="${zhaoIndex}" aria-label="查看第 ${
        zhaoIndex + 1
      } 张推荐"></button>`
  ).join('');

  zhaoDotsEl.querySelectorAll('[data-zhao-dot]').forEach((zhaoDot) => {
    zhaoDot.addEventListener('click', () => {
      zhaoGoTo(Number(zhaoDot.dataset.zhaoDot));
      zhaoStartAuto();
    });
  });

  zhaoGoTo(0);
}

function zhaoGoTo(zhaoTarget) {
  if (!zhaoTrackEl) return;
  const zhaoSafeTotal = ZHAO_BANNERS.length;
  zhaoCarouselState.index = ((zhaoTarget % zhaoSafeTotal) + zhaoSafeTotal) % zhaoSafeTotal;
  zhaoTrackEl.style.transform = `translateX(${-zhaoCarouselState.index * 100}%)`;

  document.querySelectorAll('#zhaoCarouselDots .zhao-dot').forEach((zhaoDot, zhaoIndex) => {
    zhaoDot.classList.toggle('zhao-dot--active', zhaoIndex === zhaoCarouselState.index);
  });
}

function zhaoStartAuto() {
  zhaoStopAuto();
  zhaoCarouselState.timer = setInterval(() => {
    zhaoGoTo(zhaoCarouselState.index + 1);
  }, 4000);
}

function zhaoStopAuto() {
  if (zhaoCarouselState.timer) {
    clearInterval(zhaoCarouselState.timer);
    zhaoCarouselState.timer = null;
  }
}

function zhaoBindCarouselSwipe() {
  if (!zhaoCarouselEl) return;

  zhaoCarouselEl.addEventListener(
    'touchstart',
    (zhaoEvent) => {
      zhaoCarouselState.startX = zhaoEvent.touches[0].clientX;
      zhaoCarouselState.moved = false;
      zhaoStopAuto();
    },
    { passive: true }
  );

  zhaoCarouselEl.addEventListener(
    'touchmove',
    (zhaoEvent) => {
      if (Math.abs(zhaoEvent.touches[0].clientX - zhaoCarouselState.startX) > 8) {
        zhaoCarouselState.moved = true;
      }
    },
    { passive: true }
  );

  zhaoCarouselEl.addEventListener(
    'touchend',
    (zhaoEvent) => {
      const zhaoDelta = zhaoEvent.changedTouches[0].clientX - zhaoCarouselState.startX;
      if (Math.abs(zhaoDelta) > 40) {
        zhaoGoTo(zhaoCarouselState.index + (zhaoDelta < 0 ? 1 : -1));
      }
      zhaoStartAuto();
    },
    { passive: true }
  );

  // 滑动后拦截点击，避免误跳详情页
  zhaoCarouselEl.addEventListener(
    'click',
    (zhaoEvent) => {
      if (zhaoCarouselState.moved) {
        zhaoEvent.preventDefault();
        zhaoEvent.stopPropagation();
        zhaoCarouselState.moved = false;
      }
    },
    true
  );

  zhaoCarouselEl.addEventListener('mouseenter', zhaoStopAuto);
  zhaoCarouselEl.addEventListener('mouseleave', zhaoStartAuto);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      zhaoStopAuto();
    } else {
      zhaoStartAuto();
    }
  });
}

/* ============ A3：canvas 粒子 ============ */
function zhaoInitParticles() {
  const zhaoCanvas = document.querySelector('#zhaoParticles');
  if (!zhaoCanvas || !zhaoCanvas.getContext) return;

  const zhaoCtx = zhaoCanvas.getContext('2d');
  const zhaoHero = zhaoCanvas.parentElement;
  const zhaoDpr = Math.min(window.devicePixelRatio || 1, 2);
  let zhaoWidth = 0;
  let zhaoHeight = 0;
  let zhaoDots = [];

  const zhaoResize = () => {
    const zhaoRect = zhaoHero.getBoundingClientRect();
    zhaoWidth = Math.max(zhaoRect.width, 1);
    zhaoHeight = Math.max(zhaoRect.height, 1);
    zhaoCanvas.width = Math.round(zhaoWidth * zhaoDpr);
    zhaoCanvas.height = Math.round(zhaoHeight * zhaoDpr);
    zhaoCanvas.style.width = `${zhaoWidth}px`;
    zhaoCanvas.style.height = `${zhaoHeight}px`;
    zhaoCtx.setTransform(zhaoDpr, 0, 0, zhaoDpr, 0, 0);

    const zhaoCount = Math.max(28, Math.round(zhaoWidth / 12));
    zhaoDots = Array.from({ length: zhaoCount }, () => ({
      x: Math.random() * zhaoWidth,
      y: Math.random() * zhaoHeight,
      r: Math.random() * 1.7 + 0.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(Math.random() * 0.26 + 0.05),
      alpha: Math.random() * 0.45 + 0.18
    }));
  };

  const zhaoDraw = () => {
    zhaoCtx.clearRect(0, 0, zhaoWidth, zhaoHeight);
    zhaoDots.forEach((zhaoDot) => {
      zhaoDot.x += zhaoDot.vx;
      zhaoDot.y += zhaoDot.vy;
      if (zhaoDot.y < -6) {
        zhaoDot.y = zhaoHeight + 6;
        zhaoDot.x = Math.random() * zhaoWidth;
      }
      if (zhaoDot.x < -6) zhaoDot.x = zhaoWidth + 6;
      if (zhaoDot.x > zhaoWidth + 6) zhaoDot.x = -6;

      zhaoCtx.beginPath();
      zhaoCtx.arc(zhaoDot.x, zhaoDot.y, zhaoDot.r, 0, Math.PI * 2);
      zhaoCtx.fillStyle = `rgba(255, 255, 255, ${zhaoDot.alpha})`;
      zhaoCtx.fill();
    });
    requestAnimationFrame(zhaoDraw);
  };

  zhaoResize();
  requestAnimationFrame(zhaoDraw);

  const zhaoResizeDebounced = zhaoDebounce(zhaoResize, 200);
  window.addEventListener('resize', zhaoResizeDebounced);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(zhaoResizeDebounced).observe(zhaoHero);
  }
  // 轮播渲染会撑高头图，渲染后再校正一次画布尺寸
  setTimeout(zhaoResize, 120);
}

/* ============ 金刚区分类 ============ */
async function zhaoLoadCategories() {
  const zhaoBox = document.querySelector('#zhaoCats');
  if (!zhaoBox) return;

  try {
    const zhaoList = await zhaoApi('/api/categories');
    const zhaoCats = (Array.isArray(zhaoList) ? zhaoList : [])
      .slice(0, 7)
      .map((zhaoCat, zhaoIndex) => ({
        id: zhaoCat.id,
        name: zhaoCat.name,
        icon: ZHAO_CAT_ICONS[zhaoCat.id] || 'ri-star-line',
        color: (zhaoIndex % 8) + 1,
        href: `list.html?categoryId=${zhaoCat.id}`
      }));

    zhaoCats.push({ id: 0, name: '全部', icon: 'ri-apps-2-line', color: 8, href: 'list.html' });
    zhaoCats.push({ id: 0, name: '我的订单', icon: 'ri-file-list-3-line', color: 9, href: 'profile.html' });
    zhaoCats.push({ id: 0, name: '帮助中心', icon: 'ri-question-line', color: 10, href: 'about.html' });

    zhaoBox.innerHTML = zhaoCats
      .map(
        (zhaoCat) => `
        <a class="zhao-cat zhao-cat--${zhaoCat.color}" href="${zhaoCat.href}">
          <span class="zhao-cat__icon"><i class="${zhaoCat.icon}"></i></span>
          <span class="zhao-cat__name">${zhaoEscapeHtml(zhaoCat.name)}</span>
        </a>`
      )
      .join('');
  } catch (zhaoError) {
    zhaoBox.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoBox.querySelector('[data-zhao-retry]');
    if (zhaoRetry) zhaoRetry.addEventListener('click', zhaoLoadCategories);
  }
}

/* ============ 必看演出 / 猜你喜欢 ============ */
async function zhaoLoadHot() {
  const zhaoBox = document.querySelector('#zhaoHotList');
  if (!zhaoBox) return;

  zhaoRenderSkeleton(zhaoBox, 4);
  try {
    const zhaoData = await zhaoApi('/api/shows?page=1&size=8');
    const zhaoList = (zhaoData && zhaoData.list) || [];
    if (!zhaoList.length) {
      zhaoBox.innerHTML = zhaoBuildEmpty('ri-ticket-line', '暂无推荐演出', '稍后再来看看吧');
      return;
    }
    zhaoBox.innerHTML = zhaoList.map(zhaoBuildPosterCard).join('');
  } catch (zhaoError) {
    zhaoBox.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoBox.querySelector('[data-zhao-retry]');
    if (zhaoRetry) zhaoRetry.addEventListener('click', zhaoLoadHot);
  }
}

async function zhaoLoadGuess() {
  const zhaoBox = document.querySelector('#zhaoLikeList');
  if (!zhaoBox) return;

  zhaoBox.innerHTML = '<p class="zhao-loading"><i class="ri-loader-4-line"></i>正在加载推荐</p>';
  try {
    const zhaoData = await zhaoApi('/api/shows?sort=hot&page=2&size=10');
    const zhaoList = (zhaoData && zhaoData.list) || [];
    if (!zhaoList.length) {
      zhaoBox.innerHTML = '<p class="zhao-hint">暂无推荐，去分类页逛逛吧</p>';
      return;
    }
    zhaoBox.innerHTML = zhaoList.map(zhaoBuildHCard).join('');
  } catch (zhaoError) {
    zhaoBox.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoBox.querySelector('[data-zhao-retry]');
    if (zhaoRetry) zhaoRetry.addEventListener('click', zhaoLoadGuess);
  }
}

/* ============ 初始化 ============ */
zhaoRenderCarousel();
zhaoBindCarouselSwipe();
zhaoStartAuto();
zhaoInitParticles();
zhaoLoadCategories();
zhaoLoadHot();
zhaoLoadGuess();

// 页面离开时停止轮播计时器
window.addEventListener('pagehide', zhaoStopAuto);
