/*
  文件：js/search.js
  功能：搜索页脚本：J3 关键词搜索与高亮、J5 搜索历史 localStorage 存取、热门搜索、空结果提示
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  ZHAO_SEARCH_HISTORY_KEY,
  zhaoApi,
  zhaoQuery,
  zhaoToast,
  zhaoEscapeHtml,
  zhaoFormatPrice,
  zhaoFormatShowTime,
  zhaoCover,
  zhaoBuildEmpty,
  zhaoBuildRetry
} from './common.js';

// 热搜词：全部来自大麦网当前真实在售演出（2026-12-07 抓取）的实际歌手/团体/类型关键词，禁止编造
const ZHAO_HOT_WORDS = ['陈粒', '岳云鹏', '赵传', '黄霄雲', '德云社', '开心麻花', '脱口秀', '相声', '音乐节', 'Livehouse'];

const zhaoFormEl = document.querySelector('#zhaoSearchForm');
const zhaoTopFormEl = document.querySelector('#zhaoTopSearchForm');
const zhaoTopInputEl = document.querySelector('#zhaoTopSearchInput');
const zhaoInputEl = document.querySelector('#zhaoSearchInput');
const zhaoHistoryBlock = document.querySelector('#zhaoHistoryBlock');
const zhaoHistoryList = document.querySelector('#zhaoHistoryList');
const zhaoClearBtn = document.querySelector('#zhaoClearHistory');
const zhaoHotBlock = document.querySelector('#zhaoHotBlock');
const zhaoHotWordsBox = document.querySelector('#zhaoHotWords');
const zhaoResultBlock = document.querySelector('#zhaoResultBlock');
const zhaoResultList = document.querySelector('#zhaoResultList');
const zhaoResultCount = document.querySelector('#zhaoResultCount');

let zhaoLastKeyword = '';

/**
 * 同步顶部与页面内两个搜索框的关键词
 */
function zhaoSyncKeyword(zhaoKeyword) {
  if (zhaoInputEl) zhaoInputEl.value = zhaoKeyword;
  if (zhaoTopInputEl) zhaoTopInputEl.value = zhaoKeyword;
}

/**
 * J5：读取搜索历史（最多 10 条）
 */
function zhaoGetHistory() {
  try {
    const zhaoRaw = JSON.parse(localStorage.getItem(ZHAO_SEARCH_HISTORY_KEY) || '[]');
    if (!Array.isArray(zhaoRaw)) return [];
    return zhaoRaw.filter((zhaoItem) => typeof zhaoItem === 'string' && zhaoItem.trim()).slice(0, 10);
  } catch {
    return [];
  }
}

/**
 * J5：写入搜索历史（去重、最新在前、最多 10 条）
 */
function zhaoPushHistory(zhaoKeyword) {
  const zhaoList = zhaoGetHistory().filter((zhaoItem) => zhaoItem !== zhaoKeyword);
  zhaoList.unshift(zhaoKeyword);
  localStorage.setItem(ZHAO_SEARCH_HISTORY_KEY, JSON.stringify(zhaoList.slice(0, 10)));
  zhaoRenderHistory();
}

function zhaoRenderHistory() {
  if (!zhaoHistoryList || !zhaoClearBtn) return;
  const zhaoList = zhaoGetHistory();

  zhaoClearBtn.classList.toggle('zhao-hidden', zhaoList.length === 0);
  if (!zhaoList.length) {
    zhaoHistoryList.innerHTML = '<p class="zhao-hint" style="padding: 2px 0">暂无搜索历史，试试下方热门搜索</p>';
    return;
  }

  zhaoHistoryList.innerHTML = zhaoList
    .map(
      (zhaoItem) =>
        `<button class="zhao-hot__item" type="button" data-zhao-history="${zhaoEscapeHtml(zhaoItem)}">${zhaoEscapeHtml(
          zhaoItem
        )}</button>`
    )
    .join('');

  zhaoHistoryList.querySelectorAll('[data-zhao-history]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      const zhaoKeyword = zhaoBtn.getAttribute('data-zhao-history') || '';
      zhaoSyncKeyword(zhaoKeyword);
      zhaoDoSearch(zhaoKeyword);
    });
  });
}

function zhaoRenderHotWords() {
  if (!zhaoHotWordsBox) return;
  zhaoHotWordsBox.innerHTML = ZHAO_HOT_WORDS.map(
    (zhaoWord) =>
      `<button class="zhao-hot__item" type="button" data-zhao-hot="${zhaoEscapeHtml(zhaoWord)}">${zhaoEscapeHtml(
        zhaoWord
      )}</button>`
  ).join('');

  zhaoHotWordsBox.querySelectorAll('[data-zhao-hot]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      const zhaoWord = zhaoBtn.getAttribute('data-zhao-hot') || '';
      zhaoSyncKeyword(zhaoWord);
      zhaoDoSearch(zhaoWord);
    });
  });
}

/**
 * 关键词高亮：先转义再替换，避免 XSS
 */
function zhaoHighlight(zhaoText, zhaoKeyword) {
  const zhaoSafe = zhaoEscapeHtml(zhaoText);
  if (!zhaoKeyword) return zhaoSafe;
  const zhaoSafeKeyword = zhaoEscapeHtml(zhaoKeyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return zhaoSafe.replace(new RegExp(`(${zhaoSafeKeyword})`, 'gi'), '<mark>$1</mark>');
}

function zhaoBuildResultItem(zhaoShow) {
  return `
    <a class="zhao-result-item" href="detail.html?id=${Number(zhaoShow.id) || 1}">
      <div class="zhao-result-item__cover">
        <img src="${zhaoCover(zhaoShow.cover, zhaoShow.id)}" alt="${zhaoEscapeHtml(zhaoShow.title)} 封面" loading="lazy" />
      </div>
      <div class="zhao-result-item__body">
        <h3 class="zhao-result-item__title">${zhaoHighlight(zhaoShow.title, zhaoLastKeyword)}</h3>
        <p class="zhao-result-item__meta"><i class="ri-map-pin-line"></i> ${zhaoEscapeHtml(
          zhaoShow.categoryName
        )} · ${zhaoEscapeHtml(zhaoShow.city)} · ${zhaoEscapeHtml(zhaoShow.venue)}</p>
        <p class="zhao-result-item__meta"><i class="ri-time-line"></i> ${zhaoFormatShowTime(zhaoShow.showTime)}</p>
        <div class="zhao-result-item__foot">
          <span class="zhao-price">¥${zhaoFormatPrice(zhaoShow.priceMin)}<small>起</small></span>
          <i class="ri-arrow-right-s-line"></i>
        </div>
      </div>
    </a>`;
}

function zhaoToggleDiscovery(zhaoShow) {
  if (zhaoHistoryBlock) zhaoHistoryBlock.classList.toggle('zhao-hidden', !zhaoShow);
  if (zhaoHotBlock) zhaoHotBlock.classList.toggle('zhao-hidden', !zhaoShow);
  if (zhaoResultBlock) zhaoResultBlock.classList.toggle('zhao-hidden', zhaoShow);
}

/**
 * J3：执行搜索（回车、按钮、历史与热门 chip 共用）
 */
async function zhaoDoSearch(zhaoRawKeyword) {
  const zhaoKeyword = String(zhaoRawKeyword || '').trim();
  if (!zhaoKeyword) {
    zhaoToast('请输入搜索关键词', 'info');
    if (zhaoInputEl) zhaoInputEl.focus();
    return;
  }

  zhaoLastKeyword = zhaoKeyword;
  zhaoSyncKeyword(zhaoKeyword);
  zhaoPushHistory(zhaoKeyword);

  const zhaoParams = new URLSearchParams({ kw: zhaoKeyword });
  window.history.replaceState(null, '', `search.html?${zhaoParams.toString()}`);

  zhaoToggleDiscovery(false);
  if (zhaoResultCount) zhaoResultCount.textContent = '搜索中…';
  if (zhaoResultList) {
    zhaoResultList.innerHTML = '<p class="zhao-loading"><i class="ri-loader-4-line"></i>正在搜索</p>';
  }

  try {
    const zhaoData = await zhaoApi(`/api/shows/search?${new URLSearchParams({ kw: zhaoKeyword, page: 1, size: 20 })}`);
    const zhaoList = (zhaoData && zhaoData.list) || [];
    const zhaoTotal = Number(zhaoData && zhaoData.total) || 0;

    if (zhaoResultCount) {
      zhaoResultCount.textContent = `共 ${zhaoTotal} 条结果`;
    }

    if (!zhaoList.length) {
      zhaoResultList.innerHTML = zhaoBuildEmpty(
        'ri-search-line',
        `没有找到「${zhaoKeyword}」相关演出`,
        '换个关键词试试，或浏览热门搜索'
      );
      return;
    }

    zhaoResultList.innerHTML = zhaoList.map(zhaoBuildResultItem).join('');
  } catch (zhaoError) {
    if (zhaoResultCount) zhaoResultCount.textContent = '搜索失败';
    zhaoResultList.innerHTML = zhaoBuildRetry(zhaoError.message);
    const zhaoRetry = zhaoResultList.querySelector('[data-zhao-retry]');
    if (zhaoRetry) {
      zhaoRetry.addEventListener('click', () => zhaoDoSearch(zhaoKeyword));
    }
  }
}

/**
 * 初始化与事件绑定
 */
function zhaoInit() {
  zhaoRenderHotWords();
  zhaoRenderHistory();

  if (zhaoFormEl) {
    zhaoFormEl.addEventListener('submit', (zhaoEvent) => {
      zhaoEvent.preventDefault();
      zhaoDoSearch(zhaoInputEl ? zhaoInputEl.value : '');
    });
  }

  // 顶部搜索框：回车或提交直接搜索
  if (zhaoTopFormEl) {
    zhaoTopFormEl.addEventListener('submit', (zhaoEvent) => {
      zhaoEvent.preventDefault();
      zhaoDoSearch(zhaoTopInputEl ? zhaoTopInputEl.value : '');
    });
  }

  if (zhaoTopInputEl) {
    zhaoTopInputEl.addEventListener('input', () => {
      if (zhaoInputEl) zhaoInputEl.value = zhaoTopInputEl.value;
    });
  }

  if (zhaoClearBtn) {
    zhaoClearBtn.addEventListener('click', () => {
      localStorage.removeItem(ZHAO_SEARCH_HISTORY_KEY);
      zhaoRenderHistory();
      zhaoToast('已清空搜索历史', 'success');
    });
  }

  if (zhaoInputEl) {
    zhaoInputEl.addEventListener('input', () => {
      if (zhaoTopInputEl) zhaoTopInputEl.value = zhaoInputEl.value;
      if (!zhaoInputEl.value.trim()) {
        zhaoToggleDiscovery(true);
        if (zhaoResultList) zhaoResultList.innerHTML = '';
      }
    });
  }

  const zhaoKw = zhaoQuery('kw');
  if (zhaoKw) {
    zhaoDoSearch(zhaoKw);
  }
}

zhaoInit();
