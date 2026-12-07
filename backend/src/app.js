// 文件：src/app.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：装配 Express 应用：CORS、JSON 解析、静态资源（../frontend 与 /uploads）、业务路由、404 与统一错误处理

import 'dotenv/config';
import zhaoPath from 'node:path';
import { fileURLToPath } from 'node:url';
import zhaoExpress from 'express';
import zhaoCors from 'cors';
import zhaoAuthRouter from './routes/auth.js';
import zhaoShowRouter from './routes/shows.js';
import zhaoCategoryRouter from './routes/categories.js';
import zhaoOrderRouter from './routes/orders.js';
import zhaoFavoriteRouter from './routes/favorites.js';
import zhaoAdminRouter from './routes/admin.js';
import zhaoAiRouter from './routes/ai.js';
import { zhaoNotFound, zhaoErrorHandler } from './middleware/error.js';

const zhaoDirname = zhaoPath.dirname(fileURLToPath(import.meta.url));
// 前端静态资源目录（项目根目录下的 frontend）
const ZHAO_FRONTEND_DIR = zhaoPath.resolve(zhaoDirname, '../../frontend');
// 上传文件目录
const ZHAO_UPLOADS_DIR = zhaoPath.resolve(zhaoDirname, '../uploads');

const zhaoApp = zhaoExpress();

// 跨域与请求体解析
zhaoApp.use(zhaoCors());
zhaoApp.use(zhaoExpress.json({ limit: '1mb' }));
zhaoApp.use(zhaoExpress.urlencoded({ extended: false }));

// 业务路由
zhaoApp.use('/api/auth', zhaoAuthRouter);
zhaoApp.use('/api/shows', zhaoShowRouter);
zhaoApp.use('/api/categories', zhaoCategoryRouter);
zhaoApp.use('/api/orders', zhaoOrderRouter);
zhaoApp.use('/api/favorites', zhaoFavoriteRouter);
zhaoApp.use('/api/admin', zhaoAdminRouter);
zhaoApp.use('/api/ai', zhaoAiRouter);

// 上传文件静态托管
zhaoApp.use('/uploads', zhaoExpress.static(ZHAO_UPLOADS_DIR));
// 前端页面静态托管（阶段三实现，当前为占位首页）
zhaoApp.use(zhaoExpress.static(ZHAO_FRONTEND_DIR));

// 404 与统一错误处理必须放在最后
zhaoApp.use(zhaoNotFound);
zhaoApp.use(zhaoErrorHandler);

export { zhaoApp, ZHAO_FRONTEND_DIR, ZHAO_UPLOADS_DIR };
export default zhaoApp;
