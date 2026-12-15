// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
const { zhaoConfig, zhaoEvent, zhaoVenue } = require('./zhao-database');
const { zhaoRequire, zhaoPage, zhaoLike } = require('./zhao-security');

function zhaoQueryText(zhaoParams, zhaoKey, zhaoMax = 60) {
  const zhaoValue = (zhaoParams.get(zhaoKey) || '').trim();
  zhaoRequire(zhaoValue.length <= zhaoMax, `${zhaoKey}过长`);
  return zhaoValue;
}

function zhaoPagedRows(zhaoDb, zhaoTable, zhaoWhere, zhaoBindings, zhaoOrder, zhaoPaging, zhaoMapper) {
  const zhaoClause = zhaoWhere.length ? ` WHERE ${zhaoWhere.join(' AND ')}` : '';
  const zhaoTotal = zhaoDb.prepare(`SELECT COUNT(*) AS zhao_total FROM ${zhaoTable}${zhaoClause}`).get(...zhaoBindings).zhao_total;
  const zhaoRows = zhaoDb.prepare(`SELECT * FROM ${zhaoTable}${zhaoClause} ORDER BY ${zhaoOrder} LIMIT ? OFFSET ?`).all(...zhaoBindings, zhaoPaging.zhaoSize, zhaoPaging.zhaoOffset);
  return { zhaoList: zhaoRows.map(zhaoMapper), zhaoTotal, zhaoPage: zhaoPaging.zhaoPage, zhaoSize: zhaoPaging.zhaoSize };
}

function zhaoListEvents(zhaoDb, zhaoParams, zhaoDefaultKind = 'event') {
  const zhaoPaging = zhaoPage(zhaoParams);
  const zhaoWhere = [];
  const zhaoBindings = [];
  const zhaoKind = zhaoParams.get('kind') || zhaoDefaultKind;
  zhaoRequire(['event', 'movie', 'all'].includes(zhaoKind), 'kind必须为event、movie或all');
  if (zhaoKind !== 'all') { zhaoWhere.push('zhao_kind = ?'); zhaoBindings.push(zhaoKind); }
  for (const [zhaoParam, zhaoColumn] of [['category', 'zhao_category_id'], ['city', 'zhao_city'], ['venue', 'zhao_venue_id']]) {
    const zhaoValue = zhaoQueryText(zhaoParams, zhaoParam);
    if (zhaoValue) { zhaoWhere.push(`${zhaoColumn} = ?`); zhaoBindings.push(zhaoValue); }
  }
  const zhaoKeyword = zhaoQueryText(zhaoParams, 'kw');
  if (zhaoKeyword) { zhaoWhere.push("(zhao_title LIKE ? ESCAPE '\\' OR zhao_description LIKE ? ESCAPE '\\' OR zhao_city LIKE ? ESCAPE '\\' OR zhao_venue_text LIKE ? ESCAPE '\\')"); zhaoBindings.push(...Array(4).fill(zhaoLike(zhaoKeyword))); }
  for (const [zhaoParam, zhaoOperator] of [['minPrice', '>='], ['maxPrice', '<=']]) {
    if (zhaoParams.has(zhaoParam)) { const zhaoPrice = Number(zhaoParams.get(zhaoParam)); zhaoRequire(zhaoParams.get(zhaoParam) !== '' && Number.isFinite(zhaoPrice) && zhaoPrice >= 0 && zhaoPrice <= 1000000, '价格筛选参数无效'); zhaoWhere.push(`zhao_price_cents ${zhaoOperator} ?`); zhaoBindings.push(Math.round(zhaoPrice * 100)); }
  }
  if (zhaoParams.has('minPrice') && zhaoParams.has('maxPrice')) zhaoRequire(Number(zhaoParams.get('minPrice')) <= Number(zhaoParams.get('maxPrice')), '最低价不能大于最高价');
  const zhaoOrders = { recommended: 'rowid ASC', price: 'zhao_price_cents ASC, rowid ASC', date: 'zhao_date ASC, rowid ASC' };
  const zhaoSort = zhaoParams.get('sort') || 'recommended';
  zhaoRequire(Object.hasOwn(zhaoOrders, zhaoSort), 'sort参数无效');
  return zhaoPagedRows(zhaoDb, 'zhao_events', zhaoWhere, zhaoBindings, zhaoOrders[zhaoSort], zhaoPaging, zhaoEvent);
}

function zhaoVenueFilters(zhaoDb, zhaoParams) {
  const zhaoType = zhaoParams.get('type') || 'cinema';
  const zhaoCity = zhaoParams.get('city') || '大连';
  const zhaoSettings = zhaoConfig(zhaoDb, 'zhao_venues');
  zhaoSettings.zhaoCities = [...new Set([...zhaoSettings.zhaoCities, ...zhaoDb.prepare('SELECT DISTINCT zhao_city FROM zhao_venues ORDER BY zhao_city').all().map((zhaoRow) => zhaoRow.zhao_city)])];
  zhaoRequire(['cinema', 'venue'].includes(zhaoType) && zhaoSettings.zhaoCities.includes(zhaoCity), '城市或类型参数无效');
  return { zhaoType, zhaoCity, zhaoSettings };
}

function zhaoListVenues(zhaoDb, zhaoParams) {
  const { zhaoType, zhaoCity } = zhaoVenueFilters(zhaoDb, zhaoParams);
  const zhaoWhere = ['zhao_type = ?', 'zhao_city = ?'];
  const zhaoBindings = [zhaoType, zhaoCity];
  for (const [zhaoParam, zhaoColumn] of [['district', 'zhao_district'], ['brand', 'zhao_brand']]) { const zhaoValue = zhaoQueryText(zhaoParams, zhaoParam); if (zhaoValue) { zhaoWhere.push(`${zhaoColumn} = ?`); zhaoBindings.push(zhaoValue); } }
  const zhaoKeyword = zhaoQueryText(zhaoParams, 'kw');
  if (zhaoKeyword) { zhaoWhere.push("(zhao_name LIKE ? ESCAPE '\\' OR zhao_address LIKE ? ESCAPE '\\' OR zhao_brand LIKE ? ESCAPE '\\')"); zhaoBindings.push(...Array(3).fill(zhaoLike(zhaoKeyword))); }
  const zhaoServices = zhaoQueryText(zhaoParams, 'services', 200).split(',').filter(Boolean);
  zhaoRequire(zhaoServices.length <= 10, '服务筛选过多');
  for (const zhaoService of zhaoServices) { zhaoWhere.push('EXISTS (SELECT 1 FROM json_each(zhao_venues.zhao_services) WHERE value = ?)'); zhaoBindings.push(zhaoService); }
  const zhaoSort = zhaoParams.get('sort') || 'recommended';
  const zhaoOrders = { recommended: 'zhao_recommended DESC, rowid ASC', distance: 'zhao_distance_m ASC, rowid ASC', price: 'zhao_price_cents ASC, rowid ASC' };
  zhaoRequire(Object.hasOwn(zhaoOrders, zhaoSort), 'sort参数无效');
  return zhaoPagedRows(zhaoDb, 'zhao_venues', zhaoWhere, zhaoBindings, zhaoOrders[zhaoSort], zhaoPage(zhaoParams, 4), zhaoVenue);
}

function zhaoVenueOptions(zhaoDb, zhaoParams) {
  const { zhaoType, zhaoCity, zhaoSettings } = zhaoVenueFilters(zhaoDb, zhaoParams);
  const zhaoRows = zhaoDb.prepare('SELECT * FROM zhao_venues WHERE zhao_type = ? AND zhao_city = ? ORDER BY rowid').all(zhaoType, zhaoCity).map(zhaoVenue);
  return { zhaoCities: zhaoSettings.zhaoCities, zhaoDistricts: [...new Set(zhaoRows.map((zhaoItem) => zhaoItem.zhaoDistrict))], zhaoCinemaBrands: [...new Set(zhaoRows.map((zhaoItem) => zhaoItem.zhaoBrand))], zhaoServices: [...new Set(zhaoRows.flatMap((zhaoItem) => zhaoItem.zhaoServices))], zhaoBrands: zhaoSettings.zhaoBrands, zhaoLocation: zhaoSettings.zhaoLocations[zhaoCity] || `${zhaoCity}（演示位置）`, zhaoNotice: zhaoSettings.zhaoMeta.zhaoNotice };
}

function zhaoHome(zhaoDb) {
  return { ...zhaoConfig(zhaoDb, 'zhao_home'), zhaoCategoryIds: Object.fromEntries(zhaoDb.prepare('SELECT zhao_id, zhao_name FROM zhao_categories').all().map((zhaoRow) => [zhaoRow.zhao_name, zhaoRow.zhao_id])), zhaoEvents: zhaoDb.prepare("SELECT * FROM zhao_events WHERE zhao_kind = 'event' ORDER BY rowid").all().map(zhaoEvent), zhaoMovies: zhaoDb.prepare("SELECT * FROM zhao_events WHERE zhao_kind = 'movie' ORDER BY rowid").all().map(zhaoEvent) };
}

function zhaoLive(zhaoDb) {
  const zhaoPosts = zhaoDb.prepare('SELECT zhao_live_posts.*, zhao_users.zhao_display_name, zhao_events.zhao_title AS zhao_event_title FROM zhao_live_posts JOIN zhao_users ON zhao_users.zhao_id = zhao_author_id JOIN zhao_events ON zhao_events.zhao_id = zhao_event_id ORDER BY zhao_live_posts.rowid').all().map((zhaoRow) => ({ ...JSON.parse(zhaoRow.zhao_extra), zhaoId: zhaoRow.zhao_id, zhaoAuthorId: zhaoRow.zhao_author_id, zhaoAuthor: zhaoRow.zhao_display_name, zhaoCategory: zhaoRow.zhao_category_id, zhaoEventId: zhaoRow.zhao_event_id, zhaoEvent: zhaoRow.zhao_event_title, zhaoImage: zhaoRow.zhao_image, zhaoTitle: zhaoRow.zhao_title, zhaoBody: zhaoRow.zhao_body, zhaoLikes: zhaoRow.zhao_likes, zhaoTop: Boolean(zhaoRow.zhao_top) }));
  return { ...zhaoConfig(zhaoDb, 'zhao_live'), zhaoPosts };
}

module.exports = { zhaoQueryText, zhaoPagedRows, zhaoListEvents, zhaoListVenues, zhaoVenueOptions, zhaoHome, zhaoLive };
