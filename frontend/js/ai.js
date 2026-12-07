/*
  文件：js/ai.js
  功能：AI 智能客服页逻辑 —— 调用 /api/ai/chat，渲染聊天气泡、建议问题、上下文演出卡片
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-07
*/

import { zhaoApi, zhaoEscapeHtml, zhaoToast } from './common.js';

const ZHAO_SUGGEST = [
  '最近有什么演唱会？',
  '怎么买票？',
  '票可以退吗？',
  '如何查看我的订单？'
];

const zhaoChatEl = document.getElementById('zhaoAiChat');
const zhaoInputEl = document.getElementById('zhaoAiInput');
const zhaoSendEl = document.getElementById('zhaoAiSend');
const zhaoBadgeEl = document.getElementById('zhaoAiBadge');

/** 本地对话历史，仅保留最近 6 轮发给后端（不含 system） */
const zhaoHistory = [];
let zhaoLoading = false;

function zhaoScrollBottom() {
  requestAnimationFrame(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  });
}

function zhaoAppendMessage(zhaoRole, zhaoText, zhaoExtra = {}) {
  const zhaoWrap = document.createElement('div');
  zhaoWrap.className = `zhao-ai-msg zhao-ai-msg--${zhaoRole}`;
  const zhaoAvatar = zhaoRole === 'bot'
    ? '<div class="zhao-ai-msg__avatar"><i class="ri-robot-2-line"></i></div>'
    : '<div class="zhao-ai-msg__avatar"><i class="ri-user-3-line"></i></div>';

  let zhaoInner = `<div class="zhao-ai-msg__bubble">${zhaoEscapeHtml(zhaoText)}</div>`;
  if (zhaoExtra.shows && zhaoExtra.shows.length && /《/.test(zhaoText)) {
    zhaoInner += `<div class="zhao-ai-shows">${zhaoExtra.shows
      .map(
        (s) => `
        <a class="zhao-ai-show" href="detail.html?id=${Number(s.id) || 1}">
          <div>
            <div class="zhao-ai-show__title">${zhaoEscapeHtml(s.title)}</div>
            <div class="zhao-ai-show__meta">${zhaoEscapeHtml(s.city)} · ${zhaoEscapeHtml(s.showTime)} · ¥${zhaoEscapeHtml(
              s.priceMin
            )} 起</div>
          </div>
          <i class="ri-arrow-right-s-line" style="margin-left:auto;color:#ff2d55;font-size:18px;"></i>
        </a>`
      )
      .join('')}</div>`;
  }
  if (zhaoExtra.meta) {
    zhaoInner += `<div class="zhao-ai-msg__meta">${zhaoEscapeHtml(zhaoExtra.meta)}</div>`;
  }

  zhaoWrap.innerHTML = `${zhaoAvatar}<div class="zhao-ai-msg__main">${zhaoInner}</div>`;
  zhaoChatEl.appendChild(zhaoWrap);
  zhaoScrollBottom();
  return zhaoWrap;
}

function zhaoAppendTyping() {
  const zhaoWrap = document.createElement('div');
  zhaoWrap.className = 'zhao-ai-msg zhao-ai-msg--bot';
  zhaoWrap.id = 'zhaoAiTyping';
  zhaoWrap.innerHTML = `
    <div class="zhao-ai-msg__avatar"><i class="ri-robot-2-line"></i></div>
    <div class="zhao-ai-msg__main">
      <div class="zhao-ai-msg__bubble"><span class="zhao-ai-typing"><span></span><span></span><span></span></span></div>
    </div>`;
  zhaoChatEl.appendChild(zhaoWrap);
  zhaoScrollBottom();
}

function zhaoRemoveTyping() {
  const zhaoEl = document.getElementById('zhaoAiTyping');
  if (zhaoEl) zhaoEl.remove();
}

function zhaoRenderSuggest() {
  const zhaoBox = document.createElement('div');
  zhaoBox.className = 'zhao-ai-suggest';
  zhaoBox.innerHTML = ZHAO_SUGGEST.map((q) => `<button class="zhao-ai-suggest__chip" type="button" data-q="${zhaoEscapeHtml(q)}">${zhaoEscapeHtml(q)}</button>`).join('');
  zhaoChatEl.appendChild(zhaoBox);
  zhaoBox.querySelectorAll('[data-q]').forEach((b) =>
    b.addEventListener('click', () => zhaoSend(b.getAttribute('data-q')))
  );
}

function zhaoUpdateBadge(zhaoData) {
  if (!zhaoData) return;
  if (zhaoData.configured) {
    zhaoBadgeEl.innerHTML = `<i class="ri-flashlight-line"></i> ${zhaoEscapeHtml(zhaoData.model || '大模型')}`;
  } else {
    zhaoBadgeEl.innerHTML = '<i class="ri-information-line"></i> 演示模式';
  }
}

async function zhaoSend(zhaoText) {
  const zhaoMessage = String(zhaoText || zhaoInputEl.value || '').trim();
  if (!zhaoMessage || zhaoLoading) return;

  zhaoLoading = true;
  zhaoSendEl.disabled = true;
  zhaoInputEl.value = '';
  zhaoInputEl.style.height = 'auto';

  zhaoAppendMessage('user', zhaoMessage);
  zhaoHistory.push({ role: 'user', content: zhaoMessage });
  zhaoAppendTyping();

  try {
    const zhaoData = await zhaoApi('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message: zhaoMessage, history: zhaoHistory.slice(-6) })
    });
    zhaoRemoveTyping();
    zhaoHistory.push({ role: 'assistant', content: zhaoData.reply });
    if (zhaoHistory.length > 12) zhaoHistory.splice(0, zhaoHistory.length - 12);
    zhaoUpdateBadge(zhaoData);
    zhaoAppendMessage('bot', zhaoData.reply, {
      shows: zhaoData.shows || [],
      meta: zhaoData.configured ? `由 ${zhaoData.model || '大模型'} 生成` : '演示模式 · 配置大模型 Key 后启用真实 AI'
    });
  } catch (zhaoError) {
    zhaoRemoveTyping();
    // 失败时回退本地历史，避免污染上下文
    zhaoHistory.pop();
    zhaoAppendMessage('bot', '抱歉，我暂时无法回答，请稍后再试～', {
      meta: '服务暂不可用'
    });
    zhaoToast(zhaoError.message || '请求失败', 'error');
  } finally {
    zhaoLoading = false;
    zhaoSendEl.disabled = false;
    zhaoInputEl.focus();
  }
}

function zhaoAutoResize() {
  zhaoInputEl.style.height = 'auto';
  zhaoInputEl.style.height = Math.min(zhaoInputEl.scrollHeight, 90) + 'px';
}

zhaoInputEl.addEventListener('input', zhaoAutoResize);
zhaoInputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    zhaoSend();
  }
});
zhaoSendEl.addEventListener('click', () => zhaoSend());

// 初始化：欢迎语 + 建议问题
zhaoAppendMessage('bot', '你好呀，我是大麦网的 AI 智能客服小助手 👋\n可以问我购票流程、订单查询、退改政策，或者「最近有什么演唱会」——我会基于站点真实在售演出来回答。', {
  meta: '回答仅供参考，具体以演出页面为准'
});
zhaoRenderSuggest();
zhaoUpdateBadge({ configured: false });
