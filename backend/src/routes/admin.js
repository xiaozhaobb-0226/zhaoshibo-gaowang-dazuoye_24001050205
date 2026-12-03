// 文件：src/routes/admin.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：后台管理路由挂载，先登录校验再管理员校验

import zhaoExpress from 'express';
import { zhaoAuth } from '../middleware/auth.js';
import { zhaoAdmin } from '../middleware/admin.js';
import {
  zhaoAdminStats,
  zhaoAdminListShows,
  zhaoAdminCreateShow,
  zhaoAdminUpdateShow,
  zhaoAdminDeleteShow,
  zhaoAdminListOrders,
  zhaoAdminUpdateOrder,
  zhaoAdminDeleteOrder,
  zhaoAdminListUsers,
  zhaoAdminUpdateUser,
  zhaoAdminDeleteUser,
  zhaoAdminListCategories,
  zhaoAdminCreateCategory,
  zhaoAdminUpdateCategory,
  zhaoAdminDeleteCategory
} from '../controllers/adminController.js';

const zhaoAdminRouter = zhaoExpress.Router();

// 未登录 401，非管理员 403
zhaoAdminRouter.use(zhaoAuth, zhaoAdmin);

// 数据统计
zhaoAdminRouter.get('/stats', zhaoAdminStats);

// 演出管理
zhaoAdminRouter.get('/shows', zhaoAdminListShows);
zhaoAdminRouter.post('/shows', zhaoAdminCreateShow);
zhaoAdminRouter.put('/shows/:id', zhaoAdminUpdateShow);
zhaoAdminRouter.delete('/shows/:id', zhaoAdminDeleteShow);

// 订单管理
zhaoAdminRouter.get('/orders', zhaoAdminListOrders);
zhaoAdminRouter.put('/orders/:id', zhaoAdminUpdateOrder);
zhaoAdminRouter.delete('/orders/:id', zhaoAdminDeleteOrder);

// 用户管理
zhaoAdminRouter.get('/users', zhaoAdminListUsers);
zhaoAdminRouter.put('/users/:id', zhaoAdminUpdateUser);
zhaoAdminRouter.delete('/users/:id', zhaoAdminDeleteUser);

// 分类管理
zhaoAdminRouter.get('/categories', zhaoAdminListCategories);
zhaoAdminRouter.post('/categories', zhaoAdminCreateCategory);
zhaoAdminRouter.put('/categories/:id', zhaoAdminUpdateCategory);
zhaoAdminRouter.delete('/categories/:id', zhaoAdminDeleteCategory);

export default zhaoAdminRouter;
