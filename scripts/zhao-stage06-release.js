// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoOs = require('node:os');
const zhaoPath = require('node:path');
const { execFileSync: zhaoExec } = require('node:child_process');
const zhaoAssert = require('node:assert/strict');

async function zhaoReleaseCheck() {
  const zhaoRoot = zhaoPath.resolve(__dirname, '..');
  const zhaoDirectory = zhaoPath.join(zhaoRoot, 'docs/stage-06-evidence'); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  const zhaoTemporary = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-public-release-'));
  const zhaoCheckout = zhaoPath.join(zhaoTemporary, 'checkout');
  const zhaoRemote = 'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git';
  const zhaoEnvironment = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never', GIT_CONFIG_GLOBAL: 'NUL', GIT_CONFIG_NOSYSTEM: '1' };
  delete zhaoEnvironment.GIT_ASKPASS; delete zhaoEnvironment.SSH_ASKPASS;
  const zhaoGit = (zhaoArgs, zhaoCwd = zhaoRoot) => zhaoExec('git', ['-c', 'credential.helper=', '-c', 'credential.interactive=never', '-c', 'core.askPass=', ...zhaoArgs], { cwd: zhaoCwd, env: zhaoEnvironment, encoding: 'utf8', timeout: 180000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const zhaoChecks = [];
  const zhaoCheck = (zhaoTitle) => { zhaoChecks.push({ zhaoTitle, zhaoPassed: true }); console.log('PASS ' + zhaoTitle); };
  let zhaoServer;
  try {
    const zhaoAdvertised = zhaoGit(['ls-remote', zhaoRemote, 'refs/heads/main']).split(/\s/)[0];
    zhaoAssert.match(zhaoAdvertised, /^[a-f0-9]{40}$/); zhaoCheck('Gitee main refs are readable without credentials');
    zhaoGit(['clone', '--single-branch', '--branch', 'main', zhaoRemote, zhaoCheckout]);
    const zhaoCommit = zhaoGit(['rev-parse', 'HEAD'], zhaoCheckout); zhaoAssert.equal(zhaoCommit, zhaoAdvertised); zhaoCheck('Full anonymous HTTPS clone succeeds and matches advertised main');
    const zhaoCount = Number(zhaoGit(['rev-list', '--count', 'HEAD'], zhaoCheckout)); zhaoAssert.equal(zhaoCount >= 3, true);
    const zhaoLog = zhaoGit(['log', '--format=%h %s', '-25'], zhaoCheckout).split('\n');
    zhaoAssert.equal(zhaoLog.filter((zhaoLine) => /^[a-f0-9]+ (feat|fix|docs|test)(\([^)]*\))?: /.test(zhaoLine)).length >= 3, true); zhaoCheck('Published history has at least three granular conventional commits');
    const zhaoFiles = zhaoGit(['ls-files', '-z'], zhaoCheckout).split('\0').filter(Boolean);
    zhaoAssert.deepEqual(zhaoFiles.filter((zhaoFile) => /(^|\/)node_modules\//.test(zhaoFile) || /^backend\/storage\//.test(zhaoFile) || /(^|\/)\.env(?:\.|$)/.test(zhaoFile) && zhaoFile !== '.env.example'), []); zhaoCheck('Anonymous checkout excludes runtime database, node_modules and private env files');
    const { zhaoCreateServer } = require(zhaoPath.join(zhaoCheckout, 'backend/zhao-server.js'));
    zhaoServer = zhaoCreateServer({ zhaoDatabasePath: ':memory:', zhaoAiOptions: { zhaoEnvironment: {} } });
    await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoBase = 'http://127.0.0.1:' + zhaoServer.address().port;
    for (const zhaoPage of ['index', 'venues', 'vip', 'live', 'profile', 'list', 'detail', 'login', 'register', 'search', 'about', 'assistant', 'admin/index', 'admin/events', 'admin/categories', 'admin/users', 'admin/venues']) {
      zhaoAssert.equal((await fetch(zhaoBase + '/' + zhaoPage + '.html')).status, 200); zhaoCheck('Anonymous clone runs ' + zhaoPage + '.html');
    }
    const zhaoList = await (await fetch(zhaoBase + '/api/events?kind=all&size=50')).json(); zhaoAssert.equal(zhaoList.data.zhaoTotal >= 26, true); zhaoCheck('Fresh clone initializes SQLite from seed and additive data with at least 26 contents');
    for (const [zhaoPathname, zhaoExpected] of [['/api/admin/events', 401], ['/api/admin/stat/overview', 401], ['/.env', 404], ['/backend/zhao-server.js', 404], ['/backend/storage/zhao-damai.sqlite', 404], ['/docs/stage-06-evidence/index.html', 404]]) { zhaoAssert.equal((await fetch(zhaoBase + zhaoPathname)).status, zhaoExpected); zhaoCheck('Fresh clone protects ' + zhaoPathname); }
    zhaoAssert.equal((await (await fetch(zhaoBase + '/api/ai/status')).json()).data.zhaoMode, 'unconfigured'); zhaoCheck('Fresh clone truthfully reports no configured AI key');
    const zhaoReport = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString(), zhaoNotice: '禁用Git凭据助手、全局/系统Git配置及交互提示的真实匿名clone；在临时目录运行克隆源码和内存库。不是公网部署网站。' }, zhaoReleaseType: 'public-git', zhaoRepository: zhaoRemote.replace(/\.git$/, ''), zhaoCloneUrl: zhaoRemote, zhaoVerifiedCommit: zhaoCommit, zhaoCommitCount: zhaoCount, zhaoRecentCommits: zhaoLog, zhaoAnonymousClone: true, zhaoChecks };
    zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-release.json'), JSON.stringify(zhaoReport, null, 2) + '\n');
    console.log('PASS public Git release: ' + zhaoCommit + '; ' + zhaoCount + ' commits; ' + zhaoChecks.length + ' verification checks');
  } finally { if (zhaoServer) await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); }
}

zhaoReleaseCheck().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
