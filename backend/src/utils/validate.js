// 文件：src/utils/validate.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：通用参数校验辅助函数，包括分页解析、字符串/手机号校验与金额四舍五入

/**
 * 安全转整数
 * @param {*} zhaoValue 原始值
 * @param {number} zhaoDefault 默认值
 */
export function zhaoToInt(zhaoValue, zhaoDefault = 0) {
  const zhaoNumber = Number.parseInt(zhaoValue, 10);
  return Number.isNaN(zhaoNumber) ? zhaoDefault : zhaoNumber;
}

/**
 * 解析分页参数，page 从 1 开始，size 限制在 1-100
 * @param {object} zhaoQuery Express 的 req.query
 * @param {number} zhaoDefaultSize 默认每页条数
 */
export function zhaoGetPagination(zhaoQuery = {}, zhaoDefaultSize = 8) {
  let zhaoPage = zhaoToInt(zhaoQuery.page, 1);
  let zhaoSize = zhaoToInt(zhaoQuery.size, zhaoDefaultSize);
  if (zhaoPage < 1) zhaoPage = 1;
  if (zhaoSize < 1) zhaoSize = zhaoDefaultSize;
  if (zhaoSize > 100) zhaoSize = 100;
  return { zhaoPage, zhaoSize, zhaoOffset: (zhaoPage - 1) * zhaoSize };
}

/**
 * 判断是否非空字符串
 */
export function zhaoIsNonEmptyString(zhaoValue) {
  return typeof zhaoValue === 'string' && zhaoValue.trim().length > 0;
}

/**
 * 判断是否合法中国大陆手机号
 */
export function zhaoIsPhone(zhaoValue) {
  return typeof zhaoValue === 'string' && /^1[3-9]\d{9}$/.test(zhaoValue.trim());
}

/**
 * 金额保留两位小数
 */
export function zhaoRound2(zhaoValue) {
  return Math.round(Number(zhaoValue) * 100) / 100;
}

/**
 * 判断是否有效整数（允许字符串数字）
 */
export function zhaoIsInt(zhaoValue) {
  const zhaoNumber = Number(zhaoValue);
  return Number.isInteger(zhaoNumber);
}
