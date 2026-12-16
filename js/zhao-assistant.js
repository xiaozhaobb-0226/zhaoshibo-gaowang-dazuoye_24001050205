// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';

const zhaoAiState = { zhaoConfiguration: null, zhaoHistory: [], zhaoController: null, zhaoBusy: false, zhaoLastQuestion: '', zhaoStatusVersion: 0 };
const zhaoAiInput = zhaoUI.zhaoSelect('#zhao-ai-input');
const zhaoAiLog = zhaoUI.zhaoSelect('#zhao-ai-log');
const zhaoAiWelcome = zhaoAiLog.firstElementChild.cloneNode(true);

function zhaoAiBusy(zhaoBusy) {
  zhaoAiState.zhaoBusy = zhaoBusy;
  zhaoUI.zhaoSelect('#zhao-ai-send').disabled = zhaoBusy;
  zhaoUI.zhaoSelect('#zhao-ai-stop').hidden = !zhaoBusy;
  zhaoUI.zhaoSelect('#zhao-ai-clear').disabled = zhaoBusy;
  zhaoAiLog.setAttribute('aria-busy', String(zhaoBusy));
}

function zhaoAiMessage(zhaoRole, zhaoText) {
  const zhaoArticle = zhaoUI.zhaoNode('article', 'zhao-ai-message zhao-ai-message-' + zhaoRole);
  const zhaoAvatar = zhaoUI.zhaoNode('span', 'zhao-ai-avatar', zhaoRole === 'user' ? '我' : 'Ai'); zhaoAvatar.setAttribute('aria-hidden', 'true');
  const zhaoCopy = zhaoUI.zhaoNode('div'); zhaoCopy.append(zhaoUI.zhaoNode('h3', '', zhaoRole === 'user' ? '我的问题' : '观演小助手'), zhaoUI.zhaoNode('p', '', zhaoText));
  zhaoArticle.append(zhaoAvatar, zhaoCopy); zhaoAiLog.append(zhaoArticle);
  if (zhaoAiLog.children.length > 25) zhaoAiLog.children[1].remove();
  return { zhaoArticle, zhaoCopy };
}

function zhaoAiScroll(zhaoNode) { zhaoNode.scrollIntoView({ block: 'end', behavior: zhaoUI.zhaoScrollBehavior() }); }

async function zhaoAiCheckStatus() {
  const zhaoVersion = ++zhaoAiState.zhaoStatusVersion;
  const zhaoTitle = zhaoUI.zhaoSelect('#zhao-ai-mode-title'), zhaoDescription = zhaoUI.zhaoSelect('#zhao-ai-mode-description');
  zhaoUI.zhaoSelect('#zhao-ai-refresh').disabled = true;
  try {
    await zhaoUI.zhaoReady();
    const zhaoData = await zhaoUI.zhaoRequest('/api/ai/status');
    if (zhaoVersion !== zhaoAiState.zhaoStatusVersion) return;
    zhaoAiState.zhaoConfiguration = zhaoData;
    if (zhaoData.zhaoConfigured && zhaoData.zhaoMode !== 'llm') throw new Error('模型服务状态异常');
    zhaoTitle.textContent = zhaoData.zhaoConfigured ? '服务端已配置 · ' + zhaoData.zhaoModel : '待配置 · 尚不能生成回答';
    zhaoDescription.textContent = zhaoData.zhaoNotice;
    zhaoUI.zhaoSelect('.zhao-ai-mode').classList.toggle('zhao-ai-is-configured', zhaoData.zhaoConfigured);
    zhaoUI.zhaoSelect('#zhao-ai-suggestions').replaceChildren(...(zhaoData.zhaoSuggestions || ['第一次看演出要注意什么？', '如何登录并收藏喜欢的演出？', '本系统如何提交和取消预约？']).map((zhaoQuestion) => zhaoUI.zhaoButton(zhaoQuestion + ' ↗', () => { zhaoAiInput.value = zhaoQuestion; zhaoAiInput.dispatchEvent(new Event('input')); zhaoAiInput.focus(); }, 'zhao-ai-suggestion')));
    if (!zhaoAiState.zhaoBusy) zhaoUI.zhaoSelect('#zhao-ai-status').textContent = zhaoData.zhaoConfigured ? '就绪 · 输入问题后发送' : '未配置模型，发送会收到明确说明';
  } catch {
    if (zhaoVersion !== zhaoAiState.zhaoStatusVersion) return;
    zhaoAiState.zhaoConfiguration = null;
    zhaoUI.zhaoSelect('.zhao-ai-mode').classList.remove('zhao-ai-is-configured');
    zhaoTitle.textContent = '无法检查配置'; zhaoDescription.textContent = '请确认项目后端服务已启动，点击“检查”重试。';
    zhaoUI.zhaoSelect('#zhao-ai-status').textContent = '连接状态未知，请重试';
  } finally { if (zhaoVersion === zhaoAiState.zhaoStatusVersion) zhaoUI.zhaoSelect('#zhao-ai-refresh').disabled = false; }
}

async function zhaoAiAsk(zhaoQuestion) {
  if (zhaoAiState.zhaoBusy) return;
  zhaoAiState.zhaoLastQuestion = zhaoQuestion;
  const zhaoUser = zhaoAiMessage('user', zhaoQuestion);
  const zhaoReply = zhaoAiMessage('assistant', '正在向服务端请求答案…');
  zhaoReply.zhaoArticle.classList.add('zhao-ai-waiting');
  const zhaoController = new AbortController(); zhaoAiState.zhaoController = zhaoController;
  zhaoAiBusy(true); zhaoUI.zhaoSelect('#zhao-ai-status').textContent = '正在思考，可停止请求'; zhaoAiScroll(zhaoUser.zhaoArticle);
  try {
    const zhaoHistory = zhaoAiState.zhaoHistory.slice(-8);
    while (zhaoHistory.length && zhaoQuestion.length + zhaoHistory.reduce((zhaoTotal, zhaoMessage) => zhaoTotal + zhaoMessage.zhaoContent.length, 0) > 9000) zhaoHistory.splice(0, 2);
    const zhaoData = await zhaoUI.zhaoRequest('/api/ai/chat', { method: 'POST', signal: zhaoController.signal, body: JSON.stringify({ zhaoMessage: zhaoQuestion, zhaoHistory }) });
    if (zhaoData.zhaoMode !== 'llm') throw new Error('未收到真实模型模式的响应，请检查服务配置。');
    zhaoReply.zhaoCopy.querySelector('p').textContent = zhaoData.zhaoAnswer;
    const zhaoMeta = zhaoUI.zhaoNode('small', '', '模型返回 · ' + zhaoData.zhaoModel + ' · ' + (zhaoData.zhaoDurationMs / 1000).toFixed(1) + '秒');
    zhaoReply.zhaoCopy.append(zhaoMeta);
    if (zhaoData.zhaoEvents.length) {
      const zhaoRecommendations = zhaoUI.zhaoNode('div', 'zhao-ai-recommendations');
      zhaoRecommendations.append(zhaoUI.zhaoNode('h4', '', '相关演出 · 数据库资料'));
      for (const zhaoEvent of zhaoData.zhaoEvents) {
        const zhaoLink = zhaoUI.zhaoNode('a', 'zhao-ai-event'); zhaoLink.href = 'detail.html?id=' + encodeURIComponent(zhaoEvent.zhaoId);
        const zhaoCopy = zhaoUI.zhaoNode('span', '', zhaoEvent.zhaoTitle); zhaoCopy.append(zhaoUI.zhaoNode('small', '', (zhaoEvent.zhaoCity || '城市待核实') + ' · ' + zhaoUI.zhaoPriceLabel(zhaoEvent)));
        zhaoLink.append(zhaoUI.zhaoImage(zhaoEvent), zhaoCopy, zhaoUI.zhaoNode('b', '', '›')); zhaoRecommendations.append(zhaoLink);
      }
      zhaoReply.zhaoCopy.append(zhaoRecommendations);
    }
    const zhaoDetails = zhaoUI.zhaoNode('details', 'zhao-ai-request-details');
    zhaoDetails.append(zhaoUI.zhaoNode('summary', '', '查看本次调用说明'), zhaoUI.zhaoNode('p', '', zhaoData.zhaoNotice), zhaoUI.zhaoNode('p', '', '请求编号：' + zhaoData.zhaoRequestId), zhaoUI.zhaoNode('p', '', '输入/输出Token：' + (zhaoData.zhaoUsage.zhaoInputTokens ?? '未提供') + ' / ' + (zhaoData.zhaoUsage.zhaoOutputTokens ?? '未提供')));
    if (zhaoData.zhaoResponseFormat) zhaoDetails.append(zhaoUI.zhaoNode('p', '', zhaoData.zhaoResponseFormat === 'json' ? '返回格式：结构化JSON' : '返回格式：模型原文（不生成推荐卡片）'));
    zhaoReply.zhaoCopy.append(zhaoDetails);
    zhaoAiState.zhaoHistory.push({ zhaoRole: 'user', zhaoContent: zhaoQuestion }, { zhaoRole: 'assistant', zhaoContent: zhaoData.zhaoAnswer.slice(0, 2000) });
    zhaoAiState.zhaoHistory = zhaoAiState.zhaoHistory.slice(-8);
    zhaoUI.zhaoSelect('#zhao-ai-status').textContent = '本次模型请求完成';
    zhaoAiInput.value = ''; zhaoAiInput.dispatchEvent(new Event('input'));
  } catch (zhaoError) {
    const zhaoStopped = zhaoError.name === 'AbortError';
    zhaoReply.zhaoArticle.classList.add('zhao-ai-message-error');
    zhaoReply.zhaoCopy.querySelector('p').textContent = zhaoStopped ? '已停止等待，本次不保存到对话上下文；服务商可能已产生用量，停止不保证免计费。' : zhaoError.message || '连接异常，本次未获得答案，请稍后重试。';
    zhaoReply.zhaoCopy.append(zhaoUI.zhaoNode('small', '', '系统状态说明 · 非AI生成'));
    if (!zhaoStopped && zhaoError.zhaoStatus !== 503) zhaoReply.zhaoCopy.append(zhaoUI.zhaoButton('重试这次问题', () => { if (zhaoUI.zhaoSelect('#zhao-ai-consent').checked) zhaoAiAsk(zhaoQuestion); else zhaoUI.zhaoToast('请先确认发送同意项'); }));
    if (zhaoError.zhaoStatus === 503) zhaoReply.zhaoCopy.append(zhaoUI.zhaoButton('重新检查配置', zhaoAiCheckStatus));
    zhaoUI.zhaoSelect('#zhao-ai-status').textContent = zhaoStopped ? '已停止' : '本次未获得模型答案';
  } finally { zhaoReply.zhaoArticle.classList.remove('zhao-ai-waiting'); zhaoAiBusy(false); zhaoAiState.zhaoController = null; zhaoAiScroll(zhaoReply.zhaoArticle); }
}

zhaoUI.zhaoSelect('#zhao-ai-form').addEventListener('submit', (zhaoEvent) => {
  zhaoEvent.preventDefault(); if (zhaoAiState.zhaoBusy) return;
  const zhaoQuestion = zhaoAiInput.value.trim();
  if (!zhaoQuestion) { zhaoAiInput.setCustomValidity('请输入一个具体问题，不要只输入空格'); zhaoAiInput.reportValidity(); return; }
  if (/\b(?:sk-[A-Za-z0-9_-]{16,}|Bearer\s+[A-Za-z0-9._-]{20,})\b/.test(zhaoQuestion)) { zhaoUI.zhaoToast('请勿发送疑似密钥或令牌，请删除后再提问'); return; }
  zhaoAiAsk(zhaoQuestion);
});
zhaoAiInput.addEventListener('input', () => { zhaoAiInput.setCustomValidity(''); zhaoUI.zhaoSelect('#zhao-ai-count').textContent = zhaoAiInput.value.length + ' / 1000'; });
zhaoAiInput.addEventListener('keydown', (zhaoEvent) => { if ((zhaoEvent.ctrlKey || zhaoEvent.metaKey) && zhaoEvent.key === 'Enter') { zhaoEvent.preventDefault(); zhaoUI.zhaoSelect('#zhao-ai-form').requestSubmit(); } });
zhaoUI.zhaoSelect('#zhao-ai-stop').addEventListener('click', () => zhaoAiState.zhaoController?.abort());
zhaoUI.zhaoSelect('#zhao-ai-refresh').addEventListener('click', zhaoAiCheckStatus);
zhaoUI.zhaoSelect('#zhao-ai-clear').addEventListener('click', () => {
  const zhaoBody = zhaoUI.zhaoNode('div'); zhaoBody.append(zhaoUI.zhaoNode('p', '', '开始新会话将清空当前页面对话；不会删除账号收藏或其他项目资料。'), zhaoUI.zhaoButton('确认新会话', () => {
    zhaoAiState.zhaoHistory = []; zhaoAiState.zhaoLastQuestion = ''; zhaoAiLog.replaceChildren(zhaoAiWelcome.cloneNode(true)); zhaoAiInput.value = ''; zhaoAiInput.dispatchEvent(new Event('input')); zhaoUI.zhaoSelect('#zhao-common-dialog').close(); zhaoUI.zhaoSelect('#zhao-ai-status').textContent = '已清空本页会话';
  }, 'zhao-primary-button')); zhaoUI.zhaoDialog('开始新会话', zhaoBody);
});
window.addEventListener('pagehide', () => zhaoAiState.zhaoController?.abort());
zhaoAiCheckStatus();
