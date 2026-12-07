// 文件：src/controllers/adminController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：后台管理控制器，包含数据统计、演出/订单/用户/分类的增删改查（仅管理员可用）

import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import {
  zhaoGetPagination,
  zhaoIsInt,
  zhaoIsNonEmptyString,
  zhaoRound2,
  zhaoToInt
} from '../utils/validate.js';

const ZHAO_ORDER_STATUS = ['pending', 'paid', 'cancelled', 'refunded'];

// 后台演出查询字段（含下架演出）
const ZHAO_ADMIN_SHOW_SELECT = `
  SELECT s.id, s.title, s.category_id AS categoryId, c.name AS categoryName,
         s.city, s.venue, s.show_time AS showTime, s.price_min AS priceMin,
         s.price_max AS priceMax, s.cover, s.description, s.status, s.views,
         s.created_at AS createdAt
  FROM shibo_shows s
  JOIN shibo_categories c ON c.id = s.category_id
`;

/**
 * GET /api/admin/stats 后台统计（全部由真实 SQL 聚合得出）
 */
export function zhaoAdminStats(zhaoReq, zhaoRes) {
  const zhaoTotals = {
    users: zhaoDb.prepare('SELECT COUNT(*) AS total FROM shibo_users').get().total,
    shows: zhaoDb.prepare('SELECT COUNT(*) AS total FROM shibo_shows').get().total,
    orders: zhaoDb.prepare('SELECT COUNT(*) AS total FROM shibo_orders').get().total,
    sales: zhaoRound2(
      zhaoDb.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM shibo_orders WHERE status = 'paid'").get().total
    )
  };

  // 最近 7 天订单趋势：递归 CTE 生成完整日期序列，无订单的日期补 0
  const zhaoOrderTrend = zhaoDb
    .prepare(
      `WITH RECURSIVE zhao_dates(zhao_day) AS (
         SELECT date('now', 'localtime', '-6 days')
         UNION ALL
         SELECT date(zhao_day, '+1 day') FROM zhao_dates WHERE zhao_day < date('now', 'localtime')
       )
       SELECT zhao_dates.zhao_day AS date,
              COUNT(o.id) AS count,
              COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.amount ELSE 0 END), 0) AS amount
       FROM zhao_dates
       LEFT JOIN shibo_orders o ON date(o.created_at) = zhao_dates.zhao_day
       GROUP BY zhao_dates.zhao_day
       ORDER BY zhao_dates.zhao_day ASC`
    )
    .all()
    .map((zhaoRow) => ({ date: zhaoRow.date, count: zhaoRow.count, amount: zhaoRound2(zhaoRow.amount) }));

  // 各分类已支付订单销量与销售额
  const zhaoCategorySales = zhaoDb
    .prepare(
      `SELECT c.name AS name,
              COUNT(o.id) AS count,
              COALESCE(SUM(o.amount), 0) AS amount
       FROM shibo_categories c
       LEFT JOIN shibo_shows s ON s.category_id = c.id
       LEFT JOIN shibo_orders o ON o.show_id = s.id AND o.status = 'paid'
       GROUP BY c.id
       ORDER BY amount DESC, c.sort ASC`
    )
    .all()
    .map((zhaoRow) => ({ name: zhaoRow.name, count: zhaoRow.count, amount: zhaoRound2(zhaoRow.amount) }));

  // 最近 7 天新增用户
  const zhaoUserGrowth = zhaoDb
    .prepare(
      `WITH RECURSIVE zhao_dates(zhao_day) AS (
         SELECT date('now', 'localtime', '-6 days')
         UNION ALL
         SELECT date(zhao_day, '+1 day') FROM zhao_dates WHERE zhao_day < date('now', 'localtime')
       )
       SELECT zhao_dates.zhao_day AS date, COUNT(u.id) AS count
       FROM zhao_dates
       LEFT JOIN shibo_users u ON date(u.created_at) = zhao_dates.zhao_day
       GROUP BY zhao_dates.zhao_day
       ORDER BY zhao_dates.zhao_day ASC`
    )
    .all();

  return zhaoSend(
    zhaoRes,
    { totals: zhaoTotals, orderTrend: zhaoOrderTrend, categorySales: zhaoCategorySales, userGrowth: zhaoUserGrowth },
    '获取统计数据成功'
  );
}

/**
 * GET /api/admin/shows 后台演出分页列表（含下架），支持关键词
 */
export function zhaoAdminListShows(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 10);

  const zhaoWhere = [];
  const zhaoParams = [];
  if (zhaoIsNonEmptyString(zhaoReq.query.kw)) {
    const zhaoLike = `%${zhaoReq.query.kw.trim()}%`;
    zhaoWhere.push('(s.title LIKE ? OR s.venue LIKE ? OR s.city LIKE ?)');
    zhaoParams.push(zhaoLike, zhaoLike, zhaoLike);
  }
  const zhaoWhereSql = zhaoWhere.length ? `WHERE ${zhaoWhere.join(' AND ')}` : '';

  const zhaoTotal = zhaoDb
    .prepare(`SELECT COUNT(*) AS total FROM shibo_shows s ${zhaoWhereSql}`)
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(`${ZHAO_ADMIN_SHOW_SELECT} ${zhaoWhereSql} ORDER BY s.id DESC LIMIT ? OFFSET ?`)
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取演出列表成功');
}

/**
 * POST /api/admin/shows 新增演出
 */
export function zhaoAdminCreateShow(zhaoReq, zhaoRes) {
  const {
    title: zhaoTitleInput,
    categoryId: zhaoCategoryIdInput,
    city: zhaoCityInput,
    venue: zhaoVenueInput,
    showTime: zhaoShowTimeInput,
    priceMin: zhaoPriceMinInput,
    priceMax: zhaoPriceMaxInput,
    cover: zhaoCoverInput,
    description: zhaoDescriptionInput,
    status: zhaoStatusInput
  } = zhaoReq.body || {};

  if (!zhaoIsNonEmptyString(zhaoTitleInput)) {
    return zhaoFail(zhaoRes, 400, '演出标题不能为空');
  }
  if (
    !zhaoIsInt(zhaoCategoryIdInput) ||
    !zhaoDb.prepare('SELECT id FROM shibo_categories WHERE id = ?').get(Number(zhaoCategoryIdInput))
  ) {
    return zhaoFail(zhaoRes, 400, '分类不存在');
  }
  if (!zhaoIsNonEmptyString(zhaoCityInput) || !zhaoIsNonEmptyString(zhaoVenueInput)) {
    return zhaoFail(zhaoRes, 400, '城市和场馆不能为空');
  }
  if (!zhaoIsNonEmptyString(zhaoShowTimeInput)) {
    return zhaoFail(zhaoRes, 400, '演出时间不能为空');
  }

  const zhaoPriceMin = Number(zhaoPriceMinInput);
  const zhaoPriceMax = Number(zhaoPriceMaxInput);
  if (!Number.isFinite(zhaoPriceMin) || zhaoPriceMin < 0 || !Number.isFinite(zhaoPriceMax) || zhaoPriceMax < zhaoPriceMin) {
    return zhaoFail(zhaoRes, 400, '票价不合法，最高价需不小于最低价');
  }

  const zhaoStatus = zhaoStatusInput === undefined ? 1 : Number(zhaoStatusInput);
  if (zhaoStatus !== 0 && zhaoStatus !== 1) {
    return zhaoFail(zhaoRes, 400, '状态只能为 0 或 1');
  }

  const zhaoResult = zhaoDb
    .prepare(
      'INSERT INTO shibo_shows (title, category_id, city, venue, show_time, price_min, price_max, cover, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      zhaoTitleInput.trim(),
      Number(zhaoCategoryIdInput),
      zhaoCityInput.trim(),
      zhaoVenueInput.trim(),
      zhaoShowTimeInput.trim(),
      zhaoRound2(zhaoPriceMin),
      zhaoRound2(zhaoPriceMax),
      typeof zhaoCoverInput === 'string' ? zhaoCoverInput.trim() : '',
      typeof zhaoDescriptionInput === 'string' ? zhaoDescriptionInput.trim() : '',
      zhaoStatus
    );

  const zhaoShow = zhaoDb
    .prepare(`${ZHAO_ADMIN_SHOW_SELECT} WHERE s.id = ?`)
    .get(Number(zhaoResult.lastInsertRowid));

  return zhaoSend(zhaoRes, zhaoShow, '新增演出成功');
}

/**
 * PUT /api/admin/shows/:id 修改演出
 */
export function zhaoAdminUpdateShow(zhaoReq, zhaoRes) {
  const zhaoShowId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoShowId <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoExisting = zhaoDb
    .prepare(
      `SELECT id, title, category_id AS categoryId, city, venue, show_time AS showTime,
              price_min AS priceMin, price_max AS priceMax, cover, description, status
       FROM shibo_shows WHERE id = ?`
    )
    .get(zhaoShowId);
  if (!zhaoExisting) {
    return zhaoFail(zhaoRes, 404, '演出不存在');
  }

  const zhaoBody = zhaoReq.body || {};
  const zhaoNext = {
    title: zhaoBody.title !== undefined ? String(zhaoBody.title).trim() : zhaoExisting.title,
    categoryId: zhaoBody.categoryId !== undefined ? Number(zhaoBody.categoryId) : zhaoExisting.categoryId,
    city: zhaoBody.city !== undefined ? String(zhaoBody.city).trim() : zhaoExisting.city,
    venue: zhaoBody.venue !== undefined ? String(zhaoBody.venue).trim() : zhaoExisting.venue,
    showTime: zhaoBody.showTime !== undefined ? String(zhaoBody.showTime).trim() : zhaoExisting.showTime,
    priceMin: zhaoBody.priceMin !== undefined ? Number(zhaoBody.priceMin) : zhaoExisting.priceMin,
    priceMax: zhaoBody.priceMax !== undefined ? Number(zhaoBody.priceMax) : zhaoExisting.priceMax,
    cover: zhaoBody.cover !== undefined ? String(zhaoBody.cover).trim() : zhaoExisting.cover,
    description: zhaoBody.description !== undefined ? String(zhaoBody.description).trim() : zhaoExisting.description,
    status: zhaoBody.status !== undefined ? Number(zhaoBody.status) : zhaoExisting.status
  };

  if (!zhaoNext.title || !zhaoNext.city || !zhaoNext.venue || !zhaoNext.showTime) {
    return zhaoFail(zhaoRes, 400, '标题、城市、场馆、演出时间不能为空');
  }
  if (!Number.isInteger(zhaoNext.categoryId) || !zhaoDb.prepare('SELECT id FROM shibo_categories WHERE id = ?').get(zhaoNext.categoryId)) {
    return zhaoFail(zhaoRes, 400, '分类不存在');
  }
  if (!Number.isFinite(zhaoNext.priceMin) || zhaoNext.priceMin < 0 || !Number.isFinite(zhaoNext.priceMax) || zhaoNext.priceMax < zhaoNext.priceMin) {
    return zhaoFail(zhaoRes, 400, '票价不合法，最高价需不小于最低价');
  }
  if (zhaoNext.status !== 0 && zhaoNext.status !== 1) {
    return zhaoFail(zhaoRes, 400, '状态只能为 0 或 1');
  }

  zhaoDb
    .prepare(
      `UPDATE shibo_shows
       SET title = ?, category_id = ?, city = ?, venue = ?, show_time = ?,
           price_min = ?, price_max = ?, cover = ?, description = ?, status = ?
       WHERE id = ?`
    )
    .run(
      zhaoNext.title,
      zhaoNext.categoryId,
      zhaoNext.city,
      zhaoNext.venue,
      zhaoNext.showTime,
      zhaoRound2(zhaoNext.priceMin),
      zhaoRound2(zhaoNext.priceMax),
      zhaoNext.cover,
      zhaoNext.description,
      zhaoNext.status,
      zhaoShowId
    );

  const zhaoShow = zhaoDb.prepare(`${ZHAO_ADMIN_SHOW_SELECT} WHERE s.id = ?`).get(zhaoShowId);
  return zhaoSend(zhaoRes, zhaoShow, '修改演出成功');
}

/**
 * DELETE /api/admin/shows/:id 删除演出（已有订单时拒绝，收藏会级联删除）
 */
export function zhaoAdminDeleteShow(zhaoReq, zhaoRes) {
  const zhaoShowId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoShowId <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoShow = zhaoDb.prepare('SELECT id FROM shibo_shows WHERE id = ?').get(zhaoShowId);
  if (!zhaoShow) {
    return zhaoFail(zhaoRes, 404, '演出不存在');
  }

  const zhaoOrderCount = zhaoDb
    .prepare('SELECT COUNT(*) AS total FROM shibo_orders WHERE show_id = ?')
    .get(zhaoShowId).total;
  if (zhaoOrderCount > 0) {
    return zhaoFail(zhaoRes, 400, '该演出已有订单，不能删除');
  }

  zhaoDb.prepare('DELETE FROM shibo_shows WHERE id = ?').run(zhaoShowId);
  return zhaoSend(zhaoRes, null, '删除演出成功');
}

/**
 * GET /api/admin/orders 后台订单分页列表，支持关键词与状态筛选
 */
export function zhaoAdminListOrders(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 10);

  const zhaoWhere = [];
  const zhaoParams = [];

  if (zhaoIsNonEmptyString(zhaoReq.query.kw)) {
    const zhaoLike = `%${zhaoReq.query.kw.trim()}%`;
    zhaoWhere.push('(o.order_no LIKE ? OR u.username LIKE ? OR u.nickname LIKE ? OR s.title LIKE ?)');
    zhaoParams.push(zhaoLike, zhaoLike, zhaoLike, zhaoLike);
  }

  if (zhaoIsNonEmptyString(zhaoReq.query.status)) {
    const zhaoStatus = zhaoReq.query.status.trim();
    if (!ZHAO_ORDER_STATUS.includes(zhaoStatus)) {
      return zhaoFail(zhaoRes, 400, '订单状态参数不合法');
    }
    zhaoWhere.push('o.status = ?');
    zhaoParams.push(zhaoStatus);
  }

  const zhaoWhereSql = zhaoWhere.length ? `WHERE ${zhaoWhere.join(' AND ')}` : '';

  const zhaoTotal = zhaoDb
    .prepare(
      `SELECT COUNT(*) AS total FROM shibo_orders o
       JOIN shibo_users u ON u.id = o.user_id
       JOIN shibo_shows s ON s.id = o.show_id
       ${zhaoWhereSql}`
    )
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(
      `SELECT o.id, o.order_no AS orderNo, o.user_id AS userId, u.username, u.nickname,
              o.show_id AS showId, s.title AS showTitle, o.session_time AS sessionTime,
              o.ticket_type AS ticketType, o.quantity, o.unit_price AS unitPrice,
              o.amount, o.status, o.created_at AS createdAt
       FROM shibo_orders o
       JOIN shibo_users u ON u.id = o.user_id
       JOIN shibo_shows s ON s.id = o.show_id
       ${zhaoWhereSql}
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取订单列表成功');
}

/**
 * PUT /api/admin/orders/:id 修改订单状态
 */
export function zhaoAdminUpdateOrder(zhaoReq, zhaoRes) {
  const zhaoOrderId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoOrderId <= 0) {
    return zhaoFail(zhaoRes, 400, '订单 ID 不合法');
  }

  const zhaoStatus = zhaoReq.body ? zhaoReq.body.status : undefined;
  if (!ZHAO_ORDER_STATUS.includes(zhaoStatus)) {
    return zhaoFail(zhaoRes, 400, '订单状态不合法');
  }

  const zhaoOrder = zhaoDb.prepare('SELECT id FROM shibo_orders WHERE id = ?').get(zhaoOrderId);
  if (!zhaoOrder) {
    return zhaoFail(zhaoRes, 404, '订单不存在');
  }

  zhaoDb.prepare('UPDATE shibo_orders SET status = ? WHERE id = ?').run(zhaoStatus, zhaoOrderId);

  const zhaoUpdated = zhaoDb
    .prepare(
      `SELECT o.id, o.order_no AS orderNo, o.user_id AS userId, o.show_id AS showId,
              s.title AS showTitle, o.session_time AS sessionTime, o.ticket_type AS ticketType,
              o.quantity, o.unit_price AS unitPrice, o.amount, o.status, o.created_at AS createdAt
       FROM shibo_orders o JOIN shibo_shows s ON s.id = o.show_id WHERE o.id = ?`
    )
    .get(zhaoOrderId);

  return zhaoSend(zhaoRes, zhaoUpdated, '修改订单状态成功');
}

/**
 * DELETE /api/admin/orders/:id 删除订单
 */
export function zhaoAdminDeleteOrder(zhaoReq, zhaoRes) {
  const zhaoOrderId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoOrderId <= 0) {
    return zhaoFail(zhaoRes, 400, '订单 ID 不合法');
  }

  const zhaoResult = zhaoDb.prepare('DELETE FROM shibo_orders WHERE id = ?').run(zhaoOrderId);
  if (Number(zhaoResult.changes) === 0) {
    return zhaoFail(zhaoRes, 404, '订单不存在');
  }

  return zhaoSend(zhaoRes, null, '删除订单成功');
}

/**
 * GET /api/admin/users 后台用户分页列表
 */
export function zhaoAdminListUsers(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 10);

  const zhaoWhere = [];
  const zhaoParams = [];
  if (zhaoIsNonEmptyString(zhaoReq.query.kw)) {
    const zhaoLike = `%${zhaoReq.query.kw.trim()}%`;
    zhaoWhere.push('(username LIKE ? OR nickname LIKE ? OR phone LIKE ?)');
    zhaoParams.push(zhaoLike, zhaoLike, zhaoLike);
  }
  const zhaoWhereSql = zhaoWhere.length ? `WHERE ${zhaoWhere.join(' AND ')}` : '';

  const zhaoTotal = zhaoDb
    .prepare(`SELECT COUNT(*) AS total FROM shibo_users ${zhaoWhereSql}`)
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(
      `SELECT id, username, nickname, phone, avatar, role, status, created_at AS createdAt
       FROM shibo_users ${zhaoWhereSql}
       ORDER BY id ASC LIMIT ? OFFSET ?`
    )
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取用户列表成功');
}

/**
 * PUT /api/admin/users/:id 修改用户状态/昵称（禁止修改 role）
 */
export function zhaoAdminUpdateUser(zhaoReq, zhaoRes) {
  const zhaoUserId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoUserId <= 0) {
    return zhaoFail(zhaoRes, 400, '用户 ID 不合法');
  }

  const zhaoUser = zhaoDb
    .prepare('SELECT id, nickname, status, role FROM shibo_users WHERE id = ?')
    .get(zhaoUserId);
  if (!zhaoUser) {
    return zhaoFail(zhaoRes, 404, '用户不存在');
  }

  const zhaoBody = zhaoReq.body || {};
  if (zhaoBody.role !== undefined && zhaoBody.role !== zhaoUser.role) {
    return zhaoFail(zhaoRes, 400, '不允许修改用户角色');
  }

  const zhaoStatus = zhaoBody.status !== undefined ? Number(zhaoBody.status) : zhaoUser.status;
  if (zhaoStatus !== 0 && zhaoStatus !== 1) {
    return zhaoFail(zhaoRes, 400, '用户状态只能为 0 或 1');
  }

  let zhaoNickname = zhaoUser.nickname;
  if (zhaoBody.nickname !== undefined) {
    if (!zhaoIsNonEmptyString(zhaoBody.nickname) || String(zhaoBody.nickname).trim().length > 20) {
      return zhaoFail(zhaoRes, 400, '昵称不能为空且不超过 20 个字符');
    }
    zhaoNickname = String(zhaoBody.nickname).trim();
  }

  zhaoDb
    .prepare('UPDATE shibo_users SET status = ?, nickname = ? WHERE id = ?')
    .run(zhaoStatus, zhaoNickname, zhaoUserId);

  const zhaoUpdated = zhaoDb
    .prepare(
      'SELECT id, username, nickname, phone, avatar, role, status, created_at AS createdAt FROM shibo_users WHERE id = ?'
    )
    .get(zhaoUserId);

  return zhaoSend(zhaoRes, zhaoUpdated, '修改用户成功');
}

/**
 * DELETE /api/admin/users/:id 删除用户（禁止删除自己，有订单时拒绝）
 */
export function zhaoAdminDeleteUser(zhaoReq, zhaoRes) {
  const zhaoUserId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoUserId <= 0) {
    return zhaoFail(zhaoRes, 400, '用户 ID 不合法');
  }
  if (zhaoUserId === zhaoReq.zhaoUser.id) {
    return zhaoFail(zhaoRes, 400, '不能删除当前登录的管理员自己');
  }

  const zhaoUser = zhaoDb.prepare('SELECT id FROM shibo_users WHERE id = ?').get(zhaoUserId);
  if (!zhaoUser) {
    return zhaoFail(zhaoRes, 404, '用户不存在');
  }

  const zhaoOrderCount = zhaoDb
    .prepare('SELECT COUNT(*) AS total FROM shibo_orders WHERE user_id = ?')
    .get(zhaoUserId).total;
  if (zhaoOrderCount > 0) {
    return zhaoFail(zhaoRes, 400, '该用户存在订单，不能删除');
  }

  zhaoDb.prepare('DELETE FROM shibo_users WHERE id = ?').run(zhaoUserId);
  return zhaoSend(zhaoRes, null, '删除用户成功');
}

/**
 * GET /api/admin/categories 分类分页列表（带演出数量），支持关键词搜索
 */
export function zhaoAdminListCategories(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 10);

  const zhaoWhere = [];
  const zhaoParams = [];
  if (zhaoIsNonEmptyString(zhaoReq.query.kw)) {
    const zhaoLike = `%${zhaoReq.query.kw.trim()}%`;
    zhaoWhere.push('(c.name LIKE ? OR c.icon LIKE ?)');
    zhaoParams.push(zhaoLike, zhaoLike);
  }
  const zhaoWhereSql = zhaoWhere.length ? `WHERE ${zhaoWhere.join(' AND ')}` : '';

  const zhaoTotal = zhaoDb
    .prepare(`SELECT COUNT(*) AS total FROM shibo_categories c ${zhaoWhereSql}`)
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(
      `SELECT c.id, c.name, c.icon, c.sort, c.created_at AS createdAt,
              (SELECT COUNT(*) FROM shibo_shows s WHERE s.category_id = c.id) AS showCount
       FROM shibo_categories c
       ${zhaoWhereSql}
       ORDER BY c.sort ASC, c.id ASC
       LIMIT ? OFFSET ?`
    )
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取分类列表成功');
}

/**
 * POST /api/admin/categories 新增分类
 */
export function zhaoAdminCreateCategory(zhaoReq, zhaoRes) {
  const { name: zhaoCategoryNameInput, icon: zhaoIconInput, sort: zhaoSortInput } = zhaoReq.body || {};

  if (!zhaoIsNonEmptyString(zhaoCategoryNameInput)) {
    return zhaoFail(zhaoRes, 400, '分类名称不能为空');
  }
  const zhaoName = zhaoCategoryNameInput.trim();
  if (zhaoDb.prepare('SELECT id FROM shibo_categories WHERE name = ?').get(zhaoName)) {
    return zhaoFail(zhaoRes, 400, '分类名称已存在');
  }

  const zhaoSort = zhaoSortInput === undefined ? 0 : Number(zhaoSortInput);
  if (!Number.isInteger(zhaoSort)) {
    return zhaoFail(zhaoRes, 400, '排序值必须为整数');
  }

  const zhaoResult = zhaoDb
    .prepare('INSERT INTO shibo_categories (name, icon, sort) VALUES (?, ?, ?)')
    .run(zhaoName, typeof zhaoIconInput === 'string' ? zhaoIconInput.trim() : '', zhaoSort);

  const zhaoCategory = zhaoDb
    .prepare('SELECT id, name, icon, sort, created_at AS createdAt FROM shibo_categories WHERE id = ?')
    .get(Number(zhaoResult.lastInsertRowid));

  return zhaoSend(zhaoRes, zhaoCategory, '新增分类成功');
}

/**
 * PUT /api/admin/categories/:id 修改分类
 */
export function zhaoAdminUpdateCategory(zhaoReq, zhaoRes) {
  const zhaoCategoryId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoCategoryId <= 0) {
    return zhaoFail(zhaoRes, 400, '分类 ID 不合法');
  }

  const zhaoExisting = zhaoDb
    .prepare('SELECT id, name, icon, sort FROM shibo_categories WHERE id = ?')
    .get(zhaoCategoryId);
  if (!zhaoExisting) {
    return zhaoFail(zhaoRes, 404, '分类不存在');
  }

  const zhaoBody = zhaoReq.body || {};
  let zhaoName = zhaoExisting.name;
  if (zhaoBody.name !== undefined) {
    if (!zhaoIsNonEmptyString(zhaoBody.name)) {
      return zhaoFail(zhaoRes, 400, '分类名称不能为空');
    }
    zhaoName = String(zhaoBody.name).trim();
    const zhaoDup = zhaoDb
      .prepare('SELECT id FROM shibo_categories WHERE name = ? AND id != ?')
      .get(zhaoName, zhaoCategoryId);
    if (zhaoDup) {
      return zhaoFail(zhaoRes, 400, '分类名称已存在');
    }
  }

  const zhaoIcon = zhaoBody.icon !== undefined ? String(zhaoBody.icon).trim() : zhaoExisting.icon;
  const zhaoSort = zhaoBody.sort !== undefined ? Number(zhaoBody.sort) : zhaoExisting.sort;
  if (!Number.isInteger(zhaoSort)) {
    return zhaoFail(zhaoRes, 400, '排序值必须为整数');
  }

  zhaoDb
    .prepare('UPDATE shibo_categories SET name = ?, icon = ?, sort = ? WHERE id = ?')
    .run(zhaoName, zhaoIcon, zhaoSort, zhaoCategoryId);

  const zhaoCategory = zhaoDb
    .prepare('SELECT id, name, icon, sort, created_at AS createdAt FROM shibo_categories WHERE id = ?')
    .get(zhaoCategoryId);

  return zhaoSend(zhaoRes, zhaoCategory, '修改分类成功');
}

/**
 * DELETE /api/admin/categories/:id 删除分类（有演出关联时返回 400）
 */
export function zhaoAdminDeleteCategory(zhaoReq, zhaoRes) {
  const zhaoCategoryId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoCategoryId <= 0) {
    return zhaoFail(zhaoRes, 400, '分类 ID 不合法');
  }

  const zhaoCategory = zhaoDb.prepare('SELECT id FROM shibo_categories WHERE id = ?').get(zhaoCategoryId);
  if (!zhaoCategory) {
    return zhaoFail(zhaoRes, 404, '分类不存在');
  }

  const zhaoShowCount = zhaoDb
    .prepare('SELECT COUNT(*) AS total FROM shibo_shows WHERE category_id = ?')
    .get(zhaoCategoryId).total;
  if (zhaoShowCount > 0) {
    return zhaoFail(zhaoRes, 400, '该分类下仍有演出，不能删除');
  }

  zhaoDb.prepare('DELETE FROM shibo_categories WHERE id = ?').run(zhaoCategoryId);
  return zhaoSend(zhaoRes, null, '删除分类成功');
}
