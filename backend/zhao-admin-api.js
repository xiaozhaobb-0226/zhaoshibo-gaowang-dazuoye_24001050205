// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoCrypto = require('node:crypto');
const zhaoFs = require('node:fs/promises');
const zhaoPath = require('node:path');
const { zhaoEvent, zhaoVenue, zhaoPublicUser } = require('./zhao-database');
const { zhaoRequire, zhaoPage, zhaoLike, zhaoAllowedKeys, zhaoPassword, zhaoAuthenticate, zhaoReadBody } = require('./zhao-security');
const { zhaoId, zhaoBoolean, zhaoAccountFields, zhaoCategoryFields, zhaoEventFields, zhaoVenueFields } = require('./zhao-validation');
const { zhaoListEvents, zhaoPagedRows, zhaoQueryText } = require('./zhao-repository');

function zhaoCategory(zhaoRow) { return { zhaoId: zhaoRow.zhao_id, zhaoName: zhaoRow.zhao_name, zhaoSort: zhaoRow.zhao_sort }; }
const zhaoDefinitions = {
  events: { zhaoTable: 'zhao_events', zhaoMapper: zhaoEvent, zhaoFields: zhaoEventFields },
  categories: { zhaoTable: 'zhao_categories', zhaoMapper: zhaoCategory, zhaoFields: (zhaoDb, zhaoBody) => zhaoCategoryFields(zhaoBody) },
  users: { zhaoTable: 'zhao_users', zhaoMapper: zhaoPublicUser },
  venues: { zhaoTable: 'zhao_venues', zhaoMapper: zhaoVenue, zhaoFields: (zhaoDb, zhaoBody) => zhaoVenueFields(zhaoBody) }
};

async function zhaoUserFields(zhaoBody, zhaoExisting, zhaoActor) {
  zhaoAllowedKeys(zhaoBody, ['zhaoUsername', 'zhaoEmail', 'zhaoDisplayName', 'zhaoPassword', 'zhaoRole', 'zhaoActive']);
  zhaoRequire(Object.keys(zhaoBody).length > 0, '请至少提交一个可更新字段');
  const zhaoMerged = { ...(zhaoExisting ? zhaoPublicUser(zhaoExisting) : {}), ...zhaoBody };
  const zhaoFields = zhaoAccountFields(zhaoMerged);
  const zhaoRole = zhaoMerged.zhaoRole || 'user';
  zhaoRequire(['user', 'admin'].includes(zhaoRole), '角色必须为user或admin');
  zhaoFields.zhao_role = zhaoRole;
  zhaoFields.zhao_active = zhaoBoolean(zhaoMerged.zhaoActive, true);
  if (zhaoExisting?.zhao_id === zhaoActor?.zhao_id) zhaoRequire(zhaoRole === 'admin' && zhaoFields.zhao_active === 1, '不能禁用或降级当前管理员', 403);
  if (!zhaoExisting || zhaoBody.zhaoPassword !== undefined) {
    const zhaoHashed = await zhaoPassword(zhaoBody.zhaoPassword);
    zhaoFields.zhao_password_salt = zhaoHashed.zhaoSalt;
    zhaoFields.zhao_password_hash = zhaoHashed.zhaoHash;
  }
  return zhaoFields;
}

async function zhaoHandleAdmin(zhaoDb, zhaoRequest, zhaoResponse, zhaoUrl, zhaoSend) {
  const zhaoPathname = decodeURIComponent(zhaoUrl.pathname);
  if (!/^\/api\/admin(?:\/|$)/.test(zhaoPathname)) return false;
  const zhaoActor = zhaoAuthenticate(zhaoDb, zhaoRequest, true);
  const zhaoMethod = zhaoRequest.method === 'HEAD' ? 'GET' : zhaoRequest.method;
  if (zhaoPathname === '/api/admin/options') {
    zhaoRequire(zhaoMethod === 'GET', '请求方法不支持', 405);
    const zhaoFiles = await zhaoFs.readdir(zhaoPath.join(__dirname, '..', 'assests', 'images'));
    zhaoAuthenticate(zhaoDb, zhaoRequest, true);
    zhaoSend(zhaoRequest, zhaoResponse, 200, {
      zhaoCategories: zhaoDb.prepare('SELECT * FROM zhao_categories ORDER BY zhao_sort, rowid').all().map(zhaoCategory),
      zhaoVenues: zhaoDb.prepare('SELECT zhao_id AS zhaoId, zhao_name AS zhaoName, zhao_city AS zhaoCity FROM zhao_venues ORDER BY rowid').all(),
      zhaoImages: zhaoFiles.filter((zhaoFile) => /^zhao-poster-[a-z0-9-]+\.(jpg|png|webp|svg)$/.test(zhaoFile)).sort()
    });
    return true;
  }
  if (zhaoPathname === '/api/admin/stat/overview') {
    zhaoRequire(zhaoMethod === 'GET', '请求方法不支持', 405);
    const zhaoCounts = {};
    for (const zhaoName of ['users', 'categories', 'events', 'venues']) zhaoCounts[`zhao${zhaoName[0].toUpperCase()}${zhaoName.slice(1)}`] = zhaoDb.prepare(`SELECT COUNT(*) AS zhao_total FROM zhao_${zhaoName}`).get().zhao_total;
    const zhaoCategories = zhaoDb.prepare('SELECT zhao_categories.zhao_id AS zhaoId, zhao_name AS zhaoName, COUNT(zhao_events.zhao_id) AS zhaoCount FROM zhao_categories LEFT JOIN zhao_events ON zhao_events.zhao_category_id = zhao_categories.zhao_id GROUP BY zhao_categories.zhao_id ORDER BY zhao_sort').all();
    zhaoSend(zhaoRequest, zhaoResponse, 200, { ...zhaoCounts, zhaoCategoryCount: zhaoCounts.zhaoCategories, zhaoTotals: zhaoCounts, zhaoCategories });
    return true;
  }
  const zhaoMatch = /^\/api\/admin\/(events|categories|users|venues)(?:\/([^/]+))?$/.exec(zhaoPathname);
  zhaoRequire(zhaoMatch, '管理接口不存在', 404);
  const zhaoName = zhaoMatch[1];
  const zhaoDefinition = zhaoDefinitions[zhaoName];
  const zhaoTable = zhaoDefinition.zhaoTable;
  const zhaoRecordId = zhaoMatch[2] ? zhaoId(zhaoMatch[2]) : null;
  const zhaoExisting = zhaoRecordId ? zhaoDb.prepare(`SELECT * FROM ${zhaoTable} WHERE zhao_id = ?`).get(zhaoRecordId) : null;
  if (zhaoRecordId) zhaoRequire(zhaoExisting, '记录不存在', 404);
  if (zhaoMethod === 'GET') {
    if (zhaoExisting) zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoDefinition.zhaoMapper(zhaoExisting));
    else if (zhaoName === 'events') zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoListEvents(zhaoDb, zhaoUrl.searchParams, 'all'));
    else {
      const zhaoKeyword = zhaoQueryText(zhaoUrl.searchParams, 'kw');
      const zhaoColumns = { categories: ['zhao_name'], users: ['zhao_username', 'zhao_display_name', 'zhao_email'], venues: ['zhao_name', 'zhao_city', 'zhao_address'] }[zhaoName];
      const zhaoWhere = zhaoKeyword ? [`(${zhaoColumns.map((zhaoColumn) => `${zhaoColumn} LIKE ? ESCAPE '\\'`).join(' OR ')})`] : [];
      const zhaoBindings = zhaoKeyword ? zhaoColumns.map(() => zhaoLike(zhaoKeyword)) : [];
      zhaoSend(zhaoRequest, zhaoResponse, 200, zhaoPagedRows(zhaoDb, zhaoTable, zhaoWhere, zhaoBindings, 'rowid ASC', zhaoPage(zhaoUrl.searchParams), zhaoDefinition.zhaoMapper));
    }
    return true;
  }
  if (zhaoMethod === 'DELETE' && zhaoRecordId) {
    if (zhaoName === 'users') zhaoRequire(zhaoRecordId !== zhaoActor.zhao_id, '不能删除当前管理员', 403);
    zhaoDb.prepare(`DELETE FROM ${zhaoTable} WHERE zhao_id = ?`).run(zhaoRecordId);
    zhaoSend(zhaoRequest, zhaoResponse, 200, { zhaoId: zhaoRecordId, zhaoDeleted: true });
    return true;
  }
  zhaoRequire((zhaoMethod === 'POST' && !zhaoRecordId) || (zhaoMethod === 'PUT' && zhaoRecordId), '请求方法不支持', 405);
  const zhaoBody = await zhaoReadBody(zhaoRequest);
  if (zhaoMethod === 'PUT' && zhaoBody.zhaoId !== undefined) zhaoRequire(zhaoBody.zhaoId === zhaoRecordId, '不能修改记录ID');
  const zhaoFields = zhaoName === 'users' ? await zhaoUserFields(zhaoBody, zhaoExisting, zhaoActor) : zhaoDefinition.zhaoFields(zhaoDb, zhaoBody);
  zhaoAuthenticate(zhaoDb, zhaoRequest, true);
  if (zhaoExisting) {
    zhaoDb.prepare(`UPDATE ${zhaoTable} SET ${Object.keys(zhaoFields).map((zhaoColumn) => `${zhaoColumn} = ?`).join(', ')} WHERE zhao_id = ?`).run(...Object.values(zhaoFields), zhaoRecordId);
    if (zhaoName === 'users' && (zhaoBody.zhaoPassword !== undefined || zhaoBody.zhaoRole !== undefined || zhaoBody.zhaoActive !== undefined)) zhaoDb.prepare('DELETE FROM zhao_sessions WHERE zhao_user_id = ?').run(zhaoRecordId);
  } else {
    zhaoFields.zhao_id = zhaoName !== 'users' && zhaoBody.zhaoId !== undefined ? zhaoId(zhaoBody.zhaoId) : zhaoCrypto.randomUUID();
    if (zhaoName !== 'categories') zhaoFields.zhao_created_at = new Date().toISOString();
    zhaoDb.prepare(`INSERT INTO ${zhaoTable} (${Object.keys(zhaoFields).join(', ')}) VALUES (${Object.keys(zhaoFields).map(() => '?').join(', ')})`).run(...Object.values(zhaoFields));
  }
  const zhaoSaved = zhaoDb.prepare(`SELECT * FROM ${zhaoTable} WHERE zhao_id = ?`).get(zhaoRecordId || zhaoFields.zhao_id);
  zhaoSend(zhaoRequest, zhaoResponse, zhaoExisting ? 200 : 201, zhaoDefinition.zhaoMapper(zhaoSaved));
  return true;
}

module.exports = { zhaoHandleAdmin, zhaoCategory, zhaoUserFields };
