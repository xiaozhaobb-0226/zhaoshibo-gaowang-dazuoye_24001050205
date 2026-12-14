// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoHttp = require('node:http');
const zhaoFs = require('node:fs/promises');
const zhaoPath = require('node:path');
const { zhaoHandleVenues } = require('./zhao-venues');

const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoPort = Number(process.env.PORT || 3000);
const zhaoTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

async function zhaoHandleRequest(zhaoRequest, zhaoResponse) {
  try {
    const zhaoUrl = new URL(zhaoRequest.url, 'http://localhost');
    const zhaoPathname = decodeURIComponent(zhaoUrl.pathname);
    if (zhaoRequest.method !== 'GET' && zhaoRequest.method !== 'HEAD') {
      zhaoResponse.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', Allow: 'GET, HEAD' });
      zhaoResponse.end(JSON.stringify({ code: 405, message: '请求方法不支持', data: null }));
      return;
    }
    if (['/api/home', '/api/vip', '/api/live', '/api/profile'].includes(zhaoPathname)) {
      const zhaoDataFile = { '/api/home': 'zhao-home.json', '/api/vip': 'zhao-vip.json', '/api/live': 'zhao-live.json', '/api/profile': 'zhao-profile.json' }[zhaoPathname];
      const zhaoData = JSON.parse(await zhaoFs.readFile(zhaoPath.join(__dirname, 'data', zhaoDataFile), 'utf8'));
      zhaoResponse.writeHead(200, { 'Content-Type': zhaoTypes['.json'], 'Cache-Control': 'no-store' });
      zhaoResponse.end(zhaoRequest.method === 'HEAD' ? undefined : JSON.stringify({ code: 0, message: 'ok', data: zhaoData }));
      return;
    }
    if (await zhaoHandleVenues(zhaoRequest, zhaoResponse, zhaoUrl)) return;
    const zhaoRelativePath = zhaoPathname === '/' ? 'index.html' : zhaoPathname.replace(/^\/+/, '');
    const zhaoFilePath = zhaoPath.resolve(zhaoRoot, zhaoRelativePath);
    const zhaoAllowed = ['index.html', 'venues.html', 'vip.html', 'live.html', 'profile.html'].includes(zhaoRelativePath) || /^(css|js|assests)\//.test(zhaoRelativePath);
    if (!zhaoAllowed || zhaoRelativePath.includes('\\') || zhaoRelativePath.split('/').includes('..') || !zhaoFilePath.startsWith(zhaoRoot + zhaoPath.sep)) {
      zhaoResponse.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      zhaoResponse.end('资源不存在');
      return;
    }
    const zhaoFile = await zhaoFs.readFile(zhaoFilePath);
    zhaoResponse.writeHead(200, { 'Content-Type': zhaoTypes[zhaoPath.extname(zhaoFilePath)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    zhaoResponse.end(zhaoRequest.method === 'HEAD' ? undefined : zhaoFile);
  } catch (zhaoError) {
    const zhaoStatus = zhaoError.code === 'ENOENT' || zhaoError.code === 'EISDIR' ? 404 : zhaoError instanceof URIError ? 400 : 500;
    zhaoResponse.writeHead(zhaoStatus, { 'Content-Type': 'application/json; charset=utf-8' });
    zhaoResponse.end(JSON.stringify({ code: zhaoStatus, message: zhaoStatus === 404 ? '资源不存在' : zhaoStatus === 400 ? '请求路径无效' : '服务暂时不可用', data: null }));
  }
}

const zhaoServer = zhaoHttp.createServer(zhaoHandleRequest);
zhaoServer.on('error', (zhaoError) => { console.error(`服务启动失败：${zhaoError.message}`); process.exitCode = 1; });
zhaoServer.listen(zhaoPort, '127.0.0.1', () => { console.log(`大麦项目已启动：http://127.0.0.1:${zhaoPort}`); });
