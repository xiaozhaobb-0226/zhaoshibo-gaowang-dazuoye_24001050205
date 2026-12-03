// 文件：src/middleware/error.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：统一 404 处理与全局错误处理，保证响应格式与 HTTP 状态码一致

import { zhaoFail } from '../utils/response.js';

/**
 * 未匹配到路由时返回 404
 */
export function zhaoNotFound(zhaoReq, zhaoRes) {
  return zhaoFail(zhaoRes, 404, `接口不存在：${zhaoReq.method} ${zhaoReq.originalUrl}`);
}

/**
 * 全局错误处理：body 解析错误等使用错误自带状态码，其余统一 500
 */
export function zhaoErrorHandler(zhaoErr, zhaoReq, zhaoRes, zhaoNext) {
  if (zhaoRes.headersSent) {
    return zhaoNext(zhaoErr);
  }

  const zhaoStatus = zhaoErr && zhaoErr.status >= 400 && zhaoErr.status < 600 ? zhaoErr.status : 500;

  // 服务端错误打印完整堆栈，便于排查
  if (zhaoStatus >= 500) {
    console.error('[zhaoError]', zhaoErr);
  }

  const zhaoMessage = zhaoStatus >= 500 ? '服务器内部错误' : zhaoErr.message || '请求参数错误';
  return zhaoFail(zhaoRes, zhaoStatus, zhaoMessage);
}
