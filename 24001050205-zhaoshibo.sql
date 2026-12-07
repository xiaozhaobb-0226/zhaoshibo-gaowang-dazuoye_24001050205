-- 文件：24001050205-zhaoshibo.sql
-- 作者：zhaoshibo（赵士渤）  学号：24001050205  导出时间：2026-12-07
-- 功能：大麦网课程项目 SQLite 数据库导出（建表脚本 + 全部测试数据），可据此重建数据库
-- 使用：sqlite3 shibo-damai.db < 24001050205-zhaoshibo.sql

-- 文件：src/db/init.sql
-- 作者：zhaoshibo
-- 学号：24001050205
-- 创建时间：2026-12-03
-- 功能：大麦网课程项目 SQLite 建表脚本（导出用），包含 5 张业务表与全部索引

PRAGMA foreign_keys = OFF;

-- 按外键依赖倒序删除旧表，保证可重复初始化
DROP TABLE IF EXISTS shibo_favorites;
DROP TABLE IF EXISTS shibo_orders;
DROP TABLE IF EXISTS shibo_shows;
DROP TABLE IF EXISTS shibo_categories;
DROP TABLE IF EXISTS shibo_users;

PRAGMA foreign_keys = ON;

-- 1. 用户表
CREATE TABLE shibo_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  avatar TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. 分类表
CREATE TABLE shibo_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 3. 演出表
CREATE TABLE shibo_shows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES shibo_categories(id),
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  show_time TEXT NOT NULL,
  price_min REAL NOT NULL,
  price_max REAL NOT NULL,
  cover TEXT DEFAULT '',
  description TEXT DEFAULT '',
  status INTEGER NOT NULL DEFAULT 1,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 4. 订单表
CREATE TABLE shibo_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES shibo_users(id),
  show_id INTEGER NOT NULL REFERENCES shibo_shows(id),
  session_time TEXT NOT NULL,
  ticket_type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled', 'refunded')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 5. 收藏表（用户与演出多对多，联合唯一防止重复收藏）
CREATE TABLE shibo_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES shibo_users(id) ON DELETE CASCADE,
  show_id INTEGER NOT NULL REFERENCES shibo_shows(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, show_id)
);

-- 索引：列表筛选、我的订单、后台统计
CREATE INDEX idx_shows_category ON shibo_shows(category_id);
CREATE INDEX idx_shows_city ON shibo_shows(city);
CREATE INDEX idx_shows_status ON shibo_shows(status);
CREATE INDEX idx_orders_user ON shibo_orders(user_id);
CREATE INDEX idx_orders_show ON shibo_orders(show_id);
CREATE INDEX idx_orders_status ON shibo_orders(status);
CREATE INDEX idx_favorites_user ON shibo_favorites(user_id);


-- ============ 测试数据（种子数据） ============
BEGIN TRANSACTION;

-- shibo_users (6 rows)
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (1, 'admin', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '管理员', '13900000000', '', 'admin', 1, '2026-10-23 09:00:00');
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (2, 'zhaoxiao', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '小赵', '13800000000', '', 'user', 1, '2026-12-01 10:00:00');
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (3, 'damai01', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '周深粉丝', '13811110001', '', 'user', 1, '2026-12-02 14:00:00');
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (4, 'damai02', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '五月天迷', '13811110002', '', 'user', 1, '2026-12-04 16:00:00');
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (5, 'damai03', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '话剧爱好者', '13811110003', '', 'user', 1, '2026-12-05 11:00:00');
INSERT INTO shibo_users (id, username, password_hash, nickname, phone, avatar, role, status, created_at) VALUES (6, 'damai04', '$2a$10$O/Pa7VU50WT4qXyn/n4mz.YAR0MnCRXAQLYP57.SWYWx9G1um6VZm', '观演达人', '13811110004', '', 'user', 1, '2026-12-06 20:00:00');

-- shibo_categories (7 rows)
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (1, '演唱会', 'icon-concert', 1, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (2, '音乐节', 'icon-festival', 2, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (3, 'Livehouse', 'icon-livehouse', 3, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (4, '话剧音乐剧', 'icon-drama', 4, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (5, '脱口秀', 'icon-talk', 5, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (6, '展览', 'icon-exhibition', 6, '2026-12-07 11:25:11');
INSERT INTO shibo_categories (id, name, icon, sort, created_at) VALUES (7, '相声', 'icon-crosstalk', 7, '2026-12-07 11:25:11');

-- shibo_shows (22 rows)
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (1, '周深「深深的」巡回演唱会 · 北京站', 1, '北京', '国家体育场（鸟巢）', '2026-12-19 19:30', 380, 1680, '/images/covers/damai/show-01.jpg', '周深出道十周年巡演北京站，以空灵嗓音演绎经典曲目与新专辑作品。舞台采用沉浸式声场设计，配合弦乐团现场伴奏，带来一场治愈系音乐盛宴。', 1, 8636, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (2, '五月天「回到那一天」25 周年巡演 · 上海站', 1, '上海', '上海体育场', '2027-01-09 19:00', 355, 1855, '/images/covers/damai/show-02.jpg', '五月天 25 周年巡回演唱会登陆上海，用一首首青春金曲带观众回到最初的感动。全场大合唱与烟火舞台，是值得铭记的摇滚之夜。', 1, 12480, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (3, '2027 草莓音乐节 · 广州站', 2, '广州', '广州长隆度假区', '2027-02-14 13:00', 280, 680, '/images/covers/damai/show-03.jpg', '草莓音乐节广州站集结多组独立乐队与流行歌手，连续两天户外狂欢。现场设有创意市集与美食街区，适合与朋友一起感受音乐与春天。', 1, 5380, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (4, '迷笛音乐节 · 深圳跨年', 2, '深圳', '深圳湾体育中心', '2026-12-31 14:00', 320, 880, '/images/covers/damai/show-04.jpg', '迷笛跨年音乐节汇聚摇滚、民谣与电子多舞台，陪你从 2026 唱到 2027。午夜烟花与倒计时环节将现场气氛推向高潮。', 1, 9210, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (5, '房东的猫「生活在别处」Livehouse 巡演 · 杭州', 3, '杭州', 'MAO Livehouse 杭州', '2027-01-23 20:00', 180, 280, '/images/covers/damai/show-05.jpg', '房东的猫带着新专辑开启小场地巡演，近距离聆听温柔的民谣叙事。现场以木质舞台与暖光布置，营造安静而亲密的听歌氛围。', 1, 2760, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (6, '落日飞车「Vanilla Villa」专场 · 上海', 3, '上海', 'Modern Sky Lab 上海', '2027-03-06 20:00', 220, 360, '/images/covers/damai/show-06.jpg', '落日飞车以复古迷幻的曲风著称，本次专场将完整呈现新专辑曲目。适合喜欢 City Pop 与独立音乐的听众，一起在夜色中摇摆。', 1, 3180, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (7, '话剧《暗恋桃花源》经典版 · 北京', 4, '北京', '保利剧院', '2026-12-25 19:30', 180, 880, '/images/covers/damai/show-07.jpg', '赖声川经典话剧《暗恋桃花源》再度上演，悲喜两条线索交织成一出人生寓言。经典版原班主创打磨多年，台词与舞台调度值得细品。', 1, 6450, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (8, '音乐剧《剧院魅影》中文版 · 上海', 4, '上海', '上海文化广场', '2027-02-20 19:30', 280, 1280, '/images/covers/damai/show-08.jpg', '百老汇经典音乐剧《剧院魅影》中文版驻演上海，华丽布景与管弦乐团还原巴黎歌剧院的神秘传说。中文歌词经过精心打磨，适合首次接触音乐剧的观众。', 1, 11890, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (9, '脱口秀《脱口秀大会》冠军专场 · 广州', 5, '广州', '广州大剧院', '2027-01-16 19:30', 180, 580, '/images/covers/damai/show-09.jpg', '脱口秀大会人气冠军携全新段子登陆广州，聊聊职场、生活与情感的那些事。九十分钟高密度笑点，下班后的解压首选。', 1, 7320, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (10, '「笑果脱口秀」城市漫游 · 深圳', 5, '深圳', '深圳保利剧院', '2027-03-13 20:00', 160, 480, '/images/covers/damai/show-10.jpg', '笑果脱口秀城市漫游深圳站，多位签约演员轮番登场。现场互动频繁，段子贴近本地生活，是周末放松的好去处。', 1, 4580, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (11, '敦煌数字艺术展「文明的印记」· 杭州', 6, '杭州', '杭州美术馆', '2026-12-05 10:00', 68, 128, '/images/covers/damai/show-11.jpg', '展览用数字投影与沉浸式光影重现敦煌壁画与飞天形象，配合讲解音频了解丝路文明。展期长达三个月，适合亲子与艺术爱好者参观。', 1, 3890, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (12, '德云社相声专场 · 北京', 7, '北京', '北京展览馆剧场', '2027-02-06 19:30', 180, 680, '/images/covers/damai/show-12.jpg', '德云社相声专场北京站，经典段子与新活轮番上阵，捧哏逗哏配合默契。现场茶水瓜子齐备，感受最地道的京味幽默。', 1, 8640, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (13, '薛之谦「天外来物」巡回演唱会 · 北京站', 1, '北京', '凯迪拉克中心', '2027-01-30 19:30', 380, 1880, '/images/covers/damai/show-13.jpg', '薛之谦「天外来物」巡演北京站，将深情情歌与极具张力的舞台设计结合。经典曲目与全新编曲轮番上演，是歌迷不容错过的现场。', 1, 15201, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (14, '单依纯「纯妹妹」巡回演唱会 · 上海站', 1, '上海', '梅赛德斯-奔驰文化中心', '2027-02-27 19:30', 280, 1280, '/images/covers/damai/show-14.jpg', '单依纯首次大型巡回演唱会上海站，以细腻嗓音演绎影视金曲与个人作品。舞台以纯净光影为主视觉，呈现温柔而有力量的音乐现场。', 1, 9860, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (15, '林俊杰「JJ20」世界巡回演唱会 · 广州站', 1, '广州', '广东奥林匹克体育中心', '2027-03-20 19:30', 380, 1880, '/images/covers/damai/show-15.jpg', '林俊杰 JJ20 世界巡回演唱会广州站，回顾二十年音乐旅程。钢琴、弦乐与乐队编制齐上阵，带来一场兼具技术与人气的视听盛宴。', 1, 18700, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (16, '陈奕迅「FEAR AND DREAMS」巡回演唱会 · 深圳站', 1, '深圳', '深圳湾体育中心', '2027-04-10 19:30', 480, 1980, '/images/covers/damai/show-16.jpg', '陈奕迅「FEAR AND DREAMS」巡演深圳站，以概念化舞台串联不同时期的代表作。Eason 的现场唱功与情绪表达，值得亲临感受。', 1, 20300, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (17, '邓紫棋「I AM GLORIA」巡回演唱会 · 杭州站', 1, '杭州', '杭州奥体中心体育场', '2027-04-24 19:30', 380, 1680, '/images/covers/damai/show-17.jpg', '邓紫棋「I AM GLORIA」巡回演唱会杭州站，融合流行、摇滚与电子元素。高音现场与沉浸式舞台灯光，呈现属于 G.E.M. 的音乐宇宙。', 1, 14301, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (18, '张杰「未·LIVE」跨年演唱会 · 成都站', 1, '成都', '成都凤凰山体育公园', '2026-12-31 19:30', 380, 1680, '/images/covers/damai/show-18.jpg', '张杰「未·LIVE」跨年演唱会成都站，用歌声陪观众告别 2026、迎接 2027。现场设置跨年倒计时与烟花环节，气氛热烈。', 1, 16800, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (19, '毛不易「冒险精神」巡回演唱会 · 北京站', 1, '北京', '工人体育场', '2027-05-15 19:30', 280, 1280, '/images/covers/damai/show-19.jpg', '毛不易「冒险精神」巡演北京站，用平实的歌词讲述普通人的故事。民谣与乐队编制结合，适合安静聆听的观众。', 1, 7320, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (20, '周杰伦「嘉年华」世界巡回演唱会 · 上海站', 1, '上海', '上海体育场', '2027-06-05 19:30', 580, 2580, '/images/covers/damai/show-20.jpg', '周杰伦「嘉年华」世界巡回演唱会上海站，经典曲目与华丽舞台装置全面升级。全场大合唱的青春记忆，一次听个够。', 1, 25600, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (21, '华晨宇「火星演唱会」· 广州站', 1, '广州', '广州大学城体育中心', '2027-05-01 19:30', 380, 1880, '/images/covers/damai/show-21.jpg', '华晨宇「火星演唱会」广州站，以强烈的视觉概念与实验性编曲构建火星舞台。适合喜欢现场氛围与舞台艺术的观众。', 1, 11900, '2026-12-07 11:25:11');
INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views, created_at) VALUES (22, '李荣浩「纵横四海」巡回演唱会 · 深圳站', 1, '深圳', '深圳大运中心体育场', '2027-06-19 19:30', 380, 1580, '/images/covers/damai/show-22.jpg', '李荣浩「纵横四海」巡演深圳站，包揽词曲编曲的音乐人带来完整乐队现场。代表作连唱，兼具细腻与松弛。', 1, 8640, '2026-12-07 11:25:11');

-- shibo_orders (10 rows)
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (1, 'ZS20261207001', 2, 1, '2026-12-19 19:30', '看台 380 元', 2, 380, 760, 'paid', '2026-12-06 10:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (2, 'ZS20261207002', 3, 2, '2027-01-09 19:00', '内场 855 元', 1, 355, 355, 'paid', '2026-12-06 11:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (3, 'ZS20261207003', 4, 7, '2026-12-25 19:30', '一楼 180 元', 2, 180, 360, 'pending', '2026-12-05 12:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (4, 'ZS20261207004', 2, 3, '2027-02-14 13:00', '单日票 280 元', 1, 280, 280, 'cancelled', '2026-12-05 13:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (5, 'ZS20261207005', 5, 8, '2027-02-20 19:30', '二楼 280 元', 1, 280, 280, 'paid', '2026-12-04 14:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (6, 'ZS20261207006', 6, 9, '2027-01-16 19:30', '普通票 180 元', 2, 180, 360, 'paid', '2026-12-04 15:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (7, 'ZS20261207007', 3, 11, '2026-12-05 10:00', '成人票 68 元', 3, 68, 204, 'paid', '2026-12-03 16:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (8, 'ZS20261207008', 4, 5, '2027-01-23 20:00', '预售票 180 元', 2, 180, 360, 'pending', '2026-12-02 17:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (9, 'ZS20261207009', 5, 12, '2027-02-06 19:30', '甲级 180 元', 1, 180, 180, 'cancelled', '2026-12-01 18:00:00');
INSERT INTO shibo_orders (id, order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (10, 'ZS20261207010', 6, 10, '2027-03-13 20:00', '普通票 160 元', 1, 160, 160, 'paid', '2026-12-01 19:00:00');

-- shibo_favorites (4 rows)
INSERT INTO shibo_favorites (id, user_id, show_id, created_at) VALUES (1, 2, 1, '2026-12-05 15:00:00');
INSERT INTO shibo_favorites (id, user_id, show_id, created_at) VALUES (2, 3, 4, '2026-12-04 18:00:00');
INSERT INTO shibo_favorites (id, user_id, show_id, created_at) VALUES (3, 4, 7, '2026-12-06 21:00:00');
INSERT INTO shibo_favorites (id, user_id, show_id, created_at) VALUES (4, 5, 9, '2026-12-07 09:00:00');
COMMIT;
