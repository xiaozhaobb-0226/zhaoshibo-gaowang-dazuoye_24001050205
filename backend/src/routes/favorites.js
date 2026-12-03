// 文件：src/routes/favorites.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：收藏路由挂载（全部需要登录）

import zhaoExpress from 'express';
import { zhaoListFavorites, zhaoAddFavorite, zhaoRemoveFavorite } from '../controllers/favoriteController.js';
import { zhaoAuth } from '../middleware/auth.js';

const zhaoFavoriteRouter = zhaoExpress.Router();

zhaoFavoriteRouter.use(zhaoAuth);
zhaoFavoriteRouter.get('/', zhaoListFavorites);
zhaoFavoriteRouter.post('/', zhaoAddFavorite);
zhaoFavoriteRouter.delete('/:showId', zhaoRemoveFavorite);

export default zhaoFavoriteRouter;
