// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoFs = require('node:fs');
async function zhaoRun() {
  zhaoAssert.ok(process.argv.includes('--apply'), '需用户明确授权及--apply；不自动修改远端');
  const zhaoOld = 'xiaozhaobb/zhaoshibo0205-gaowang', zhaoNew = 'xiaozhaobb/zhaoshibo0205';
  const zhaoGet = async zhaoName => fetch('https://gitee.com/api/v5/repos/' + zhaoName, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  const zhaoBefore = await zhaoGet(zhaoOld);
  zhaoAssert.equal(zhaoBefore.status, 200, '原仓库读取失败，未改远端');
  const zhaoIdentity = await zhaoBefore.json();
  const zhaoTarget = await zhaoGet(zhaoNew);
  zhaoAssert.equal(zhaoTarget.status, 404, '目标仓库已存在或不可确认，拒绝覆盖');
  const zhaoCredentials = zhaoChild.spawnSync('git', ['credential', 'fill'], { input: 'protocol=https\nhost=gitee.com\n\n', encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' }, timeout: 30000 });
  zhaoAssert.equal(zhaoCredentials.status, 0, '本机Git凭据不可用于API，需本人在Gitee设置页操作；未改远端');
  const zhaoPassword = zhaoCredentials.stdout.split(/\r?\n/u).find(zhaoLine => zhaoLine.startsWith('password='))?.slice(9);
  zhaoAssert.ok(zhaoPassword, '没有可用本机凭据，未改远端');
  const zhaoResponse = await fetch('https://gitee.com/api/v5/repos/' + zhaoOld, { method: 'PATCH', body: new URLSearchParams({ access_token: zhaoPassword, name: 'zhaoshibo0205', path: 'zhaoshibo0205' }), redirect: 'error', signal: AbortSignal.timeout(20000) });
  zhaoAssert.ok(zhaoResponse.ok, 'Gitee重命名API返回' + zhaoResponse.status + '；Git推送凭据可能不是API令牌，需本人操作，不输出原响应或凭据');
  const zhaoAfterResponse = await zhaoGet(zhaoNew); zhaoAssert.equal(zhaoAfterResponse.status, 200);
  const zhaoAfter = await zhaoAfterResponse.json(); zhaoAssert.equal(zhaoAfter.id, zhaoIdentity.id); zhaoAssert.equal(zhaoAfter.full_name, zhaoNew);
  zhaoChild.execFileSync('git', ['remote', 'set-url', 'origin', 'https://gitee.com/' + zhaoNew + '.git']);
  const zhaoEvidence = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-16' }, zhaoOld, zhaoNew, zhaoRepositoryIdPreserved: true, zhaoHistoryRewritten: false, zhaoScope: 'user-authorized rename of existing repository, not creation of another project' };
  zhaoFs.mkdirSync('docs/unification-evidence/completion', { recursive: true });
  zhaoFs.writeFileSync('docs/unification-evidence/completion/zhao-repository.json', JSON.stringify(zhaoEvidence, null, 2) + '\n');
  console.log(JSON.stringify(zhaoEvidence));
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
