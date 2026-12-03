// 文件：src/utils/token.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：JWT 签发与校验，密钥来自环境变量 JWT_SECRET，未配置时使用开发默认密钥

import zhaoJwt from 'jsonwebtoken';

// 开发环境默认密钥，生产环境应通过 .env 覆盖
const ZHAO_DEFAULT_SECRET = 'shibo-damai-dev-secret-2026';
const ZHAO_TOKEN_EXPIRES_IN = '7d';

/**
 * 读取当前 JWT 密钥（每次读取，保证 dotenv 加载后生效）
 */
function zhaoGetSecret() {
  return process.env.JWT_SECRET || ZHAO_DEFAULT_SECRET;
}

/**
 * 签发 token，载荷只放最小身份信息
 * @param {object} zhaoUser 用户记录
 */
export function zhaoSignToken(zhaoUser) {
  return zhaoJwt.sign(
    { id: zhaoUser.id, username: zhaoUser.username, role: zhaoUser.role },
    zhaoGetSecret(),
    { expiresIn: ZHAO_TOKEN_EXPIRES_IN }
  );
}

/**
 * 校验 token，失败会抛出异常
 * @param {string} zhaoToken 前端传入的 token
 */
export function zhaoVerifyToken(zhaoToken) {
  return zhaoJwt.verify(zhaoToken, zhaoGetSecret());
}
