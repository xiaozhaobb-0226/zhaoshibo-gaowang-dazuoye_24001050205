// 文件：src/services/llmService.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-07
// 功能：大模型调用统一封装（OpenAI 兼容接口），密钥仅在后端读取；未配置密钥时降级为本地规则演示模式，
//       保证页面在无 key 时仍可正常对话与截图，配置后自动切换为真实大模型。

/** 大模型配置（全部来自环境变量，不出后端） */
const ZHAO_LLM_CONFIG = {
  key: process.env.LLM_API_KEY || '',
  // 硅基流动（SiliconFlow）免费额度默认值；也可改为阿里云百炼 / 火山引擎 Ark 的兼容地址
  baseUrl: (process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, ''),
  model: process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct',
  timeout: Number(process.env.LLM_TIMEOUT) || 20000
};

/** 是否已配置真实大模型密钥 */
export function zhaoIsLlmConfigured() {
  return Boolean(ZHAO_LLM_CONFIG.key && ZHAO_LLM_CONFIG.key.trim());
}

/** 去掉大模型可能返回的 Markdown 代码围栏，保证纯文本展示 */
function zhaoStripFence(zhaoText) {
  return String(zhaoText || '')
    .trim()
    .replace(/^```(?:markdown|md)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

/** 休眠（重试退避用） */
function zhaoSleep(zhaoMs) {
  return new Promise((zhaoResolve) => setTimeout(zhaoResolve, zhaoMs));
}

/**
 * 调用真实大模型（OpenAI 兼容 chat/completions）
 * @param {Array} zhaoMessages [{role, content}]
 * @returns {Promise<{reply:string, model:string, usage:object}>}
 */
async function zhaoChatReal(zhaoMessages) {
  const { key, baseUrl, model, timeout } = ZHAO_LLM_CONFIG;
  const zhaoUrl = `${baseUrl}/chat/completions`;
  let zhaoLastError = null;

  for (let zhaoAttempt = 0; zhaoAttempt < 3; zhaoAttempt += 1) {
    const zhaoController = new AbortController();
    const zhaoTimer = setTimeout(() => zhaoController.abort(), timeout);
    try {
      const zhaoRes = await fetch(zhaoUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({
          model,
          messages: zhaoMessages,
          temperature: 0.6,
          max_tokens: 800
        }),
        signal: zhaoController.signal
      });
      clearTimeout(zhaoTimer);

      if (zhaoRes.status === 429 || zhaoRes.status >= 500) {
        zhaoLastError = new Error(`大模型服务暂不可用（HTTP ${zhaoRes.status}）`);
        await zhaoSleep(600 * (zhaoAttempt + 1));
        continue;
      }
      if (!zhaoRes.ok) {
        throw new Error(`大模型调用失败（HTTP ${zhaoRes.status}）`);
      }
      const zhaoData = await zhaoRes.json();
      const zhaoReply = zhaoStripFence(zhaoData?.choices?.[0]?.message?.content || '');
      if (!zhaoReply) throw new Error('大模型返回内容为空');
      return {
        reply: zhaoReply,
        model: zhaoData.model || model,
        usage: zhaoData.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
      };
    } catch (zhaoError) {
      clearTimeout(zhaoTimer);
      zhaoLastError = zhaoError;
      if (zhaoError.name === 'AbortError') {
        zhaoLastError = new Error('大模型响应超时，请稍后重试');
      }
      // 仅对网络类错误重试；鉴权类（401）直接抛出不再重试
      if (/HTTP 401|HTTP 403/i.test(zhaoLastError.message)) break;
      await zhaoSleep(500 * (zhaoAttempt + 1));
    }
  }
  throw zhaoLastError || new Error('大模型调用失败');
}

/* ============ 演示模式：本地规则知识库（未配置 key 时使用） ============ */

const ZHAO_DEMO_KB = [
  {
    keywords: ['买票', '购票', '怎么买', '如何买', '下单', '购买流程'],
    answer:
      '购票流程很简单：登录后进入演出详情页，选择场次、票档与购买数量，点击「立即购票」核对订单信息并提交即可。演示环境不会产生真实支付，提交后会生成一笔待支付订单，可在「我的 - 我的订单」中查看。'
  },
  {
    keywords: ['退', '退款', '退换', '改签', '换票'],
    answer:
      '演出票具有时效性，一经售出通常不支持退换。如遇演出取消或变更，我们会按官方公告统一处理退款，具体可联系客服热线 400-610-3721（每日 9:00-22:00）。'
  },
  {
    keywords: ['支付', '付款', '怎么付', '支付方式'],
    answer:
      '演示项目不接入真实支付，提交订单后即生成待支付订单，仅用于课程功能展示。正式环境会支持微信、支付宝等主流支付方式。'
  },
  {
    keywords: ['订单', '我的订单', '查订单', '订单状态'],
    answer:
      '点击底部导航「我的」进入个人中心，在「我的订单」中可查看全部订单及其状态（待支付 / 已支付 / 已取消 / 已退款）。'
  },
  {
    keywords: ['收藏', '想看', '喜欢'],
    answer:
      '登录后在演出详情页点击「收藏」按钮即可加入想看列表，收藏的演出可在「我的 - 我的收藏」中随时查看。'
  },
  {
    keywords: ['登录', '注册', '账号', '密码'],
    answer:
      '点击底部「我的」选择登录，支持手机号或用户名注册登录。密码采用加密存储，图形验证码用于防刷。如忘记密码，演示环境可重新注册体验，或联系客服协助处理。'
  },
  {
    keywords: ['发票', '开票'],
    answer: '正式购票后可在订单详情中申请开具电子发票，发票将在演出结束后 15 个工作日内发送至预留邮箱。'
  },
  {
    keywords: ['座位', '选座', '连座'],
    answer: '部分演出支持在线选座，系统会优先为你分配连座；不支持选座的演出由系统按购票顺序分配最佳可用座位。'
  },
  {
    keywords: ['儿童', '小孩', '身高', '免票'],
    answer: '1.2 米以下儿童通常免票（需成人陪同，部分演出除外），1.2 米及以上需凭票入场，具体以演出页面说明为准。'
  }
];

/** 取最后一条用户消息 */
function zhaoLastUserMessage(zhaoMessages) {
  for (let i = zhaoMessages.length - 1; i >= 0; i -= 1) {
    if (zhaoMessages[i] && zhaoMessages[i].role === 'user') return String(zhaoMessages[i].content || '');
  }
  return '';
}

/** 把演出上下文格式化成可读文本 */
function zhaoFormatShows(zhaoShows) {
  if (!zhaoShows || !zhaoShows.length) return '暂无正在热卖的演出信息。';
  return zhaoShows
    .map(
      (s, i) =>
        `${i + 1}. 《${s.title}》（${s.categoryName || '演出'}）· ${s.city} ${s.venue || ''} · ${s.showTime} · ¥${s.priceMin} 起`
    )
    .join('\n');
}

/** 演示模式：关键词匹配 + 上下文演出信息，保证与站点内容相关 */
function zhaoChatDemo(zhaoMessages, zhaoShows) {
  const zhaoQuestion = zhaoLastUserMessage(zhaoMessages);
  const zhaoLower = zhaoQuestion.toLowerCase();

  // 询问演出/演唱会/有什么 → 结合真实数据回答
  if (/(演唱会|音乐节|演出|最近|有什么|推荐|livehouse|话剧|脱口秀|展览|相声)/.test(zhaoQuestion)) {
    const zhaoList = zhaoFormatShows(zhaoShows);
    return {
      reply: `为你整理了当前正在热卖的演出：\n${zhaoList}\n你可以在首页「分类」中按类别筛选，或点击演出进入详情页选座购票。想看哪个城市或类型的演出，告诉我我再帮你缩小范围～`,
      model: '本地规则引擎（未配置大模型）',
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
    };
  }

  for (const zhaoItem of ZHAO_DEMO_KB) {
    if (zhaoItem.keywords.some((k) => zhaoLower.includes(k))) {
      return { reply: zhaoItem.answer, model: '本地规则引擎（未配置大模型）', usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 } };
    }
  }

  return {
    reply:
      '我是大麦网的智能客服小助手，可以帮你解答购票流程、订单查询、退改政策、收藏演出等问题。你也可以问我「最近有什么演唱会」，我会基于站点真实在售演出来回答。如果问题比较复杂，建议拨打客服热线 400-610-3721。',
    model: '本地规则引擎（未配置大模型）',
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
  };
}

/**
 * 统一对话入口：已配置 key 走真实大模型，否则走演示模式
 * @param {Array} zhaoMessages [{role, content}]，需已包含 system 与历史
 * @param {Array} [zhaoShows] 上下文演出数据（演示模式用于生成相关回答）
 */
export async function zhaoLlmChat(zhaoMessages, zhaoShows = []) {
  if (zhaoIsLlmConfigured()) {
    const zhaoResult = await zhaoChatReal(zhaoMessages);
    return { ...zhaoResult, provider: 'llm' };
  }
  return { ...zhaoChatDemo(zhaoMessages, zhaoShows), provider: 'demo' };
}
