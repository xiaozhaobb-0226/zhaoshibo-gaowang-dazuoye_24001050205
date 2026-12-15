// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoOs = require('node:os');
const zhaoChild = require('node:child_process');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoTemporary = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-java-legacy-'));
const zhaoResults = [];
const zhaoEnvironment = { ...process.env };
delete zhaoEnvironment.ZHAO_AI_API_KEY;
for (const zhaoSuite of ['zhao-stage03-check.js', 'zhao-stage04-check.js', 'zhao-stage05-check.js']) {
  const zhaoResult = zhaoChild.spawnSync(process.execPath, [zhaoPath.join(__dirname, zhaoSuite)], { cwd: zhaoRoot, env: { ...zhaoEnvironment, ZHAO_EVIDENCE_DIR: zhaoPath.join(zhaoTemporary, zhaoSuite.replace('.js', '')) }, encoding: 'utf8', timeout: 240000, windowsHide: true });
  const zhaoMatch = zhaoResult.stdout?.match(/PASS: (\d+)/);
  if (zhaoResult.status !== 0 || !zhaoMatch) { console.error(zhaoSuite + ' failed; inspect temporary evidence: ' + zhaoTemporary); process.exitCode = 1; break; }
  zhaoResults.push({ zhaoSuite, zhaoChecks: Number(zhaoMatch[1]), zhaoPassed: true });
  console.log(zhaoSuite + ': ' + zhaoMatch[1] + ' checks passed');
}
if (!process.exitCode) {
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/java-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-legacy-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15' }, zhaoPassed: true, zhaoSuites: zhaoResults, zhaoChecks: zhaoResults.reduce((zhaoTotal, zhaoSuite) => zhaoTotal + zhaoSuite.zhaoChecks, 0), zhaoCloudCalls: 0, zhaoStorage: 'isolated SQLite, original running database unchanged' }, null, 2));
}
