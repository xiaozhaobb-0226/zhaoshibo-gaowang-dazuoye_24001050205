// 文件：src/routes/categories.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：公开分类路由挂载

import zhaoExpress from 'express';
import { zhaoListCategories } from '../controllers/categoryController.js';

const zhaoCategoryRouter = zhaoExpress.Router();

zhaoCategoryRouter.get('/', zhaoListCategories);

export default zhaoCategoryRouter;
