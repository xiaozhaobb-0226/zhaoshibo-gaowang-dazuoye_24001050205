// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoCrypto = require('node:crypto');
const { promisify: zhaoPromisify } = require('node:util');
const zhaoScrypt = zhaoPromisify(zhaoCrypto.scrypt);

class zhaoHttpError extends Error {
  constructor(zhaoStatus, zhaoMessage) { super(zhaoMessage); this.zhaoStatus = zhaoStatus; }
}

function zhaoRequire(zhaoCondition, zhaoMessage, zhaoStatus = 400) { if (!zhaoCondition) throw new zhaoHttpError(zhaoStatus, zhaoMessage); }
function zhaoText(zhaoValue, zhaoName, zhaoMin = 1, zhaoMax = 100) {
  zhaoRequire(typeof zhaoValue === 'string' && zhaoValue.trim().length >= zhaoMin && zhaoValue.trim().length <= zhaoMax, `${zhaoName}长度必须为${zhaoMin}–${zhaoMax}个字符`);
  return zhaoValue.trim();
}
function zhaoPage(zhaoParams, zhaoDefault = 10) {
  const zhaoCurrent = Number(zhaoParams.get('page') ?? 1);
  const zhaoSize = Number(zhaoParams.get('size') ?? zhaoDefault);
  zhaoRequire(Number.isSafeInteger(zhaoCurrent) && zhaoCurrent >= 1 && zhaoCurrent <= 1000000 && Number.isSafeInteger(zhaoSize) && zhaoSize >= 1 && zhaoSize <= 50, 'page应为1–1000000，size应为1–50');
  return { zhaoPage: zhaoCurrent, zhaoSize, zhaoOffset: (zhaoCurrent - 1) * zhaoSize };
}
function zhaoLike(zhaoValue) { return `%${zhaoValue.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll('_', '\\_')}%`; }
function zhaoAllowedKeys(zhaoBody, zhaoKeys) {
  zhaoRequire(zhaoBody && typeof zhaoBody === 'object' && !Array.isArray(zhaoBody), '请求体必须是JSON对象');
  zhaoRequire(Object.keys(zhaoBody).every((zhaoKey) => zhaoKeys.includes(zhaoKey)), '请求包含不允许的字段');
}

async function zhaoPassword(zhaoPlain, zhaoSalt = zhaoCrypto.randomBytes(16).toString('hex')) {
  zhaoRequire(typeof zhaoPlain === 'string' && zhaoPlain.length >= 8 && zhaoPlain.length <= 72 && /[A-Za-z]/.test(zhaoPlain) && /\d/.test(zhaoPlain), '密码须为8–72字符，包含字母和数字');
  const zhaoHash = await zhaoScrypt(zhaoPlain, zhaoSalt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return { zhaoSalt, zhaoHash: zhaoHash.toString('hex') };
}

async function zhaoVerifyPassword(zhaoPlain, zhaoUser) {
  if (typeof zhaoPlain !== 'string' || zhaoPlain.length < 8 || zhaoPlain.length > 72) return false;
  const zhaoHash = await zhaoScrypt(zhaoPlain, zhaoUser.zhao_password_salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return zhaoCrypto.timingSafeEqual(zhaoHash, Buffer.from(zhaoUser.zhao_password_hash, 'hex'));
}

function zhaoAuthenticate(zhaoDb, zhaoRequest, zhaoAdmin = false) {
  const zhaoHeader = zhaoRequest.headers.authorization || '';
  zhaoRequire(/^Bearer [a-f0-9]{64}$/.test(zhaoHeader), '未登录', 401);
  const zhaoTokenHash = zhaoCrypto.createHash('sha256').update(zhaoHeader.slice(7)).digest('hex');
  const zhaoUser = zhaoDb.prepare('SELECT zhao_users.*, zhao_sessions.zhao_token_hash FROM zhao_sessions JOIN zhao_users ON zhao_users.zhao_id = zhao_sessions.zhao_user_id WHERE zhao_token_hash = ? AND zhao_expires_at > ? AND zhao_active = 1').get(zhaoTokenHash, Date.now());
  zhaoRequire(zhaoUser, '登录已失效', 401);
  zhaoRequire(!zhaoAdmin || zhaoUser.zhao_role === 'admin', '需要管理员权限', 403);
  return zhaoUser;
}

async function zhaoReadBody(zhaoRequest) {
  zhaoRequire(/^application\/json(?:;|$)/i.test(zhaoRequest.headers['content-type'] || ''), 'Content-Type必须为application/json', 415);
  zhaoRequire(Number(zhaoRequest.headers['content-length'] || 0) <= 65536, '请求体过大', 413);
  let zhaoSize = 0;
  const zhaoChunks = [];
  for await (const zhaoChunk of zhaoRequest.iterator({ destroyOnReturn: false })) { zhaoSize += zhaoChunk.length; if (zhaoSize > 65536) { zhaoRequest.resume(); throw new zhaoHttpError(413, '请求体过大'); } zhaoChunks.push(zhaoChunk); }
  try { const zhaoBody = JSON.parse(Buffer.concat(zhaoChunks).toString('utf8')); zhaoRequire(zhaoBody && typeof zhaoBody === 'object' && !Array.isArray(zhaoBody), '请求体必须是JSON对象'); return zhaoBody; }
  catch (zhaoError) { if (zhaoError.zhaoStatus) throw zhaoError; throw new zhaoHttpError(400, 'JSON格式错误'); }
}

module.exports = { zhaoHttpError, zhaoRequire, zhaoText, zhaoPage, zhaoLike, zhaoAllowedKeys, zhaoPassword, zhaoVerifyPassword, zhaoAuthenticate, zhaoReadBody };
