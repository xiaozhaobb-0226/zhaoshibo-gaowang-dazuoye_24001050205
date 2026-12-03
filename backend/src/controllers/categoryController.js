// 文件：src/controllers/categoryController.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：公开分类接口，返回按 sort 排序的全部分类

import { zhaoDb } from '../db/db.js';
import { zhaoSend } from '../utils/response.js';

/**
 * GET /api/categories 分类列表
 */
export function zhaoListCategories(zhaoReq, zhaoRes) {
  const zhaoList = zhaoDb
    .prepare(
      'SELECT id, name, icon, sort, created_at AS createdAt FROM shibo_categories ORDER BY sort ASC, id ASC'
    )
    .all();
  return zhaoSend(zhaoRes, zhaoList, '获取分类列表成功');
}
