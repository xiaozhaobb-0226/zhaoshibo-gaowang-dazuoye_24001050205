// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoChild = require('node:child_process');
const zhaoNet = require('node:net');
const { zhaoMysql, zhaoRoot, zhaoPolicy } = require('./zhao-data-utils');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoMode = process.argv[2];
async function zhaoRun() {
  console.log('赵士渤 24001050205 | 报告只读取证 | ' + new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }));
  if (zhaoMode === 'database') {
    console.log('MySQL / zhao_damai_web / 实际行数（不读取口令散列）');
    for (const zhaoTable of [...zhaoPolicy.zhaoActiveTables, ...zhaoPolicy.zhaoHistoricalTables]) console.log(zhaoTable.padEnd(25) + zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`'));
    console.log('公开资料示例：id | title | source_url');
    console.log(zhaoMysql("SELECT zhao_id,LEFT(zhao_title,24),LEFT(zhao_source_url,75) FROM zhao_events WHERE zhao_id LIKE 'zhao-public-%' ORDER BY zhao_id LIMIT 3"));
    console.log('功能验收预约状态（不代表真实交易）：');
    console.log(zhaoMysql('SELECT zhao_status,COUNT(*) FROM zhao_orders GROUP BY zhao_status'));
  } else if (zhaoMode === 'cache') {
    const zhaoPrivate = zhaoFs.readFileSync(zhaoRoot + '/.env.java.properties', 'utf8');
    const zhaoPassword = process.env.ZHAO_REDIS_PASSWORD || (zhaoPrivate.includes('spring.data.redis.password=') ? zhaoPrivateProperty(zhaoPrivate, 'spring.data.redis.password') : '');
    const zhaoRedis = (...zhaoArgs) => new Promise((zhaoResolve, zhaoReject) => {
      const zhaoSocket = zhaoNet.createConnection({ host: '127.0.0.1', port: 6379 });
      let zhaoBuffer = Buffer.alloc(0), zhaoAuth = !zhaoPassword;
      const zhaoEncode = zhaoParts => '*' + zhaoParts.length + '\r\n' + zhaoParts.map(zhaoPart => '$' + Buffer.byteLength(zhaoPart) + '\r\n' + zhaoPart + '\r\n').join('');
      zhaoSocket.setTimeout(3000, () => zhaoSocket.destroy(new Error('timeout')));
      zhaoSocket.on('error', zhaoReject);
      zhaoSocket.on('connect', () => zhaoSocket.write((zhaoPassword ? zhaoEncode(['AUTH', zhaoPassword]) : '') + zhaoEncode(zhaoArgs)));
      zhaoSocket.on('data', zhaoData => {
        zhaoBuffer = Buffer.concat([zhaoBuffer, zhaoData]);
        while (zhaoBuffer.length) {
          const zhaoEnd = zhaoBuffer.indexOf('\r\n');
          if (zhaoEnd < 0) return;
          const zhaoType = String.fromCharCode(zhaoBuffer[0]), zhaoHeader = zhaoBuffer.subarray(1, zhaoEnd).toString();
          const zhaoLength = zhaoType === '$' ? Number(zhaoHeader) : -1;
          const zhaoFinish = zhaoType === '$' && zhaoLength >= 0 ? zhaoEnd + zhaoLength + 4 : zhaoEnd + 2;
          if (zhaoBuffer.length < zhaoFinish) return;
          const zhaoValue = zhaoType === '$' ? zhaoBuffer.subarray(zhaoEnd + 2, zhaoFinish - 2).toString() : zhaoHeader;
          zhaoBuffer = zhaoBuffer.subarray(zhaoFinish);
          if (zhaoType === '-') { zhaoSocket.destroy(); zhaoReject(new Error('Redis rejected')); return; }
          if (!zhaoAuth) zhaoAuth = true;
          else { zhaoSocket.end(); zhaoResolve(zhaoValue); return; }
        }
      });
    });
    const zhaoHits = async () => (await zhaoRedis('INFO', 'stats')).match(/keyspace_hits:(\d+)/u)[1];
    console.log('PING => ' + await zhaoRedis('PING'));
    const zhaoFirst = await fetch('http://127.0.0.1:8081/api/categories');
    console.log('首次读取分类 HTTP ' + zhaoFirst.status);
    console.log('EXISTS zhao:web:categories => ' + await zhaoRedis('EXISTS', 'zhao:web:categories'));
    console.log('TTL => ' + await zhaoRedis('TTL', 'zhao:web:categories') + ' 秒（上限60秒）');
    const zhaoBefore = Number(await zhaoHits());
    await fetch('http://127.0.0.1:8081/api/categories');
    const zhaoAfter = Number(await zhaoHits());
    console.log('第二次读取前/后 keyspace_hits: ' + zhaoBefore + ' / ' + zhaoAfter);
    console.log('实际命中增量: ' + (zhaoAfter - zhaoBefore));
    console.log('未执行 FLUSHDB / DEL；未读取会话值。');
  } else if (zhaoMode === 'logs') {
    const zhaoFile = 'backend/java/storage/logs/zhao-web.log';
    console.log('真实日志文件：' + zhaoFile);
    for (const zhaoRoute of ['/api/admin/events', '/api/events?size=0', '/api/events/zhao-report-missing']) console.log(zhaoRoute + ' => HTTP ' + (await fetch('http://127.0.0.1:8081' + zhaoRoute)).status);
    await new Promise(zhaoResolve => setTimeout(zhaoResolve, 250));
    const zhaoLines = zhaoFs.readFileSync(zhaoRoot + '/' + zhaoFile, 'utf8').split(/\r?\n/u).map(zhaoLine => zhaoLine.match(/\d{4}-\d{2}-\d{2}.*?http method=(?:GET|POST|PUT|DELETE) path=[a-zA-Z0-9/_-]+ status=\d{3} elapsedMs=\d+/u)?.[0]).filter(Boolean).slice(-6);
    if (!zhaoLines.length) throw new Error('未找到安全HTTP日志行');
    console.log('仅展示HTTP白名单字段，不输出原始私有日志：');
    for (const zhaoLine of zhaoLines) console.log(zhaoLine);
  } else if (zhaoMode === 'git') {
    console.log(zhaoChild.execFileSync('git', ['log', '-9', '--date=short', '--pretty=format:%h %ad %s'], { cwd: zhaoRoot, encoding: 'utf8' }));
    console.log('\n实际提交总数：' + zhaoChild.execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8' }).trim());
    console.log(zhaoChild.execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: zhaoRoot, encoding: 'utf8' }).trim());
  } else if (zhaoMode === 'public-git') {
    console.log('匿名Git发布读取；禁用凭据助手、全局配置和交互提示');
    const zhaoUrl = 'https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git';
    const zhaoReply = zhaoChild.spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', '-c', 'http.extraHeader=', 'ls-remote', '--exit-code', zhaoUrl, 'refs/heads/main'], { cwd: zhaoRoot, windowsHide: true, timeout: 40000, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', GIT_TERMINAL_PROMPT: '0' } });
    if (zhaoReply.status !== 0 || !/^[a-f0-9]{40}\s+refs\/heads\/main\s*$/u.test(zhaoReply.stdout)) throw new Error('匿名读取失败');
    console.log(zhaoUrl);
    console.log(zhaoReply.stdout.trim());
    console.log('公开引用读取成功；不等于前后台已公网部署。');
  } else throw new Error('仅支持 database / cache / logs / git / public-git');
}
zhaoRun().catch(() => { console.error('取证失败；为避免泄密不输出配置及底层异常。'); process.exitCode = 1; });
