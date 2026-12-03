// 文件：src/middleware/admin.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：管理员权限中间件，要求已登录且 role=admin，未登录 401，非管理员 403

import { zhaoFail } from '../utils/response.js';

/**
 * 必须在 zhaoAuth 之后使用
 */
export function zhaoAdmin(zhaoReq, zhaoRes, zhaoNext) {
  if (!zhaoReq.zhaoUser) {
    return zhaoFail(zhaoRes, 401, '请先登录');
  }
  if (zhaoReq.zhaoUser.role !== 'admin') {
    return zhaoFail(zhaoRes, 403, '无权限访问，仅管理员可操作');
  }
  return zhaoNext();
}
