// 文件：src/utils/response.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：统一响应格式工具，成功 code=0，失败 code 与 HTTP 状态码保持一致

/**
 * 返回成功响应
 * @param {object} zhaoRes Express 响应对象
 * @param {*} zhaoData 业务数据
 * @param {string} zhaoMessage 提示信息
 */
export function zhaoSend(zhaoRes, zhaoData = null, zhaoMessage = '操作成功') {
  return zhaoRes.status(200).json({ code: 0, message: zhaoMessage, data: zhaoData });
}

/**
 * 返回失败响应，HTTP 状态码与 code 一致
 * @param {object} zhaoRes Express 响应对象
 * @param {number} zhaoHttpStatus HTTP 状态码（400/401/403/404/500）
 * @param {string} zhaoMessage 错误提示
 * @param {*} zhaoData 附加数据
 */
export function zhaoFail(zhaoRes, zhaoHttpStatus, zhaoMessage, zhaoData = null) {
  return zhaoRes.status(zhaoHttpStatus).json({ code: zhaoHttpStatus, message: zhaoMessage, data: zhaoData });
}
