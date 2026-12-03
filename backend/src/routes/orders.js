// 文件：src/routes/orders.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：订单路由挂载（全部需要登录）

import zhaoExpress from 'express';
import { zhaoCreateOrder, zhaoListMyOrders, zhaoGetOrderDetail } from '../controllers/orderController.js';
import { zhaoAuth } from '../middleware/auth.js';

const zhaoOrderRouter = zhaoExpress.Router();

zhaoOrderRouter.use(zhaoAuth);
zhaoOrderRouter.post('/', zhaoCreateOrder);
zhaoOrderRouter.get('/', zhaoListMyOrders);
zhaoOrderRouter.get('/:id', zhaoGetOrderDetail);

export default zhaoOrderRouter;
