// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { zhaoEventFields } = require('../zhao-validation');

function zhaoApplyContent(zhaoDb) {
  if (zhaoDb.prepare("SELECT 1 FROM zhao_config WHERE zhao_key = 'zhao_discovery_content_version'").get()) return;
  const zhaoData = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(__dirname, '../data/zhao-discovery.json'), 'utf8'));
  const zhaoCategories = new Map();
  for (const zhaoCategory of zhaoData.zhaoCategories) {
    let zhaoExisting = zhaoDb.prepare('SELECT zhao_id FROM zhao_categories WHERE zhao_id = ? OR zhao_name = ? ORDER BY zhao_id = ? DESC LIMIT 1').get(zhaoCategory.zhaoId, zhaoCategory.zhaoName, zhaoCategory.zhaoId);
    if (!zhaoExisting) {
      zhaoDb.prepare('INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES (?, ?, ?)').run(zhaoCategory.zhaoId, zhaoCategory.zhaoName, zhaoCategory.zhaoSort);
      zhaoExisting = { zhao_id: zhaoCategory.zhaoId };
    }
    zhaoCategories.set(zhaoCategory.zhaoId, zhaoExisting.zhao_id);
  }
  for (const zhaoItem of zhaoData.zhaoEvents) {
    if (zhaoDb.prepare('SELECT 1 FROM zhao_events WHERE zhao_id = ?').get(zhaoItem.zhaoId)) continue;
    const zhaoVenueId = zhaoItem.zhaoVenueId && zhaoDb.prepare('SELECT 1 FROM zhao_venues WHERE zhao_id = ?').get(zhaoItem.zhaoVenueId) ? zhaoItem.zhaoVenueId : null;
    const zhaoFields = zhaoEventFields(zhaoDb, { ...zhaoItem, zhaoCategory: zhaoCategories.get(zhaoItem.zhaoCategory), zhaoVenueId });
    const zhaoRow = { zhao_id: zhaoItem.zhaoId, ...zhaoFields, zhao_created_at: '2026-12-15T00:00:00.000Z' };
    zhaoDb.prepare('INSERT INTO zhao_events (' + Object.keys(zhaoRow).join(', ') + ') VALUES (' + Object.keys(zhaoRow).map(() => '?').join(', ') + ')').run(...Object.values(zhaoRow));
  }
  zhaoDb.prepare('INSERT INTO zhao_config (zhao_key, zhao_value) VALUES (?, ?)').run('zhao_discovery_content_version', '1');
}

module.exports = { zhaoApplyContent };
