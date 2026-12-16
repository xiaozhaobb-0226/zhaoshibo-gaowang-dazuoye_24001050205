// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoRoot, zhaoPolicy, zhaoShanghaiDate, zhaoConnection, zhaoPublicData, zhaoRows } = require('./zhao-data-utils');
function zhaoExport() {
  zhaoAssert.ok(process.argv.slice(2).length === 0, '导出不接受额外参数；输出目录可用ZHAO_EXPORT_DIR设置');
  const zhaoConfig = zhaoConnection();
  const zhaoTables = [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables];
  for (const zhaoTable of zhaoTables) zhaoAssert.match(zhaoTable, /^zhao_[a-z0-9_]+$/u);
  for (const zhaoTable of zhaoPolicy.zhaoPublicTables) zhaoAssert.ok(zhaoPolicy.zhaoActiveTables.includes(zhaoTable) && !zhaoPolicy.zhaoPrivateTables.includes(zhaoTable));
  for (const zhaoTable of zhaoPolicy.zhaoPublicTables) {
    const zhaoRecords = zhaoRows(zhaoTable, zhaoConfig).filter(zhaoRecord => !zhaoRecord.zhao_id.startsWith('zhao-acceptance'));
    for (const zhaoRecord of zhaoRecords) {
      zhaoAssert.ok(!/^zhao-(?:test|fixture|isolated)-/u.test(zhaoRecord.zhao_id), '存在隔离测试夹具，拒绝将其导出为公开业务');
      if ('zhao_source_url' in zhaoRecord) {
        const zhaoSource = new URL(zhaoRecord.zhao_source_url);
        zhaoAssert.ok(zhaoSource.protocol === 'https:' && !zhaoSource.username && !zhaoSource.password && !['example.org', 'example.com', 'localhost'].includes(zhaoSource.hostname), '公开资料来源无效或仍为测试来源');
      }
    }
  }
  const zhaoArgs = ['--no-defaults', '--host=' + zhaoConfig.zhaoHost, '--port=' + zhaoConfig.zhaoPort, '--user=' + zhaoConfig.zhaoUsername, '--default-character-set=utf8mb4', '--no-tablespaces', '--set-gtid-purged=OFF', '--skip-comments', '--skip-triggers'];
  const zhaoDump = (zhaoOptions, zhaoNames) => {
    const zhaoResult = zhaoChild.spawnSync(process.env.ZHAO_MYSQLDUMP || 'C:/Program Files/MySQL/MySQL Server 9.2/bin/mysqldump.exe', [...zhaoArgs, ...zhaoOptions, zhaoConfig.zhaoDatabase, ...zhaoNames], { env: { ...process.env, MYSQL_PWD: zhaoConfig.zhaoPassword }, encoding: 'utf8', timeout: 30000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
    zhaoAssert.equal(zhaoResult.status, 0, '公开导出失败，不输出含连接信息的原始错误'); return zhaoResult.stdout;
  };
  const zhaoSchema = zhaoDump(['--no-data', '--skip-add-drop-table'], zhaoTables).replace(/\r\n/gu, '\n');
  zhaoAssert.equal((zhaoSchema.match(/^CREATE TABLE `/gmu) || []).length, zhaoTables.length);
  zhaoAssert.ok(!/^\s*(?:INSERT|REPLACE|DROP|TRUNCATE)\s/imu.test(zhaoSchema), '结构快照不得带数据或删除语句');
  const zhaoRawData = zhaoDump(['--no-create-info', '--skip-add-locks', '--skip-disable-keys', '--skip-extended-insert', '--complete-insert', '--insert-ignore', '--order-by-primary', '--single-transaction', "--where=zhao_id NOT LIKE 'zhao-acceptance%'"], zhaoPolicy.zhaoPublicTables);
  const { zhaoSql, zhaoCounts } = zhaoPublicData(zhaoRawData);
  const zhaoSchemaOutput = '-- 姓名：赵士渤；学号：24001050205；时间：' + zhaoShanghaiDate() + '\n-- Schema reference only: 10 active tables and 2 retained historical tables. No row data.\n-- For a new application database use Flyway V1-V4, then import only zhao-public-data.sql.\n' + zhaoSchema.trimEnd() + '\n';
  const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EXPORT_DIR || zhaoPath.join(zhaoRoot, 'backend/java/database'));
  zhaoAssert.ok(zhaoDirectory.startsWith(zhaoRoot + zhaoPath.sep), '公开导出目录必须在当前项目内');
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-public-schema.sql'), zhaoSchemaOutput, 'utf8');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-public-data.sql'), zhaoSql, 'utf8');
  const zhaoHash = (zhaoText) => zhaoCrypto.createHash('sha256').update(zhaoText).digest('hex');
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-public-export.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExportedAt: new Date().toISOString() }, zhaoSchemaTables: zhaoTables, zhaoPublicRows: zhaoCounts, zhaoExcludedTables: [...zhaoPolicy.zhaoPrivateTables, ...zhaoPolicy.zhaoHistoricalTables], zhaoSchemaSha256: zhaoHash(zhaoSchemaOutput), zhaoDataSha256: zhaoHash(zhaoSql), zhaoForeignKeysEnabledDuringDataRestore: true, zhaoDuplicateKeysPreserveExistingRows: true }, null, 2) + '\n');
  console.log(JSON.stringify({ zhaoSchemaTables: zhaoTables.length, zhaoPublicRows: zhaoCounts, zhaoPrivateRowsExported: 0, zhaoBusinessWrites: 0 }));
}
if (require.main === module) { try { zhaoExport(); } catch (zhaoError) { console.error(zhaoError.message); process.exitCode = 1; } }
module.exports = { zhaoExport };
