const fs = require('fs');
const path = require('path');

const J_PATH = path.join(__dirname, 'data', 'damai-shows.json');
const j = JSON.parse(fs.readFileSync(J_PATH, 'utf8'));

console.log('当前 shows:', j.shows.length);

// 1. 按 views 排序取前 199
j.shows.sort((a, b) => b.views - a.views);
const trimmed = j.shows.slice(0, 199);

// 2. 重新按分类排序 + 重编号
const byC = [[], [], [], [], [], [], []];
for (const s of trimmed) {
  if (s.category_id >= 1 && s.category_id <= 7) byC[s.category_id - 1].push(s);
}
const flat = [];
for (const list of byC) flat.push(...list.sort((a, b) => b.views - a.views));

// 3. 更新 cover_url
flat.forEach((s, i) => {
  s._idx = String(i + 1).padStart(3, '0');
  s.cover_url = `/images/covers/damai/show-${s._idx}.jpg`;
});

j.shows = flat;
j.count = flat.length;
fs.writeFileSync(J_PATH, JSON.stringify(j, null, 2), 'utf8');
console.log('✅ damai-shows.json:', flat.length, '场');

// 4. 删除多余封面
const COVER_DIR = path.join(__dirname, '..', '..', '..', 'frontend', 'images', 'covers', 'damai');
const all = fs.readdirSync(COVER_DIR).filter((f) => /^show-\d+\.jpg$/.test(f));
const keep = new Set(flat.map((s) => path.basename(s.cover_url)));
let del = 0;
for (const f of all) {
  if (!keep.has(f)) {
    fs.unlinkSync(path.join(COVER_DIR, f));
    del++;
  }
}
console.log('✅ 封面保留:', keep.size, '删除:', del);
