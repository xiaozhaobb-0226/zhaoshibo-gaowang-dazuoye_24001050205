// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoCrypto = require('node:crypto');
const { zhaoConfig, zhaoEvent, zhaoVenue, zhaoPublicUser } = require('./zhao-database');
const { zhaoRequire, zhaoText, zhaoAllowedKeys, zhaoPassword, zhaoVerifyPassword, zhaoAuthenticate, zhaoReadBody } = require('./zhao-security');
const { zhaoAccountFields, zhaoId } = require('./zhao-validation');
const { zhaoListEvents, zhaoListVenues, zhaoVenueOptions, zhaoHome, zhaoLive } = require('./zhao-repository');
const { zhaoHandleAdmin, zhaoCategory } = require('./zhao-admin-api');
const { zhaoCreateAi } = require('./zhao-ai');

function zhaoSend(zhaoRequest, zhaoResponse, zhaoStatus, zhaoData = null, zhaoMessage = 'ok') {
  zhaoResponse.writeHead(zhaoStatus, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(zhaoStatus === 405 ? { Allow: 'GET, HEAD, POST, PUT, DELETE' } : {}) });
  zhaoResponse.end(zhaoRequest.method === 'HEAD' ? undefined : JSON.stringify({ code: zhaoStatus < 400 ? 0 : zhaoStatus, message: zhaoMessage, data: zhaoData }));
}

function zhaoCreateApi(zhaoDb, zhaoOptions = {}) {
  const zhaoAi = zhaoCreateAi(zhaoDb, zhaoOptions.zhaoAiOptions);
  const zhaoAttempts = new Map();
  function zhaoRateLimit(zhaoRequest) {
    const zhaoKey = zhaoRequest.socket.remoteAddress || 'local';
    const zhaoNow = Date.now();
    for (const [zhaoOldKey, zhaoOldValue] of zhaoAttempts) if (zhaoOldValue.zhaoExpires < zhaoNow) zhaoAttempts.delete(zhaoOldKey);
    const zhaoEntry = zhaoAttempts.get(zhaoKey) || { zhaoCount: 0, zhaoExpires: zhaoNow + 15 * 60 * 1000 };
    zhaoRequire(zhaoAttempts.size < 5000 || zhaoAttempts.has(zhaoKey), '认证请求繁忙，请稍后重试', 429);
    zhaoEntry.zhaoCount += 1;
    zhaoAttempts.set(zhaoKey, zhaoEntry);
    zhaoRequire(zhaoEntry.zhaoCount <= 40, '认证请求过于频繁，请15分钟后重试', 429);
  }
  return async function zhaoHandleApi(zhaoRequest, zhaoResponse, zhaoUrl) {
    const zhaoPathname = decodeURIComponent(zhaoUrl.pathname);
    if (!zhaoPathname.startsWith('/api/')) return false;
    if (await zhaoAi(zhaoRequest, zhaoResponse, zhaoUrl, zhaoSend)) return true;
    if (await zhaoHandleAdmin(zhaoDb, zhaoRequest, zhaoResponse, zhaoUrl, zhaoSend)) return true;
    const zhaoMethod = zhaoRequest.method === 'HEAD' ? 'GET' : zhaoRequest.method;
    if (zhaoPathname === '/api/system') {
      zhaoRequire(zhaoMethod === 'GET', '请求方法不支持', 405);
      zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoPlatform: 'node', zhaoStorage: 'SQLite' });
      return true;
    }
    if (zhaoPathname === '/api/auth/register' || zhaoPathname === '/api/auth/login') {
      zhaoRequire(zhaoMethod === 'POST', '请求方法不支持', 405);
      zhaoRateLimit(zhaoRequest);
      const zhaoBody = await zhaoReadBody(zhaoRequest);
      if (zhaoPathname.endsWith('/register')) {
        zhaoAllowedKeys(zhaoBody, ['zhaoUsername', 'zhaoPassword', 'zhaoEmail', 'zhaoDisplayName']);
        const zhaoFields = zhaoAccountFields(zhaoBody);
        const zhaoHashed = await zhaoPassword(zhaoBody.zhaoPassword);
        const zhaoUserId = zhaoCrypto.randomUUID();
        zhaoDb.prepare('INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(zhaoUserId, zhaoFields.zhao_username, zhaoFields.zhao_email, zhaoFields.zhao_display_name, zhaoHashed.zhaoSalt, zhaoHashed.zhaoHash, 'user', 1, new Date().toISOString());
        zhaoSend(zhaoRequest, zhaoResponse, 201, zhaoPublicUser(zhaoDb.prepare('SELECT * FROM zhao_users WHERE zhao_id = ?').get(zhaoUserId)));
      } else {
        zhaoAllowedKeys(zhaoBody, ['zhaoUsername', 'zhaoPassword']);
        const zhaoUsername = zhaoText(zhaoBody.zhaoUsername, '用户名', 4, 32);
        const zhaoUser = zhaoDb.prepare('SELECT * FROM zhao_users WHERE zhao_username = ?').get(zhaoUsername);
        const zhaoValid = await zhaoVerifyPassword(zhaoBody.zhaoPassword, zhaoUser || { zhao_password_salt: '0'.repeat(32), zhao_password_hash: '0'.repeat(128) });
        const zhaoFresh = zhaoUser ? zhaoDb.prepare('SELECT * FROM zhao_users WHERE zhao_id = ?').get(zhaoUser.zhao_id) : null;
        zhaoRequire(zhaoFresh && zhaoFresh.zhao_active && zhaoValid && zhaoFresh.zhao_password_hash === zhaoUser.zhao_password_hash, '用户名或密码错误', 401);
        const zhaoToken = zhaoCrypto.randomBytes(32).toString('hex');
        const zhaoExpires = Date.now() + 8 * 60 * 60 * 1000;
        zhaoDb.prepare('DELETE FROM zhao_sessions WHERE zhao_expires_at <= ?').run(Date.now());
        zhaoDb.prepare('INSERT INTO zhao_sessions (zhao_token_hash, zhao_user_id, zhao_expires_at, zhao_created_at) VALUES (?, ?, ?, ?)').run(zhaoCrypto.createHash('sha256').update(zhaoToken).digest('hex'), zhaoFresh.zhao_id, zhaoExpires, new Date().toISOString());
        zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoToken, zhaoExpiresAt: zhaoExpires, zhaoUser: zhaoPublicUser(zhaoFresh) });
      }
      return true;
    }
    if (zhaoPathname === '/api/auth/logout') {
      zhaoRequire(zhaoMethod === 'POST', '请求方法不支持', 405);
      const zhaoUser = zhaoAuthenticate(zhaoDb, zhaoRequest);
      zhaoDb.prepare('DELETE FROM zhao_sessions WHERE zhao_token_hash = ?').run(zhaoUser.zhao_token_hash);
      zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoLoggedOut: true });
      return true;
    }
    if (zhaoPathname === '/api/me') {
      zhaoRequire(zhaoMethod === 'GET', '请求方法不支持', 405);
      zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoPublicUser(zhaoAuthenticate(zhaoDb, zhaoRequest)));
      return true;
    }
    if (/^\/api\/me\/favorites(?:\/[^/]+)?$/.test(zhaoPathname)) {
      const zhaoUser = zhaoAuthenticate(zhaoDb, zhaoRequest);
      const zhaoEventId = zhaoPathname.split('/')[4];
      if (zhaoMethod === 'GET' && !zhaoEventId) {
        const zhaoRows = zhaoDb.prepare('SELECT zhao_events.* FROM zhao_favorites JOIN zhao_events ON zhao_events.zhao_id = zhao_favorites.zhao_event_id WHERE zhao_user_id = ? ORDER BY zhao_favorites.zhao_created_at').all(zhaoUser.zhao_id);
        zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoList: zhaoRows.map(zhaoEvent), zhaoTotal: zhaoRows.length });
      } else if (zhaoMethod === 'POST' && !zhaoEventId) {
        const zhaoBody = await zhaoReadBody(zhaoRequest);
        zhaoAllowedKeys(zhaoBody, ['zhaoEventId']);
        const zhaoTargetId = zhaoId(zhaoBody.zhaoEventId);
        zhaoRequire(zhaoDb.prepare('SELECT 1 FROM zhao_events WHERE zhao_id = ?').get(zhaoTargetId), '演出不存在', 404);
        const zhaoResult = zhaoDb.prepare('INSERT OR IGNORE INTO zhao_favorites (zhao_user_id, zhao_event_id, zhao_created_at) VALUES (?, ?, ?)').run(zhaoUser.zhao_id, zhaoTargetId, new Date().toISOString());
        zhaoSend(zhaoRequest, zhaoResponse, zhaoResult.changes ? 201 : 200, { zhaoEventId: zhaoTargetId, zhaoFavorited: true });
      } else if (zhaoMethod === 'DELETE' && zhaoEventId) {
        zhaoDb.prepare('DELETE FROM zhao_favorites WHERE zhao_user_id = ? AND zhao_event_id = ?').run(zhaoUser.zhao_id, zhaoId(zhaoEventId));
        zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoEventId, zhaoFavorited: false });
      } else zhaoRequire(false, '请求方法不支持', 405);
      return true;
    }
    zhaoRequire(zhaoMethod === 'GET', '请求方法不支持', 405);
    if (zhaoPathname === '/api/home') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoHome(zhaoDb));
    else if (zhaoPathname === '/api/live') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoLive(zhaoDb));
    else if (zhaoPathname === '/api/profile' || zhaoPathname === '/api/vip') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoConfig(zhaoDb, zhaoPathname === '/api/profile' ? 'zhao_profile' : 'zhao_vip'));
    else if (zhaoPathname === '/api/categories') zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoList: zhaoDb.prepare('SELECT * FROM zhao_categories ORDER BY zhao_sort').all().map(zhaoCategory) });
    else if (zhaoPathname === '/api/events' || zhaoPathname === '/api/events/search') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoListEvents(zhaoDb, zhaoUrl.searchParams));
    else if (/^\/api\/events\/[^/]+$/.test(zhaoPathname)) {
      const zhaoRow = zhaoDb.prepare('SELECT * FROM zhao_events WHERE zhao_id = ?').get(zhaoPathname.split('/')[3]);
      zhaoRequire(zhaoRow, '演出不存在', 404);
      zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoEvent(zhaoRow));
    } else if (zhaoPathname === '/api/venues/options') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoVenueOptions(zhaoDb, zhaoUrl.searchParams));
    else if (zhaoPathname === '/api/venues' || zhaoPathname === '/api/venues/search') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoListVenues(zhaoDb, zhaoUrl.searchParams));
    else if (/^\/api\/venues\/[^/]+$/.test(zhaoPathname)) {
      const zhaoRow = zhaoDb.prepare('SELECT * FROM zhao_venues WHERE zhao_id = ?').get(zhaoPathname.split('/')[3]);
      zhaoRequire(zhaoRow, '影院或场馆不存在', 404);
      zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoVenue(zhaoRow));
    } else zhaoRequire(false, '接口不存在', 404);
    return true;
  };
}

module.exports = { zhaoCreateApi, zhaoSend };
