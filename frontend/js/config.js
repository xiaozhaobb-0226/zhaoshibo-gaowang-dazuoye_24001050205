/*
  文件：js/config.js
  功能：全站配置，统一接口前缀（3000 端口同源，其他端口跨域访问本地后端）
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

const ZHAO_API_BASE = location.port === '3000' ? '' : 'http://localhost:3000';

// 每页条数、搜索历史 key、登录态 key 等全局常量
const ZHAO_PAGE_SIZE = 8;
const ZHAO_SEARCH_HISTORY_KEY = 'zhaoSearchHistory';
const ZHAO_TOKEN_KEY = 'zhaoToken';
const ZHAO_USER_KEY = 'zhaoUser';

export { ZHAO_API_BASE, ZHAO_PAGE_SIZE, ZHAO_SEARCH_HISTORY_KEY, ZHAO_TOKEN_KEY, ZHAO_USER_KEY };
