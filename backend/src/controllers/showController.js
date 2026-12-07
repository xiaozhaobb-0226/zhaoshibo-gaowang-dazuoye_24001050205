// 文件：src/controllers/showController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：公开演出接口，包含分页列表、详情（浏览量自增）、搜索与相关推荐

import { zhaoDb } from '../db/db.js';
import { zhaoSend, zhaoFail } from '../utils/response.js';
import { zhaoGetPagination, zhaoIsNonEmptyString, zhaoToInt } from '../utils/validate.js';

// 演出列表公共字段（联表返回分类名）
const ZHAO_SHOW_SELECT = `
  SELECT s.id, s.title, s.category_id AS categoryId, c.name AS categoryName,
         s.city, s.venue, s.show_time AS showTime, s.price_min AS priceMin,
         s.price_max AS priceMax, s.cover, s.description, s.status, s.views,
         s.created_at AS createdAt
  FROM shibo_shows s
  JOIN shibo_categories c ON c.id = s.category_id
`;

// 排序白名单，避免拼接用户输入造成 SQL 注入
const ZHAO_SORT_MAP = {
  latest:   's.created_at DESC, s.id DESC',
  hot:      's.views DESC, s.id DESC',   // 热门：按大麦 ipvuv 围观数
  priceAsc: 's.price_min ASC, s.id ASC',
  priceDesc:'s.price_min DESC, s.id DESC'
};

/**
 * GET /api/shows 分页查询在售演出，支持分类、城市与排序
 */
export function zhaoListShows(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 8);
  const zhaoSort = ZHAO_SORT_MAP[zhaoReq.query.sort] || ZHAO_SORT_MAP.latest;

  const zhaoWhere = ['s.status = 1'];
  const zhaoParams = [];

  const zhaoCategoryId = zhaoToInt(zhaoReq.query.categoryId, 0);
  if (zhaoCategoryId > 0) {
    zhaoWhere.push('s.category_id = ?');
    zhaoParams.push(zhaoCategoryId);
  }

  if (zhaoIsNonEmptyString(zhaoReq.query.city)) {
    zhaoWhere.push('s.city = ?');
    zhaoParams.push(zhaoReq.query.city.trim());
  }

  const zhaoWhereSql = `WHERE ${zhaoWhere.join(' AND ')}`;

  const zhaoTotal = zhaoDb
    .prepare(`SELECT COUNT(*) AS total FROM shibo_shows s ${zhaoWhereSql}`)
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(`${ZHAO_SHOW_SELECT} ${zhaoWhereSql} ORDER BY ${zhaoSort} LIMIT ? OFFSET ?`)
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '获取演出列表成功');
}

/**
 * GET /api/shows/:id 演出详情，每次访问浏览量 +1
 */
export function zhaoGetShowDetail(zhaoReq, zhaoRes) {
  const zhaoShowId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoShowId <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoExist = zhaoDb.prepare('SELECT id, status FROM shibo_shows WHERE id = ?').get(zhaoShowId);
  if (!zhaoExist || zhaoExist.status !== 1) {
    return zhaoFail(zhaoRes, 404, '演出不存在或已下架');
  }

  // 原子递增浏览量
  zhaoDb.prepare('UPDATE shibo_shows SET views = views + 1 WHERE id = ?').run(zhaoShowId);

  const zhaoShow = zhaoDb
    .prepare(`${ZHAO_SHOW_SELECT} WHERE s.id = ?`)
    .get(zhaoShowId);

  return zhaoSend(zhaoRes, zhaoShow, '获取演出详情成功');
}

/**
 * GET /api/shows/search?kw=&page=&size= 按标题/场馆/城市模糊搜索
 */
export function zhaoSearchShows(zhaoReq, zhaoRes) {
  const { zhaoPage, zhaoSize, zhaoOffset } = zhaoGetPagination(zhaoReq.query, 8);
  const zhaoKeyword = zhaoIsNonEmptyString(zhaoReq.query.kw) ? zhaoReq.query.kw.trim() : '';

  const zhaoWhere = ['s.status = 1'];
  const zhaoParams = [];
  if (zhaoKeyword) {
    const zhaoLike = `%${zhaoKeyword}%`;
    zhaoWhere.push('(s.title LIKE ? OR s.venue LIKE ? OR s.city LIKE ?)');
    zhaoParams.push(zhaoLike, zhaoLike, zhaoLike);
  }
  const zhaoWhereSql = `WHERE ${zhaoWhere.join(' AND ')}`;

  const zhaoTotal = zhaoDb
    .prepare(`SELECT COUNT(*) AS total FROM shibo_shows s ${zhaoWhereSql}`)
    .get(...zhaoParams).total;

  const zhaoList = zhaoDb
    .prepare(`${ZHAO_SHOW_SELECT} ${zhaoWhereSql} ORDER BY s.created_at DESC, s.id DESC LIMIT ? OFFSET ?`)
    .all(...zhaoParams, zhaoSize, zhaoOffset);

  return zhaoSend(zhaoRes, { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList }, '搜索成功');
}

/**
 * GET /api/shows/:id/related 相关推荐：同分类或同城市 4 条，排除自身
 */
export function zhaoRelatedShows(zhaoReq, zhaoRes) {
  const zhaoShowId = zhaoToInt(zhaoReq.params.id, 0);
  if (zhaoShowId <= 0) {
    return zhaoFail(zhaoRes, 400, '演出 ID 不合法');
  }

  const zhaoCurrent = zhaoDb
    .prepare('SELECT id, category_id AS categoryId, city FROM shibo_shows WHERE id = ? AND status = 1')
    .get(zhaoShowId);
  if (!zhaoCurrent) {
    return zhaoFail(zhaoRes, 404, '演出不存在或已下架');
  }

  const zhaoList = zhaoDb
    .prepare(
      `${ZHAO_SHOW_SELECT}
       WHERE s.status = 1 AND s.id != ? AND (s.category_id = ? OR s.city = ?)
       ORDER BY CASE WHEN s.category_id = ? THEN 0 ELSE 1 END, s.views DESC, s.id ASC
       LIMIT 4`
    )
    .all(zhaoShowId, zhaoCurrent.categoryId, zhaoCurrent.city, zhaoCurrent.categoryId);

  return zhaoSend(zhaoRes, zhaoList, '获取相关推荐成功');
}
