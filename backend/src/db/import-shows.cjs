// import-shows.cjs：把 puppeteer 抓取的大麦原始 JSON 清洗成 seed 可消费的格式
// 运行方式：cd backend && node src/db/import-shows.cjs
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const ZHAO_IN = path.join(process.env.TEMP, 'zhao-shots', 'damai-projects-raw.json');
const ZHAO_OUT_DIR = path.join(__dirname, 'data');
const ZHAO_OUT = path.join(ZHAO_OUT_DIR, 'damai-shows.json');

if (!fs.existsSync(ZHAO_IN)) {
  console.error('[import-shows] 找不到源文件:', ZHAO_IN);
  console.error('请先运行 scrape-all.cjs 抓取大麦数据');
  process.exit(1);
}

const ZHAO_RAW = JSON.parse(fs.readFileSync(ZHAO_IN, 'utf8'));
const ZHAO_RAW_LIST = ZHAO_RAW.projects || [];
console.log(`[import-shows] 源数据: ${ZHAO_RAW_LIST.length} 场（抓取时间 ${ZHAO_RAW.scrapedAt}）`);

const ZHAO_CAT_MAP = [
  [1, '演唱会',    (p) => p.guideSubCategoryName === '演唱会' && p.categoryName === '演唱会'],
  [2, '音乐节',    (p) => p.guideSubCategoryName === '音乐节'],
  [3, 'Livehouse', (p) => p.guideSubCategoryName === 'Livehouse'],
  [4, '话剧音乐剧', (p) => ['话剧', '音乐剧', '舞剧'].includes(p.guideSubCategoryName)],
  [5, '脱口秀',    (p) => p.guideSubCategoryName === '脱口秀'],
  [6, '展览',      (p) => p.guideCategoryName === '展览'],
  [7, '相声',      (p) => p.guideCategoryName === '曲苑杂坛' && p.guideSubCategoryName === '相声']
];
function zhaoMapCategory(p) {
  for (const [cid, , matcher] of ZHAO_CAT_MAP) if (matcher(p)) return cid;
  if (p.categoryName === '曲苑杂坛' || /戏曲|音乐会/.test(p.guideCategoryName || '')) return 7;
  if (p.guideCategoryName === '舞蹈芭蕾') return 4;
  if (p.guideCategoryName === '音乐现场') return 1;
  return 4;
}
function zpad(n) { return String(n).padStart(2, '0'); }
function zhaoNormalizeTime(s) {
  if (!s) return '';
  const m1 = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})/);
  if (m1) return `${m1[1]}-${zpad(m1[2])}-${zpad(m1[3])} 19:30`;
  const m2 = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})\s+[一二三四五六日周天]*\s*(\d{1,2}):(\d{2})/);
  if (m2) return `${m2[1]}-${zpad(m2[2])}-${zpad(m2[3])} ${zpad(m2[4])}:${m2[5]}`;
  const m3 = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
  if (m3) return `${m3[1]}-${zpad(m3[2])}-${zpad(m3[3])} 19:30`;
  return s;
}
function zhaoExtractPrice(s) {
  if (!s) return { min: 0, max: 0 };
  const m = s.match(/([\d.]+)[^\d]+([\d.]+)/);
  if (m) return { min: Math.round(Number(m[1])), max: Math.round(Number(m[2])) };
  const single = s.match(/^([\d.]+)$/);
  if (single) return { min: Math.round(Number(single[1])), max: Math.round(Number(single[1])) };
  return { min: 0, max: 0 };
}

const ZHAO_OUT_LIST = [];
const ZHAO_BY_CAT = {};
const ZHAO_TITLES = new Set();

const ZHAO_VALID = ZHAO_RAW_LIST.filter((p) => p && p.id && p.verticalPic && p.showTime);
console.log(`[import-shows] 有效数据（有封面+有时间）: ${ZHAO_VALID.length} 场`);

for (const p of ZHAO_VALID) {
  const titleKey = (p.name || '').slice(0, 12);
  if (ZHAO_TITLES.has(titleKey)) continue;
  ZHAO_TITLES.add(titleKey);
  const catId = zhaoMapCategory(p);
  const price = zhaoExtractPrice(p.priceLow || p.priceStr || '');
  const showTime = zhaoNormalizeTime(p.showTime);
  ZHAO_OUT_LIST.push({
    damai_id: p.id,
    title: p.name || '',
    category_id: catId,
    city: p.cityName || '',
    venue: p.venueName || '',
    show_time: showTime,
    price_min: price.min,
    price_max: price.max,
    raw_cover_url: p.verticalPic || '',   // 大麦原图 alicdn 地址（供下载脚本用）
    cover_url: '',                         // 下载后写入本地相对路径
    views: p.ipvuv ? Number(p.ipvuv) : 0,
    source_url: `https://detail.damai.cn/item.htm?id=${p.id}`
  });
  ZHAO_BY_CAT[catId] = (ZHAO_BY_CAT[catId] || 0) + 1;
}

ZHAO_OUT_LIST.sort((a, b) => {
  if (a.category_id !== b.category_id) return a.category_id - b.category_id;
  return b.views - a.views;
});

console.log(`[import-shows] 清洗后去重: ${ZHAO_OUT_LIST.length} 场`);
console.log('分类分布:');
for (const [cid, count] of Object.entries(ZHAO_BY_CAT).sort((a, b) => Number(a[0]) - Number(b[0]))) {
  const name = (ZHAO_CAT_MAP.find(([id]) => id === Number(cid)) || [0, '?'])[1];
  console.log(`  ${cid}. ${name}: ${count}`);
}

fs.mkdirSync(ZHAO_OUT_DIR, { recursive: true });
fs.writeFileSync(ZHAO_OUT, JSON.stringify({
  source: 'https://m.damai.cn (puppeteer-core + Edge)',
  scraped_at: ZHAO_RAW.scrapedAt,
  imported_at: new Date().toISOString(),
  count: ZHAO_OUT_LIST.length,
  shows: ZHAO_OUT_LIST
}, null, 2), 'utf8');
console.log(`\n[import-shows] ✅ ${ZHAO_OUT}`);
