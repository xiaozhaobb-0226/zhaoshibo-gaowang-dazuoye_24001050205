// 文件：src/controllers/favoriteController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：收藏控制器，包含收藏列表、添加收藏（重复返回 400）与取消收藏

import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import { zhaoIsInt, zhaoToInt } from '../utils/validate.js';

/**
 * GET /api/favorites 当前用户收藏列表（联表演出信息）
 */
export function zhaoListFavorites(zhaoReq, zhaoRes) {
  const zhaoList = zhaoDb
    .prepare(
      `SELECT f.id, f.show_id AS showId, f.created_at AS createdAt,
              s.title, s.city, s.venue, s.show_time AS showTime,
              s.price_min AS priceMin, s.price_max AS priceMax,
              s.cover, s.status AS showStatus,
              c.name AS categoryName
       FROM shibo_favorites f
       JOIN shibo_shows s ON s.id = f.show_id
       JOIN shibo_categories c ON c.id = s.category_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC, f.id DESC`
    )
    .all(zhaoReq.zhaoUser.id);

  return zhaoSend(zhaoRes, zhaoList, '获取收藏列表成功');
}

/**
 * POST /api/favorites 添加收藏
 */
export function zhaoAddFavorite(zhaoReq, zhaoRes) {
  const { showId: zhaoShowIdInput } = zhaoReq.body || {};

  if (!zhaoIsInt(zhaoShowIdInput) || Number(zhaoShowIdInput) <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoShow = zhaoDb.prepare('SELECT id FROM shibo_shows WHERE id = ?').get(Number(zhaoShowIdInput));
  if (!zhaoShow) {
    return zhaoFail(zhaoRes, 404, '演出不存在');
  }

  const zhaoExist = zhaoDb
    .prepare('SELECT id FROM shibo_favorites WHERE user_id = ? AND show_id = ?')
    .get(zhaoReq.zhaoUser.id, Number(zhaoShowIdInput));
  if (zhaoExist) {
    return zhaoFail(zhaoRes, 400, '该演出已在收藏列表中');
  }

  const zhaoResult = zhaoDb
    .prepare('INSERT INTO shibo_favorites (user_id, show_id) VALUES (?, ?)')
    .run(zhaoReq.zhaoUser.id, Number(zhaoShowIdInput));

  const zhaoFavorite = zhaoDb
    .prepare('SELECT id, user_id AS userId, show_id AS showId, created_at AS createdAt FROM shibo_favorites WHERE id = ?')
    .get(Number(zhaoResult.lastInsertRowid));

  return zhaoSend(zhaoRes, zhaoFavorite, '收藏成功');
}

/**
 * DELETE /api/favorites/:showId 取消收藏
 */
export function zhaoRemoveFavorite(zhaoReq, zhaoRes) {
  const zhaoShowId = zhaoToInt(zhaoReq.params.showId, 0);
  if (zhaoShowId <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoResult = zhaoDb
    .prepare('DELETE FROM shibo_favorites WHERE user_id = ? AND show_id = ?')
    .run(zhaoReq.zhaoUser.id, zhaoShowId);

  if (Number(zhaoResult.changes) === 0) {
    return zhaoFail(zhaoRes, 404, '尚未收藏该演出');
  }

  return zhaoSend(zhaoRes, null, '取消收藏成功');
}
