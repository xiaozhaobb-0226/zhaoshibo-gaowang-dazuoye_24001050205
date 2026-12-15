// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
const zhaoUrlLine = zhaoPrivate.split(/\r?\n/u).find((zhaoLine) => zhaoLine.startsWith('spring.datasource.url='));
const zhaoUrl = new URL((process.env.ZHAO_MYSQL_URL || (zhaoUrlLine ? zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.url') : 'jdbc:mysql://127.0.0.1:3306/zhao_damai_web')).replace(/^jdbc:/u, ''));
const zhaoDatabase = decodeURIComponent(zhaoUrl.pathname.slice(1)); zhaoAssert.match(zhaoDatabase, /^zhao_[a-z0-9_]+$/u);
const zhaoExecutable = process.env.ZHAO_MYSQLDUMP || 'C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe';
const zhaoTables = ['zhao_users', 'zhao_categories', 'zhao_venues', 'zhao_events', 'zhao_banners', 'zhao_orders', 'zhao_reviews', 'zhao_favorites', 'zhao_files', 'zhao_videos', 'zhao_sample_orders', 'zhao_sample_reviews'];
const zhaoPublicTables = ['zhao_categories', 'zhao_venues', 'zhao_events', 'zhao_banners', 'zhao_videos'];
const zhaoArgs = ['--no-defaults', '--host=' + zhaoUrl.hostname, '--port=' + (zhaoUrl.port || '3306'), '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--default-character-set=utf8mb4', '--no-tablespaces', '--set-gtid-purged=OFF', '--skip-comments', '--skip-triggers'];
const zhaoDump = (zhaoOptions, zhaoNames) => {
  const zhaoResult = zhaoChild.spawnSync(zhaoExecutable, [...zhaoArgs, ...zhaoOptions, zhaoDatabase, ...zhaoNames], { env: { ...process.env, MYSQL_PWD: zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') }, encoding: 'utf8', timeout: 30000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  zhaoAssert.equal(zhaoResult.status, 0, '公开资料导出失败；请检查MySQL工具及本机配置，不输出含连接信息的原始错误。'); return zhaoResult.stdout;
};
const zhaoSchema = zhaoDump(['--no-data', '--skip-add-drop-table'], zhaoTables);
const zhaoData = zhaoDump(['--no-create-info', '--skip-add-locks', '--skip-disable-keys', '--skip-extended-insert', '--complete-insert', '--insert-ignore', '--single-transaction'], zhaoPublicTables);
zhaoAssert.ok(!/INSERT(?: IGNORE)? INTO `zhao_(?:users|orders|reviews|favorites|files|sample_orders|sample_reviews)`/u.test(zhaoData));
const zhaoOutput = '-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15\n-- Public catalog snapshot only. No users, password hashes, orders, reviews, uploads or optional examples.\n-- Create an EMPTY database and configure the application locally. Do not import into an existing user database.\n-- Use Flyway on the empty database first, then import ONLY the data file below.\n' + zhaoSchema;
const zhaoDirectory = zhaoPath.join(zhaoRoot, 'backend/java/database'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-public-schema.sql'), zhaoOutput.trimEnd() + '\n', 'utf8');
zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-public-data.sql'), '-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15\n-- Import once into a fresh Flyway-initialized database. Never overwrite existing records.\n' + zhaoData.trimEnd() + '\n', 'utf8');
console.log('Exported 12 table definitions and public catalog data from 5 tables; all private and generated rows excluded.');
