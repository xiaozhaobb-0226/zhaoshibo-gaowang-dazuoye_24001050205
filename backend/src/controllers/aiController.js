// 文件：src/controllers/aiController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-07
// 功能：AI 智能客服接口：校验消息、注入站点真实在售演出作为上下文、调用大模型（或演示模式）、限流防刷

import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import { zhaoIsNonEmptyString } from '../utils/validate.js';
import { zhaoLlmChat, zhaoIsLlmConfigured } from '../services/llmService.js';

/** 查询站点当前正在热卖的演出（作为大模型回答上下文，保证与项目内容相关） */
function zhaoGetUpcomingShows() {
  return zhaoDb
    .prepare(
      `SELECT s.id, s.title, c.name AS categoryName, s.city, s.venue,
              s.show_time AS showTime, s.price_min AS priceMin
       FROM shibo_shows s
       JOIN shibo_categories c ON c.id = s.category_id
       WHERE s.status = 1
       ORDER BY s.show_time ASC, s.id ASC
       LIMIT 8`
    )
    .all();
}

/** 把演出列表格式化为上下文文本 */
function zhaoShowsToContext(zhaoShows) {
  if (!zhaoShows || !zhaoShows.length) return '暂无正在热卖的演出。';
  return zhaoShows
    .map(
      (s, i) =>
        `${i + 1}. 《${s.title}》（${s.categoryName}），城市：${s.city}，场馆：${s.venue || '待定'}，时间：${s.showTime}，票价：¥${s.priceMin} 起。`
    )
    .join('\n');
}

/** 系统提示词：明确角色、上下文与回答边界 */
function zhaoBuildSystemPrompt(zhaoShows) {
  return `你是「大麦网移动端」的智能客服小助手，用简洁友好的中文回答用户的购票咨询。

以下是当前站点正在热卖的真实演出信息（仅供参考，禁止编造不存在的演出、价格或库存）：
${zhaoShowsToContext(zhaoShows)}

回答规则：
1. 只回答演出购票、订单、退改政策、收藏、选座等相关问题；无关问题请礼貌引导回购票咨询。
2. 不确定的信息明确说明「以演出页面为准」，不要编造。
3. 回答尽量简短，必要时用分点。`;
}

/** 清洗并裁剪历史对话，只保留最近 10 轮的 user/assistant 消息 */
function zhaoSanitizeHistory(zhaoRaw) {
  if (!Array.isArray(zhaoRaw)) return [];
  return zhaoRaw
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        zhaoIsNonEmptyString(m.content)
    )
    .slice(-10)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 800) }));
}

/* ============ 简单内存限流：每 IP 每分钟最多 30 次 ============ */
const ZHAO_RATE_LIMIT = new Map();
const ZHAO_RATE_WINDOW = 60_000;
const ZHAO_RATE_MAX = 30;

function zhaoCheckRateLimit(zhaoIp) {
  const zhaoNow = Date.now();
  const zhaoRecord = ZHAO_RATE_LIMIT.get(zhaoIp) || { count: 0, resetAt: zhaoNow + ZHAO_RATE_WINDOW };
  if (zhaoNow > zhaoRecord.resetAt) {
    zhaoRecord.count = 0;
    zhaoRecord.resetAt = zhaoNow + ZHAO_RATE_WINDOW;
  }
  zhaoRecord.count += 1;
  ZHAO_RATE_LIMIT.set(zhaoIp, zhaoRecord);
  if (zhaoRecord.count > ZHAO_RATE_MAX) {
    return Math.ceil((zhaoRecord.resetAt - zhaoNow) / 1000);
  }
  return 0;
}

/**
 * POST /api/ai/chat
 * body: { message: string, history?: Array<{role, content}> }
 */
export async function zhaoChatPost(zhaoReq, zhaoRes) {
  try {
    const zhaoIp = zhaoReq.ip || zhaoReq.socket?.remoteAddress || 'unknown';
    const zhaoRetryAfter = zhaoCheckRateLimit(zhaoIp);
    if (zhaoRetryAfter > 0) {
      return zhaoFail(zhaoRes, 429, `提问过于频繁，请 ${zhaoRetryAfter} 秒后再试`);
    }

    const zhaoMessage = zhaoIsNonEmptyString(zhaoReq.body?.message)
      ? String(zhaoReq.body.message).trim().slice(0, 500)
      : '';
    if (!zhaoMessage) {
      return zhaoFail(zhaoRes, 400, '请输入你的问题');
    }

    const zhaoShows = zhaoGetUpcomingShows();
    const zhaoHistory = zhaoSanitizeHistory(zhaoReq.body?.history);

    const zhaoMessages = [
      { role: 'system', content: zhaoBuildSystemPrompt(zhaoShows) },
      ...zhaoHistory,
      { role: 'user', content: zhaoMessage }
    ];

    const zhaoResult = await zhaoLlmChat(zhaoMessages, zhaoShows);

    return zhaoSend(zhaoRes, {
      reply: zhaoResult.reply,
      provider: zhaoResult.provider,
      model: zhaoResult.model,
      configured: zhaoIsLlmConfigured(),
      usage: zhaoResult.usage,
      shows: zhaoShows.slice(0, 3)
    }, 'AI 回复成功');
  } catch (zhaoError) {
    return zhaoFail(zhaoRes, 502, zhaoError.message || 'AI 服务暂时不可用，请稍后重试');
  }
}
