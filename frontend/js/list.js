/*
  文件：js/list.js
  功能：演出列表脚本：URL 参数读取、J2 分类 chips 与排序 tab、双列卡片渲染、J7 加载更多分页、空状态与重试
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  zhaoApi,
  zhaoQuery,
  zhaoToast,
  zhaoEscapeHtml,
  zhaoRenderSkeleton,
  zhaoBuildShowCard,
  zhaoBuildEmpty,
  zhaoBuildRetry
} from './common.js';

const zhaoState = {
  categoryId: zhaoQuery('categoryId') || '',
  city: zhaoQuery('city') || '',
  sort: zhaoQuery('sort') || 'latest',
  page: 1,
  size: 8,
  total: 0,
  loaded: 0,
  loading: false,
  categories: []
};

const ZHAO_SORT_VALUES = ['latest', 'priceAsc', 'priceDesc'];

const zhaoTitleEl = document.querySelector('#zhaoListTitle');
const zhaoCountEl = document.querySelector('#zhaoListCount');
const zhaoChipsEl = document.querySelector('#zhaoFilterChips');
const zhaoSorTabsEl = document.querySelector('#zhaoSortTabs');
const zhaoListBox = document.querySelector('#zhaoListBox');
const zhaoLoadMoreWrap = document.querySelector('#zhaoLoadMoreWrap');
const zhaoLoadMoreBtn = document.querySelector('#zhaoLoadMore');
const zhaoListEndEl = document.querySelector('#zhaoListEnd');

/**
 * 同步筛选条件到地址栏，刷新后仍可复现
 */
function zhaoSyncUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoState.categoryId) zhaoParams.set('categoryId', zhaoState.categoryId);
  if (zhaoState.city) zhaoParams.set('city', zhaoState.city);
  if (zhaoState.sort !== 'latest') zhaoParams.set('sort', zhaoState.sort);
  const zhaoSearch = zhaoParams.toString();
  const zhaoUrl = zhaoSearch ? `list.html?${zhaoSearch}` : 'list.html';
  window.history.replaceState(null, '', zhaoUrl);
}

/**
 * 渲染分类筛选 chips（全部 + 接口分类），有城市筛选时额外展示城市 chip
 */
function zhaoRenderChips() {
  if (!zhaoChipsEl) return;

  const zhaoItems = [{ id: '', name: '全部' }].concat(
    zhaoState.categories.map((zhaoCat) => ({ id: String(zhaoCat.id), name: zhaoCat.name }))
  );

  let zhaoHtml = '';
  if (zhaoState.city) {
    zhaoHtml += `<button class="zhao-chip zhao-chip--active" type="button" data-zhao-city-clear>
      ${zhaoEscapeHtml(zhaoState.city)} <i class="ri-close-line"></i>
    </button>`;
  }
  zhaoHtml += zhaoItems
    .map(
      (zhaoItem) =>
        `<button class="zhao-chip ${
          String(zhaoItem.id) === String(zhaoState.categoryId) ? 'zhao-chip--active' : ''
        }" type="button" data-zhao-category="${zhaoItem.id}">${zhaoEscapeHtml(zhaoItem.name)}</button>`
    )
    .join('');

  zhaoChipsEl.innerHTML = zhaoHtml;

  zhaoChipsEl.querySelectorAll('[data-zhao-category]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      zhaoState.categoryId = zhaoBtn.dataset.zhaoCategory;
      zhaoRenderChips();
      zhaoSyncUrl();
      zhaoUpdateTitle();
      zhaoFetchPage(false);
    });
  });

  const zhaoCityClear = zhaoChipsEl.querySelector('[data-zhao-city-clear]');
  if (zhaoCityClear) {
    zhaoCityClear.addEventListener('click', () => {
      zhaoState.city = '';
      zhaoRenderChips();
      zhaoSyncUrl();
      zhaoUpdateTitle();
      zhaoFetchPage(false);
    });
  }
}

/**
 * 更新页面标题与统计文案
 */
function zhaoUpdateTitle() {
  const zhaoCurrent = zhaoState.categories.find(
    (zhaoCat) => String(zhaoCat.id) === String(zhaoState.categoryId)
  );
  const zhaoName = zhaoCurrent ? zhaoCurrent.name : '全部演出';
  if (zhaoTitleEl) zhaoTitleEl.textContent = zhaoName;
  document.title = `${zhaoName} · 大麦网移动端`;
  if (zhaoCountEl) {
    zhaoCountEl.textContent = `${zhaoState.city ? `${zhaoState.city} · ` : ''}共 ${zhaoState.total} 场演出`;
  }
}

/**
 * 分类接口
 */
async function zhaoLoadCategories() {
  try {
    const zhaoData = await zhaoApi('/api/categories');
    zhaoState.categories = Array.isArray(zhaoData) ? zhaoData : [];
  } catch (zhaoError) {
    zhaoState.categories = [];
    zhaoToast(zhaoError.message, 'error');
  }
  zhaoRenderChips();
  zhaoUpdateTitle();
}

/**
 * 更新加载更多按钮状态
 */
function zhaoUpdateLoadMore() {
  if (!zhaoLoadMoreWrap || !zhaoListEndEl) return;
  const zhaoDone = zhaoState.loaded >= zhaoState.total;
  zhaoLoadMoreWrap.classList.toggle('zhao-hidden', zhaoDone);
  zhaoListEndEl.classList.toggle('zhao-hidden', !zhaoDone || zhaoState.total === 0);
  zhaoListEndEl.textContent = zhaoDone && zhaoState.total > 0 ? `已加载全部 ${zhaoState.total} 场演出` : '';
}

/**
 * J7：分页加载，append 为 true 时追加到现有网格
 */
async function zhaoFetchPage(zhaoAppend) {
  if (zhaoState.loading) return;
  zhaoState.loading = true;

  if (!zhaoAppend) {
    zhaoState.page = 1;
    zhaoState.total = 0;
    zhaoState.loaded = 0;
    zhaoRenderSkeleton(zhaoListBox, 4);
  } else if (zhaoLoadMoreBtn) {
    zhaoLoadMoreBtn.disabled = true;
    zhaoLoadMoreBtn.innerHTML = '<i class="ri-loader-4-line"></i>加载中…';
  }

  const zhaoParams = new URLSearchParams({
    page: String(zhaoState.page),
    size: String(zhaoState.size),
    sort: zhaoState.sort
  });
  if (zhaoState.categoryId) zhaoParams.set('categoryId', zhaoState.categoryId);
  if (zhaoState.city) zhaoParams.set('city', zhaoState.city);

  try {
    const zhaoData = await zhaoApi(`/api/shows?${zhaoParams.toString()}`);
    const zhaoList = (zhaoData && zhaoData.list) || [];
    zhaoState.total = Number(zhaoData && zhaoData.total) || 0;
    zhaoState.loaded += zhaoList.length;

    if (!zhaoList.length && !zhaoAppend) {
      zhaoListBox.innerHTML = zhaoBuildEmpty(
        'ri-ticket-line',
        '没有找到符合条件的演出',
        '试试切换其他分类，或清除城市筛选'
      );
      if (zhaoState.total === 0) {
        zhaoListBox.insertAdjacentHTML(
          'beforeend',
          '<div style="text-align:center"><a class="zhao-btn zhao-btn--ghost zhao-btn--sm" href="list.html">查看全部演出</a></div>'
        );
      }
    } else if (zhaoList.length) {
      const zhaoCards = zhaoList.map(zhaoBuildShowCard).join('');
      const zhaoGrid = zhaoAppend ? zhaoListBox.querySelector('.zhao-grid') : null;
      if (zhaoGrid) {
        zhaoGrid.insertAdjacentHTML('beforeend', zhaoCards);
      } else {
        zhaoListBox.innerHTML = `<div class="zhao-grid">${zhaoCards}</div>`;
      }
    }

    zhaoState.page += 1;
  } catch (zhaoError) {
    if (zhaoAppend) {
      zhaoToast(zhaoError.message, 'error');
    } else {
      zhaoListBox.innerHTML = zhaoBuildRetry(zhaoError.message);
      const zhaoRetry = zhaoListBox.querySelector('[data-zhao-retry]');
      if (zhaoRetry) {
        zhaoRetry.addEventListener('click', () => zhaoFetchPage(false));
      }
    }
  } finally {
    zhaoState.loading = false;
    if (zhaoLoadMoreBtn) {
      zhaoLoadMoreBtn.disabled = false;
      zhaoLoadMoreBtn.innerHTML = '<i class="ri-arrow-down-line"></i>加载更多';
    }
    zhaoUpdateTitle();
    zhaoUpdateLoadMore();
  }
}

/**
 * J2：排序 tab 点击
 */
function zhaoBindSort() {
  if (!zhaoSorTabsEl) return;
  zhaoSorTabsEl.querySelectorAll('[data-zhao-sort]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      const zhaoValue = zhaoBtn.getAttribute('data-zhao-sort');
      if (!ZHAO_SORT_VALUES.includes(zhaoValue) || zhaoValue === zhaoState.sort) return;

      zhaoState.sort = zhaoValue;
      zhaoSorTabsEl.querySelectorAll('[data-zhao-sort]').forEach((zhaoItem) => {
        const zhaoActive = zhaoItem === zhaoBtn;
        zhaoItem.classList.toggle('zhao-sort__btn--active', zhaoActive);
        zhaoItem.setAttribute('aria-selected', zhaoActive ? 'true' : 'false');
      });
      zhaoSyncUrl();
      zhaoFetchPage(false);
    });
  });
}

/**
 * 初始化：恢复排序高亮、绑定加载更多
 */
function zhaoInit() {
  if (!ZHAO_SORT_VALUES.includes(zhaoState.sort)) zhaoState.sort = 'latest';
  if (zhaoSorTabsEl) {
    zhaoSorTabsEl.querySelectorAll('[data-zhao-sort]').forEach((zhaoBtn) => {
      const zhaoActive = zhaoBtn.getAttribute('data-zhao-sort') === zhaoState.sort;
      zhaoBtn.classList.toggle('zhao-sort__btn--active', zhaoActive);
      zhaoBtn.setAttribute('aria-selected', zhaoActive ? 'true' : 'false');
    });
  }

  if (zhaoLoadMoreBtn) {
    zhaoLoadMoreBtn.addEventListener('click', () => zhaoFetchPage(true));
  }

  zhaoBindSort();
  zhaoRenderChips();
  zhaoUpdateTitle();
  zhaoLoadCategories();
  zhaoFetchPage(false);
}

zhaoInit();
