// 文件：src/db/seed.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 更新时间：2026-12-07 — 改为从 damai-shows.json 动态导入（支持数百场真实大麦演出）
// 功能：写入用户、分类、演出、订单、收藏；演出数据全部来自大麦网真实在售列表
// 数据源：backend/src/db/data/damai-shows.json（由 import-shows.cjs 从大麦 mtop JSON 清洗生成）
//
// 使用方式：
//   npm run db:init          → 重建库 + seed
//   node src/db/import-shows.cjs → 用最新抓取重生成 damai-shows.json
//   node src/db/seed.js      → 只执行 seed（不重建库）

import zhaoBcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { zhaoDb } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ZHAO_DATA_FILE = path.join(__dirname, 'data', 'damai-shows.json');

/**
 * 生成相对今天偏移若干天的本地时间字符串（YYYY-MM-DD HH:mm:ss）
 */
function zhaoFormatDate(zhaoOffsetDays, zhaoHour = 12) {
  const zhaoDate = new Date();
  zhaoDate.setDate(zhaoDate.getDate() + zhaoOffsetDays);
  zhaoDate.setHours(zhaoHour, 0, 0, 0);
  const zhaoPad = (zhaoN) => String(zhaoN).padStart(2, '0');
  return `${zhaoDate.getFullYear()}-${zhaoPad(zhaoDate.getMonth() + 1)}-${zhaoPad(zhaoDate.getDate())} ${zhaoPad(
    zhaoDate.getHours()
  )}:${zhaoPad(zhaoDate.getMinutes())}:${zhaoPad(zhaoDate.getSeconds())}`;
}

/**
 * 从 damai-shows.json 读取真实大麦演出数据
 */
function zhaoLoadShowsData() {
  if (!fs.existsSync(ZHAO_DATA_FILE)) {
    console.warn(`[zhaoSeed] ⚠️ 找不到 ${ZHAO_DATA_FILE}`);
    console.warn('[zhaoSeed] 请先：node src/db/import-shows.cjs');
    console.warn('[zhaoSeed] 或临时用内置 22 场演示数据');
    return null;
  }
  const zhaoRaw = JSON.parse(fs.readFileSync(ZHAO_DATA_FILE, 'utf8'));
  if (!zhaoRaw.shows || zhaoRaw.shows.length === 0) {
    console.warn('[zhaoSeed] damai-shows.json 里没有演出');
    return null;
  }
  console.log(`[zhaoSeed] ✅ 读取真实大麦演出: ${zhaoRaw.shows.length} 场（抓取时间 ${zhaoRaw.scraped_at}）`);
  return zhaoRaw.shows;
}

/**
 * 执行种子数据写入
 * @param {Object} [zhaoOptions]
 * @param {boolean} [zhaoOptions.rebuildDb=false] 是否先重建数据库表结构
 */
export function zhaoSeed(zhaoOptions = {}) {
  const zhaoPasswordHash = zhaoBcrypt.hashSync('123456', 10);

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
    // 1. 用户：admin 为管理员，其余为普通用户（密码统一 123456）
    const zhaoUsers = [
      [1, 'admin', '13900000000', '管理员', 'admin', 1, zhaoFormatDate(-45, 9)],
      [2, 'zhaoxiao', '13800000000', '小赵', 'user', 1, zhaoFormatDate(-6, 10)],
      [3, 'damai01', '13811110001', '大麦用户甲', 'user', 1, zhaoFormatDate(-5, 14)],
      [4, 'damai02', '13811110002', '大麦用户乙', 'user', 1, zhaoFormatDate(-3, 16)],
      [5, 'damai03', '13811110003', '大麦用户丙', 'user', 1, zhaoFormatDate(-2, 11)],
      [6, 'damai04', '13811110004', '大麦用户丁', 'user', 1, zhaoFormatDate(-1, 20)]
    ];
    const zhaoInsertUser = zhaoDb.prepare(
      'INSERT INTO shibo_users (id, username, password_hash, nickname, phone, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const [zhaoId, zhaoUsername, zhaoPhone, zhaoNickname, zhaoRole, zhaoStatus, zhaoCreatedAt] of zhaoUsers) {
      zhaoInsertUser.run(zhaoId, zhaoUsername, zhaoPasswordHash, zhaoNickname, zhaoPhone, zhaoRole, zhaoStatus, zhaoCreatedAt);
    }

    // 2. 分类：7 个（对应大麦 guideCategoryName）
    const zhaoCategories = [
      [1, '演唱会',   'icon-concert',   1],
      [2, '音乐节',   'icon-festival',  2],
      [3, 'Livehouse','icon-livehouse', 3],
      [4, '话剧音乐剧','icon-drama',     4],
      [5, '脱口秀',   'icon-talk',      5],
      [6, '展览',     'icon-exhibition',6],
      [7, '相声',     'icon-crosstalk', 7]
    ];
    const zhaoInsertCategory = zhaoDb.prepare(
      'INSERT INTO shibo_categories (id, name, icon, sort) VALUES (?, ?, ?, ?)'
    );
    for (const [zhaoId, zhaoName, zhaoIcon, zhaoSort] of zhaoCategories) {
      zhaoInsertCategory.run(zhaoId, zhaoName, zhaoIcon, zhaoSort);
    }

    // 3. 演出：从 damai-shows.json 读取真实大麦数据
    const zhaoRealShows = zhaoLoadShowsData();
    const zhaoInsertShow = zhaoDb.prepare(
      `INSERT INTO shibo_shows
         (title, category_id, city, venue, show_time, price_min, price_max, cover, description, status, views)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );

    let zhaoShowCount = 0;
    const zhaoRowIds = []; // 记录插入顺序的 rowid（用于订单/收藏关联）

    if (zhaoRealShows && zhaoRealShows.length > 0) {
      // 真实大麦数据：动态批量插入
      for (const zhaoS of zhaoRealShows) {
        const zhaoResult = zhaoInsertShow.run(
          zhaoS.title,
          zhaoS.category_id,
          zhaoS.city,
          zhaoS.venue,
          zhaoS.show_time,
          zhaoS.price_min,
          zhaoS.price_max,
          zhaoS.cover_url.startsWith('/') ? zhaoS.cover_url : '', // 本地封面由 download 脚本处理
          `大麦网真实在售演出。${zhaoS.source_url}`,
          zhaoS.views || 0
        );
        zhaoRowIds.push(zhaoResult.lastInsertRowid);
        zhaoShowCount++;
      }
    } else {
      // 兜底：内置 22 场（当没有 damai-shows.json 时）
      const zhaoFallbackShows = [
        ['陈粒「一粒」十周年巡回演唱会-上海站', 1, '上海', '浦发银行东方体育中心', '2027-01-09 19:30', 399, 999, '/images/covers/damai/show-01.jpg', 'https://detail.damai.cn/item.htm?id=1101608444776', 46113],
        ['黄霄雲「宇宙无敌号2.0」演唱会-北京站', 1, '北京', '国家体育馆', '2026-12-12 19:00', 380, 1280, '/images/covers/damai/show-03.jpg', 'https://detail.damai.cn/item.htm?id=1096456988588', 13950],
        ['赵传《当我们年轻的时候》演唱会-北京站', 1, '北京', '国家体育馆', '2026-12-31 19:00', 380, 780, '/images/covers/damai/show-04.jpg', 'https://detail.damai.cn/item.htm?id=1093293050961', 3785],
        ['口味王佛山超级银河左岸音乐节', 2, '佛山', '佛山大草地音乐秀场', '2026-12-19 19:30', 199, 498, '/images/covers/damai/show-09.jpg', 'https://detail.damai.cn/item.htm?id=1105419064404', 74175],
        ['FreeOut十周年专场', 3, '南京', '稻香演艺中心(西城路店)', '2026-12-20 19:30', 299, 399, '/images/covers/damai/show-11.jpg', 'https://detail.damai.cn/item.htm?id=1101790355840', 1180],
        ['开心麻花2027贺岁音乐剧《英雄本色》', 4, '北京', '海淀剧院', '2026-12-24 19:30', 80, 1080, '/images/covers/damai/show-13.jpg', 'https://detail.damai.cn/item.htm?id=1100433044141', 252],
        ['唐香玉单口喜剧专场《糖》', 5, '北京', '北京喜剧院', '2026-12-31 22:00', 220, 580, '/images/covers/damai/show-17.jpg', 'https://detail.damai.cn/item.htm?id=1099943315367', 96],
        ['THE MONSTERS 10周年巡展·北京站', 6, '北京', '启皓艺术馆', '2026-12-07 19:30', 79, 79, '/images/covers/damai/show-19.jpg', 'https://detail.damai.cn/item.htm?id=1083683936224', 785],
        ['德云社岳云鹏·孙越跨年相声专场-沈阳站', 7, '沈阳', '三生制药体育馆', '2026-12-31 20:00', 388, 1288, '/images/covers/damai/show-20.jpg', 'https://detail.damai.cn/item.htm?id=1095401593346', 2188],
        ['德云社岳云鹏·孙越相声专场-上海站', 7, '上海', '上海静安体育中心', '2026-12-26 19:30', 380, 1680, '/images/covers/damai/show-21.jpg', 'https://detail.damai.cn/item.htm?id=1101088205224', 2241],
        ['德云社高鹤彩笑乐汇相声专场', 7, '上海', '笑乐汇演艺新空间', '2026-12-08 19:30', 88, 180, '/images/covers/damai/show-22.jpg', 'https://detail.damai.cn/item.htm?id=702165199723', 281]
      ];
      for (const [t, cid, city, venue, st, pmin, pmax, cov, desc, v] of zhaoFallbackShows) {
        const zhaoResult = zhaoInsertShow.run(t, cid, city, venue, st, pmin, pmax, cov, desc, v);
        zhaoRowIds.push(zhaoResult.lastInsertRowid);
        zhaoShowCount++;
      }
      console.log(`[zhaoSeed] ⚠️ 使用内置 fallback 演出: ${zhaoShowCount} 场`);
    }

    // 4. 订单：关联真实演出（用 rowid 关联，动态生成）
    const zhaoInsertOrder = zhaoDb.prepare(
      'INSERT INTO shibo_orders (order_no, user_id, show_id, session_time, ticket_type, quantity, unit_price, amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const zhaoStatuses = ['paid', 'paid', 'paid', 'pending', 'cancelled', 'paid', 'paid', 'pending', 'paid', 'cancelled'];
    const zhaoBase = 'ZS' + new Date().toISOString().slice(0, 10).replace(/-/g, '');
    for (let i = 0; i < Math.min(10, zhaoShowCount); i++) {
      const zhaoShowId = zhaoRowIds[Math.floor(Math.random() * zhaoRowIds.length)];
      const zhaoUser = (i % 6) + 1;
      const zhaoPriceRow = zhaoDb.prepare('SELECT price_min, price_max, show_time FROM shibo_shows WHERE id = ?').get(zhaoShowId);
      if (!zhaoPriceRow) continue;
      const zhaoPrice = zhaoPriceRow.price_min;
      const zhaoQty = (i % 3) + 1;
      const zhaoAmount = Math.round(zhaoPrice * zhaoQty * 100) / 100;
      zhaoInsertOrder.run(
        `${zhaoBase}${String(i + 1).padStart(3, '0')}`,
        zhaoUser,
        zhaoShowId,
        zhaoPriceRow.show_time,
        `门票 ¥${zhaoPrice}`,
        zhaoQty,
        zhaoPrice,
        zhaoAmount,
        zhaoStatuses[i],
        zhaoFormatDate(-(i + 1), 10 + i)
      );
    }

    // 5. 收藏：关联真实演出
    const zhaoInsertFavorite = zhaoDb.prepare(
      'INSERT OR IGNORE INTO shibo_favorites (user_id, show_id, created_at) VALUES (?, ?, ?)'
    );
    for (let i = 0; i < Math.min(10, zhaoShowCount); i++) {
      zhaoInsertFavorite.run(
        (i % 6) + 1,
        zhaoRowIds[Math.floor(Math.random() * zhaoRowIds.length)],
        zhaoFormatDate(-(i + 1), 15)
      );
    }

    zhaoDb.exec('COMMIT');
    console.log(`[zhaoSeed] ✅ 完成：用户 6、分类 7、演出 ${zhaoShowCount}、订单/收藏动态生成`);
    if (zhaoShowCount > 22) console.log(`[zhaoSeed] 🎉 演出数已超过原 22 场（+${zhaoShowCount - 22}）`);
  } catch (zhaoError) {
    zhaoDb.exec('ROLLBACK');
    throw zhaoError;
  }
}

// 允许单独执行 node src/db/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  zhaoSeed();
}
