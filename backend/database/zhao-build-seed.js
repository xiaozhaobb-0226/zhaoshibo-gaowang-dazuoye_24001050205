// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');

function zhaoBuildSeed() {
  const zhaoLoad = (zhaoName) => JSON.parse(zhaoFs.readFileSync(zhaoPath.join(__dirname, '..', 'data', `zhao-${zhaoName}.json`), 'utf8'));
  const zhaoHome = zhaoLoad('home');
  const zhaoVenues = zhaoLoad('venues');
  const zhaoLive = zhaoLoad('live');
  const zhaoProfile = zhaoLoad('profile');
  const zhaoVip = zhaoLoad('vip');
  const zhaoLines = ['-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14', '-- 由已有JSON原型生成的初始测试数据；无可登录的默认管理员或明文密码。'];
  const zhaoQuote = (zhaoValue) => zhaoValue === null || zhaoValue === undefined ? 'NULL' : typeof zhaoValue === 'number' ? String(zhaoValue) : `'${String(zhaoValue).replaceAll("'", "''")}'`;
  function zhaoInsert(zhaoTable, zhaoRecord) { zhaoLines.push(`INSERT INTO ${zhaoTable} (${Object.keys(zhaoRecord).join(', ')}) VALUES (${Object.values(zhaoRecord).map(zhaoQuote).join(', ')});`); }
  const zhaoCreated = '2026-12-14T00:00:00.000Z';
  const zhaoCategories = { concert: '演唱会', theater: '话剧音乐剧', movie: '电影', park: '景点乐园', sport: '体育电竞', festival: '音乐节', live: 'Livehouse', dance: '舞蹈舞剧', crosstalk: '相声曲艺', music: '音乐会' };
  Object.entries(zhaoCategories).forEach(([zhaoId, zhaoName], zhaoIndex) => zhaoInsert('zhao_categories', { zhao_id: zhaoId, zhao_name: zhaoName, zhao_sort: zhaoIndex }));
  const zhaoAuthors = new Map(zhaoLive.zhaoPosts.map((zhaoPost) => [zhaoPost.zhaoAuthorId, zhaoPost.zhaoAuthor]));
  zhaoAuthors.set('zhao-demo', '赵士渤（示例）');
  for (const [zhaoId, zhaoName] of zhaoAuthors) {
    const zhaoSalt = zhaoCrypto.randomBytes(16).toString('hex');
    const zhaoHash = zhaoCrypto.scryptSync(zhaoCrypto.randomBytes(32).toString('hex'), zhaoSalt, 64).toString('hex');
    zhaoInsert('zhao_users', { zhao_id: zhaoId, zhao_username: `zhao_${zhaoId.replaceAll('-', '_')}`, zhao_email: `${zhaoId}@example.invalid`, zhao_display_name: zhaoName, zhao_password_salt: zhaoSalt, zhao_password_hash: zhaoHash, zhao_role: 'user', zhao_active: 1, zhao_created_at: zhaoCreated });
  }
  for (const zhaoVenue of zhaoVenues.zhaoVenues) zhaoInsert('zhao_venues', { zhao_id: zhaoVenue.zhaoId, zhao_type: zhaoVenue.zhaoType, zhao_name: zhaoVenue.zhaoName, zhao_city: zhaoVenue.zhaoCity, zhao_district: zhaoVenue.zhaoDistrict, zhao_brand: zhaoVenue.zhaoBrand, zhao_address: zhaoVenue.zhaoAddress, zhao_distance_m: Math.round(zhaoVenue.zhaoDistance * 1000), zhao_price_cents: Math.round(zhaoVenue.zhaoPrice * 100), zhao_member_price_cents: zhaoVenue.zhaoMemberPrice === undefined ? null : Math.round(zhaoVenue.zhaoMemberPrice * 100), zhao_recommended: Number(Boolean(zhaoVenue.zhaoRecommended)), zhao_offers: JSON.stringify(zhaoVenue.zhaoOffers), zhao_services: JSON.stringify(zhaoVenue.zhaoServices), zhao_description: zhaoVenue.zhaoDescription, zhao_hours: zhaoVenue.zhaoHours, zhao_created_at: zhaoCreated });
  const zhaoVenueLinks = { deyunshe: 'dalian-sports', vienna: 'dalian-theatre', samans: 'dalian-hertz', shanyichun: 'beijing-stadium', 'hong-kong': 'dalian-club', shallowend: 'dalian-hertz' };
  for (const zhaoEvent of [...zhaoHome.zhaoEvents, ...zhaoHome.zhaoMovies]) {
    const zhaoMovie = zhaoEvent.zhaoCategory === 'movie';
    const zhaoExtra = {};
    for (const zhaoKey of ['zhaoAction', 'zhaoPresale', 'zhaoWant']) if (zhaoEvent[zhaoKey] !== undefined) zhaoExtra[zhaoKey] = zhaoEvent[zhaoKey];
    zhaoInsert('zhao_events', { zhao_id: zhaoEvent.zhaoId, zhao_category_id: zhaoEvent.zhaoCategory, zhao_venue_id: zhaoVenueLinks[zhaoEvent.zhaoId] || null, zhao_kind: zhaoMovie ? 'movie' : 'event', zhao_title: zhaoEvent.zhaoTitle, zhao_tag: zhaoEvent.zhaoTag, zhao_image: zhaoEvent.zhaoImage, zhao_price_cents: Math.round((zhaoEvent.zhaoPrice || 0) * 100), zhao_city: zhaoEvent.zhaoCity || '', zhao_venue_text: zhaoEvent.zhaoVenue || '', zhao_date: zhaoEvent.zhaoDate || null, zhao_description: zhaoEvent.zhaoDescription, zhao_badge: zhaoEvent.zhaoBadge || '', zhao_extra: JSON.stringify(zhaoExtra), zhao_created_at: zhaoCreated });
  }
  for (const zhaoPost of zhaoLive.zhaoPosts) zhaoInsert('zhao_live_posts', { zhao_id: zhaoPost.zhaoId, zhao_author_id: zhaoPost.zhaoAuthorId, zhao_event_id: zhaoPost.zhaoEventId, zhao_category_id: zhaoPost.zhaoCategory, zhao_title: zhaoPost.zhaoTitle, zhao_body: zhaoPost.zhaoBody, zhao_image: zhaoPost.zhaoImage, zhao_likes: zhaoPost.zhaoLikes, zhao_top: Number(zhaoPost.zhaoTop), zhao_extra: JSON.stringify({ zhaoEvent: zhaoPost.zhaoEvent, zhaoTopic: zhaoPost.zhaoTopic, zhaoDiscussion: zhaoPost.zhaoDiscussion, zhaoAvatarColor: zhaoPost.zhaoAvatarColor }), zhao_created_at: zhaoCreated });
  zhaoInsert('zhao_favorites', { zhao_user_id: 'zhao-demo', zhao_event_id: 'music-moon', zhao_created_at: zhaoCreated });
  zhaoInsert('zhao_sessions', { zhao_token_hash: zhaoCrypto.randomBytes(32).toString('hex'), zhao_user_id: 'zhao-demo', zhao_expires_at: 0, zhao_created_at: zhaoCreated });
  const zhaoConfig = {
    zhao_schema_version: 1,
    zhao_home: { zhaoMeta: zhaoHome.zhaoMeta, zhaoCities: zhaoHome.zhaoCities, zhaoPromotions: zhaoHome.zhaoPromotions },
    zhao_venues: { zhaoMeta: zhaoVenues.zhaoMeta, zhaoCities: zhaoVenues.zhaoCities, zhaoLocations: zhaoVenues.zhaoLocations, zhaoServices: zhaoVenues.zhaoServices, zhaoBrands: zhaoVenues.zhaoBrands },
    zhao_live: { zhaoMeta: zhaoLive.zhaoMeta, zhaoCategories: zhaoLive.zhaoCategories, zhaoRanking: zhaoLive.zhaoRanking, zhaoActivities: zhaoLive.zhaoActivities },
    zhao_profile: zhaoProfile,
    zhao_vip: zhaoVip
  };
  for (const [zhaoKey, zhaoValue] of Object.entries(zhaoConfig)) zhaoInsert('zhao_config', { zhao_key: zhaoKey, zhao_value: JSON.stringify(zhaoValue) });
  return zhaoLines.join('\n') + '\n';
}

if (require.main === module) process.stdout.write(zhaoBuildSeed());
module.exports = { zhaoBuildSeed };
