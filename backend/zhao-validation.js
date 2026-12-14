// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { zhaoRequire, zhaoText, zhaoAllowedKeys } = require('./zhao-security');

function zhaoNumber(zhaoValue, zhaoName, zhaoMax = 1000000) { zhaoRequire(typeof zhaoValue === 'number' && Number.isFinite(zhaoValue) && zhaoValue >= 0 && zhaoValue <= zhaoMax, `${zhaoName}必须为0–${zhaoMax}之间的数值`); return zhaoValue; }
function zhaoId(zhaoValue) { const zhaoResult = zhaoText(zhaoValue, 'ID', 1, 64); zhaoRequire(/^[a-z0-9][a-z0-9_-]*$/.test(zhaoResult), 'ID仅支持小写字母数字、下划线和连字符'); return zhaoResult; }
function zhaoBoolean(zhaoValue, zhaoFallback = false) { if (zhaoValue === undefined) return Number(zhaoFallback); zhaoRequire(typeof zhaoValue === 'boolean', '布尔字段必须是true或false'); return Number(zhaoValue); }
function zhaoArray(zhaoValue) { zhaoRequire(Array.isArray(zhaoValue) && zhaoValue.length <= 20 && zhaoValue.every((zhaoItem) => typeof zhaoItem === 'string' && zhaoItem.length > 0 && zhaoItem.length <= 40), '标签应为最多20项的短字符串数组'); return JSON.stringify(zhaoValue); }
function zhaoOptionalText(zhaoValue, zhaoName, zhaoMax = 100) { return zhaoValue === undefined || zhaoValue === '' ? '' : zhaoText(zhaoValue, zhaoName, 0, zhaoMax); }
function zhaoAccountFields(zhaoBody) {
  const zhaoUsername = zhaoText(zhaoBody.zhaoUsername, '用户名', 4, 32);
  zhaoRequire(/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(zhaoUsername), '用户名须以字母开头，仅包含字母数字下划线');
  const zhaoEmail = zhaoText(zhaoBody.zhaoEmail, '邮箱', 3, 100);
  zhaoRequire(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zhaoEmail), '邮箱格式无效');
  return { zhao_username: zhaoUsername, zhao_email: zhaoEmail, zhao_display_name: zhaoText(zhaoBody.zhaoDisplayName ?? zhaoUsername, '昵称', 2, 32) };
}

function zhaoCategoryFields(zhaoBody) {
  zhaoAllowedKeys(zhaoBody, ['zhaoId', 'zhaoName', 'zhaoSort']);
  const zhaoSort = zhaoNumber(zhaoBody.zhaoSort ?? 0, '排序', 10000);
  zhaoRequire(Number.isInteger(zhaoSort), '排序须为整数');
  return { zhao_name: zhaoText(zhaoBody.zhaoName, '分类名称', 1, 40), zhao_sort: zhaoSort };
}

function zhaoEventFields(zhaoDb, zhaoBody) {
  zhaoAllowedKeys(zhaoBody, ['zhaoId', 'zhaoCategory', 'zhaoVenueId', 'zhaoKind', 'zhaoTitle', 'zhaoTag', 'zhaoImage', 'zhaoPrice', 'zhaoCity', 'zhaoVenue', 'zhaoDate', 'zhaoDescription', 'zhaoBadge', 'zhaoAction', 'zhaoPresale', 'zhaoWant']);
  const zhaoCategory = zhaoId(zhaoBody.zhaoCategory);
  zhaoRequire(zhaoDb.prepare('SELECT 1 FROM zhao_categories WHERE zhao_id = ?').get(zhaoCategory), '分类不存在');
  const zhaoVenueId = zhaoBody.zhaoVenueId === undefined || zhaoBody.zhaoVenueId === null ? null : zhaoId(zhaoBody.zhaoVenueId);
  if (zhaoVenueId) zhaoRequire(zhaoDb.prepare('SELECT 1 FROM zhao_venues WHERE zhao_id = ?').get(zhaoVenueId), '场馆不存在');
  const zhaoKind = zhaoBody.zhaoKind || 'event';
  zhaoRequire(['event', 'movie'].includes(zhaoKind), '类型须为event或movie');
  const zhaoImage = zhaoText(zhaoBody.zhaoImage, '图片文件名', 1, 150);
  zhaoRequire(/^zhao-[a-z0-9-]+\.(jpg|png|webp|svg)$/.test(zhaoImage) && zhaoFs.existsSync(zhaoPath.join(__dirname, '..', 'assests', 'images', zhaoImage)), '必须使用已存在的本地图片文件名');
  const zhaoDate = zhaoBody.zhaoDate ?? null;
  zhaoRequire(zhaoDate === null || (typeof zhaoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(zhaoDate) && Number.isFinite(Date.parse(zhaoDate)) && new Date(zhaoDate).toISOString().slice(0, 10) === zhaoDate), '日期须为有效YYYY-MM-DD或null');
  const zhaoExtra = {};
  if (zhaoBody.zhaoAction !== undefined) zhaoExtra.zhaoAction = zhaoText(zhaoBody.zhaoAction, '按钮文字', 1, 10);
  if (zhaoBody.zhaoWant !== undefined) zhaoExtra.zhaoWant = zhaoText(zhaoBody.zhaoWant, '演示想看文案', 1, 30);
  if (zhaoBody.zhaoPresale !== undefined) zhaoExtra.zhaoPresale = Boolean(zhaoBoolean(zhaoBody.zhaoPresale));
  return { zhao_category_id: zhaoCategory, zhao_venue_id: zhaoVenueId, zhao_kind: zhaoKind, zhao_title: zhaoText(zhaoBody.zhaoTitle, '标题', 2, 200), zhao_tag: zhaoText(zhaoBody.zhaoTag, '分类标签', 1, 30), zhao_image: zhaoImage, zhao_price_cents: Math.round(zhaoNumber(zhaoBody.zhaoPrice, '价格') * 100), zhao_city: zhaoOptionalText(zhaoBody.zhaoCity, '城市', 40), zhao_venue_text: zhaoOptionalText(zhaoBody.zhaoVenue, '场馆名', 100), zhao_date: zhaoDate, zhao_description: zhaoText(zhaoBody.zhaoDescription, '详情内容', 1, 8000), zhao_badge: zhaoOptionalText(zhaoBody.zhaoBadge, '角标', 30), zhao_extra: JSON.stringify(zhaoExtra) };
}

function zhaoVenueFields(zhaoBody) {
  zhaoAllowedKeys(zhaoBody, ['zhaoId', 'zhaoType', 'zhaoName', 'zhaoCity', 'zhaoDistrict', 'zhaoBrand', 'zhaoAddress', 'zhaoDistance', 'zhaoPrice', 'zhaoMemberPrice', 'zhaoRecommended', 'zhaoOffers', 'zhaoServices', 'zhaoDescription', 'zhaoHours']);
  zhaoRequire(['cinema', 'venue'].includes(zhaoBody.zhaoType), '场馆类型须为cinema或venue');
  return { zhao_type: zhaoBody.zhaoType, zhao_name: zhaoText(zhaoBody.zhaoName, '场馆名称', 2, 150), zhao_city: zhaoText(zhaoBody.zhaoCity, '城市', 1, 40), zhao_district: zhaoText(zhaoBody.zhaoDistrict, '区域', 1, 40), zhao_brand: zhaoText(zhaoBody.zhaoBrand, '品牌', 1, 40), zhao_address: zhaoText(zhaoBody.zhaoAddress, '地址', 1, 300), zhao_distance_m: Math.round(zhaoNumber(zhaoBody.zhaoDistance, '演示距离', 100000) * 1000), zhao_price_cents: Math.round(zhaoNumber(zhaoBody.zhaoPrice, '价格') * 100), zhao_member_price_cents: zhaoBody.zhaoMemberPrice === undefined || zhaoBody.zhaoMemberPrice === null ? null : Math.round(zhaoNumber(zhaoBody.zhaoMemberPrice, '会员价') * 100), zhao_recommended: zhaoBoolean(zhaoBody.zhaoRecommended), zhao_offers: zhaoArray(zhaoBody.zhaoOffers || []), zhao_services: zhaoArray(zhaoBody.zhaoServices || []), zhao_description: zhaoText(zhaoBody.zhaoDescription, '场馆介绍', 1, 4000), zhao_hours: zhaoText(zhaoBody.zhaoHours, '营业时间', 1, 100) };
}

module.exports = { zhaoId, zhaoBoolean, zhaoAccountFields, zhaoCategoryFields, zhaoEventFields, zhaoVenueFields };
