// 文件：src/server.js
// 作者：zhaoshibo
// 学号：24001050205
// 创建时间：2026-12-03
// 功能：服务启动入口，加载环境变量并监听 PORT（默认 3000）

import 'dotenv/config';
import { zhaoApp } from './app.js';

const ZHAO_PORT = Number(process.env.PORT) || 3000;

zhaoApp.listen(ZHAO_PORT, () => {
  console.log(`[zhaoServer] 大麦网后端已启动：http://127.0.0.1:${ZHAO_PORT}`);
  console.log(`[zhaoServer] 接口前缀：/api，静态站点：http://127.0.0.1:${ZHAO_PORT}/`);
});
