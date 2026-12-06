/*
  文件：js/about.js
  功能：关于页脚本：FAQ 手风琴展开/收起（J2 扩展）、展开高度自适应与窗口尺寸变化修正
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import { zhaoDebounce } from './common.js';

function zhaoSetPanel(zhaoItem, zhaoOpen) {
  const zhaoButton = zhaoItem.querySelector('.zhao-faq__q');
  const zhaoPanel = zhaoItem.querySelector('.zhao-faq__a');
  if (!zhaoButton || !zhaoPanel) return;

  zhaoItem.classList.toggle('zhao-faq__item--open', zhaoOpen);
  zhaoButton.setAttribute('aria-expanded', zhaoOpen ? 'true' : 'false');
  zhaoPanel.style.maxHeight = zhaoOpen ? `${zhaoPanel.scrollHeight}px` : '0px';
}

function zhaoInitFaq() {
  const zhaoItems = document.querySelectorAll('.zhao-faq__item');
  if (!zhaoItems.length) return;

  zhaoItems.forEach((zhaoItem) => {
    const zhaoButton = zhaoItem.querySelector('.zhao-faq__q');
    if (!zhaoButton) return;

    // 初始状态以 HTML 中的 aria-expanded 为准
    zhaoSetPanel(zhaoItem, zhaoButton.getAttribute('aria-expanded') === 'true');

    zhaoButton.addEventListener('click', () => {
      const zhaoOpen = !zhaoItem.classList.contains('zhao-faq__item--open');
      zhaoSetPanel(zhaoItem, zhaoOpen);
    });
  });

  window.addEventListener(
    'resize',
    zhaoDebounce(() => {
      document.querySelectorAll('.zhao-faq__item--open .zhao-faq__a').forEach((zhaoPanel) => {
        zhaoPanel.style.maxHeight = `${zhaoPanel.scrollHeight}px`;
      });
    }, 200)
  );
}

zhaoInitFaq();
