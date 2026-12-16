// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs'), zhaoPath = require('node:path'), zhaoAssert = require('node:assert/strict');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoRoot, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/data-enrichment'));
const zhaoChecks = [];
const zhaoPass = (zhaoOk, zhaoText) => { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); };
async function zhaoRun() {
  const zhaoBefore = zhaoSnapshot(); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoCounts = JSON.parse(zhaoMysql("SELECT JSON_OBJECT('zhaoUsers',(SELECT COUNT(*) FROM zhao_users WHERE zhao_username LIKE 'zhao_acceptance_%'),'zhaoOrders',(SELECT COUNT(*) FROM zhao_orders o JOIN zhao_users u ON u.zhao_id=o.zhao_user_id WHERE u.zhao_username LIKE 'zhao_acceptance_%'),'zhaoReviews',(SELECT COUNT(*) FROM zhao_reviews r JOIN zhao_users u ON u.zhao_id=r.zhao_user_id WHERE u.zhao_username LIKE 'zhao_acceptance_%'),'zhaoFavorites',(SELECT COUNT(*) FROM zhao_favorites f JOIN zhao_users u ON u.zhao_id=f.zhao_user_id WHERE u.zhao_username LIKE 'zhao_acceptance_%'))"));
  zhaoAssert.deepEqual(zhaoCounts, { zhaoUsers: 12, zhaoOrders: 24, zhaoReviews: 12, zhaoFavorites: 36 }); zhaoPass(true, '当前MySQL实际有12验收账号/24预约/12流程评价/36收藏');
  zhaoPass(zhaoMysql('SELECT COUNT(*) FROM zhao_categories c WHERE NOT EXISTS (SELECT 1 FROM zhao_events e WHERE e.zhao_category=c.zhao_id)') === '0', '全部13分类均有数据，原十二分类没有空栏');
  zhaoPass(zhaoMysql("SELECT COUNT(*) FROM zhao_venues WHERE zhao_type='cinema'") === '3', '影院筛选实际有3家来源影院');
  zhaoPass(zhaoMysql("SELECT COUNT(*) FROM zhao_orders WHERE zhao_amount<>0 OR zhao_event_id NOT LIKE 'zhao-acceptance-%'") === '0', '验收订单全为0金额、仅关联验收任务，不修改公开活动库存');
  zhaoPass(zhaoMysql("SELECT COUNT(*) FROM zhao_reviews r JOIN zhao_orders o ON o.zhao_id=r.zhao_order_id WHERE o.zhao_status<>'completed' OR r.zhao_content NOT LIKE '【功能验收记录，不是观演口碑】%'") === '0', '所有流程评价属于已完成预约并带明确测试标识');
  const zhaoStatuses = zhaoMysql('SELECT zhao_status,COUNT(*) FROM zhao_orders GROUP BY zhao_status ORDER BY zhao_status').replace(/\r\n/gu, '\n');
  zhaoAssert.equal(zhaoStatuses, 'cancelled\t4\ncompleted\t12\nconfirmed\t4\nsubmitted\t4'); zhaoPass(true, '订单四种状态均有真实持久化记录');
  const zhaoSql = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-public-data.sql'), 'utf8');
  zhaoPass(!zhaoSql.includes('zhao-acceptance') && !zhaoSql.includes('zhao_acceptance_') && !/INSERT INTO `zhao_(?:users|orders|reviews|favorites)`/u.test(zhaoSql), '公开交付SQL无验收任务/分类、账号/订单/评价/收藏');
  const zhaoPrivateProbe = await fetch('http://127.0.0.1:8081/backend/java/storage/acceptance/zhao-test-accounts.csv');
  zhaoPass(zhaoPrivateProbe.status === 404, '本机测试账号口令CSV不能通过网页静态路径访问');
  const zhaoOriginal = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/storage/backups/zhao-before-data-population.json'), 'utf8'));
  zhaoAssert.deepEqual(zhaoBefore.zhaoAssets, zhaoOriginal.zhaoAssets); zhaoAssert.deepEqual(zhaoBefore.zhaoPrivate, zhaoOriginal.zhaoPrivate);
  for (const zhaoTable of ['zhao_videos', 'zhao_banners', 'zhao_files', 'zhao_sample_orders', 'zhao_sample_reviews']) {
    const zhaoLine = zhaoOriginal.zhaoDatabase.split(/\r?\n/u).find(zhaoValue => zhaoValue.split('\t')[0].endsWith('.' + zhaoTable));
    zhaoAssert.ok(zhaoLine && zhaoBefore.zhaoDatabase.split(/\r?\n/u).includes(zhaoLine));
  }
  zhaoPass(true, '原71素材/私有配置、轮播/视频/上传/两历史表与导入前完全不变');
  const zhaoProgress = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/storage/acceptance/zhao-progress.json'), 'utf8'));
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const { chromium: zhaoChromium } = require(zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  for (const [zhaoName, zhaoExecutable] of [['Chrome', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe'], ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
    const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoExecutable, headless: true });
    try {
      for (const zhaoAdmin of [true, false]) {
        const zhaoContext = await zhaoBrowser.newContext({ viewport: { width: zhaoAdmin ? 1280 : 390, height: 844 }, reducedMotion: 'reduce' });
        const zhaoPage = await zhaoContext.newPage(), zhaoErrors = [];
        zhaoPage.on('pageerror', zhaoError => zhaoErrors.push(zhaoError.message));
        const zhaoCredentials = zhaoAdmin ? { zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.username'), zhaoPassword: zhaoPrivateProperty(zhaoPrivate, 'zhao.bootstrap.password') } : zhaoProgress.zhaoAccounts[0];
        let zhaoToken;
        try {
          const zhaoReply = await fetch('http://127.0.0.1:8081/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoUsername: zhaoCredentials.zhaoUsername, zhaoPassword: zhaoCredentials.zhaoPassword }) });
          zhaoAssert.equal(zhaoReply.status, 200, '本机登录失败，不输出口令/响应体'); const zhaoSession = (await zhaoReply.json()).data; zhaoToken = zhaoSession.zhaoToken;
          await zhaoContext.addInitScript(zhaoValue => sessionStorage.setItem('zhao-session', JSON.stringify({ zhaoToken: zhaoValue.zhaoToken, zhaoExpiresAt: zhaoValue.zhaoExpiresAt })), zhaoSession);
          if (zhaoAdmin) {
            await zhaoPage.goto('http://127.0.0.1:8081/admin/index.html'); await zhaoPage.locator('#zhao-admin-stats strong').first().waitFor();
            zhaoPass(await zhaoPage.locator('#zhao-admin-test-note').isVisible(), zhaoName + ' 后台总览显示实际计数及包含功能验收的提示');
            if (zhaoName === 'Chrome') await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-admin-populated.jpg'), type: 'jpeg', quality: 60 });
            await zhaoPage.goto('http://127.0.0.1:8081/admin/users.html'); await zhaoPage.locator('#zhao-admin-search').waitFor();
            await zhaoPage.locator('#zhao-admin-keyword').fill('zhao_acceptance_'); await zhaoPage.locator('#zhao-admin-keyword').press('Enter');
            await zhaoPage.waitForFunction(() => document.querySelector('#zhao-admin-list-status').textContent.includes('共 12 条'));
            zhaoPass(true, zhaoName + ' 后台用户名搜索实际返回12个验收用户并分页');
          } else {
            await zhaoPage.goto('http://127.0.0.1:8081/profile.html'); await zhaoPage.locator('.zhao-account-stats').waitFor();
            zhaoPass(await zhaoPage.locator('.zhao-account-stats strong').allTextContents().then(zhaoValues => JSON.stringify(zhaoValues) === '["2","3"]'), zhaoName + ' 验收用户“我的”显示本人2预约/3收藏');
            if (zhaoName === 'Chrome') await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-profile-populated.jpg'), type: 'jpeg', quality: 60 });
            await zhaoPage.goto('http://127.0.0.1:8081/orders.html'); await zhaoPage.locator('.zhao-order-card').first().waitFor();
            zhaoPass(await zhaoPage.locator('.zhao-order-card').count() === 2, zhaoName + ' 订单页实际加载两笔本人预约与状态');
            await zhaoPage.goto('http://127.0.0.1:8081/live.html'); await zhaoPage.getByRole('tab').last().click();
            await zhaoPage.locator('.zhao-review-card').first().waitFor(); zhaoPass(await zhaoPage.locator('.zhao-review-card').count() === 12, zhaoName + ' 现场评价面板实际加载12条流程评价');
            if (zhaoName === 'Chrome') await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-reviews-populated.jpg'), type: 'jpeg', quality: 60 });
            await zhaoPage.goto('http://127.0.0.1:8081/list.html?category=comedy'); await zhaoPage.locator('.zhao-catalog-card').first().waitFor();
            zhaoPass(await zhaoPage.locator('.zhao-catalog-card').count() === 3, zhaoName + ' 先前空白的喜剧分类已显示3条来源资料');
            await zhaoPage.goto('http://127.0.0.1:8081/venues.html'); await zhaoPage.locator('.zhao-venue-result').first().waitFor();
            await Promise.all([zhaoPage.waitForResponse(zhaoReply => zhaoReply.url().includes('/api/venues?') && new URL(zhaoReply.url()).searchParams.get('type') === 'cinema'), zhaoPage.locator('#zhao-venue-type').selectOption('cinema')]);
            await zhaoPage.waitForFunction(() => document.querySelectorAll('.zhao-venue-result').length === 3);
            zhaoPass(true, zhaoName + ' 影院类型筛选通过真实API显示3家影院');
          }
          zhaoPass(zhaoErrors.length === 0 && await zhaoPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), zhaoName + ' ' + (zhaoAdmin ? '后台' : '前台') + '无脚本异常/水平溢出');
        } finally {
          if (zhaoToken) await fetch('http://127.0.0.1:8081/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoToken } });
          await zhaoContext.close();
        }
      }
    } finally { await zhaoBrowser.close(); }
  }
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore); zhaoPass(true, '只读验证后12表/71素材/私有配置仍与本轮验证前一致');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-browser-check.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() }, zhaoPassed: true, zhaoChecks, zhaoCounts, zhaoOrderStatuses: zhaoStatuses.split('\n').map(zhaoLine => zhaoLine.split('\t')), zhaoCloudCalls: 0, zhaoBusinessWrites: 0 }, null, 2) + '\n');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
