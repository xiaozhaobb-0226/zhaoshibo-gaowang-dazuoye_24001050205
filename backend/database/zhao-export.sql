-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
-- 从真实SQLite示例库导出。仅包含课程种子数据，无默认管理员、有效登录口令或有效会话。
PRAGMA foreign_keys = ON;
BEGIN IMMEDIATE;
CREATE TABLE zhao_categories (
  zhao_id TEXT PRIMARY KEY,
  zhao_name TEXT NOT NULL UNIQUE CHECK(length(zhao_name) BETWEEN 1 AND 40),
  zhao_sort INTEGER NOT NULL DEFAULT 0 CHECK(zhao_sort >= 0)
) STRICT;
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('concert', '演唱会', 0);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('theater', '话剧音乐剧', 1);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('movie', '电影', 2);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('park', '景点乐园', 3);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('sport', '体育电竞', 4);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('festival', '音乐节', 5);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('live', 'Livehouse', 6);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('dance', '舞蹈舞剧', 7);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('crosstalk', '相声曲艺', 8);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('music', '音乐会', 9);
INSERT INTO zhao_categories (zhao_id, zhao_name, zhao_sort) VALUES ('comedy', '喜剧脱口秀', 10);
CREATE TABLE zhao_users (
  zhao_id TEXT PRIMARY KEY,
  zhao_username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  zhao_email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  zhao_display_name TEXT NOT NULL,
  zhao_password_salt TEXT NOT NULL,
  zhao_password_hash TEXT NOT NULL,
  zhao_role TEXT NOT NULL DEFAULT 'user' CHECK(zhao_role IN ('user', 'admin')),
  zhao_active INTEGER NOT NULL DEFAULT 1 CHECK(zhao_active IN (0, 1)),
  zhao_created_at TEXT NOT NULL
) STRICT;
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('winwin', 'zhao_winwin', 'winwin@example.invalid', 'Let''s Win Win', '0ecae75206bfd9fd0ea6740f5fea2523', '8aa894e3790fce231ee3fd0de228ec34216663d92985d5f688cd6c11cd436673e32f452b970662f87b1baa303d479d7918a66c9233837c1064de5731fdfc6832', 'user', 1, '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('maizi', 'zhao_maizi', 'maizi@example.invalid', '麦子 ptbupt', '33448e733a3c454781cbcc55fb223c99', '9e4f0d557747b0a7a21060aaf895957f4e4ae88cec471d48c330f07f7638904df2ae1591ad4dc57cfb1b811c14fc0539913d5f08522b8c4db180a4be2044c498', 'user', 1, '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('tide', 'zhao_tide', 'tide@example.invalid', '听潮的人', '0a2da37625a385d24d152b987717af6c', '527737ac21dff835003ba86ba2fc1bfddda3fef785af9ca9cdef43d55c573686a73cbbdc994e5a55fec323663e2401a64d49b4918844e8e7b8744c98e35d3b73', 'user', 1, '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('rock', 'zhao_rock', 'rock@example.invalid', '不散场的摇滚', '11232130fee28449e625762102335511', '3f5bd529650319e6dd275057f875c53203b768ea28a8bc08d7fd50085be60f3e6f4fb002c784a43d9d4980a3617d0f0ff8ab500c915b513cf2e8883f609e0cd7', 'user', 1, '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('stage', 'zhao_stage', 'stage@example.invalid', '舞台收藏家', 'c6ea045dcad6ef05f8f5a2b5a16e9e94', 'f7056839ad3437643117a7866fab5dea2d72e289bdc63ac807eb3b60560f24109aeae51ed2f7a1249b03192ffe35f1dcbd5bfefde7766e37de5005bff7a0bdc9', 'user', 1, '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_users (zhao_id, zhao_username, zhao_email, zhao_display_name, zhao_password_salt, zhao_password_hash, zhao_role, zhao_active, zhao_created_at) VALUES ('zhao-demo', 'zhao_zhao_demo', 'zhao-demo@example.invalid', '赵士渤（示例）', '66385580c05207610d55a48df310e966', '18693e8484b39637dde01578fd0444e1cd77fc273ee545e213ed9d4c2c5929d5a41f17758b75b592ba328077bece39fd3275e62b64324d58e87cf93a21123ad1', 'user', 1, '2026-12-14T00:00:00.000Z');
CREATE TABLE zhao_venues (
  zhao_id TEXT PRIMARY KEY,
  zhao_type TEXT NOT NULL CHECK(zhao_type IN ('cinema', 'venue')),
  zhao_name TEXT NOT NULL,
  zhao_city TEXT NOT NULL,
  zhao_district TEXT NOT NULL,
  zhao_brand TEXT NOT NULL,
  zhao_address TEXT NOT NULL,
  zhao_distance_m INTEGER NOT NULL CHECK(zhao_distance_m >= 0),
  zhao_price_cents INTEGER NOT NULL CHECK(zhao_price_cents >= 0),
  zhao_member_price_cents INTEGER CHECK(zhao_member_price_cents >= 0),
  zhao_recommended INTEGER NOT NULL DEFAULT 0 CHECK(zhao_recommended IN (0, 1)),
  zhao_offers TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(zhao_offers) AND json_type(zhao_offers) = 'array'),
  zhao_services TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(zhao_services) AND json_type(zhao_services) = 'array'),
  zhao_description TEXT NOT NULL,
  zhao_hours TEXT NOT NULL,
  zhao_created_at TEXT NOT NULL
) STRICT;
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('shangying-jinhui', 'cinema', '大连上影国际影城（数码路锦辉店）', '大连', '沙河口区', '上影国际', '沙河口区辽宁省大连市沙河口区数码路南段13号-2 锦辉购物广场', 1800, 1400, 1000, 1, '["铂金·买一赠一","铂金·会员价","特惠·最高减10.1元","影城卡","券包·3.3折起"]', '["退票","改签","观影小食"]', '位于数码路商圈的影院，适合与朋友相约观影。此处的地址、价格、距离与服务仅用于课程界面演示。', '10:00–23:00（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('xingmei-software', 'cinema', '大连中影星美国际影城（软件园店）', '大连', '甘井子区', '中影星美', '甘井子区高新园区软件园路1A-12（软景中心商业街）', 600, 2590, NULL, 0, '["影城卡","券包·5.3折起"]', '["退票","改签","观影小食","艺术影厅"]', '软件园周边的便捷观影去处，可在下班或课余时间与朋友相聚。', '10:00–23:30（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('huachen-heishijiao', 'cinema', '中影华臣影城（黑石礁店）送免费停车', '大连', '沙河口区', '中影华臣', '沙河口区中山路673号辰熙天街（原富丽庭生活广场）', 2600, 1990, NULL, 0, '["特惠·最高减10.1元","影城卡","券包·5.3折起"]', '["退票","改签","观影小食","艺术影厅","可停车"]', '黑石礁商圈影院，支持多种观影配套服务。停车及退改服务以真实影院公示为准。', '09:30–23:30（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('oscar-jinhui', 'cinema', '奥斯卡国际影城（送2小时地下停车）（锦辉店）', '大连', '甘井子区', '奥斯卡', '甘井子区高新园区黄浦路517号锦辉购物广场5层', 3100, 1990, NULL, 0, '["影城卡","券包·5.3折起"]', '["退票","改签","观影小食","可停车"]', '购物与观影相结合的休闲空间。当前为本地演示，不提供实际停车券。', '10:00–23:00（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('wanda-gaoxin', 'cinema', '万达影城（大连高新万达广场店）', '大连', '甘井子区', '万达影城', '甘井子区黄浦路高新万达广场4层', 3800, 3290, NULL, 0, '["影城卡"]', '["退票","改签","观影小食","IMAX","可停车"]', '大银幕带来沉浸式观影体验。影厅制式与售票信息为样例数据。', '10:00–24:00（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('bona-xian', 'cinema', '博纳国际影城（西安路店）', '大连', '沙河口区', '博纳国际', '沙河口区西安路商业街购物中心5层', 5200, 2990, NULL, 0, '["券包·5.3折起"]', '["退票","改签","观影小食","可停车"]', '西安路商圈的休闲影院，为课程列表与分页功能提供演示条目。', '10:00–23:00（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('dalian-sports', 'venue', '大连体育中心体育馆', '大连', '甘井子区', '体育场馆', '甘井子区岚岭路体育中心园区', 16800, 19900, NULL, 0, '["热门演出","实名入场"]', '["可停车","无障碍"]', '适合大型演唱会和体育活动的场馆。页面所列票价为演出示例起价，并非场馆门票。', '以演出场次为准', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('dalian-theatre', 'venue', '大连国际会议中心大剧院', '大连', '中山区', '剧院剧场', '中山区港浦路国际会议中心', 14500, 10000, NULL, 0, '["精选音乐会"]', '["可停车","无障碍","存包服务"]', '在海边的剧院遇见交响乐、舞台剧和精彩演出。实际场次请通过官方渠道核实。', '以演出场次为准', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('dalian-hertz', 'venue', '赫兹空间（佳兆业店）', '大连', '中山区', 'Livehouse', '中山区天津街佳兆业广场', 12200, 12000, NULL, 0, '["乐队现场"]', '["存包服务"]', '与音乐近距离相遇的 Livehouse。请按场次安排提前确认入场须知。', '以演出场次为准', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('dalian-club', 'venue', '大连人民文化俱乐部', '大连', '中山区', '剧院剧场', '中山区中山广场8号', 11900, 12800, NULL, 0, '["经典舞台"]', '["无障碍"]', '城市文化空间，承载音乐、戏剧与文艺演出。此条目用于课程展示。', '以演出场次为准', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('beijing-wanda', 'cinema', '万达影城（北京演示店）', '北京', '朝阳区', '万达影城', '朝阳区文化商业中心（演示地址）', 2400, 3990, NULL, 0, '["影城卡"]', '["退票","改签","IMAX"]', '用于演示城市切换的影院条目，不代表真实门店营业信息。', '10:00–23:00（演示）', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_venues (zhao_id, zhao_type, zhao_name, zhao_city, zhao_district, zhao_brand, zhao_address, zhao_distance_m, zhao_price_cents, zhao_member_price_cents, zhao_recommended, zhao_offers, zhao_services, zhao_description, zhao_hours, zhao_created_at) VALUES ('beijing-stadium', 'venue', '国家体育馆', '北京', '朝阳区', '体育场馆', '朝阳区奥林匹克公园', 8600, 38000, NULL, 0, '["热门演出"]', '["可停车","无障碍"]', '大型文体活动场馆，此处价格为演出样例起价。', '以演出场次为准', '2026-12-14T00:00:00.000Z');
CREATE TABLE zhao_events (
  zhao_id TEXT PRIMARY KEY,
  zhao_category_id TEXT NOT NULL REFERENCES zhao_categories(zhao_id) ON DELETE RESTRICT,
  zhao_venue_id TEXT REFERENCES zhao_venues(zhao_id) ON DELETE RESTRICT,
  zhao_kind TEXT NOT NULL DEFAULT 'event' CHECK(zhao_kind IN ('event', 'movie')),
  zhao_title TEXT NOT NULL,
  zhao_tag TEXT NOT NULL,
  zhao_image TEXT NOT NULL,
  zhao_price_cents INTEGER NOT NULL CHECK(zhao_price_cents >= 0),
  zhao_city TEXT NOT NULL,
  zhao_venue_text TEXT NOT NULL,
  zhao_date TEXT,
  zhao_description TEXT NOT NULL,
  zhao_badge TEXT NOT NULL DEFAULT '',
  zhao_extra TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(zhao_extra) AND json_type(zhao_extra) = 'object'),
  zhao_created_at TEXT NOT NULL
) STRICT;
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('deyunshe', 'crosstalk', 'dalian-sports', 'event', '“三十而立 岁月流金”2026德云社相声专场', '相声', 'zhao-poster-crosstalk-deyunshe-dalian.jpg', 19900, '大连', '大连体育中心', '2026-12-28', '熟悉的包袱，全新的欢笑。和喜爱的相声演员一起，在岁末收获一场轻松愉快的现场体验。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('vienna', 'music', 'dalian-theatre', 'event', '【限时早鸟折扣】奥地利维也纳新年之声交响音乐会', '音乐会', 'zhao-poster-music-vienna-new-year.jpg', 10000, '大连', '大连国际会议中心大剧院', '2027-01-01', '以悠扬的交响乐迎接新年，在经典旋律中感受音乐带来的温暖与力量。', '折起', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('anpu', 'concert', NULL, 'event', '安溥 to ebb “潮水箴言”演唱会', '演唱会', 'zhao-poster-concert-anpu-tide-zhuji.jpg', 48000, '诸暨', '诸暨西施篮球中心', '2027-01-02', '让声音像潮水一般涌来，与安溥相聚现场，听见那些与生活相互呼应的歌。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('notre-dame', 'dance', NULL, 'event', '西班牙弗拉明戈经典舞剧《巴黎圣母院》', '舞剧', 'zhao-poster-dance-notre-dame-de-paris.jpg', 6800, '大连', '大连开发区大剧院', '2026-12-26', '以充满张力的弗拉明戈舞步，演绎经典文学中的命运、爱与勇气。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('music-moon', 'concert', NULL, 'event', '【2027私奔月球计划】流行摇滚民谣跨年音乐现场', '演唱会', 'zhao-poster-concert-music-and-moon-2027.jpg', 4900, '大连', '城市音乐现场', '2026-12-31', '把地球的烦恼暂时留在身后，和朋友一起奔赴充满想象力的跨年音乐现场。', '超值', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('la-la-land', 'music', NULL, 'event', '《爱乐之城》浪漫旋律金曲音乐会', '音乐会', 'zhao-poster-music-la-la-land.jpg', 18000, '大连', '大连连艺剧院', '2026-12-20', '重温电影中的动人旋律，让爵士与浪漫在这个冬夜相遇。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('samans', 'live', 'dalian-hertz', 'event', '大连 · 萨满乐队20周年巡演第2季', 'Livehouse', 'zhao-poster-live-the-samans-resource-season-2.jpg', 16800, '大连', '赫兹空间（佳兆业店）', '2026-12-25', '萨满乐队二十周年 RE:SOURCE 复原巡演，与乐迷一起重返热烈现场。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('shanyichun', 'concert', 'beijing-stadium', 'event', '单依纯「纯妹妹2.0」演唱会·北京站', '演唱会', 'zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg', 38000, '北京', '国家体育馆', '2026-12-18', '在细腻的歌声里，收藏一次独属于现场的感动。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('hong-kong', 'concert', 'dalian-club', 'event', '声声不息 · 港乐经典金曲演唱会', '演唱会', 'zhao-poster-music-hong-kong-classics.jpg', 12800, '大连', '大连人民文化俱乐部', '2026-12-27', '那些陪伴成长的粤语旋律，将在现场再度响起。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('shallowend', 'live', 'dalian-hertz', 'event', '浅水 SHALLOWEND「容器」巡演·大连站', 'Livehouse', 'zhao-poster-live-shallowend-rongqi-dalian.jpg', 12000, '大连', '赫兹空间（佳兆业店）', '2026-12-18', '在器乐与人声交织的空间里，找到属于自己的共鸣。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('hour25', 'concert', NULL, 'event', '跨年演唱会 · 第25小时', '演唱会', 'zhao-poster-concert-kuanian-di25xiaoshi.jpg', 9900, '大连', '城市音乐现场', '2026-12-31', '在新旧交替的一刻，用一场音乐会延长相聚的时光。', '', '{}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('avengers', 'movie', NULL, 'movie', '复仇者联盟 5', 'IMAX 2D', 'zhao-poster-movie-avengers-5.jpg', 0, '', '', NULL, '超级英雄再次集结。该条目使用用户提供海报，仅作课程页面展示，不代表真实上映与预售信息。', '已领券', '{"zhaoAction":"预售","zhaoPresale":true,"zhaoWant":"167.9 万想看"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('wangjunkai', 'movie', NULL, 'movie', '王俊凯“当·潮”', 'CINITY', 'zhao-poster-concert-wangjunkai-kuanian.jpg', 0, '', '', NULL, '王俊凯跨年现场特别影像展示。为对照参考图的电影区域排版使用此海报，不代表真实院线影片。', '特惠', '{"zhaoAction":"购票"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('les-miserables', 'movie', NULL, 'movie', '悲惨世界', '铂金·买一赠一', 'zhao-poster-movie-les-miserables.jpg', 0, '', '', NULL, '雨果经典故事的银幕呈现，在命运交织的故事里感受人性的微光。', '19.9元起', '{"zhaoAction":"购票"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('hidden-love', 'movie', NULL, 'movie', '偷偷藏不住', '铂金·买一赠一', 'zhao-poster-movie-hidden-love.jpg', 0, '', '', NULL, '关于青春与暗恋的温暖故事。海报与影片信息用于课程演示。', '特惠', '{"zhaoAction":"购票"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('clayface', 'movie', NULL, 'movie', '泥面人', '特惠', 'zhao-poster-movie-clayface.jpg', 0, '', '', NULL, '光影之下，真实与伪装的边界渐渐模糊。海报与影片信息用于课程演示。', '', '{"zhaoAction":"购票"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-seabreeze-park', 'park', NULL, 'event', '海风乐园·亲子探索日（教学演示）', '景点乐园', 'zhao-art-park.svg', 6900, '大连', '海风主题体验区（虚构）', '2027-01-09', '把周末交给好奇心。在虚构的海风乐园里，沿着探索地图寻找自然的颜色，体验适合亲子共同完成的观察与手作任务。

内容看点：自然观察、亲子协作与创意手作，演示路线约90分钟，可按自己的节奏休息。适合希望轻松安排半日活动的家庭。

准备建议：携带饮水，穿舒适鞋服；实际年龄要求、天气安排与入园规则应通过真实景区核对。本活动和价格仅为教学示例，不提供入园凭证。', '亲子时光', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-city-light-walk', 'park', NULL, 'event', '城市光影·冬日夜游计划（教学演示）', '景点乐园', 'zhao-art-park.svg', 8900, '大连', '城市光影步道（虚构）', '2027-01-16', '从日落走到灯光亮起，发现城市里容易错过的小风景。这条虚构夜游路线将光影装置、轻松散步和拍照停留串成一段冬日记忆。

内容看点：三处主题光影节点、自由拍照时间与城市故事分享，演示时长约80分钟。适合朋友结伴或喜欢慢节奏旅行的观众。

准备建议：冬季夜间注意保暖，提前规划返程；真实开放时间、无障碍条件及天气变化以景区公告为准。本条目不代表实际旅游产品。', '周末漫游', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-city-basketball', 'sport', 'dalian-sports', 'event', '城市篮球友谊赛（教学演示）', '体育赛事', 'zhao-art-sport.svg', 5800, '大连', '大连体育中心体育馆（演示场次）', '2027-01-10', '把呐喊声交给球场，把团队精神带回生活。虚构的城市篮球友谊赛以轻松观赛为主题，展示攻防转换与队友配合的魅力。

内容看点：友谊赛、规则小课堂和中场互动环节，演示总时长约100分钟。无需专业篮球知识，也能感受体育现场的节奏。

观赛建议：提前确认场馆交通，不携带影响他人观看的物品；实际参赛队伍与赛程均未确定，本页仅用于课程数据展示，不销售赛事门票。', '热血周末', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-esports-weekend', 'sport', 'dalian-club', 'event', '周末电竞观赛派对（教学演示）', '体育电竞', 'zhao-art-sport.svg', 3900, '大连', '大连人民文化俱乐部（演示场次）', '2027-01-17', '和朋友一起看懂配合、战术与逆风翻盘。这场虚构观赛派对通过赛局讲解和交流环节，为初次接触电竞现场的观众提供轻松的入门体验。

内容看点：教学赛局回顾、战术分享与观众交流，演示时长约90分钟；不关联真实职业联赛，也不提供游戏充值或竞猜服务。

参与建议：遵守现场秩序，理性交流，不透露游戏账号或个人身份资料。活动名称、价格和档期均为虚构教学信息。', '轻松入门', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-coast-music-day', 'festival', NULL, 'event', '海岸线·冬日音乐节（教学演示）', '音乐节', 'zhao-art-stage.svg', 15900, '大连', '海岸音乐广场（虚构）', '2027-01-23', '海风、灯光与一段喜欢的旋律，组成冬日里温暖的相聚。这场虚构音乐节以流行、民谣和器乐为线索，呈现不同风格的舞台想象。

内容看点：多风格演出单元、休息交流区与日落主题时段，演示活动时长约3小时。没有真实公布的艺人阵容，请勿据此安排实际行程。

准备建议：提前关注天气并穿保暖衣物，合理补水，爱护听力。活动、场地、票价与演出安排均为课程样例，不提供真实售票。', '音乐相聚', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-starlight-music-day', 'festival', NULL, 'event', '星光草坪·新年音乐日（教学演示）', '音乐节', 'zhao-art-stage.svg', 12900, '北京', '星光草坪舞台（虚构）', '2027-01-30', '在新的日历里，为热爱留一个下午。虚构的星光音乐日以轻松聆听为主题，让音乐、朋友与户外时光相互连接。

内容看点：原创音乐分享、器乐主题单元与自由休息时段，演示时长约150分钟。适合喜欢多种音乐风格、希望放慢节奏的观众。

出行建议：合理安排往返交通，遵守场地环保规则，真实入场要求请查官方渠道。本页面不代表实际音乐节或已确认阵容。', '新年计划', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-friday-open-mic', 'comedy', 'dalian-club', 'event', '周五开放麦·把烦恼说笑（教学演示）', '喜剧脱口秀', 'zhao-art-comedy.svg', 7900, '大连', '大连人民文化俱乐部（演示场次）', '2027-01-08', '从通勤、学习到生活里的小插曲，换一个角度，也许就有了新的笑点。虚构的周五开放麦希望用轻松表达，为一周画上柔软的句号。

内容看点：日常观察、即兴互动与新人段子分享，演示时长约70分钟。互动以尊重观众意愿为前提，不需要上台参与。

观看建议：现场请将手机静音，未经许可不要录制或传播表演内容。本场不关联真实喜剧厂牌或演员，票价与场次仅为教学样例。', '周五放松', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-northern-comedy', 'comedy', NULL, 'event', '北方喜剧·新年特别场（教学演示）', '喜剧脱口秀', 'zhao-art-comedy.svg', 9900, '北京', '新年小剧场（虚构）', '2027-01-15', '关于新年计划、旧年愿望和那些值得会心一笑的瞬间。虚构的喜剧特别场以生活观察为主题，用不同视角发现熟悉日常的新鲜感。

内容看点：主题单口、双人即兴与轻量互动，演示时长约80分钟。未公布真实演员，不属于任何官方巡演或商业厂牌活动。

观演建议：尊重演出秩序与其他观众，不擅自拍摄，具体年龄限制和退改要求应以真实售票信息为准。本条目不出售真实门票。', '轻松一笑', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-letter-city', 'theater', 'dalian-theatre', 'event', '来信·城市里的相遇（教学演示）', '话剧音乐剧', 'zhao-art-stage.svg', 12800, '大连', '大连国际会议中心大剧院（演示场次）', '2027-01-24', '一封没有寄出的信，让几位城市里的陌生人重新看见彼此。这部虚构话剧通过日常对话与简洁舞台，讨论陪伴、选择和表达。

内容看点：多线叙事、信件独白与光影转换，演示时长约100分钟。故事和剧目均为课程原创设定，不对应真实制作团队或商业演出。

观演建议：提前抵达、将手机静音；迟到入场和拍摄规则应以真实剧场要求为准。本页介绍、档期与价格仅供教学。', '剧场时光', '{}', '2026-12-15T00:00:00.000Z');
INSERT INTO zhao_events (zhao_id, zhao_category_id, zhao_venue_id, zhao_kind, zhao_title, zhao_tag, zhao_image, zhao_price_cents, zhao_city, zhao_venue_text, zhao_date, zhao_description, zhao_badge, zhao_extra, zhao_created_at) VALUES ('zhao-direction-of-light', 'dance', 'dalian-theatre', 'event', '光的方向·当代舞专场（教学演示）', '舞蹈舞剧', 'zhao-art-stage.svg', 16800, '大连', '大连国际会议中心大剧院（演示场次）', '2027-01-31', '当语言停下，身体开始讲述。这场虚构当代舞专场以光为线索，通过独舞、双人舞与群舞探索人与空间之间的关系。

内容看点：节奏变化、光影装置与群舞调度，演示时长约75分钟。无需预先了解舞蹈知识，也可以从情绪与画面进入作品。

观演建议：选择适合自己的观看位置，勿使用闪光灯；实际节目单、演职人员及入场规定须另行核实。本条目不代表真实演出。', '身体叙事', '{}', '2026-12-15T00:00:00.000Z');
CREATE TABLE zhao_live_posts (
  zhao_id TEXT PRIMARY KEY,
  zhao_author_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE RESTRICT,
  zhao_event_id TEXT NOT NULL REFERENCES zhao_events(zhao_id) ON DELETE RESTRICT,
  zhao_category_id TEXT NOT NULL REFERENCES zhao_categories(zhao_id) ON DELETE RESTRICT,
  zhao_title TEXT NOT NULL,
  zhao_body TEXT NOT NULL,
  zhao_image TEXT NOT NULL,
  zhao_likes INTEGER NOT NULL DEFAULT 0 CHECK(zhao_likes >= 0),
  zhao_top INTEGER NOT NULL DEFAULT 0 CHECK(zhao_top IN (0, 1)),
  zhao_extra TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(zhao_extra) AND json_type(zhao_extra) = 'object'),
  zhao_created_at TEXT NOT NULL
) STRICT;
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('chun-first', 'winwin', 'shanyichun', 'concert', '还有什么比纯妹妹更好的，一直都超期待这场演唱会，终于等到相见！', '有些歌适合在耳机里反复听，有些感动只有在现场才能完整收藏。把期待留给相见的那天。当前配图为用户提供的演出海报，并非现场实拍或视频。', 'zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg', 351, 1, '{"zhaoEvent":"单依纯「纯妹妹2.0」巡回演唱会","zhaoTopic":"记录现场赢好礼","zhaoDiscussion":"14.3万讨论","zhaoAvatarColor":"#d8aa6e"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('chun-city', 'maizi', 'shanyichun', 'concert', '把歌声装进这个冬天', '城市很大，音乐让彼此靠近。每一次大合唱，都值得认真记录。这是海报图文预览，无视频素材。', 'zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg', 23, 0, '{"zhaoEvent":"单依纯「纯妹妹2.0」巡回演唱会","zhaoAvatarColor":"#b8a5e8"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('anpu-night', 'tide', 'anpu', 'concert', '让潮水一样的歌声，带我们回到最初。', '想象灯光暗下的瞬间，只剩下旋律在空气中缓缓流动。这里是课程观演分享样例，不代表真实用户评价。', 'zhao-poster-concert-anpu-tide-zhuji.jpg', 198, 1, '{"zhaoEvent":"安溥 to ebb 潮水箴言","zhaoTopic":"那些让人难忘的歌","zhaoDiscussion":"3.2万讨论","zhaoAvatarColor":"#82b7b8"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('wang-countdown', 'maizi', 'hour25', 'concert', '把热爱留在灯光亮起的那一秒', '期待跨年的第一声欢呼。海报素材用于课程页面演示，暂无视频或真实演出档期核验。', 'zhao-poster-concert-wangjunkai-kuanian.jpg', 286, 1, '{"zhaoEvent":"王俊凯跨年特别影像","zhaoAvatarColor":"#b8a5e8"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('samans-live', 'rock', 'samans', 'live', '乐队的声音，还是要在现场听。', '二十年的热爱，化作每一个节拍里的坚持。配图为原始海报，不是演出现场录像。', 'zhao-poster-live-the-samans-resource-season-2.jpg', 89, 0, '{"zhaoEvent":"萨满乐队二十周年巡演","zhaoAvatarColor":"#df927a"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('dance-paris', 'stage', 'notre-dame', 'dance', '一场舞剧，读懂故事里的爱与勇气。', '弗拉明戈的节奏与经典故事相遇，每一次旋转都是情感的表达。这是课程示例图文。', 'zhao-poster-dance-notre-dame-de-paris.jpg', 67, 1, '{"zhaoEvent":"经典舞剧《巴黎圣母院》","zhaoAvatarColor":"#bd9f74"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('moon-night', 'winwin', 'music-moon', 'concert', '下一站，和你一起私奔月球。', '把愿望写进歌里，向下一年的快乐出发。当前为本地海报展示，不是现场视频。', 'zhao-poster-concert-music-and-moon-2027.jpg', 146, 0, '{"zhaoEvent":"2027私奔月球计划","zhaoAvatarColor":"#d8aa6e"}', '2026-12-14T00:00:00.000Z');
INSERT INTO zhao_live_posts (zhao_id, zhao_author_id, zhao_event_id, zhao_category_id, zhao_title, zhao_body, zhao_image, zhao_likes, zhao_top, zhao_extra, zhao_created_at) VALUES ('deyun-laugh', 'stage', 'deyunshe', 'crosstalk', '今天的快乐，是一场笑到散场的相声。', '在一问一答的节奏里，收藏这个冬天的轻松时刻。分享内容为课程样例。', 'zhao-poster-crosstalk-deyunshe-dalian.jpg', 52, 0, '{"zhaoEvent":"德云社相声专场","zhaoAvatarColor":"#bd9f74"}', '2026-12-14T00:00:00.000Z');
CREATE TABLE zhao_favorites (
  zhao_user_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE CASCADE,
  zhao_event_id TEXT NOT NULL REFERENCES zhao_events(zhao_id) ON DELETE CASCADE,
  zhao_created_at TEXT NOT NULL,
  PRIMARY KEY (zhao_user_id, zhao_event_id)
) STRICT;
INSERT INTO zhao_favorites (zhao_user_id, zhao_event_id, zhao_created_at) VALUES ('zhao-demo', 'music-moon', '2026-12-14T00:00:00.000Z');
CREATE TABLE zhao_sessions (
  zhao_token_hash TEXT PRIMARY KEY,
  zhao_user_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE CASCADE,
  zhao_expires_at INTEGER NOT NULL CHECK(zhao_expires_at >= 0),
  zhao_created_at TEXT NOT NULL
) STRICT;
INSERT INTO zhao_sessions (zhao_token_hash, zhao_user_id, zhao_expires_at, zhao_created_at) VALUES ('726819cd95d735a8d817f49042b9fe9e353d6b46058ebdafa82aa56f55d5b380', 'zhao-demo', 0, '2026-12-14T00:00:00.000Z');
CREATE TABLE zhao_config (
  zhao_key TEXT PRIMARY KEY,
  zhao_value TEXT NOT NULL CHECK(json_valid(zhao_value))
) STRICT;
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_schema_version', '1');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_home', '{"zhaoMeta":{"zhaoAuthor":"赵士渤","zhaoStudentId":"24001050205","zhaoDate":"2026-12-14","zhaoNotice":"课程演示数据，非实时票务信息"},"zhaoCities":["大连","北京","上海","广州","深圳","杭州","成都","福州"],"zhaoPromotions":{"zhaoTicketId":"samans","zhaoSaleId":"music-moon"}}');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_venues', '{"zhaoMeta":{"zhaoAuthor":"赵士渤","zhaoStudentId":"24001050205","zhaoDate":"2026-12-14","zhaoNotice":"课程演示数据；价格、距离、服务权益及位置不代表实时营业信息"},"zhaoCities":["大连","北京","上海","广州","深圳","杭州","成都","福州"],"zhaoLocations":{"大连":"辽宁省大连市甘井子区软件园路靠近大连东软信息学院","北京":"北京市朝阳区（演示位置）"},"zhaoServices":["退票","改签","观影小食","艺术影厅","可停车","IMAX","无障碍","存包服务"],"zhaoBrands":[{"zhaoId":"huixiao","zhaoName":"汇笑喜剧","zhaoLogo":"zhao-brand-huixiao.svg","zhaoEvents":["周末即兴喜剧","城市脱口秀开放麦","笑声满座专场","新声喜剧之夜","周五下班快乐","双人即兴现场","冬日喜剧小剧场","跨年欢笑派对"]},{"zhaoId":"yinhe","zhaoName":"银河左岸","zhaoLogo":"zhao-brand-yinhe.svg","zhaoEvents":["银河左岸音乐现场"]}]}');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_live', '{"zhaoMeta":{"zhaoAuthor":"赵士渤","zhaoStudentId":"24001050205","zhaoDate":"2026-12-14","zhaoNotice":"本地海报图文演示；热度、用户与活动为样例；无真实视频、抽奖、奖品或库存"},"zhaoCategories":[{"zhaoId":"all","zhaoName":"全部"},{"zhaoId":"concert","zhaoName":"演唱会"},{"zhaoId":"theater","zhaoName":"话剧音乐剧"},{"zhaoId":"festival","zhaoName":"音乐节"},{"zhaoId":"live","zhaoName":"Livehouse"},{"zhaoId":"dance","zhaoName":"舞蹈舞剧"},{"zhaoId":"crosstalk","zhaoName":"相声曲艺"}],"zhaoRanking":[{"zhaoId":"chun-first","zhaoTitle":"北京 · 单依纯「纯妹妹2.0」","zhaoHeat":1995000},{"zhaoId":"anpu-night","zhaoTitle":"诸暨 · 安溥“潮水箴言”","zhaoHeat":1682000},{"zhaoId":"moon-night","zhaoTitle":"大连 · 2027私奔月球计划","zhaoHeat":1436000}],"zhaoActivities":[{"zhaoTitle":"炸裂舞台剧","zhaoSubtitle":"看完立刻想买票！","zhaoCategory":"dance","zhaoDescription":"从舞步到故事，在舞台的每一次转场里感受生命力。看看本地舞剧分享吧。"},{"zhaoTitle":"记录现场赢好礼","zhaoSubtitle":"分享属于你的热爱","zhaoCategory":"concert","zhaoDescription":"课程主题活动展示：记录演出时光。本项目不接收真实投稿、不进行真实评奖或发放奖品。"},{"zhaoTitle":"今晚去听乐队","zhaoSubtitle":"Livehouse见！","zhaoCategory":"live","zhaoDescription":"让旋律填满夜晚，发现本地示例中的乐队图文。"}]}');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_profile', '{"zhaoMeta":{"zhaoAuthor":"赵士渤","zhaoStudentId":"24001050205","zhaoDate":"2026-12-14","zhaoNotice":"课程演示账号。足迹、纪念票、优惠券和动态为示例，不代表真实订单、会员资格或个人履历。"},"zhaoUser":{"zhaoName":"赵士渤","zhaoLevel":"铂金会员","zhaoCity":"大连市","zhaoFans":0,"zhaoLikes":0},"zhaoVipDescription":"电影 · 指定影院6元双人电影代金券","zhaoFootprints":[{"zhaoEventId":"la-la-land","zhaoDate":"2026-12-01","zhaoNote":"冬日的第一场浪漫旋律（示例）"},{"zhaoEventId":"music-moon","zhaoDate":"2026-11-28","zhaoNote":"把热爱写进歌里（示例）"}],"zhaoSouvenirs":[{"zhaoEventId":"la-la-land","zhaoCode":"DEMO-001"},{"zhaoEventId":"music-moon","zhaoCode":"DEMO-002"}],"zhaoCoupons":[{"zhaoId":"movie4","zhaoTitle":"电影立减4元","zhaoDescription":"电影权益样例，不能在真实影院核销，无实际兑换码。"},{"zhaoId":"popcorn","zhaoTitle":"观影爆米花体验券","zhaoDescription":"爆米花权益界面展示，不提供真实商品。"},{"zhaoId":"movie-double","zhaoTitle":"双人电影代金券","zhaoDescription":"指定影院优惠权益展示，具体权益请以真实官方规则为准。"}],"zhaoMessages":[{"zhaoId":"notice","zhaoTitle":"欢迎来到大麦课程项目","zhaoBody":"这里是个人中心界面演示，没有真实交易或实名认证。"},{"zhaoId":"privacy","zhaoTitle":"本地数据说明","zhaoBody":"昵称、已读状态与演示地址仅保存在当前浏览器。请勿输入身份证、真实住址等敏感信息。"},{"zhaoId":"update","zhaoTitle":"现场页面已更新","zhaoBody":"可以在现场页浏览海报图文、点赞和关注示例作者。"}],"zhaoRecommendations":["hour25","music-moon","shanyichun","anpu"],"zhaoActivities":[{"zhaoId":"activity1","zhaoTitle":"收藏这个冬天的旋律","zhaoEventId":"la-la-land"},{"zhaoId":"activity2","zhaoTitle":"下一场相见，私奔月球","zhaoEventId":"music-moon"},{"zhaoId":"activity3","zhaoTitle":"把热爱写进现场","zhaoEventId":"samans"},{"zhaoId":"activity4","zhaoTitle":"期待新年的第一首歌","zhaoEventId":"hour25"},{"zhaoId":"activity5","zhaoTitle":"让潮水一般的歌声响起","zhaoEventId":"anpu"},{"zhaoId":"activity6","zhaoTitle":"故事里的舞步与勇气","zhaoEventId":"notre-dame"}]}');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_vip', '{"zhaoMeta":{"zhaoAuthor":"赵士渤","zhaoStudentId":"24001050205","zhaoDate":"2026-12-14","zhaoNotice":"本地课程演示账号，不代表真实会员、积分、库存或活动资格"},"zhaoMember":{"zhaoName":"赵士渤","zhaoLevel":"铂金会员","zhaoExpiry":"2027.12.31","zhaoGrowth":346,"zhaoTarget":800,"zhaoPoints":630,"zhaoUpgradePrice":388},"zhaoBenefits":[{"zhaoId":"ticket","zhaoTitle":"电子纪念票","zhaoIcon":"zhao-ticket","zhaoDescription":"把每一次奔赴现场的热爱珍藏。本地演示暂未关联真实订单，暂无电子纪念票。"},{"zhaoId":"badge","zhaoTitle":"徽章","zhaoIcon":"zhao-medal","zhaoDescription":"解锁热爱徽章，记录你的观演足迹。当前展示铂金会员演示徽章，不关联真实会员等级。"},{"zhaoId":"price","zhaoTitle":"演出会员价","zhaoIcon":"zhao-vip-ticket","zhaoDescription":"精选演出会员专享价，具体范围以官方活动规则为准。本项目仅展示权益说明。"},{"zhaoId":"priority","zhaoTitle":"演出优先购","zhaoIcon":"zhao-cart","zhaoDescription":"部分活动可享优先购资格。本地页面不提供抢票通道或优先购买保证。"},{"zhaoId":"more","zhaoTitle":"更多权益","zhaoIcon":"zhao-gift","zhaoDescription":"电影优惠、专属活动、积分好礼等权益展示。会员权益以真实平台规则为准，本页不提供实际开通。"}],"zhaoMovie":{"zhaoTitle":"复仇者联盟5","zhaoImage":"zhao-poster-movie-avengers-5.jpg"},"zhaoShow":{"zhaoTitle":"《巴黎圣母院》经典弗拉明戈舞剧","zhaoImage":"zhao-poster-dance-notre-dame-de-paris.jpg","zhaoProductId":"show-ticket"},"zhaoSlides":[{"zhaoTitle":"黑钻包厢 直达现场","zhaoSubtitle":"周周更新","zhaoDescription":"黑钻包厢活动介绍：专属席位、现场体验。当前为课程活动预览，无真实报名或抽奖资格。"},{"zhaoTitle":"把热爱 兑换成惊喜","zhaoSubtitle":"会员专属 · 积分好礼","zhaoDescription":"在积分商城体验本地兑换流程。所有积分和兑换记录仅保存在当前浏览器，不产生真实订单。"}],"zhaoProducts":[{"zhaoId":"movie-discount","zhaoCategory":"points","zhaoTitle":"电影会员价 · 4元优惠券","zhaoCost":168,"zhaoLimit":2,"zhaoTheme":"orange","zhaoArtTitle":"大麦观影","zhaoArtSubtitle":"好电影，更尽兴","zhaoDescription":"电影立减4元优惠券演示，最多兑换2次。不会生成可在真实影院使用的券码。"},{"zhaoId":"show-ticket","zhaoCategory":"points","zhaoTitle":"经典舞剧 · 观演体验券","zhaoCost":480,"zhaoLimit":1,"zhaoTheme":"pink","zhaoArtTitle":"好戏登场","zhaoArtSubtitle":"让热爱如期发生","zhaoDescription":"演出体验券本地兑换演示，最多1次。不会生成真实门票，不保证实际席位。"},{"zhaoId":"music-gift","zhaoCategory":"points","zhaoTitle":"爱乐之城 · 音乐纪念卡","zhaoCost":120,"zhaoLimit":2,"zhaoImage":"zhao-poster-music-la-la-land.jpg","zhaoDescription":"音乐主题虚拟纪念卡，作为积分兑换练习使用，不寄送实物。"},{"zhaoId":"moon-card","zhaoCategory":"points","zhaoTitle":"私奔月球 · 星球纪念卡","zhaoCost":200,"zhaoLimit":1,"zhaoImage":"zhao-poster-concert-music-and-moon-2027.jpg","zhaoDescription":"星球主题虚拟纪念卡，仅用于本地演示，不关联演出入场资格。"},{"zhaoId":"fan-anpu","zhaoCategory":"fans","zhaoTitle":"安溥 · 潮水箴言定制纪念卡","zhaoCost":260,"zhaoLimit":1,"zhaoImage":"zhao-poster-concert-anpu-tide-zhuji.jpg","zhaoDescription":"粉丝定制板块演示商品，不代表艺人授权的真实周边，不寄送实物。"},{"zhaoId":"fan-chun","zhaoCategory":"fans","zhaoTitle":"单依纯 · 纯妹妹定制纪念卡","zhaoCost":260,"zhaoLimit":1,"zhaoImage":"zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg","zhaoDescription":"粉丝定制板块演示商品，不代表艺人授权的真实周边，不寄送实物。"}]}');
INSERT INTO zhao_config (zhao_key, zhao_value) VALUES ('zhao_discovery_content_version', '1');
CREATE INDEX zhao_events_category_city ON zhao_events(zhao_category_id, zhao_city);
CREATE INDEX zhao_events_venue ON zhao_events(zhao_venue_id);
CREATE INDEX zhao_posts_author ON zhao_live_posts(zhao_author_id);
CREATE INDEX zhao_sessions_expiry ON zhao_sessions(zhao_expires_at);
CREATE INDEX zhao_venues_city_type ON zhao_venues(zhao_city, zhao_type);
COMMIT;
