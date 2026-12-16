// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoNet = require('node:net');
const zhaoCrypto = require('node:crypto');
const zhaoOs = require('node:os');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoPolicy, zhaoMysql } = require('./zhao-data-utils');
async function zhaoFreePort() {
  const zhaoListener = zhaoNet.createServer();
  await new Promise((zhaoResolve, zhaoReject) => { zhaoListener.once('error', zhaoReject); zhaoListener.listen(0, '127.0.0.1', zhaoResolve); });
  const zhaoPort = zhaoListener.address().port;
  await new Promise((zhaoResolve) => zhaoListener.close(zhaoResolve));
  zhaoAssert.notEqual(zhaoPort, 3306); return zhaoPort;
}
function zhaoColumns(zhaoConfig) {
  return zhaoMysql("SELECT CONCAT(TABLE_NAME,':',COLUMN_NAME,':',COLUMN_TYPE,':',IS_NULLABLE,':',COALESCE(COLUMN_DEFAULT,'<NULL>')) FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION", zhaoConfig);
}
async function zhaoRestoreCheck(zhaoPass, zhaoExercise) {
  const zhaoWork = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-isolated-mysql-'));
  const zhaoData = zhaoPath.join(zhaoWork, 'data'); zhaoFs.mkdirSync(zhaoData);
  const zhaoExecutable = process.env.ZHAO_MYSQLD || 'C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqld.exe';
  const zhaoBase = zhaoPath.dirname(zhaoPath.dirname(zhaoExecutable));
  const zhaoPort = await zhaoFreePort(), zhaoPassword = zhaoCrypto.randomBytes(32).toString('hex');
  const zhaoInit = zhaoChild.spawnSync(zhaoExecutable, ['--no-defaults', '--initialize-insecure', '--basedir=' + zhaoBase, '--datadir=' + zhaoData], { windowsHide: true, encoding: 'utf8', timeout: 120000, maxBuffer: 2 * 1024 * 1024 });
  zhaoAssert.equal(zhaoInit.status, 0, '隔离MySQL初始化失败；未使用或修改正式库');
  zhaoPass(true, '全新本机临时MySQL数据目录初始化成功，独立随机端口非3306');
  const zhaoInitFile = zhaoPath.join(zhaoWork, 'zhao-init.sql');
  zhaoFs.writeFileSync(zhaoInitFile, "ALTER USER 'root'@'localhost' IDENTIFIED BY '" + zhaoPassword + "';\nCREATE DATABASE zhao_damai_web CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;\n", { mode: 0o600 });
  const zhaoIdentity = process.env.USERDOMAIN + '\\' + process.env.USERNAME;
  const zhaoAcl = zhaoChild.spawnSync('icacls.exe', [zhaoInitFile, '/inheritance:r', '/grant:r', zhaoIdentity + ':(F)'], { windowsHide: true, encoding: 'utf8' });
  zhaoAssert.equal(zhaoAcl.status, 0, '隔离服务的随机凭据文件权限设置失败，未启动隔离服务');
  const zhaoLog = zhaoFs.openSync(zhaoPath.join(zhaoWork, 'zhao-server.log'), 'a');
  let zhaoServer, zhaoExited, zhaoReady = false;
  const zhaoConfig = { zhaoHost: '127.0.0.1', zhaoPort: String(zhaoPort), zhaoUsername: 'root', zhaoPassword, zhaoDatabase: 'zhao_damai_web' };
  try {
    zhaoServer = zhaoChild.spawn(zhaoExecutable, ['--no-defaults', '--console', '--basedir=' + zhaoBase.replaceAll('\\', '/'), '--datadir=' + zhaoData.replaceAll('\\', '/'), '--port=' + zhaoPort, '--bind-address=127.0.0.1', '--mysqlx=OFF', '--innodb-buffer-pool-size=64M', '--max-connections=10', '--init-file=' + zhaoInitFile.replaceAll('\\', '/')], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    zhaoServer.stdout.on('data', (zhaoBytes) => zhaoFs.writeSync(zhaoLog, zhaoBytes));
    zhaoServer.stderr.on('data', (zhaoBytes) => zhaoFs.writeSync(zhaoLog, zhaoBytes));
    zhaoExited = new Promise((zhaoResolve) => { zhaoServer.once('exit', zhaoResolve); zhaoServer.once('error', () => zhaoResolve(-1)); });
    for (let zhaoIndex = 0; zhaoIndex < 60; zhaoIndex += 1) {
      await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 500));
      if (zhaoServer.exitCode !== null) break;
      try { const zhaoActualData = zhaoMysql('SELECT @@datadir', zhaoConfig); zhaoAssert.equal(zhaoPath.resolve(zhaoActualData), zhaoPath.resolve(zhaoData)); zhaoReady = true; break; } catch { continue; }
    }
    zhaoAssert.ok(zhaoReady, '隔离MySQL未就绪，退出码' + zhaoServer.exitCode + '；正式3306不受影响');
    zhaoFs.unlinkSync(zhaoInitFile);
    zhaoPass(true, '隔离实例数据目录身份核实，随机凭据仅本机且初始化文件已移除');
    const zhaoMigrations = zhaoPolicy.zhaoMigrations.map((zhaoName) => zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/src/main/resources/db/migration', zhaoName), 'utf8')).join('\n');
    zhaoMysql(zhaoMigrations, zhaoConfig);
    zhaoPass(Number(zhaoMysql('SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()', zhaoConfig)) === 12, '隔离实例顺序重放V1—V4 SQL创建12张表，不冒称运行了Flyway程序');
    const zhaoDataSql = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-public-data.sql'), 'utf8');
    zhaoMysql(zhaoDataSql, zhaoConfig);
    const zhaoCounts = {};
    for (const zhaoTable of zhaoPolicy.zhaoPublicTables) zhaoCounts[zhaoTable] = Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoConfig));
    const zhaoExport = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-public-export.json'), 'utf8'));
    zhaoPass(JSON.stringify(zhaoCounts) === JSON.stringify(zhaoExport.zhaoPublicRows), '公开SQL实际还原数量与导出清单一致：' + JSON.stringify(zhaoCounts));
    for (const zhaoTable of [...zhaoPolicy.zhaoPrivateTables, ...zhaoPolicy.zhaoHistoricalTables]) zhaoAssert.equal(Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoConfig)), 0);
    zhaoPass(true, '新库未导入用户/订单/评价/收藏/上传及历史生成行');
    const zhaoEventId = zhaoMysql('SELECT zhao_id FROM zhao_events ORDER BY zhao_id LIMIT 1', zhaoConfig);
    zhaoMysql("UPDATE zhao_events SET zhao_title='隔离库管理员修改保留校验' WHERE zhao_id='" + zhaoEventId + "'", zhaoConfig);
    zhaoMysql(zhaoDataSql, zhaoConfig);
    zhaoPass(zhaoMysql("SELECT zhao_title FROM zhao_events WHERE zhao_id='" + zhaoEventId + "'", zhaoConfig) === '隔离库管理员修改保留校验', '重复导入不覆盖既有ID的管理员修改，不新增重复内容');
    for (const [zhaoTable, zhaoCount] of Object.entries(zhaoCounts)) zhaoAssert.equal(Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoConfig)), zhaoCount);
    const zhaoExpectFailure = (zhaoSql, zhaoCode, zhaoMessage) => {
      let zhaoActual = 0; try { zhaoMysql(zhaoSql, zhaoConfig); } catch (zhaoError) { zhaoActual = zhaoError.zhaoMysqlCode; }
      zhaoPass(zhaoActual === zhaoCode, zhaoMessage);
    };
    zhaoMysql("START TRANSACTION; INSERT INTO zhao_users VALUES ('zhao-test-user','zhaoTestStage05','stage05@invalid.example','隔离约束校验','not-a-login-hash-isolated-only','user',1,NOW(3)); INSERT INTO zhao_orders VALUES ('zhao-test-order','zhao-test-user','" + zhaoEventId + "','隔离约束测试，非真实交易','zhao-art-stage.svg',1,12.34,12.34,'completed','zhao-test-request-key','仅隔离实例约束测试',NOW(3),NOW(3)); INSERT INTO zhao_reviews VALUES ('zhao-test-review','zhao-test-order','zhao-test-user','" + zhaoEventId + "',5,'隔离约束夹具，不是用户口碑',NOW(3)); INSERT INTO zhao_favorites VALUES ('zhao-test-favorite','zhao-test-user','" + zhaoEventId + "'); INSERT INTO zhao_files VALUES ('zhao-test-file','zhao-test-user','zhao-test-not-uploaded.png',1,NOW(3)); INSERT INTO zhao_sample_orders VALUES ('zhao-test-history-order','历史表约束夹具','不是实际账号',1,0,'completed','仅隔离库验证'); INSERT INTO zhao_sample_reviews VALUES ('zhao-test-history-review','zhao-test-history-order',5,'仅隔离表约束夹具'); COMMIT;", zhaoConfig);
    const zhaoFixtureCounts = {};
    for (const zhaoTable of [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables]) zhaoFixtureCounts[zhaoTable] = Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoConfig));
    zhaoPass(Object.values(zhaoFixtureCounts).every((zhaoCount) => zhaoCount > 0), '仅隔离实例12表均有可验证记录；测试用户不可登录、上传行不是实际上传证据');
    zhaoExpectFailure("UPDATE zhao_events SET zhao_category='zhao-missing-category' WHERE zhao_id='" + zhaoEventId + "'", 1452, 'MySQL真实外键拒绝不存在的分类');
    zhaoExpectFailure("UPDATE zhao_events SET zhao_price=-1 WHERE zhao_id='" + zhaoEventId + "'", 3819, 'MySQL真实CHECK拒绝负价格');
    zhaoExpectFailure("UPDATE zhao_orders SET zhao_quantity=7 WHERE zhao_id='zhao-test-order'", 3819, 'MySQL真实CHECK拒绝超出1—6的预约人数');
    zhaoExpectFailure("UPDATE zhao_orders SET zhao_status='paid' WHERE zhao_id='zhao-test-order'", 3819, 'MySQL真实CHECK拒绝不存在的支付订单状态');
    zhaoExpectFailure("UPDATE zhao_reviews SET zhao_rating=6 WHERE zhao_id='zhao-test-review'", 3819, 'MySQL真实CHECK拒绝超出1—5的评分');
    zhaoExpectFailure("INSERT INTO zhao_reviews SELECT 'zhao-test-review-duplicate',zhao_order_id,zhao_user_id,zhao_event_id,zhao_rating,zhao_content,zhao_created_at FROM zhao_reviews WHERE zhao_id='zhao-test-review'", 1062, 'MySQL真实唯一索引拒绝同一订单第二条评价');
    zhaoExpectFailure("INSERT INTO zhao_orders SELECT 'zhao-test-order-duplicate',zhao_user_id,zhao_event_id,zhao_title,zhao_image,zhao_quantity,zhao_unit_price,zhao_amount,zhao_status,zhao_request_key,zhao_note,zhao_created_at,zhao_updated_at FROM zhao_orders WHERE zhao_id='zhao-test-order'", 1062, 'MySQL真实唯一索引拒绝同用户重复幂等键');
    zhaoExpectFailure("DELETE FROM zhao_events WHERE zhao_id='" + zhaoEventId + "'", 1451, 'MySQL真实引用约束保护有订单或轮播的内容');
    const zhaoReference = { ...zhaoConfig, zhaoDatabase: 'zhao_schema_reference' };
    zhaoMysql('CREATE DATABASE zhao_schema_reference CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci', zhaoConfig);
    zhaoMysql(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-public-schema.sql'), 'utf8'), zhaoReference);
    zhaoPass(zhaoColumns(zhaoConfig) === zhaoColumns(zhaoReference), '公开结构快照与V1—V4重建的全部列/类型/空值/默认值一致');
    if (zhaoExercise) await zhaoExercise(zhaoConfig, zhaoWork);
    return { zhaoPublicRowsRestored: zhaoCounts, zhaoFixtureTableCount: Object.keys(zhaoFixtureCounts).length, zhaoLiveDatabaseTouched: false, zhaoScope: 'separate local MySQL data directory and random loopback port; SQL constraints only, not real accounts/orders/reviews/uploads/auth or HTTP evidence' };
  } finally {
    if (zhaoServer && zhaoServer.exitCode === null) {
      if (zhaoReady) {
        const zhaoActualData = zhaoMysql('SELECT @@datadir', zhaoConfig); zhaoAssert.equal(zhaoPath.resolve(zhaoActualData), zhaoPath.resolve(zhaoData));
        zhaoMysql('SHUTDOWN', zhaoConfig);
        const zhaoStopped = await Promise.race([zhaoExited.then(() => true), new Promise((zhaoResolve) => setTimeout(() => zhaoResolve(false), 15000))]);
        zhaoAssert.ok(zhaoStopped, '隔离实例未按时关闭，请核对本机私有测试日志');
        zhaoPass(true, '仅已核实的隔离实例通过SQL正常关闭，正式3306/8081未停止');
      } else { zhaoServer.kill(); await zhaoExited; }
    }
    zhaoFs.closeSync(zhaoLog);
    if (zhaoFs.existsSync(zhaoInitFile)) zhaoFs.unlinkSync(zhaoInitFile);
  }
}
module.exports = { zhaoRestoreCheck };
