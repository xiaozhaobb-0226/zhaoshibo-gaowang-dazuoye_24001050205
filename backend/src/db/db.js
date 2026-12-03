// 文件：src/db/db.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：使用 node:sqlite 的 DatabaseSync 创建数据库单例，开启外键约束并导出 zhaoDb

import zhaoFs from 'node:fs';
import zhaoPath from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

// 当前文件所在目录（src/db）
const zhaoDirname = zhaoPath.dirname(fileURLToPath(import.meta.url));
// 数据库文件固定放在 backend/data 目录下
const ZHAO_DATA_DIR = zhaoPath.resolve(zhaoDirname, '../../data');
const ZHAO_DB_PATH = zhaoPath.join(ZHAO_DATA_DIR, 'shibo-damai.db');

// 确保数据目录存在，否则 DatabaseSync 无法创建数据库文件
if (!zhaoFs.existsSync(ZHAO_DATA_DIR)) {
  zhaoFs.mkdirSync(ZHAO_DATA_DIR, { recursive: true });
}

// 数据库单例：整个进程共用同一个连接
const zhaoDb = new DatabaseSync(ZHAO_DB_PATH);

// 开启外键约束，保证关联数据一致性
zhaoDb.exec('PRAGMA foreign_keys = ON;');

export { zhaoDb, ZHAO_DB_PATH, ZHAO_DATA_DIR };
export default zhaoDb;
