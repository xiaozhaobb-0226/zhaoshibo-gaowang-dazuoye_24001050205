// 批量下载 damai-shows.json 里所有大麦真实封面图到 frontend/images/covers/damai/
// 运行：cd backend && node src/db/download-covers.cjs
const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const http = require('node:http');

const ZHAO_ROOT = path.join(__dirname, '..', '..', '..');
const ZHAO_DATA = path.join(__dirname, 'data', 'damai-shows.json');
const ZHAO_COVER_DIR = path.join(ZHAO_ROOT, 'frontend', 'images', 'covers', 'damai');

if (!fs.existsSync(ZHAO_DATA)) { console.error('找不到:', ZHAO_DATA); process.exit(1); }

const ZHAO_JSON = JSON.parse(fs.readFileSync(ZHAO_DATA, 'utf8'));
const ZHAO_LIST = ZHAO_JSON.shows;
console.log(`[download] 目标: ${ZHAO_LIST.length} 张封面`);
fs.mkdirSync(ZHAO_COVER_DIR, { recursive: true });

function zhaoFixUrl(zhaoUrl) {
  if (!zhaoUrl) return '';
  // 大麦 verticalPic 经常是双重包装: bao/uploaded/https://img.alicdn.com/...
  const zhaoInner = zhaoUrl.match(/https?:\/\/img\.alicdn\.com\/.+/);
  return zhaoInner ? zhaoInner[0] : zhaoUrl;
}

function zhaoDownload(zhaoUrl, zhaoDest) {
  return new Promise((resolve, reject) => {
    if (!zhaoUrl || !/^https?:\/\//.test(zhaoUrl)) return reject(new Error('Invalid URL: ' + String(zhaoUrl).slice(0, 60)));
    const zhaoClient = /^https:/.test(zhaoUrl) ? https : http;
    const zhaoReq = zhaoClient.get(zhaoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        'Referer': 'https://m.damai.cn/'
      },
      timeout: 20000
    }, (zhaoResp) => {
      if (zhaoResp.statusCode >= 300 && zhaoResp.statusCode < 400 && zhaoResp.headers.location) {
        return zhaoDownload(zhaoResp.headers.location, zhaoDest).then(resolve, reject);
      }
      if (zhaoResp.statusCode !== 200) return reject(new Error('HTTP ' + zhaoResp.statusCode));
      const zhaoOut = fs.createWriteStream(zhaoDest);
      zhaoResp.pipe(zhaoOut);
      zhaoOut.on('finish', () => zhaoOut.close(() => resolve()));
      zhaoOut.on('error', reject);
    });
    zhaoReq.on('error', reject);
    zhaoReq.on('timeout', () => { zhaoReq.destroy(new Error('timeout')); });
  });
}

(async () => {
  const ZHAO_CONCURRENCY = 12;
  let zhaoDone = 0, zhaoFail = 0;

  async function zhaoWorker(zhaoTasks) {
    for (const zhaoTask of zhaoTasks) {
      const { zhaoS, zhaoIdx } = zhaoTask;
      const zhaoDest = path.join(ZHAO_COVER_DIR, `show-${zhaoIdx}.jpg`);
      if (fs.existsSync(zhaoDest) && fs.statSync(zhaoDest).size > 5000) { zhaoDone++; continue; }
      const zhaoUrl = zhaoFixUrl(zhaoS.raw_cover_url);
      try {
        await zhaoDownload(zhaoUrl, zhaoDest);
        zhaoS.cover_url = `/images/covers/damai/show-${zhaoIdx}.jpg`;
        zhaoDone++;
      } catch (zhaoErr) {
        zhaoFail++;
        console.log(`  ✗ [${zhaoIdx}] ${zhaoErr.message}`);
        // 写占位
        fs.writeFileSync(zhaoDest, Buffer.from([0xFF,0xD8,0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01,0x01,0x00,0x00,0x01,0x00,0x01,0x00,0x00,0xFF,0xD9]));
        zhaoS.cover_url = `/images/covers/damai/show-${zhaoIdx}.jpg`;
      }
      if ((zhaoDone + zhaoFail) % 30 === 0) {
        console.log(`  进度: ${zhaoDone + zhaoFail}/${ZHAO_LIST.length}  ✅${zhaoDone}  ✗${zhaoFail}`);
      }
    }
  }

  const zhaoTasks = ZHAO_LIST.map((zhaoS, zhaoI) => ({ zhaoS, zhaoIdx: String(zhaoI + 1).padStart(3, '0') }));
  const zhaoChunks = [];
  const zhaoChunkSize = Math.ceil(zhaoTasks.length / ZHAO_CONCURRENCY);
  for (let i = 0; i < zhaoTasks.length; i += zhaoChunkSize) zhaoChunks.push(zhaoTasks.slice(i, i + zhaoChunkSize));
  await Promise.all(zhaoChunks.map(zhaoChunk => zhaoWorker(zhaoChunk)));

  // 写回 JSON（cover_url 已更新为本地路径）
  fs.writeFileSync(ZHAO_DATA, JSON.stringify(ZHAO_JSON, null, 2), 'utf8');
  const zhaoSize = fs.readdirSync(ZHAO_COVER_DIR).reduce((s, f) => s + fs.statSync(path.join(ZHAO_COVER_DIR, f)).size, 0);
  console.log(`\n[download] ✅ 成功${zhaoDone}  失败${zhaoFail}  总计${ZHAO_LIST.length}`);
  console.log(`[download] 封面总大小: ${(zhaoSize / 1024 / 1024).toFixed(1)} MB`);
})();
