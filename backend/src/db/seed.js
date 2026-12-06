// 文件：src/db/seed.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：写入演示数据（6 用户、7 分类、12 演出、10 订单、4 收藏），插入前清空表并重置自增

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
  // 演示账号统一密码 123456，全部使用 bcrypt 哈希存储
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
    // 1. 用户：admin 为管理员，其余为普通用户
    const zhaoUsers = [
      [1, 'admin', '13900000000', '管理员', 'admin', 1, zhaoFormatDate(-45, 9)],
      [2, 'zhaoxiao', '13800000000', '小赵', 'user', 1, zhaoFormatDate(-6, 10)],
      [3, 'damai01', '13811110001', '周深粉丝', 'user', 1, zhaoFormatDate(-5, 14)],
      [4, 'damai02', '13811110002', '五月天迷', 'user', 1, zhaoFormatDate(-3, 16)],
      [5, 'damai03', '13811110003', '话剧爱好者', 'user', 1, zhaoFormatDate(-2, 11)],
      [6, 'damai04', '13811110004', '观演达人', 'user', 1, zhaoFormatDate(-1, 20)]
    ];
    const zhaoInsertUser = zhaoDb.prepare(
      'INSERT INTO shibo_users (id, username, password_hash, nickname, phone, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const [zhaoId, zhaoUsername, zhaoPhone, zhaoNickname, zhaoRole, zhaoStatus, zhaoCreatedAt] of zhaoUsers) {
      zhaoInsertUser.run(zhaoId, zhaoUsername, ZHAO_PASSWORD_HASH, zhaoNickname, zhaoPhone, zhaoRole, zhaoStatus, zhaoCreatedAt);
    }

    // 2. 分类：7 个常用演出分类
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

    // 3. 演出：覆盖 7 个分类与 5 个城市，时间集中在 2026-12 至 2027-03
    const zhaoShows = [
      [1, '周深「深深的」巡回演唱会 · 北京站', 1, '北京', '国家体育场（鸟巢）', '2026-12-19 19:30', 380, 1680, '/images/covers/damai/show-01.jpg', '周深出道十周年巡演北京站，以空灵嗓音演绎经典曲目与新专辑作品。舞台采用沉浸式声场设计，配合弦乐团现场伴奏，带来一场治愈系音乐盛宴。', 8620],
      [2, '五月天「回到那一天」25 周年巡演 · 上海站', 1, '上海', '上海体育场', '2027-01-09 19:00', 355, 1855, '/images/covers/damai/show-02.jpg', '五月天 25 周年巡回演唱会登陆上海，用一首首青春金曲带观众回到最初的感动。全场大合唱与烟火舞台，是值得铭记的摇滚之夜。', 12480],
      [3, '2027 草莓音乐节 · 广州站', 2, '广州', '广州长隆度假区', '2027-02-14 13:00', 280, 680, '/images/covers/damai/show-03.jpg', '草莓音乐节广州站集结多组独立乐队与流行歌手，连续两天户外狂欢。现场设有创意市集与美食街区，适合与朋友一起感受音乐与春天。', 5380],
      [4, '迷笛音乐节 · 深圳跨年', 2, '深圳', '深圳湾体育中心', '2026-12-31 14:00', 320, 880, '/images/covers/damai/show-04.jpg', '迷笛跨年音乐节汇聚摇滚、民谣与电子多舞台，陪你从 2026 唱到 2027。午夜烟花与倒计时环节将现场气氛推向高潮。', 9210],
      [5, '房东的猫「生活在别处」Livehouse 巡演 · 杭州', 3, '杭州', 'MAO Livehouse 杭州', '2027-01-23 20:00', 180, 280, '/images/covers/damai/show-05.jpg', '房东的猫带着新专辑开启小场地巡演，近距离聆听温柔的民谣叙事。现场以木质舞台与暖光布置，营造安静而亲密的听歌氛围。', 2760],
      [6, '落日飞车「Vanilla Villa」专场 · 上海', 3, '上海', 'Modern Sky Lab 上海', '2027-03-06 20:00', 220, 360, '/images/covers/damai/show-06.jpg', '落日飞车以复古迷幻的曲风著称，本次专场将完整呈现新专辑曲目。适合喜欢 City Pop 与独立音乐的听众，一起在夜色中摇摆。', 3180],
      [7, '话剧《暗恋桃花源》经典版 · 北京', 4, '北京', '保利剧院', '2026-12-25 19:30', 180, 880, '/images/covers/damai/show-07.jpg', '赖声川经典话剧《暗恋桃花源》再度上演，悲喜两条线索交织成一出人生寓言。经典版原班主创打磨多年，台词与舞台调度值得细品。', 6450],
      [8, '音乐剧《剧院魅影》中文版 · 上海', 4, '上海', '上海文化广场', '2027-02-20 19:30', 280, 1280, '/images/covers/damai/show-08.jpg', '百老汇经典音乐剧《剧院魅影》中文版驻演上海，华丽布景与管弦乐团还原巴黎歌剧院的神秘传说。中文歌词经过精心打磨，适合首次接触音乐剧的观众。', 11890],
      [9, '脱口秀《脱口秀大会》冠军专场 · 广州', 5, '广州', '广州大剧院', '2027-01-16 19:30', 180, 580, '/images/covers/damai/show-09.jpg', '脱口秀大会人气冠军携全新段子登陆广州，聊聊职场、生活与情感的那些事。九十分钟高密度笑点，下班后的解压首选。', 7320],
      [10, '「笑果脱口秀」城市漫游 · 深圳', 5, '深圳', '深圳保利剧院', '2027-03-13 20:00', 160, 480, '/images/covers/damai/show-10.jpg', '笑果脱口秀城市漫游深圳站，多位签约演员轮番登场。现场互动频繁，段子贴近本地生活，是周末放松的好去处。', 4580],
      [11, '敦煌数字艺术展「文明的印记」· 杭州', 6, '杭州', '杭州美术馆', '2026-12-05 10:00', 68, 128, '/images/covers/damai/show-11.jpg', '展览用数字投影与沉浸式光影重现敦煌壁画与飞天形象，配合讲解音频了解丝路文明。展期长达三个月，适合亲子与艺术爱好者参观。', 3890],
      [12, '德云社相声专场 · 北京', 7, '北京', '北京展览馆剧场', '2027-02-06 19:30', 180, 680, '/images/covers/damai/show-12.jpg', '德云社相声专场北京站，经典段子与新活轮番上阵，捧哏逗哏配合默契。现场茶水瓜子齐备，感受最地道的京味幽默。', 8640]
    ];
    const zhaoInsertShow = zhaoDb.prepare(
      'INSERT INTO shibo_shows (id, title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)'
    );
    for (const zhaoShow of zhaoShows) {
      zhaoInsertShow.run(...zhaoShow);
    }

    // 4. 订单：分布在最近 7 天，包含 paid / pending / cancelled 三种状态
    const zhaoOrderBase = 'ZS' + zhaoFormatDate(0).replace(/\D/g, '').slice(0, 8);
    const zhaoOrders = [
      [2, 1, '2026-12-19 19:30', '看台 380 元', 2, 'paid', -1],
      [3, 2, '2027-01-09 19:00', '内场 855 元', 1, 'paid', -1],
      [4, 7, '2026-12-25 19:30', '一楼 180 元', 2, 'pending', -2],
      [2, 3, '2027-02-14 13:00', '单日票 280 元', 1, 'cancelled', -2],
      [5, 8, '2027-02-20 19:30', '二楼 280 元', 1, 'paid', -3],
      [6, 9, '2027-01-16 19:30', '普通票 180 元', 2, 'paid', -3],
      [3, 11, '2026-12-05 10:00', '成人票 68 元', 3, 'paid', -4],
      [4, 5, '2027-01-23 20:00', '预售票 180 元', 2, 'pending', -5],
      [5, 12, '2027-02-06 19:30', '甲级 180 元', 1, 'cancelled', -6],
      [6, 10, '2027-03-13 20:00', '普通票 160 元', 1, 'paid', -6]
    ];
    // 演出最低价表，保证订单单价与演出价格一致
    const zhaoPriceMap = { 1: 380, 2: 355, 3: 280, 4: 320, 5: 180, 6: 220, 7: 180, 8: 280, 9: 180, 10: 160, 11: 68, 12: 180 };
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

    // 5. 收藏：4 条演示收藏
    const zhaoInsertFavorite = zhaoDb.prepare(
      'INSERT INTO shibo_favorites (user_id, show_id, created_at) VALUES (?, ?, ?)'
    );
    const zhaoFavorites = [
      [2, 1, zhaoFormatDate(-2, 15)],
      [3, 4, zhaoFormatDate(-3, 18)],
      [4, 7, zhaoFormatDate(-1, 21)],
      [5, 9, zhaoFormatDate(0, 9)]
    ];
    for (const [zhaoUserId, zhaoShowId, zhaoCreatedAt] of zhaoFavorites) {
      zhaoInsertFavorite.run(zhaoUserId, zhaoShowId, zhaoCreatedAt);
    }

    zhaoDb.exec('COMMIT');
    console.log('[zhaoSeed] 演示数据写入完成：用户 6、分类 7、演出 12、订单 10、收藏 4');
  } catch (zhaoError) {
    zhaoDb.exec('ROLLBACK');
    throw zhaoError;
  }
}

// 允许单独执行 node src/db/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  zhaoSeed();
}
