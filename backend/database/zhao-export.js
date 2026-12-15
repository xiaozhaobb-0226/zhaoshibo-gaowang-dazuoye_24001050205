// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
const { zhaoOpenDatabase } = require('../zhao-database');

function zhaoExportDatabase(zhaoDb) {
  const zhaoTables = ['zhao_categories', 'zhao_users', 'zhao_venues', 'zhao_events', 'zhao_live_posts', 'zhao_favorites', 'zhao_sessions', 'zhao_config'];
  const zhaoLines = ['-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15', '-- 从真实SQLite示例库导出。仅包含课程种子数据，无默认管理员、有效登录口令或有效会话。', 'PRAGMA foreign_keys = ON;', 'BEGIN IMMEDIATE;'];
  const zhaoQuote = (zhaoValue) => zhaoValue === null ? 'NULL' : typeof zhaoValue === 'number' ? String(zhaoValue) : `'${String(zhaoValue).replaceAll("'", "''")}'`;
  for (const zhaoTable of zhaoTables) {
    zhaoLines.push(zhaoDb.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?").get(zhaoTable).sql + ';');
    for (const zhaoRow of zhaoDb.prepare(`SELECT * FROM ${zhaoTable} ORDER BY rowid`).all()) zhaoLines.push(`INSERT INTO ${zhaoTable} (${Object.keys(zhaoRow).join(', ')}) VALUES (${Object.values(zhaoRow).map(zhaoQuote).join(', ')});`);
  }
  for (const zhaoIndex of zhaoDb.prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL ORDER BY name").all()) zhaoLines.push(zhaoIndex.sql + ';');
  zhaoLines.push('COMMIT;');
  return zhaoLines.join('\n') + '\n';
}

if (require.main === module) {
  if (!process.argv.includes('--demo')) { console.error('仅允许 --demo 导出新建种子库，避免将真实账号和会话发布到仓库'); process.exitCode = 1; }
  else { const zhaoDb = zhaoOpenDatabase(':memory:'); try { process.stdout.write(zhaoExportDatabase(zhaoDb)); } finally { zhaoDb.close(); } }
}

module.exports = { zhaoExportDatabase };
