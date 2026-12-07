// 文件：src/db/seed.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 更新时间：2026-12-07 — 全部演出数据真实搬运自大麦网（m.damai.cn），禁止编造
// 功能：写入演示数据（6 用户、7 分类、22 大麦真实演出、10 订单、4 收藏），插入前清空表并重置自增
// 数据源：puppeteer-core + Edge 浏览器拦截大麦 mtop.damai.cn 真实 JSON 接口
// 可追溯：每场演出均带 detail.damai.cn/item.htm?id=XXX 来源链接（见 damai-seed-ready.json）
//
// ============================================================================
// 真实演出清单（22 场，2026-12-07 抓取自大麦网移动端在售列表）
// ============================================================================
// # 标题                                  | 分类        | 城市 | 场馆                     | 时间                | 价格      | 大麦详情页
// -----------------------------------------------------------------------------------------------------------------------------
// 01 陈粒「一粒」十周年巡回演唱会-上海站   | 演唱会      | 上海 | 浦发银行东方体育中心     | 2027-01-09 19:30    | 399-999   | id=1101608444776
// 02 合体．王菀之演唱会2027 广州          | 演唱会      | 广州 | 广州体育馆1号馆          | 2027-01-16 19:00    | 299-799   | id=1102746929239
// 03 黄霄雲「宇宙无敌号2.0」演唱会-北京   | 演唱会      | 北京 | 国家体育馆               | 2026-12-12 19:00    | 380-1280  | id=1096456988588
// 04 赵传《当我们年轻的时候》演唱会-北京   | 演唱会      | 北京 | 国家体育馆               | 2026-12-31 19:00    | 380-780   | id=1093293050961
// 05 完美世界·IN NC演唱会 南昌站          | 演唱会      | 南昌 | 南昌国际体育中心体育场   | 2026-12-12 19:30    | 228-1388  | id=1099736118474
// 06 回春丹「大把时间璀璨」拉阔演唱会     | 演唱会      | 佛山 | 佛山千灯湖音乐秀场       | 2026-12-31 15:00    | 280-888   | id=1101026106334
// 07 LOOP VERSE·「环游宇宙」巡回-深圳站   | 演唱会      | 深圳 | 深圳市宝安体育中心体育场 | 2027-01-03 18:00    | 288-1600  | id=1101779693007
// 08 2026星潮纪元演唱会(湛江站)           | 演唱会      | 湛江 | 湛江奥体中心体育场       | 2026-12-19 19:30    | 188-688   | id=1102668914884
// 09 口味王佛山超级银河左岸音乐节         | 音乐节      | 佛山 | 佛山大草地音乐秀场       | 2026-12-19 19:30    | 199-498   | id=1105419064404
// 10 Z纪元音乐节-赣州站                   | 音乐节      | 赣州 | 赣州市全民健身中心东广场 | 2026-12-26 12:00    | 199-598   | id=1100977828944
// 11 FreeOut十周年专场                    | Livehouse   | 南京 | 稻香演艺中心(西城路店)   | 2026-12-20 19:30    | 299-399   | id=1101790355840
// 12 2027跨年演唱会「以爱之名」·北京      | Livehouse   | 北京 | 魅现场                   | 2026-12-31 19:30    | 128-520   | id=1100925281429
// 13 开心麻花2027贺岁音乐剧《英雄本色》   | 话剧音乐剧  | 北京 | 海淀剧院                 | 2026-12-24 19:30    | 80-1080   | id=1100433044141
// 14 音乐剧《四大美女》                  | 话剧音乐剧  | 北京 | 二七剧场                 | 2027-01-22 19:30    | 180-680   | id=1099231438926
// 15 浙江演艺集团 舞剧《栋梁》            | 话剧音乐剧  | 北京 | 国家大剧院-歌剧院        | 2027-01-01 19:30    | 100-880   | id=1097562807911
// 16 开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》 | 话剧音乐剧 | 北京 | 海淀剧院              | 2026-12-11 19:30    | 80-1080   | id=1100909577695
// 17 唐香玉单口喜剧专场《糖》             | 脱口秀      | 北京 | 北京喜剧院               | 2026-12-31 22:00    | 220-580   | id=1099943315367
// 18 三里屯小剧场【喜剧部落】爆笑专场     | 脱口秀      | 北京 | 美都影城工体店5号厅      | 2026-12-07 19:30    | 32-504    | id=1096787303095
// 19 THE MONSTERS 10周年巡展·北京站       | 展览        | 北京 | 启皓艺术馆               | 2026-12-07 19:30    | 79        | id=1083683936224
// 20 德云社三十周年·岳云鹏孙越跨年-沈阳  | 相声        | 沈阳 | 三生制药体育馆           | 2026-12-31 20:00    | 388-1288  | id=1095401593346
// 21 德云社三十周年·岳云鹏孙越-上海站     | 相声        | 上海 | 上海静安体育中心-体育馆  | 2026-12-26 19:30    | 380-1680  | id=1101088205224
// 22 德云社高鹤彩笑乐汇相声专场           | 相声        | 上海 | 笑乐汇演艺新空间         | 2026-12-08 19:30    | 88-180    | id=702165199723
// ============================================================================

import zhaoBcrypt from 'bcryptjs';
import { zhaoDb } from './db.js';

/**
 * 生成相对今天偏移若干天的本地时间字符串（YYYY-MM-DD HH:mm:ss）
 * @param {number} zhaoOffsetDays 偏移天数，负数为过去
 * @param {number} zhaoHour 小时
 */
function zhaoFormatDate(zhaoOffsetDays, zhaoHour = 12) {
  const zhaoDate = new Date();
  zhaoDate.setDate(zhaoDate.getDate() + zhaoOffsetDays);
  zhaoDate.setHours(zhaoHour, 0, 0, 0);
  const zhaoPad = (zhaoNumber) => String(zhaoNumber).padStart(2, '0');
  return `${zhaoDate.getFullYear()}-${zhaoPad(zhaoDate.getMonth() + 1)}-${zhaoPad(zhaoDate.getDate())} ${zhaoPad(
    zhaoDate.getHours()
  )}:${zhaoPad(zhaoDate.getMinutes())}:${zhaoPad(zhaoDate.getSeconds())}`;
}

/**
 * 执行种子数据写入
 */
export function zhaoSeed() {
  const ZHAO_PASSWORD_HASH = zhaoBcrypt.hashSync('123456', 10);

  // 清空表并重置自增（顺序遵循外键依赖）
  zhaoDb.exec(`
    DELETE FROM shibo_favorites;
    DELETE FROM shibo_orders;
    DELETE FROM shibo_shows;
    DELETE FROM shibo_categories;
    DELETE FROM shibo_users;
    DELETE FROM sqlite_sequence WHERE name IN ('shibo_users', 'shibo_categories', 'shibo_shows', 'shibo_orders', 'shibo_favorites');
  `);

  zhaoDb.exec('BEGIN');

  try {
    // 1. 用户：admin 为管理员，其余为普通用户（演示账号，密码统一 123456）
    const zhaoUsers = [
      [1, 'admin', '13900000000', '管理员', 'admin', 1, zhaoFormatDate(-45, 9)],
      [2, 'zhaoxiao', '13800000000', '小赵', 'user', 1, zhaoFormatDate(-6, 10)],
      [3, 'damai01', '13811110001', '陈粒粉丝', 'user', 1, zhaoFormatDate(-5, 14)],
      [4, 'damai02', '13811110002', '赵传迷', 'user', 1, zhaoFormatDate(-3, 16)],
      [5, 'damai03', '13811110003', '开心麻花粉', 'user', 1, zhaoFormatDate(-2, 11)],
      [6, 'damai04', '13811110004', '德云社观众', 'user', 1, zhaoFormatDate(-1, 20)]
    ];
    const zhaoInsertUser = zhaoDb.prepare(
      'INSERT INTO shibo_users (id, username, password_hash, nickname, phone, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const [zhaoId, zhaoUsername, zhaoPhone, zhaoNickname, zhaoRole, zhaoStatus, zhaoCreatedAt] of zhaoUsers) {
      zhaoInsertUser.run(zhaoId, zhaoUsername, ZHAO_PASSWORD_HASH, zhaoNickname, zhaoPhone, zhaoRole, zhaoStatus, zhaoCreatedAt);
    }

    // 2. 分类：7 个（与大麦网 mtop.damai.wireless.configure.msite.list 返回的分类一致）
    const zhaoCategories = [
      [1, '演唱会', 'icon-concert', 1],
      [2, '音乐节', 'icon-festival', 2],
      [3, 'Livehouse', 'icon-livehouse', 3],
      [4, '话剧音乐剧', 'icon-drama', 4],
      [5, '脱口秀', 'icon-talk', 5],
      [6, '展览', 'icon-exhibition', 6],
      [7, '相声', 'icon-crosstalk', 7]
    ];
    const zhaoInsertCategory = zhaoDb.prepare(
      'INSERT INTO shibo_categories (id, name, icon, sort) VALUES (?, ?, ?, ?)'
    );
    for (const [zhaoId, zhaoName, zhaoIcon, zhaoSort] of zhaoCategories) {
      zhaoInsertCategory.run(zhaoId, zhaoName, zhaoIcon, zhaoSort);
    }

    // 3. 演出：22 场全部真实搬运自大麦网（见本文件头注释）
    // 字段顺序：[id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, views]
    // 所有 title/city/venue/show_time/price 直接来自大麦 mtop.damai.wireless.search.project.classify 接口 JSON
    // cover 为大麦 img.alicdn.com 真实封面下载到本地
    // views 为大麦 ipvuv 字段（围观人数）
    const zhaoShows = [
      // 演唱会 × 8
      [1,  '陈粒「一粒」十周年巡回演唱会-上海站', 1, '上海', '浦发银行东方体育中心',          '2027-01-09 19:30', 399, 999,  '/images/covers/damai/show-01.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1101608444776', 46113],
      [2,  '合体．王菀之演唱会2027 广州',        1, '广州', '广州体育馆1号馆',                 '2027-01-16 19:00', 299, 799,  '/images/covers/damai/show-02.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1102746929239', 5104],
      [3,  '黄霄雲2026「宇宙无敌号2.0」演唱会-北京站', 1, '北京', '国家体育馆',                    '2026-12-12 19:00', 380, 1280, '/images/covers/damai/show-03.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1096456988588', 13950],
      [4,  '赵传2026《当我们年轻的时候》演唱会-北京站', 1, '北京', '国家体育馆',                    '2026-12-31 19:00', 380, 780,  '/images/covers/damai/show-04.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1093293050961', 3785],
      [5,  '完美世界·IN NC演唱会 南昌站',        1, '南昌', '南昌国际体育中心体育场',          '2026-12-12 19:30', 228, 1388, '/images/covers/damai/show-05.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1099736118474', 17984],
      [6,  '回春丹「大把时间璀璨」2026 拉阔演唱会-大湾区站', 1, '佛山', '佛山千灯湖音乐秀场', '2026-12-31 15:00', 280, 888,  '/images/covers/damai/show-06.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1101026106334', 7211],
      [7,  'LOOP VERSE·「环游宇宙」巡回演唱会-深圳站', 1, '深圳', '深圳市宝安体育中心体育场',       '2027-01-03 18:00', 288, 1600, '/images/covers/damai/show-07.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1101779693007', 35042],
      [8,  '2026星潮纪元演唱会(湛江站)',          1, '湛江', '湛江奥体中心体育场',              '2026-12-19 19:30', 188, 688,  '/images/covers/damai/show-08.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1102668914884', 5274],
      // 音乐节 × 2
      [9,  '口味王佛山超级银河左岸音乐节',        2, '佛山', '佛山大草地音乐秀场',              '2026-12-19 19:30', 199, 498,  '/images/covers/damai/show-09.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1105419064404', 74175],
      [10, 'Z纪元音乐节-赣州站',                 2, '赣州', '赣州市全民健身中心东广场',        '2026-12-26 12:00', 199, 598,  '/images/covers/damai/show-10.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1100977828944', 26712],
      // Livehouse × 2
      [11, 'FreeOut十周年专场',                  3, '南京', '稻香演艺中心(西城路店)',          '2026-12-20 19:30', 299, 399,  '/images/covers/damai/show-11.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1101790355840', 1180],
      [12, '2027跨年演唱会「以爱之名」·北京站',  3, '北京', '魅现场',                          '2026-12-31 19:30', 128, 520,  '/images/covers/damai/show-12.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1100925281429', 3735],
      // 话剧音乐剧 × 4
      [13, '开心麻花2027贺岁音乐剧《英雄本色》——永不褪色的港影巅峰', 4, '北京', '海淀剧院',     '2026-12-24 19:30', 80,  1080, '/images/covers/damai/show-13.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1100433044141', 252],
      [14, '音乐剧《四大美女》',                 4, '北京', '二七剧场',                        '2027-01-22 19:30', 180, 680,  '/images/covers/damai/show-14.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1099231438926', 2290],
      [15, '浙江演艺集团 舞剧《栋梁》',          4, '北京', '国家大剧院-歌剧院',               '2027-01-01 19:30', 100, 880,  '/images/covers/damai/show-15.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1097562807911', 823],
      [16, '【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》', 4, '北京', '海淀剧院',        '2026-12-11 19:30', 80,  1080, '/images/covers/damai/show-16.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1100909577695', 2893],
      // 脱口秀 × 2
      [17, '12月31日·唐香玉单口喜剧专场《糖》|乐式Lemode@北京', 5, '北京', '北京喜剧院',           '2026-12-31 22:00', 220, 580,  '/images/covers/damai/show-17.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1099943315367', 96],
      [18, '三里屯小剧场脱口秀|氛围佳|每天晚上7点40【喜剧部落】爆笑专场|知名北京演员巡演', 5, '北京', '美都影城工体店(商场西门进入)5号厅', '2026-12-07 19:30', 32, 504, '/images/covers/damai/show-18.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1096787303095', 160],
      // 展览 × 1
      [19, 'THE MONSTERS 10周年巡展·北京站-【MONSTERS By MONSTERS: NOW AND THEN 精灵天团：此刻与未来】', 6, '北京', '启皓艺术馆', '2026-12-07 19:30', 79, 79, '/images/covers/damai/show-19.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1083683936224', 785],
      // 相声 × 3
      [20, '"三十而立·岁月流金"2026德云社成立三十周年系列演出之岳云鹏·孙越跨年相声专场-沈阳站', 7, '沈阳', '三生制药体育馆(原辽宁体育馆)', '2026-12-31 20:00', 388, 1288, '/images/covers/damai/show-20.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1095401593346', 2188],
      [21, '"三十而立 岁月流金"德云社成立三十周年系列演出之岳云鹏 孙越相声专场演出——上海站', 7, '上海', '上海静安体育中心-体育馆',          '2026-12-26 19:30', 380, 1680, '/images/covers/damai/show-21.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=1101088205224', 2241],
      [22, '德云社郭德纲弟子高鹤彩笑乐汇相声专场', 7, '上海', '笑乐汇演艺新空间', '2026-12-08 19:30', 88, 180, '/images/covers/damai/show-22.jpg', '大麦网真实在售演出。详情页 https://detail.damai.cn/item.htm?id=702165199723', 281]
    ];
    const zhaoInsertShow = zhaoDb.prepare(
      'INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)'
    );
    for (const zhaoShow of zhaoShows) {
      zhaoInsertShow.run(...zhaoShow);
    }

    // 4. 订单：关联真实演出的真实时间与真实价格
    // 字段顺序 [user_id, show_id, session_time, ticket_type, quantity, status, days_ago]
    const zhaoOrderBase = 'ZS' + zhaoFormatDate(0).replace(/\D/g, '').slice(0, 8);
    const zhaoOrders = [
      [2, 3,  '2026-12-12 19:00', '看台 380 元',       2, 'paid',     -1],
      [3, 1,  '2027-01-09 19:30', '内场 799 元',       1, 'paid',     -2],
      [4, 4,  '2026-12-31 19:00', '一等 380 元',       2, 'pending',  -2],
      [2, 9,  '2026-12-19 19:30', '单日票 199 元',     1, 'cancelled',-3],
      [5, 13, '2026-12-24 19:30', '二楼 180 元',       1, 'paid',     -3],
      [6, 17, '2026-12-31 22:00', 'VIP 220 元',        2, 'paid',     -4],
      [3, 19, '2026-12-07 19:30', '成人票 79 元',      3, 'paid',     -5],
      [4, 11, '2026-12-20 19:30', '预售票 299 元',     2, 'pending',  -6],
      [5, 20, '2026-12-31 20:00', '甲级 388 元',       1, 'cancelled',-6],
      [6, 21, '2026-12-26 19:30', '普通票 380 元',     1, 'paid',     -6]
    ];
    // 演出最低价表（从真实数据 price_min 字段提取，保证订单单价与演出一致）
    const zhaoPriceMap = Object.fromEntries(zhaoShows.map((s) => [s[0], s[7]]));
    const zhaoInsertOrder = zhaoDb.prepare(
      'INSERT INTO shibo_orders (order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    zhaoOrders.forEach((zhaoOrder, zhaoIndex) => {
      const [zhaoUserId, zhaoShowId, zhaoSessionTime, zhaoTicketType, zhaoQuantity, zhaoStatus, zhaoDaysAgo] = zhaoOrder;
      const zhaoUnitPrice = zhaoPriceMap[zhaoShowId];
      const zhaoAmount = Math.round(zhaoUnitPrice * zhaoQuantity * 100) / 100;
      const zhaoOrderNo = `${zhaoOrderBase}${String(zhaoIndex + 1).padStart(3, '0')}`;
      zhaoInsertOrder.run(
        zhaoOrderNo,
        zhaoUserId,
        zhaoShowId,
        zhaoSessionTime,
        zhaoTicketType,
        zhaoQuantity,
        zhaoUnitPrice,
        zhaoAmount,
        zhaoStatus,
        zhaoFormatDate(zhaoDaysAgo, 10 + zhaoIndex)
      );
    });

    // 5. 收藏：关联真实演出
    const zhaoInsertFavorite = zhaoDb.prepare(
      'INSERT INTO shibo_favorites (user_id, show_id, created_at) VALUES (?, ?, ?)'
    );
    const zhaoFavorites = [
      [2, 1,  zhaoFormatDate(-2, 15)],
      [3, 4,  zhaoFormatDate(-3, 18)],
      [4, 9,  zhaoFormatDate(-1, 21)],
      [5, 13, zhaoFormatDate(0, 9)]
    ];
    for (const [zhaoUserId, zhaoShowId, zhaoCreatedAt] of zhaoFavorites) {
      zhaoInsertFavorite.run(zhaoUserId, zhaoShowId, zhaoCreatedAt);
    }

    zhaoDb.exec('COMMIT');
    console.log('[zhaoSeed] 数据写入完成：用户 6、分类 7、演出 22（全部大麦真实）、订单 10、收藏 4');
    console.log('[zhaoSeed] 演出数据来源：https://m.damai.cn （2026-12-07 puppeteer-core 拦截 mtop JSON）');
  } catch (zhaoError) {
    zhaoDb.exec('ROLLBACK');
    throw zhaoError;
  }
}

// 允许单独执行 node src/db/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  zhaoSeed();
}
