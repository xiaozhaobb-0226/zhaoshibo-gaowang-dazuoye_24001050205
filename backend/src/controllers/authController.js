// 文件：src/controllers/authController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：认证控制器，包含图形验证码、注册、登录、当前用户信息与退出登录

import zhaoCrypto from 'node:crypto';
import zhaoBcrypt from 'bcryptjs';
import zhaoSvgCaptcha from 'svg-captcha';
import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import { zhaoSignToken } from '../utils/token.js';
import { zhaoIsNonEmptyString, zhaoIsPhone } from '../utils/validate.js';

// 验证码内存存储：captchaId -> { code, expireAt }，5 分钟过期
const zhaoCaptchaStore = new Map();
const ZHAO_CAPTCHA_TTL = 5 * 60 * 1000;

/**
 * 清理已过期的验证码，避免内存持续增长
 */
function zhaoCleanExpiredCaptcha() {
  const zhaoNow = Date.now();
  for (const [zhaoKey, zhaoValue] of zhaoCaptchaStore) {
    if (zhaoValue.expireAt <= zhaoNow) {
      zhaoCaptchaStore.delete(zhaoKey);
    }
  }
}

/**
 * 校验验证码；ZHAO_TEST_CAPTCHA=1 时固定接受 1234（仅供自动化测试）
 */
function zhaoCheckCaptcha(zhaoCaptchaId, zhaoCaptchaCode) {
  if (!zhaoIsNonEmptyString(zhaoCaptchaId) || !zhaoIsNonEmptyString(zhaoCaptchaCode)) {
    return false;
  }

  if (process.env.ZHAO_TEST_CAPTCHA === '1' && String(zhaoCaptchaCode).trim() === '1234') {
    return true;
  }

  const zhaoItem = zhaoCaptchaStore.get(zhaoCaptchaId);
  if (!zhaoItem) {
    return false;
  }
  if (zhaoItem.expireAt < Date.now()) {
    zhaoCaptchaStore.delete(zhaoCaptchaId);
    return false;
  }

  const zhaoOk = zhaoItem.code === String(zhaoCaptchaCode).trim().toLowerCase();
  // 验证码一次性使用，无论成功失败都移除
  zhaoCaptchaStore.delete(zhaoCaptchaId);
  return zhaoOk;
}

/**
 * 查询对外可见的用户字段（不含密码哈希）
 */
function zhaoFindPublicUser(zhaoUserId) {
  return zhaoDb
    .prepare(
      'SELECT id, username, nickname, phone, avatar, role, status, created_at AS createdAt FROM shibo_users WHERE id = ?'
    )
    .get(zhaoUserId);
}

/**
 * GET /api/auth/captcha 获取图形验证码
 */
export function zhaoGetCaptcha(zhaoReq, zhaoRes) {
  zhaoCleanExpiredCaptcha();

  const zhaoCaptcha = zhaoSvgCaptcha.create({
    size: 4,
    noise: 2,
    color: true,
    background: '#f5f6f8',
    width: 120,
    height: 40,
    fontSize: 44,
    ignoreChars: '0o1ilI'
  });

  const zhaoCaptchaId = zhaoCrypto.randomUUID();
  zhaoCaptchaStore.set(zhaoCaptchaId, {
    code: zhaoCaptcha.text.toLowerCase(),
    expireAt: Date.now() + ZHAO_CAPTCHA_TTL
  });

  return zhaoSend(zhaoRes, { captchaId: zhaoCaptchaId, svg: zhaoCaptcha.data }, '验证码获取成功');
}

/**
 * POST /api/auth/register 注册
 */
export function zhaoRegister(zhaoReq, zhaoRes) {
  const {
    username: zhaoUsernameInput,
    phone: zhaoPhoneInput,
    password: zhaoPasswordInput,
    nickname: zhaoNicknameInput
  } = zhaoReq.body || {};

  if (
    !zhaoIsNonEmptyString(zhaoUsernameInput) ||
    zhaoUsernameInput.trim().length < 3 ||
    zhaoUsernameInput.trim().length > 20
  ) {
    return zhaoFail(zhaoRes, 400, '用户名需为 3-20 个字符');
  }
  if (!zhaoIsPhone(zhaoPhoneInput)) {
    return zhaoFail(zhaoRes, 400, '请输入正确的手机号');
  }
  if (typeof zhaoPasswordInput !== 'string' || zhaoPasswordInput.length < 6) {
    return zhaoFail(zhaoRes, 400, '密码至少 6 位');
  }
  if (!zhaoIsNonEmptyString(zhaoNicknameInput) || zhaoNicknameInput.trim().length > 20) {
    return zhaoFail(zhaoRes, 400, '昵称不能为空且不超过 20 个字符');
  }

  const zhaoUsername = zhaoUsernameInput.trim();
  const zhaoPhone = zhaoPhoneInput.trim();
  const zhaoNickname = zhaoNicknameInput.trim();

  const zhaoExistUser = zhaoDb
    .prepare('SELECT id FROM shibo_users WHERE username = ? OR phone = ?')
    .get(zhaoUsername, zhaoPhone);
  if (zhaoExistUser) {
    return zhaoFail(zhaoRes, 400, '用户名或手机号已被注册');
  }

  try {
    const zhaoHash = zhaoBcrypt.hashSync(zhaoPasswordInput, 10);
    const zhaoResult = zhaoDb
      .prepare('INSERT INTO shibo_users (username, password_hash, nickname, phone) VALUES (?, ?, ?, ?)')
      .run(zhaoUsername, zhaoHash, zhaoNickname, zhaoPhone);

    const zhaoUser = zhaoFindPublicUser(Number(zhaoResult.lastInsertRowid));
    return zhaoSend(zhaoRes, { token: zhaoSignToken(zhaoUser), user: zhaoUser }, '注册成功');
  } catch {
    return zhaoFail(zhaoRes, 400, '注册失败，用户名或手机号可能已存在');
  }
}

/**
 * POST /api/auth/login 登录，account 支持用户名或手机号
 */
export function zhaoLogin(zhaoReq, zhaoRes) {
  const {
    account: zhaoAccountInput,
    password: zhaoPasswordInput,
    captchaId: zhaoCaptchaIdInput,
    captchaCode: zhaoCaptchaCodeInput
  } = zhaoReq.body || {};

  if (!zhaoCheckCaptcha(zhaoCaptchaIdInput, zhaoCaptchaCodeInput)) {
    return zhaoFail(zhaoRes, 400, '验证码错误或已过期');
  }
  if (
    !zhaoIsNonEmptyString(zhaoAccountInput) ||
    typeof zhaoPasswordInput !== 'string' ||
    zhaoPasswordInput.length === 0
  ) {
    return zhaoFail(zhaoRes, 400, '请输入账号和密码');
  }

  const zhaoAccount = zhaoAccountInput.trim();
  const zhaoUserRow = zhaoDb
    .prepare('SELECT * FROM shibo_users WHERE username = ? OR phone = ?')
    .get(zhaoAccount, zhaoAccount);

  if (!zhaoUserRow || !zhaoBcrypt.compareSync(zhaoPasswordInput, zhaoUserRow.password_hash)) {
    return zhaoFail(zhaoRes, 401, '账号或密码错误');
  }
  if (zhaoUserRow.status !== 1) {
    return zhaoFail(zhaoRes, 403, '账号已被禁用，请联系管理员');
  }

  const zhaoUser = zhaoFindPublicUser(zhaoUserRow.id);
  return zhaoSend(zhaoRes, { token: zhaoSignToken(zhaoUser), user: zhaoUser }, '登录成功');
}

/**
 * GET /api/auth/me 当前登录用户
 */
export function zhaoGetMe(zhaoReq, zhaoRes) {
  return zhaoSend(zhaoRes, zhaoReq.zhaoUser, '获取当前用户成功');
}

/**
 * POST /api/auth/logout 退出登录（JWT 无状态，前端清除 token 即可）
 */
export function zhaoLogout(zhaoReq, zhaoRes) {
  return zhaoSend(zhaoRes, null, '退出登录成功');
}
