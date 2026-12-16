// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoPolicy = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/data/zhao-data-policy.json'), 'utf8'));
const zhaoShanghaiDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
function zhaoConnection() {
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoUrlLine = zhaoPrivate.split(/\r?\n/u).find((zhaoLine) => zhaoLine.startsWith('spring.datasource.url='));
  const zhaoUrl = new URL((process.env.ZHAO_MYSQL_URL || (zhaoUrlLine ? zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.url') : 'jdbc:mysql://127.0.0.1:3306/zhao_damai_web')).replace(/^jdbc:/u, ''));
  zhaoAssert.ok(['127.0.0.1', 'localhost'].includes(zhaoUrl.hostname) && zhaoUrl.pathname === '/' + zhaoPolicy.zhaoDatabase && !zhaoUrl.username && !zhaoUrl.password, '仅允许本人本机统一项目库，不连接其他数据库');
  return { zhaoHost: zhaoUrl.hostname, zhaoPort: zhaoUrl.port || '3306', zhaoDatabase: zhaoPolicy.zhaoDatabase, zhaoUsername: zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), zhaoPassword: process.env.ZHAO_MYSQL_PASSWORD || zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') };
}
function zhaoMysql(zhaoSql, zhaoConfig = zhaoConnection()) {
  const zhaoResult = zhaoChild.spawnSync(process.env.ZHAO_MYSQL || 'C:/Program Files/MySQL/MySQL Server 9.2/bin/mysql.exe', ['--no-defaults', '--protocol=TCP', '--host=' + zhaoConfig.zhaoHost, '--port=' + zhaoConfig.zhaoPort, '--user=' + zhaoConfig.zhaoUsername, '--database=' + zhaoConfig.zhaoDatabase, '--default-character-set=utf8mb4', '--batch', '--raw', '--skip-column-names'], { input: zhaoSql, encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, MYSQL_PWD: zhaoConfig.zhaoPassword } });
  if (zhaoResult.status !== 0) { const zhaoError = new Error('MySQL数据校验失败，不输出口令或SQL原始错误'); zhaoError.zhaoMysqlCode = Number(zhaoResult.stderr?.match(/ERROR (\d+)/u)?.[1] || 0); throw zhaoError; }
  return zhaoResult.stdout.trim();
}
function zhaoRows(zhaoTable, zhaoConfig) {
  zhaoAssert.ok(zhaoPolicy.zhaoPublicTables.includes(zhaoTable), '禁止通过公开资料工具读取私有或历史样例表行');
  const zhaoColumns = zhaoMysql("SELECT COLUMN_NAME FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='" + zhaoTable + "' ORDER BY ORDINAL_POSITION", zhaoConfig).split(/\r?\n/u);
  zhaoAssert.ok(zhaoColumns.every((zhaoName) => /^zhao_[a-z0-9_]+$/u.test(zhaoName)));
  const zhaoFields = zhaoColumns.map((zhaoName) => "'" + zhaoName + "',`" + zhaoName + '`').join(',');
  return zhaoMysql('SELECT JSON_OBJECT(' + zhaoFields + ') FROM `' + zhaoTable + '` ORDER BY zhao_id', zhaoConfig).split(/\r?\n/u).filter(Boolean).map((zhaoLine) => JSON.parse(zhaoLine));
}
function zhaoPublicData(zhaoDump) {
  const zhaoStatements = zhaoDump.split(/\r?\n/u).filter((zhaoLine) => /^INSERT\s/iu.test(zhaoLine));
  zhaoAssert.ok(zhaoStatements.length > 0, '公开资料为空，拒绝生成成功快照');
  const zhaoCounts = {};
  for (const zhaoLine of zhaoStatements) {
    const zhaoMatch = zhaoLine.match(/^INSERT\s+(?:IGNORE\s+)?INTO\s+`(zhao_[a-z0-9_]+)`\s+\(.+\) VALUES \(.+\);$/u);
    zhaoAssert.ok(zhaoMatch && zhaoPolicy.zhaoPublicTables.includes(zhaoMatch[1]), '导出包含非公开表或非预期SQL');
    zhaoCounts[zhaoMatch[1]] = (zhaoCounts[zhaoMatch[1]] || 0) + 1;
  }
  const zhaoSql = '-- 姓名：赵士渤；学号：24001050205；时间：' + zhaoShanghaiDate() + '\n-- Public catalog only; no accounts, transactions, reviews, uploads or historical generated rows.\n-- Use a fresh Flyway V1-V4 database. Duplicate keys are no-ops; invalid values and references fail.\nSET NAMES utf8mb4;\nSET @zhao_previous_sql_mode=@@SESSION.sql_mode;\nSET SESSION sql_mode=\'STRICT_TRANS_TABLES,NO_AUTO_VALUE_ON_ZERO,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION\';\nSTART TRANSACTION;\n' + zhaoStatements.map((zhaoLine) => zhaoLine.replace(/^INSERT\s+(?:IGNORE\s+)?INTO/u, 'INSERT INTO').replace(/;$/u, ' ON DUPLICATE KEY UPDATE `zhao_id`=`zhao_id`;')).join('\n') + '\nCOMMIT;\nSET SESSION sql_mode=@zhao_previous_sql_mode;\n';
  return { zhaoSql, zhaoCounts };
}
module.exports = { zhaoRoot, zhaoPolicy, zhaoShanghaiDate, zhaoConnection, zhaoMysql, zhaoRows, zhaoPublicData };
