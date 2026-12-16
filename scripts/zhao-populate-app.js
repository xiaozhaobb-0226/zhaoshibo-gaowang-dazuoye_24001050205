// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoConnection, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const { zhaoRead: zhaoReadCovers, zhaoValidate: zhaoValidateCovers, zhaoPatch: zhaoCoverPatch } = require('./zhao-real-covers');
const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-catalog-enrichment.json'), 'utf8'));
const zhaoWork = zhaoPath.resolve(process.env.ZHAO_ACCEPTANCE_DIRECTORY || zhaoPath.join(zhaoRoot, 'backend/java/storage/acceptance'));
const zhaoStateFile = zhaoPath.join(zhaoWork, 'zhao-progress.json');
const zhaoCredentialFile = zhaoPath.join(zhaoWork, 'zhao-test-accounts.csv');
function zhaoSecure(zhaoFile) {
  const zhaoReply = zhaoChild.spawnSync('icacls.exe', [zhaoFile, '/inheritance:r', '/grant:r', process.env.USERDOMAIN + '\\' + process.env.USERNAME + ':(F)'], { windowsHide: true, encoding: 'utf8' });
  zhaoAssert.equal(zhaoReply.status, 0, '私有文件权限设置失败，不输出文件内容');
}
function zhaoSave(zhaoState) {
  const zhaoTemporary = zhaoStateFile + '.partial';
  zhaoFs.writeFileSync(zhaoTemporary, JSON.stringify(zhaoState, null, 2), { mode: 0o600 }); zhaoSecure(zhaoTemporary);
  zhaoFs.renameSync(zhaoTemporary, zhaoStateFile);
  const zhaoCsv = ['zhaoUsername,zhaoPassword,zhaoDisplayName', ...zhaoState.zhaoAccounts.map(zhaoUser => [zhaoUser.zhaoUsername, zhaoUser.zhaoPassword, zhaoUser.zhaoDisplayName].join(','))].join('\r\n');
  zhaoFs.writeFileSync(zhaoCredentialFile, '\uFEFF' + zhaoCsv, { mode: 0o600 }); zhaoSecure(zhaoCredentialFile);
}
function zhaoBackup(zhaoConfig) {
  const zhaoDirectory = zhaoPath.join(zhaoWork, 'backups'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoFile = zhaoPath.join(zhaoDirectory, 'zhao-before-acceptance-' + Date.now() + '.sql');
  const zhaoDescriptor = zhaoFs.openSync(zhaoFile, 'wx'); zhaoSecure(zhaoFile);
  try {
    const zhaoReply = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe', ['--no-defaults', '--host=' + zhaoConfig.zhaoHost, '--port=' + zhaoConfig.zhaoPort, '--user=' + zhaoConfig.zhaoUsername, '--single-transaction', '--no-tablespaces', '--set-gtid-purged=OFF', '--default-character-set=utf8mb4', zhaoConfig.zhaoDatabase], { stdio: ['ignore', zhaoDescriptor, 'pipe'], env: { ...process.env, MYSQL_PWD: zhaoConfig.zhaoPassword }, windowsHide: true, timeout: 30000 });
    zhaoAssert.equal(zhaoReply.status, 0, '备份失败，停止写入');
  } finally { zhaoFs.closeSync(zhaoDescriptor); }
  zhaoAssert.ok(zhaoFs.statSync(zhaoFile).size > 100); return zhaoPath.basename(zhaoFile);
}
async function zhaoRun(zhaoOptions = {}) {
  const zhaoApply = zhaoOptions.zhaoApply || process.argv.includes('--apply');
  zhaoAssert.equal(zhaoManifest.zhaoRecords.length, 12);
  for (const zhaoRecord of zhaoManifest.zhaoRecords) { zhaoAssert.equal(zhaoRecord.length, zhaoManifest.zhaoColumns.length); zhaoAssert.ok(zhaoFs.existsSync(zhaoPath.join(zhaoRoot, 'assests/images', zhaoRecord[8]))); zhaoAssert.equal(new URL(zhaoManifest.zhaoSources[zhaoRecord[7]]).protocol, 'https:'); }
  if (!zhaoApply) { console.log('只读计划：12条公开资料、3家影院、4项功能验收、12账号、24预约、12流程评价、36收藏；--apply才会先备份后写入，无云端问答。'); return; }
  zhaoAssert.ok(zhaoOptions.zhaoAcknowledged || process.argv.includes('--acknowledge-test-records'), '必须确认这些是功能验收记录，不是实际观众交易');
  const zhaoOrigin = new URL(zhaoOptions.zhaoBase || process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081');
  zhaoAssert.ok(zhaoOrigin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(zhaoOrigin.hostname) && zhaoOrigin.pathname === '/' && !zhaoOrigin.search && !zhaoOrigin.hash && !zhaoOrigin.username && !zhaoOrigin.password);
  zhaoFs.mkdirSync(zhaoWork, { recursive: true });
  const zhaoState = zhaoFs.existsSync(zhaoStateFile) ? JSON.parse(zhaoFs.readFileSync(zhaoStateFile, 'utf8')) : {
    zhaoBatch: 'zhao-acceptance-v1', zhaoDate: zhaoShanghaiDate(), zhaoDone: {}, zhaoAccounts: Array.from({ length: 12 }, (_, zhaoIndex) => ({ zhaoUsername: 'zhao_acceptance_' + String(zhaoIndex + 1).padStart(2, '0'), zhaoPassword: 'Zhao9-' + zhaoCrypto.randomBytes(18).toString('base64url'), zhaoDisplayName: '功能验收账号' + String(zhaoIndex + 1).padStart(2, '0'), zhaoEmail: 'zhao-acceptance-' + (zhaoIndex + 1) + '@example.org' }))
  };
  zhaoAssert.equal(zhaoState.zhaoBatch, 'zhao-acceptance-v1'); zhaoSave(zhaoState);
  const zhaoConfig = zhaoOptions.zhaoConfig || zhaoConnection();
  const zhaoBefore = zhaoMysql("SELECT zhao_id,SHA2(CONCAT_WS('|',zhao_username,zhao_email,zhao_display_name,zhao_password_hash,zhao_role,zhao_active),256) FROM zhao_users WHERE zhao_username NOT LIKE 'zhao_acceptance_%' ORDER BY zhao_id", zhaoConfig);
  if (!zhaoState.zhaoBackup) { zhaoState.zhaoBackup = zhaoBackup(zhaoConfig); zhaoSave(zhaoState); }
  const zhaoPrivate = zhaoOptions.zhaoCredentials ? null : zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  let zhaoAdminToken; const zhaoSessions = new Set(); let zhaoWrites = 0;
  const zhaoApi = async (zhaoMethod, zhaoRoute, zhaoBody, zhaoToken = zhaoAdminToken) => {
    const zhaoReply = await fetch(zhaoOrigin.origin + zhaoRoute, { method: zhaoMethod, redirect: 'error', signal: AbortSignal.timeout(20000), headers: { ...(zhaoToken ? { Authorization: 'Bearer ' + zhaoToken } : {}), ...(zhaoBody === undefined ? {} : { 'Content-Type': 'application/json' }) }, ...(zhaoBody === undefined ? {} : { body: JSON.stringify(zhaoBody) }) });
    const zhaoData = await zhaoReply.json(); zhaoAssert.equal(zhaoReply.status, 200, zhaoMethod + ' ' + zhaoRoute + '：' + zhaoData.message); zhaoAssert.equal(zhaoData.code, 0);
    if (zhaoMethod !== 'GET' && !zhaoRoute.startsWith('/api/auth/')) zhaoWrites += 1;
    return zhaoData.data;
  };
  const zhaoLogin = async (zhaoUsername, zhaoPassword) => { const zhaoData = await zhaoApi('POST', '/api/auth/login', { zhaoUsername, zhaoPassword }, null); zhaoSessions.add(zhaoData.zhaoToken); return zhaoData; };
  const zhaoAll = async (zhaoEntity) => {
    const zhaoRows = [];
    for (let zhaoPage = 1; zhaoPage <= 100; zhaoPage += 1) { const zhaoData = await zhaoApi('GET', '/api/admin/' + zhaoEntity + '?size=50&page=' + zhaoPage); zhaoRows.push(...zhaoData.zhaoList); if (zhaoRows.length >= zhaoData.zhaoTotal) return zhaoRows; }
    throw new Error('记录过多，停止导入');
  };
  try {
    zhaoAssert.equal((await zhaoApi('GET', '/api/system', undefined, null)).zhaoPlatform, 'java');
    const zhaoAdmin = await zhaoLogin(zhaoOptions.zhaoCredentials?.zhaoUsername || zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoOptions.zhaoCredentials?.zhaoPassword || zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password')); zhaoAssert.equal(zhaoAdmin.zhaoUser.zhaoRole, 'admin'); zhaoAdminToken = zhaoAdmin.zhaoToken;
    const zhaoEvents = await zhaoAll('events'), zhaoCategories = await zhaoAll('categories'), zhaoVenues = await zhaoAll('venues');
    const zhaoOriginalIds = [...zhaoEvents.filter(zhaoItem => !zhaoItem.zhaoId.startsWith('zhao-acceptance-')).map(zhaoItem => ['events', zhaoItem]), ...zhaoCategories.map(zhaoItem => ['categories', zhaoItem]), ...zhaoVenues.map(zhaoItem => ['venues', zhaoItem])];
    const zhaoCovers = zhaoReadCovers(); zhaoValidateCovers(zhaoCovers);
    const zhaoEnsure = async (zhaoEntity, zhaoBody, zhaoRows) => {
      const zhaoExisting = zhaoRows.find(zhaoItem => zhaoItem.zhaoId === zhaoBody.zhaoId);
      if (zhaoExisting) return zhaoExisting;
      const zhaoCover = zhaoEntity === 'events' && zhaoCovers.zhaoRecords.find(zhaoItem => zhaoItem.zhaoId === zhaoBody.zhaoId);
      const zhaoCreated = await zhaoApi('POST', '/api/admin/' + zhaoEntity, zhaoCover ? zhaoCoverPatch(zhaoCover, zhaoBody) : zhaoBody);
      zhaoRows.push(zhaoCreated); return zhaoCreated;
    };
    await zhaoEnsure('categories', { zhaoId: 'zhao-acceptance', zhaoName: '功能验收', zhaoSort: 1000 }, zhaoCategories);
    const zhaoTestSource = 'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/docs/test-data-guide.md';
    const zhaoTestNames = ['预约提交与确认', '订单完成与评价', '取消预约与名额归还', '移动端账号与收藏'];
    for (const [zhaoIndex, zhaoName] of zhaoTestNames.entries()) await zhaoEnsure('events', { zhaoId: 'zhao-acceptance-session-' + (zhaoIndex + 1), zhaoTitle: '功能验收 · ' + zhaoName, zhaoCategory: 'zhao-acceptance', zhaoKind: 'event', zhaoTag: '功能验收 · 非演出', zhaoImage: 'zhao-art-stage.svg', zhaoPrice: 0, zhaoPriceKnown: true, zhaoCity: '', zhaoVenue: '本系统操作流程', zhaoDate: zhaoState.zhaoDate, zhaoSchedule: zhaoState.zhaoDate + ' 本机系统功能验收，不是演出档期', zhaoDescription: '由本项目管理员按用户授权执行的系统操作验收任务。名额仅为本系统联调并发上限，不是任何演出门票；免费且不收取费用，完成表示操作流程结束，不代表到场观演。', zhaoStock: 60, zhaoSaleEnabled: true, zhaoSourceUrl: zhaoTestSource, zhaoSourceNote: 'zhao-acceptance-v1；用户明确授权的功能验收任务，不是外部演出或实际观众交易。' }, zhaoEvents);
    for (const zhaoRow of zhaoManifest.zhaoRecords) {
      const zhaoItem = Object.fromEntries(zhaoManifest.zhaoColumns.map((zhaoKey, zhaoIndex) => [zhaoKey, zhaoRow[zhaoIndex]]));
      if (zhaoEvents.some(zhaoRecord => zhaoRecord.zhaoId === 'zhao-public-' + zhaoItem.zhaoIdSuffix)) continue;
      const zhaoSource = zhaoManifest.zhaoSources[zhaoItem.zhaoSource];
      let zhaoVenue = zhaoVenues.find(zhaoRecord => zhaoRecord.zhaoName === zhaoItem.zhaoVenue && zhaoRecord.zhaoCity === zhaoItem.zhaoCity);
      if (zhaoItem.zhaoVenue && !zhaoVenue) zhaoVenue = await zhaoEnsure('venues', { zhaoId: 'zhao-public-venue-' + zhaoCrypto.createHash('sha256').update(zhaoItem.zhaoCity + zhaoItem.zhaoVenue).digest('hex').slice(0, 16), zhaoName: zhaoItem.zhaoVenue, zhaoCity: zhaoItem.zhaoCity, zhaoType: 'venue', zhaoAddress: '', zhaoDescription: '公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。', zhaoSourceUrl: zhaoSource }, zhaoVenues);
      await zhaoEnsure('events', { zhaoId: 'zhao-public-' + zhaoItem.zhaoIdSuffix, zhaoTitle: zhaoItem.zhaoTitle, zhaoCategory: zhaoItem.zhaoCategory, zhaoKind: 'event', zhaoTag: zhaoItem.zhaoCategory === 'festival' ? '历史音乐节资料' : '官方资料 · 插画配图', zhaoImage: zhaoItem.zhaoImage, zhaoCity: zhaoItem.zhaoCity, zhaoVenue: zhaoVenue?.zhaoName || '', zhaoVenueId: zhaoVenue?.zhaoId || null, zhaoDate: zhaoItem.zhaoDate, zhaoSchedule: zhaoItem.zhaoSchedule, zhaoPrice: 0, zhaoPriceKnown: false, zhaoStock: 0, zhaoSaleEnabled: false, zhaoDescription: zhaoItem.zhaoTitle + '。' + zhaoItem.zhaoSchedule + '。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。', zhaoSourceUrl: zhaoSource, zhaoOfficialUrl: zhaoSource, zhaoSourceNote: '2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。' }, zhaoEvents);
    }
    for (const zhaoCinema of zhaoManifest.zhaoCinemas) await zhaoEnsure('venues', { zhaoId: zhaoCinema.zhaoId, zhaoName: zhaoCinema.zhaoName, zhaoCity: zhaoCinema.zhaoCity, zhaoType: 'cinema', zhaoAddress: '', zhaoDescription: (zhaoCinema.zhaoSource ? '名称来自北京文旅2026年12月演出场所公示；' : '名称来自上海文旅部门2019年度影院统计资料；') + '不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。', zhaoSourceUrl: zhaoManifest.zhaoSources[zhaoCinema.zhaoSource || 'zhaoCinema'] }, zhaoVenues);
    const zhaoReviews = await zhaoAll('reviews'); const zhaoUsers = await zhaoAll('users');
    const zhaoComments = ['已核对预约提交后的订单编号与本人账号关联。', '已核对管理员确认后订单状态同步。', '已核对完成状态开放评价入口且评价只允许提交一次。', '已核对页面展示的免费验收任务不会触发支付。', '已核对移动端订单列表与详情返回字段一致。', '已核对收藏刷新后仍由接口返回。'];
    for (const [zhaoIndex, zhaoAccount] of zhaoState.zhaoAccounts.entries()) {
      const zhaoExistingUser = zhaoUsers.find(zhaoItem => zhaoItem.zhaoUsername === zhaoAccount.zhaoUsername);
      if (!zhaoExistingUser) {
        const zhaoCreated = await zhaoApi('POST', '/api/auth/register', { zhaoUsername: zhaoAccount.zhaoUsername, zhaoPassword: zhaoAccount.zhaoPassword, zhaoDisplayName: zhaoAccount.zhaoDisplayName, zhaoEmail: zhaoAccount.zhaoEmail }, null); zhaoUsers.push(zhaoCreated);
      } else zhaoAssert.ok(zhaoExistingUser.zhaoDisplayName.startsWith('功能验收'), '账号名冲突，不修改现有账号');
      if (zhaoState.zhaoDone[zhaoAccount.zhaoUsername]) continue;
      const zhaoSession = await zhaoLogin(zhaoAccount.zhaoUsername, zhaoAccount.zhaoPassword), zhaoToken = zhaoSession.zhaoToken;
      const zhaoAllOrders = await zhaoAll('orders');
      for (let zhaoSlot = 0; zhaoSlot < 2; zhaoSlot += 1) {
        const zhaoEventId = 'zhao-acceptance-session-' + ((zhaoIndex + zhaoSlot) % 4 + 1), zhaoRequestKey = zhaoAccount.zhaoUsername + '-reservation-' + zhaoSlot;
        const zhaoExistingOrder = zhaoAllOrders.find(zhaoOrder => zhaoOrder.zhaoUserId === zhaoSession.zhaoUser.zhaoId && zhaoOrder.zhaoNote === zhaoRequestKey + '；功能验收，无支付及实际观演');
        const zhaoOrder = zhaoExistingOrder || await zhaoApi('POST', '/api/orders', { zhaoEventId, zhaoQuantity: 1 + zhaoIndex % 2, zhaoRequestKey, zhaoNote: zhaoRequestKey + '；功能验收，无支付及实际观演' }, zhaoToken);
        const zhaoTarget = zhaoSlot === 0 ? 'completed' : ['submitted', 'confirmed', 'cancelled'][zhaoIndex % 3];
        if (!zhaoExistingOrder || !zhaoState.zhaoDone[zhaoOrder.zhaoId]) {
          if (['confirmed', 'completed'].includes(zhaoTarget) && zhaoOrder.zhaoStatus === 'submitted') { await zhaoApi('PUT', '/api/admin/orders/' + zhaoOrder.zhaoId + '/status', { zhaoStatus: 'confirmed' }); zhaoOrder.zhaoStatus = 'confirmed'; }
          if (zhaoTarget === 'completed' && zhaoOrder.zhaoStatus === 'confirmed') { await zhaoApi('PUT', '/api/admin/orders/' + zhaoOrder.zhaoId + '/status', { zhaoStatus: 'completed' }); zhaoOrder.zhaoStatus = 'completed'; }
          if (zhaoTarget === 'cancelled' && zhaoOrder.zhaoStatus === 'submitted') await zhaoApi('POST', '/api/orders/' + zhaoOrder.zhaoId + '/cancel', undefined, zhaoToken);
          if (zhaoSlot === 0 && !zhaoReviews.some(zhaoReview => zhaoReview.zhaoOrderId === zhaoOrder.zhaoId)) zhaoReviews.push(await zhaoApi('POST', '/api/reviews', { zhaoOrderId: zhaoOrder.zhaoId, zhaoRating: 4 + zhaoIndex % 2, zhaoContent: '【功能验收记录，不是观演口碑】' + zhaoComments[zhaoIndex % zhaoComments.length] + '本记录仅反映系统流程检查，不评价演员、场馆或真实演出质量。' }, zhaoToken));
          zhaoState.zhaoDone[zhaoOrder.zhaoId] = true; zhaoSave(zhaoState);
        }
      }
      for (let zhaoFavorite = 0; zhaoFavorite < 3; zhaoFavorite += 1) await zhaoApi('POST', '/api/me/favorites', { zhaoEventId: 'zhao-public-' + zhaoManifest.zhaoRecords[(zhaoIndex + zhaoFavorite) % zhaoManifest.zhaoRecords.length][0] }, zhaoToken);
      await zhaoApi('POST', '/api/auth/logout', undefined, zhaoToken); zhaoSessions.delete(zhaoToken);
      zhaoState.zhaoDone[zhaoAccount.zhaoUsername] = true; zhaoSave(zhaoState); console.log('已完成验收账号 ' + (zhaoIndex + 1) + '/12，凭据仅保存在本机私有目录');
    }
    for (const [zhaoEntity, zhaoOriginal] of zhaoOriginalIds) zhaoAssert.deepEqual(await zhaoApi('GET', '/api/admin/' + zhaoEntity + '/' + zhaoOriginal.zhaoId), zhaoOriginal, '既有记录不应被覆盖');
    zhaoAssert.equal(zhaoMysql("SELECT zhao_id,SHA2(CONCAT_WS('|',zhao_username,zhao_email,zhao_display_name,zhao_password_hash,zhao_role,zhao_active),256) FROM zhao_users WHERE zhao_username NOT LIKE 'zhao_acceptance_%' ORDER BY zhao_id", zhaoConfig), zhaoBefore);
    const zhaoStats = await zhaoApi('GET', '/api/admin/stat/overview');
    const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/data-enrichment')); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, zhaoWrites ? 'zhao-import.json' : 'zhao-repeat.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoWrites, zhaoTotals: zhaoStats.zhaoTotals, zhaoCounts: { zhaoPublicCatalogPlan: 12, zhaoTestUsers: 12, zhaoTestOrders: 24, zhaoWorkflowReviews: 12, zhaoFavorites: 36 }, zhaoNotice: 'Records actually created through the same Java/MySQL/JWT business APIs; acceptance accounts and workflow records, not customer ticketing or attendance. Credentials and backup stay private. Repeated execution skips existing records and does not restore edits.', zhaoCloudCalls: 0, zhaoOriginalAccountsUnchanged: true }, null, 2) + '\n');
    console.log('导入核对完成；业务写请求=' + zhaoWrites + '；原账号和内容保留，云端问答0次。');
  } finally { for (const zhaoToken of zhaoSessions) await zhaoApi('POST', '/api/auth/logout', undefined, zhaoToken).catch(() => {}); }
}
if (require.main === module) zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoRun };
