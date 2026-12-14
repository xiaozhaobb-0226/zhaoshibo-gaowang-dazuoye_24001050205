// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoHttp = require('node:http');
const zhaoFs = require('node:fs/promises');
const zhaoPath = require('node:path');
const { zhaoOpenDatabase } = require('./zhao-database');
const { zhaoCreateApi, zhaoSend } = require('./zhao-api');

const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

function zhaoCreateServer(zhaoOptions = {}) {
  const zhaoDb = zhaoOptions.zhaoDb || zhaoOpenDatabase(zhaoOptions.zhaoDatabasePath);
  const zhaoApi = zhaoCreateApi(zhaoDb, zhaoOptions);
  const zhaoServer = zhaoHttp.createServer(async (zhaoRequest, zhaoResponse) => {
  try {
    const zhaoUrl = new URL(zhaoRequest.url, 'http://localhost');
    const zhaoPathname = decodeURIComponent(zhaoUrl.pathname);
    if (await zhaoApi(zhaoRequest, zhaoResponse, zhaoUrl)) return;
    if (!['GET', 'HEAD'].includes(zhaoRequest.method)) { zhaoSend(zhaoRequest, zhaoResponse, 405, null, '请求方法不支持'); return; }
    const zhaoRelativePath = zhaoPathname === '/' ? 'index.html' : zhaoPathname.replace(/^\/+/, '');
    const zhaoFilePath = zhaoPath.resolve(zhaoRoot, zhaoRelativePath);
    const zhaoAllowed = ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html', 'list.html', 'detail.html', 'login.html', 'register.html', 'search.html', 'about.html', 'assistant.html', 'admin/index.html', 'admin/events.html', 'admin/categories.html', 'admin/users.html', 'admin/venues.html'].includes(zhaoRelativePath) || /^(css|js|assests)\//.test(zhaoRelativePath);
    if (!zhaoAllowed || zhaoRelativePath.includes('\\') || zhaoRelativePath.split('/').includes('..') || !zhaoFilePath.startsWith(zhaoRoot + zhaoPath.sep)) {
      zhaoSend(zhaoRequest, zhaoResponse, 404, null, '资源不存在');
      return;
    }
    const zhaoFile = await zhaoFs.readFile(zhaoFilePath);
    zhaoResponse.writeHead(200, { 'Content-Type': zhaoTypes[zhaoPath.extname(zhaoFilePath)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    zhaoResponse.end(zhaoRequest.method === 'HEAD' ? undefined : zhaoFile);
  } catch (zhaoError) {
    let zhaoStatus = zhaoError.zhaoStatus || 500;
    let zhaoMessage = zhaoError.zhaoStatus ? zhaoError.message : '服务暂时不可用';
    if (['ENOENT', 'EISDIR'].includes(zhaoError.code)) { zhaoStatus = 404; zhaoMessage = '资源不存在'; }
    else if (zhaoError instanceof URIError) { zhaoStatus = 400; zhaoMessage = '请求路径无效'; }
    else if (/UNIQUE constraint failed/.test(zhaoError.message)) { zhaoStatus = 409; zhaoMessage = '用户名、邮箱、ID或名称已存在'; }
    else if (/FOREIGN KEY constraint failed/.test(zhaoError.message)) { zhaoStatus = 409; zhaoMessage = '记录仍被引用，不能删除或修改关联'; }
    else if (/CHECK constraint failed|NOT NULL constraint failed/.test(zhaoError.message)) { zhaoStatus = 400; zhaoMessage = '数据不符合字段约束'; }
    if (!zhaoResponse.headersSent) zhaoSend(zhaoRequest, zhaoResponse, zhaoStatus, null, zhaoMessage);
    else zhaoResponse.end();
  }
  });
  zhaoServer.requestTimeout = 15000;
  zhaoServer.headersTimeout = 10000;
  zhaoServer.on('close', () => { if (!zhaoOptions.zhaoDb) zhaoDb.close(); });
  return zhaoServer;
}

if (require.main === module) {
  const zhaoServer = zhaoCreateServer();
  zhaoServer.on('error', (zhaoError) => { console.error(`服务启动失败：${zhaoError.message}`); process.exitCode = 1; });
  zhaoServer.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => { console.log(`大麦项目已启动：http://127.0.0.1:${zhaoServer.address().port}（SQLite）`); });
  process.once('SIGINT', () => zhaoServer.close());
  process.once('SIGTERM', () => zhaoServer.close());
}

module.exports = { zhaoCreateServer };
