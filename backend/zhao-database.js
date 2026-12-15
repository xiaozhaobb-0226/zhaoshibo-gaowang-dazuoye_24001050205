// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
const { DatabaseSync: zhaoDatabase } = require('node:sqlite');
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { zhaoApplyContent } = require('./database/zhao-content');

function zhaoOpenDatabase(zhaoFilename = process.env.ZHAO_DB_PATH || zhaoPath.join(__dirname, 'storage', 'zhao-damai.sqlite')) {
  if (zhaoFilename !== ':memory:') zhaoFs.mkdirSync(zhaoPath.dirname(zhaoPath.resolve(zhaoFilename)), { recursive: true });
  const zhaoDb = new zhaoDatabase(zhaoFilename);
  zhaoDb.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;');
  try {
    zhaoDb.exec('BEGIN IMMEDIATE');
    zhaoDb.exec(zhaoFs.readFileSync(zhaoPath.join(__dirname, 'database', 'zhao-schema.sql'), 'utf8'));
    const zhaoVersion = zhaoDb.prepare("SELECT zhao_value FROM zhao_config WHERE zhao_key = 'zhao_schema_version'").get();
    if (!zhaoVersion) zhaoDb.exec(zhaoFs.readFileSync(zhaoPath.join(__dirname, 'database', 'zhao-seed.sql'), 'utf8'));
    else if (JSON.parse(zhaoVersion.zhao_value) !== 1) throw new Error('数据库版本不兼容，请先备份并执行迁移');
    zhaoApplyContent(zhaoDb);
    zhaoDb.exec('COMMIT');
  } catch (zhaoError) { zhaoDb.exec('ROLLBACK'); zhaoDb.close(); throw zhaoError; }
  return zhaoDb;
}

function zhaoConfig(zhaoDb, zhaoKey) {
  const zhaoRow = zhaoDb.prepare('SELECT zhao_value FROM zhao_config WHERE zhao_key = ?').get(zhaoKey);
  return zhaoRow ? JSON.parse(zhaoRow.zhao_value) : null;
}

function zhaoEvent(zhaoRow) {
  return { zhaoId: zhaoRow.zhao_id, zhaoCategory: zhaoRow.zhao_category_id, zhaoVenueId: zhaoRow.zhao_venue_id, zhaoKind: zhaoRow.zhao_kind, zhaoTitle: zhaoRow.zhao_title, zhaoTag: zhaoRow.zhao_tag, zhaoImage: zhaoRow.zhao_image, zhaoPrice: zhaoRow.zhao_price_cents / 100, zhaoCity: zhaoRow.zhao_city, zhaoVenue: zhaoRow.zhao_venue_text, zhaoDate: zhaoRow.zhao_date, zhaoDescription: zhaoRow.zhao_description, zhaoBadge: zhaoRow.zhao_badge, ...JSON.parse(zhaoRow.zhao_extra) };
}

function zhaoVenue(zhaoRow) {
  return { zhaoId: zhaoRow.zhao_id, zhaoType: zhaoRow.zhao_type, zhaoName: zhaoRow.zhao_name, zhaoCity: zhaoRow.zhao_city, zhaoDistrict: zhaoRow.zhao_district, zhaoBrand: zhaoRow.zhao_brand, zhaoAddress: zhaoRow.zhao_address, zhaoDistance: zhaoRow.zhao_distance_m / 1000, zhaoPrice: zhaoRow.zhao_price_cents / 100, ...(zhaoRow.zhao_member_price_cents === null ? {} : { zhaoMemberPrice: zhaoRow.zhao_member_price_cents / 100 }), zhaoRecommended: Boolean(zhaoRow.zhao_recommended), zhaoOffers: JSON.parse(zhaoRow.zhao_offers), zhaoServices: JSON.parse(zhaoRow.zhao_services), zhaoDescription: zhaoRow.zhao_description, zhaoHours: zhaoRow.zhao_hours };
}

function zhaoPublicUser(zhaoRow) {
  return { zhaoId: zhaoRow.zhao_id, zhaoUsername: zhaoRow.zhao_username, zhaoEmail: zhaoRow.zhao_email, zhaoDisplayName: zhaoRow.zhao_display_name, zhaoRole: zhaoRow.zhao_role, zhaoActive: Boolean(zhaoRow.zhao_active), zhaoCreatedAt: zhaoRow.zhao_created_at };
}

module.exports = { zhaoOpenDatabase, zhaoConfig, zhaoEvent, zhaoVenue, zhaoPublicUser };
