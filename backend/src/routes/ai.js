// 文件：src/routes/ai.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-07
// 功能：AI 智能客服路由（公开接口，前端调用 /api/ai/chat）

import zhaoExpress from 'express';
import { zhaoChatPost } from '../controllers/aiController.js';

const zhaoRouter = zhaoExpress.Router();

// 对话接口：body { message, history? }
zhaoRouter.post('/chat', zhaoChatPost);

export default zhaoRouter;
