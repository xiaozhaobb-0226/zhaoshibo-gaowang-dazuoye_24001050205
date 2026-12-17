// 姓名：赵士渤；学号：24001050205；时间：2026-12-17
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoOutput = zhaoPath.join(zhaoRoot, 'backend/java/storage/netlify-public');
const zhaoFiles = [];
function zhaoCopy(zhaoRelative) {
  const zhaoSource = zhaoPath.join(zhaoRoot, zhaoRelative);
  const zhaoStat = zhaoFs.lstatSync(zhaoSource);
  if (zhaoStat.isSymbolicLink()) throw new Error('禁止发布符号链接');
  if (zhaoStat.isDirectory()) {
    for (const zhaoName of zhaoFs.readdirSync(zhaoSource)) zhaoCopy(zhaoRelative + '/' + zhaoName);
    return;
  }
  if (!/\.(?:html|css|js|json|md|svg|png|jpe?g|gif|webp|ico|mp4|woff2?|ttf|eot|otf)$/iu.test(zhaoRelative)) throw new Error('静态资源类型未列入发布白名单：' + zhaoRelative);
  const zhaoTarget = zhaoPath.join(zhaoOutput, zhaoRelative);
  zhaoFs.mkdirSync(zhaoPath.dirname(zhaoTarget), { recursive: true });
  zhaoFs.copyFileSync(zhaoSource, zhaoTarget);
  zhaoFiles.push(zhaoRelative);
}
if (!zhaoOutput.startsWith(zhaoRoot + zhaoPath.sep) || zhaoPath.basename(zhaoOutput) !== 'netlify-public') throw new Error('发布目录越界');
zhaoFs.rmSync(zhaoOutput, { recursive: true, force: true });
zhaoFs.mkdirSync(zhaoOutput, { recursive: true });
for (const zhaoName of zhaoFs.readdirSync(zhaoRoot).filter(zhaoName => zhaoName.endsWith('.html'))) zhaoCopy(zhaoName);
for (const zhaoFolder of ['admin', 'css', 'js', 'assests']) zhaoCopy(zhaoFolder);
let zhaoRevision = process.env.COMMIT_REF || '';
if (!zhaoRevision) {
  try { zhaoRevision = zhaoChild.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8', windowsHide: true }).trim(); } catch { zhaoRevision = 'unknown'; }
}
const zhaoInfo = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-17' }, zhaoRevision, zhaoBackendAvailable: false, zhaoNotice: '静态前端已发布，Java/MySQL/Redis后端尚未上线。登录、管理、预约、数据库资料和AI暂不可用，不使用虚构数据替代。', zhaoSourceUrl: 'https://github.com/xiaozhaobb-0226/zhaoshibo-gaowang-dazuoye_24001050205' };
zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, 'zhao-deployment.json'), JSON.stringify(zhaoInfo, null, 2));
zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, 'zhao-backend-unavailable.json'), JSON.stringify({ code: 503, message: zhaoInfo.zhaoNotice, data: null }));
zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, '_redirects'), '/api/* /zhao-backend-unavailable.json 503!\n');
zhaoFs.writeFileSync(zhaoPath.join(zhaoOutput, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: same-origin\n  X-Frame-Options: SAMEORIGIN\n/zhao-deployment.json\n  Cache-Control: no-store\n');
const zhaoPrivate = ['.env', '.env.java.properties'].filter(zhaoName => zhaoFs.existsSync(zhaoPath.join(zhaoRoot, zhaoName))).flatMap(zhaoName => zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName), 'utf8').split(/\r?\n/u).filter(zhaoLine => /^\s*[^#=]*(?:password|secret|key|token)[^=]*=.+/iu.test(zhaoLine)).map(zhaoLine => zhaoLine.slice(zhaoLine.indexOf('=') + 1).trim().replace(/^["']|["']$/gu, '')).filter(zhaoValue => zhaoValue.length >= 8));
for (const zhaoRelative of zhaoFiles) {
  if (!/\.(?:html|css|js|json|md|svg)$/u.test(zhaoRelative)) continue;
  const zhaoText = zhaoFs.readFileSync(zhaoPath.join(zhaoOutput, zhaoRelative), 'utf8');
  if (zhaoPrivate.some(zhaoValue => zhaoText.includes(zhaoValue))) throw new Error('检测到私有值，停止发布，不输出秘密');
}
console.log(JSON.stringify({ zhaoOutput, zhaoFiles: zhaoFiles.length, zhaoRevision, zhaoBackendAvailable: false, zhaoAssets: zhaoFiles.filter(zhaoName => zhaoName.startsWith('assests/')).length, zhaoDeploymentHash: zhaoCrypto.createHash('sha256').update(JSON.stringify(zhaoInfo)).digest('hex') }));
