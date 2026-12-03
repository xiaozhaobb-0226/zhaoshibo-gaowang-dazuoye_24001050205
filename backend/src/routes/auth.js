// 文件：src/routes/auth.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：认证相关路由挂载

import zhaoExpress from 'express';
import { zhaoGetCaptcha, zhaoRegister, zhaoLogin, zhaoGetMe, zhaoLogout } from '../controllers/authController.js';
import { zhaoAuth } from '../middleware/auth.js';

const zhaoAuthRouter = zhaoExpress.Router();

zhaoAuthRouter.get('/captcha', zhaoGetCaptcha);
zhaoAuthRouter.post('/register', zhaoRegister);
zhaoAuthRouter.post('/login', zhaoLogin);
zhaoAuthRouter.get('/me', zhaoAuth, zhaoGetMe);
zhaoAuthRouter.post('/logout', zhaoAuth, zhaoLogout);

export default zhaoAuthRouter;
