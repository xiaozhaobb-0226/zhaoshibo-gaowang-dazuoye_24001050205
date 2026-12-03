// 文件：src/routes/shows.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：公开演出路由挂载（列表、搜索、详情、相关推荐）

import zhaoExpress from 'express';
import {
  zhaoListShows,
  zhaoSearchShows,
  zhaoGetShowDetail,
  zhaoRelatedShows
} from '../controllers/showController.js';

const zhaoShowRouter = zhaoExpress.Router();

// /search 必须定义在 /:id 之前，避免被动态参数抢先匹配
zhaoShowRouter.get('/search', zhaoSearchShows);
zhaoShowRouter.get('/', zhaoListShows);
zhaoShowRouter.get('/:id/related', zhaoRelatedShows);
zhaoShowRouter.get('/:id', zhaoGetShowDetail);

export default zhaoShowRouter;
