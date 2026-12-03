// 文件：src/db/init.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：数据库初始化入口，执行 init.sql 建表并调用 seed.js 写入演示数据（npm run db:init）

import zhaoFs from 'node:fs';
import zhaoPath from 'node:path';
import { fileURLToPath } from 'node:url';
import { zhaoDb, ZHAO_DB_PATH } from './db.js';
import { zhaoSeed } from './seed.js';

const zhaoDirname = zhaoPath.dirname(fileURLToPath(import.meta.url));
const ZHAO_SQL_PATH = zhaoPath.join(zhaoDirname, 'init.sql');

try {
  const zhaoSql = zhaoFs.readFileSync(ZHAO_SQL_PATH, 'utf8');
  zhaoDb.exec(zhaoSql);
  console.log('[zhaoInit] 建表完成：init.sql 执行成功');

  zhaoSeed();
  console.log(`[zhaoInit] 数据库初始化完成：${ZHAO_DB_PATH}`);
} catch (zhaoError) {
  console.error('[zhaoInit] 数据库初始化失败：', zhaoError);
  process.exitCode = 1;
}
