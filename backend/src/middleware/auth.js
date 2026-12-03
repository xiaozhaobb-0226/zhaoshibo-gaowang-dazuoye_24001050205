// 文件：src/middleware/auth.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：登录鉴权中间件，校验 Authorization: Bearer <token>，并将当前用户挂到 req.zhaoUser

import { zhaoVerifyToken } from '../utils/token.js';
import { zhaoFail } from '../utils/response.js';
import { zhaoDb } from '../db/db.js';

/**
 * 登录校验：用户身份只从 JWT 解析，绝不信任前端传入的 userId
 */
export function zhaoAuth(zhaoReq, zhaoRes, zhaoNext) {
  const zhaoHeader = zhaoReq.headers.authorization || '';
  const [zhaoScheme, zhaoToken] = zhaoHeader.split(' ');

  if (zhaoScheme !== 'Bearer' || !zhaoToken) {
    return zhaoFail(zhaoRes, 401, '请先登录');
  }

  try {
    const zhaoPayload = zhaoVerifyToken(zhaoToken);
    const zhaoUser = zhaoDb
      .prepare(
        'SELECT id, username, nickname, phone, avatar, role, status, created_at AS createdAt FROM shibo_users WHERE id = ?'
      )
      .get(zhaoPayload.id);

    if (!zhaoUser) {
      return zhaoFail(zhaoRes, 401, '登录状态已失效，请重新登录');
    }
    if (zhaoUser.status !== 1) {
      return zhaoFail(zhaoRes, 403, '账号已被禁用');
    }

    zhaoReq.zhaoUser = zhaoUser;
    return zhaoNext();
  } catch {
    return zhaoFail(zhaoRes, 401, '登录状态已失效，请重新登录');
  }
}
