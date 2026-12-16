// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoOs = require('node:os');
const zhaoNet = require('node:net');
const zhaoChild = require('node:child_process');
const zhaoCrypto = require('node:crypto');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoMysql } = require('./zhao-data-utils');
const { zhaoRestoreCheck } = require('./zhao-data-restore-check');
async function zhaoPort() {
  const zhaoServer = zhaoNet.createServer(); await new Promise((zhaoResolve) => zhaoServer.listen(0, '127.0.0.1', zhaoResolve));
  const zhaoValue = zhaoServer.address().port; await new Promise((zhaoResolve) => zhaoServer.close(zhaoResolve)); return zhaoValue;
}
function zhaoSecureFile(zhaoFile, zhaoText) {
  zhaoFs.writeFileSync(zhaoFile, zhaoText, { mode: 0o600 });
  const zhaoResult = zhaoChild.spawnSync('icacls.exe', [zhaoFile, '/inheritance:r', '/grant:r', process.env.USERDOMAIN + '\\' + process.env.USERNAME + ':(F)'], { windowsHide: true, encoding: 'utf8' });
  zhaoAssert.equal(zhaoResult.status, 0, '临时配置权限设置失败');
}
function zhaoResp(zhaoBytes, zhaoOffset = 0) {
  const zhaoEnd = zhaoBytes.indexOf('\r\n', zhaoOffset); if (zhaoEnd < 0) return null;
  const zhaoType = String.fromCharCode(zhaoBytes[zhaoOffset]), zhaoValue = zhaoBytes.subarray(zhaoOffset + 1, zhaoEnd).toString('utf8');
  if (zhaoType === '+' || zhaoType === ':' || zhaoType === '-') return { zhaoValue: zhaoValue, zhaoEnd: zhaoEnd + 2, zhaoError: zhaoType === '-' };
  if (zhaoType === '$') { const zhaoSize = Number(zhaoValue); if (zhaoSize === -1) return { zhaoValue: null, zhaoEnd: zhaoEnd + 2 }; if (zhaoBytes.length < zhaoEnd + 4 + zhaoSize) return null; return { zhaoValue: zhaoBytes.subarray(zhaoEnd + 2, zhaoEnd + 2 + zhaoSize).toString('utf8'), zhaoEnd: zhaoEnd + 4 + zhaoSize }; }
  throw new Error('Redis校验协议异常');
}
async function zhaoRedis(zhaoPortValue, zhaoPassword, ...zhaoCommand) {
  return new Promise((zhaoResolve, zhaoReject) => {
    const zhaoSocket = zhaoNet.createConnection({ host: '127.0.0.1', port: zhaoPortValue }); let zhaoBytes = Buffer.alloc(0), zhaoAuthenticated = false;
    const zhaoEncode = (zhaoParts) => '*' + zhaoParts.length + '\r\n' + zhaoParts.map((zhaoValue) => '$' + Buffer.byteLength(String(zhaoValue)) + '\r\n' + zhaoValue + '\r\n').join('');
    zhaoSocket.setTimeout(3000, () => zhaoSocket.destroy(new Error('Redis校验超时')));
    zhaoSocket.on('error', () => { if (zhaoCommand[0] === 'SHUTDOWN' && zhaoAuthenticated) zhaoResolve('closed'); else zhaoReject(new Error('隔离Redis请求失败')); });
    zhaoSocket.on('connect', () => zhaoSocket.write(zhaoEncode(['AUTH', zhaoPassword]) + zhaoEncode(zhaoCommand)));
    zhaoSocket.on('data', (zhaoChunk) => {
      zhaoBytes = Buffer.concat([zhaoBytes, zhaoChunk]);
      while (zhaoBytes.length) { const zhaoParsed = zhaoResp(zhaoBytes); if (!zhaoParsed) return; zhaoBytes = zhaoBytes.subarray(zhaoParsed.zhaoEnd); if (zhaoParsed.zhaoError) { zhaoSocket.destroy(); zhaoReject(new Error('隔离Redis拒绝请求')); return; } if (!zhaoAuthenticated) zhaoAuthenticated = true; else { zhaoSocket.end(); zhaoResolve(zhaoParsed.zhaoValue); return; } }
    });
    zhaoSocket.on('end', () => { if (zhaoCommand[0] === 'SHUTDOWN' && zhaoAuthenticated) zhaoResolve('closed'); });
    zhaoSocket.on('close', () => { if (zhaoCommand[0] === 'SHUTDOWN' && zhaoAuthenticated) zhaoResolve('closed'); });
  });
}
async function zhaoWaitExit(zhaoProcess) {
  if (zhaoProcess.exitCode !== null) return;
  await new Promise((zhaoResolve, zhaoReject) => {
    const zhaoTimer = setTimeout(() => zhaoReject(new Error('本轮隔离进程未关闭，请核对私有日志')), 15000);
    zhaoProcess.once('exit', () => { clearTimeout(zhaoTimer); zhaoResolve(); });
  });
}
async function zhaoIsolatedRuntime(zhaoPass, zhaoExercise, zhaoOptions = {}) {
  const zhaoBuild = zhaoFs.mkdtempSync(zhaoPath.join(zhaoOs.tmpdir(), 'zhao-interface-build-'));
  zhaoFs.cpSync(zhaoPath.join(zhaoRoot, 'backend/java/src'), zhaoPath.join(zhaoBuild, 'src'), { recursive: true }); zhaoFs.copyFileSync(zhaoPath.join(zhaoRoot, 'backend/java/pom.xml'), zhaoPath.join(zhaoBuild, 'pom.xml'));
  const zhaoBuilt = zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', "& mvn.cmd -q test package; exit $LASTEXITCODE"], { cwd: zhaoBuild, windowsHide: true, encoding: 'utf8', timeout: 180000, maxBuffer: 2 * 1024 * 1024, env: { ...process.env, ZHAO_JAVA_INTEGRATION: 'false' } });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoBuild, 'zhao-build.log'), (zhaoBuilt.stdout || '') + (zhaoBuilt.stderr || ''));
  zhaoAssert.equal(zhaoBuilt.status, 0, '隔离副本Maven构建失败，原8081未停止；请核对本机临时构建日志');
  const zhaoUnit = zhaoFs.readdirSync(zhaoPath.join(zhaoBuild, 'target/surefire-reports')).filter((zhaoName) => /^TEST-zhao\.damai\.[^.]+\.xml$/u.test(zhaoName)).sort().map((zhaoReport) => {
    const zhaoName = zhaoReport.slice('TEST-zhao.damai.'.length, -4);
    const zhaoXml = zhaoFs.readFileSync(zhaoPath.join(zhaoBuild, 'target/surefire-reports/TEST-zhao.damai.' + zhaoName + '.xml'), 'utf8').match(/<testsuite\s[^>]*>/u)[0];
    return { zhaoName, ...Object.fromEntries(['tests', 'errors', 'failures', 'skipped'].map((zhaoKey) => [zhaoKey, Number(zhaoXml.match(new RegExp(' ' + zhaoKey + '="(\\d+)"', 'u'))[1])])) };
  });
  zhaoAssert.ok(zhaoUnit.every((zhaoItem) => zhaoItem.errors === 0 && zhaoItem.failures === 0)); zhaoPass(true, '同一源码在临时构建目录完成Maven单元测试和JAR，不替换占用中的正式JAR');
  const zhaoSetupChecks = [];
  await zhaoRestoreCheck((zhaoOk, zhaoText) => { zhaoAssert.ok(zhaoOk, zhaoText); zhaoSetupChecks.push(zhaoText); }, async (zhaoConfig, zhaoWork) => {
    if (zhaoOptions.zhaoFreshFlyway) {
      zhaoMysql('CREATE DATABASE zhao_delivery_runtime CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci', zhaoConfig);
      zhaoConfig.zhaoDatabase = 'zhao_delivery_runtime';
    } else zhaoMysql('DELETE FROM zhao_sample_reviews; DELETE FROM zhao_sample_orders; DELETE FROM zhao_files; DELETE FROM zhao_favorites; DELETE FROM zhao_reviews; DELETE FROM zhao_orders; DELETE FROM zhao_users;', zhaoConfig);
    const zhaoRedisPort = await zhaoPort(), zhaoHttpPort = await zhaoPort(); zhaoAssert.ok(![3306, 6379, 8081].includes(zhaoHttpPort) && ![3306, 6379, 8081, zhaoHttpPort].includes(zhaoRedisPort));
    const zhaoRedisPassword = zhaoCrypto.randomBytes(24).toString('hex'), zhaoAdminPassword = 'Zhao' + zhaoCrypto.randomBytes(20).toString('hex'), zhaoJwtSecret = zhaoCrypto.randomBytes(32).toString('base64');
    const zhaoRedisFile = zhaoPath.join(zhaoWork, 'zhao-redis.conf'), zhaoPrivate = zhaoPath.join(zhaoWork, 'zhao-test.properties');
    zhaoSecureFile(zhaoRedisFile, 'bind 127.0.0.1\nport ' + zhaoRedisPort + '\nprotected-mode yes\nrequirepass ' + zhaoRedisPassword + '\nsave ""\nappendonly no\ndir "' + zhaoWork.replaceAll('\\', '/') + '"\n');
    const zhaoEscape = (zhaoValue) => String(zhaoValue).replaceAll('\\', '/').replace(/[^\x20-\x7e]/gu, (zhaoCharacter) => '\\u' + zhaoCharacter.charCodeAt(0).toString(16).padStart(4, '0'));
    zhaoSecureFile(zhaoPrivate, ['server.address=127.0.0.1', 'server.port=' + zhaoHttpPort, 'spring.datasource.url=jdbc:mysql://127.0.0.1:' + zhaoConfig.zhaoPort + '/' + zhaoConfig.zhaoDatabase + '?serverTimezone=Asia/Shanghai', 'spring.datasource.username=root', 'spring.datasource.password=' + zhaoConfig.zhaoPassword, 'spring.datasource.hikari.maximum-pool-size=3', 'spring.flyway.enabled=' + Boolean(zhaoOptions.zhaoFreshFlyway), 'spring.data.redis.host=127.0.0.1', 'spring.data.redis.port=' + zhaoRedisPort, 'spring.data.redis.password=' + zhaoRedisPassword, 'zhao.jwt-secret=' + zhaoJwtSecret, 'zhao.bootstrap.username=zhaoStage06Admin', 'zhao.bootstrap.password=' + zhaoAdminPassword, 'zhao.root=' + zhaoEscape(zhaoRoot), 'zhao.uploads=' + zhaoEscape(zhaoPath.join(zhaoWork, 'uploads')), 'zhao.ai.key=', 'zhao.examples-enabled=false', 'logging.file.name=' + zhaoEscape(zhaoPath.join(zhaoWork, 'zhao-http.log'))].join('\n') + '\n');
    if (zhaoOptions.zhaoLegacyFlagProbe) zhaoFs.appendFileSync(zhaoPrivate, 'zhao.examples-enabled=true\n');
    const zhaoLogs = zhaoFs.openSync(zhaoPath.join(zhaoWork, 'zhao-process.log'), 'a'); let zhaoApp, zhaoRedisProcess, zhaoRedisReady = false;
    try {
      const zhaoSpawn = (zhaoExecutable, zhaoArgs, zhaoEnv) => { const zhaoProcess = zhaoChild.spawn(zhaoExecutable, zhaoArgs, { cwd: zhaoWork, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: zhaoEnv || process.env }); zhaoProcess.stdout.on('data', (zhaoChunk) => zhaoFs.writeSync(zhaoLogs, zhaoChunk)); zhaoProcess.stderr.on('data', (zhaoChunk) => zhaoFs.writeSync(zhaoLogs, zhaoChunk)); return zhaoProcess; };
      zhaoRedisProcess = zhaoSpawn(process.env.ZHAO_REDIS_SERVER || 'E:/Redis/redis-server.exe', [zhaoRedisFile]);
      for (let zhaoIndex = 0; zhaoIndex < 40; zhaoIndex += 1) { try { zhaoAssert.equal(await zhaoRedis(zhaoRedisPort, zhaoRedisPassword, 'PING'), 'PONG'); zhaoRedisReady = true; break; } catch { await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 250)); } }
      zhaoAssert.ok(zhaoRedisReady, '本轮独立Redis未就绪');
      const zhaoEnvironment = { ...process.env }; for (const zhaoName of Object.keys(zhaoEnvironment)) if (/^(?:ZHAO_|SPRING_|LOGGING_)/u.test(zhaoName)) delete zhaoEnvironment[zhaoName];
      zhaoApp = zhaoSpawn('java.exe', ['-Dfile.encoding=UTF-8', '-Duser.timezone=Asia/Shanghai', '-jar', zhaoPath.join(zhaoBuild, 'target/zhao-damai-web-1.0.0.jar'), '--spring.config.additional-location=file:' + zhaoPrivate.replaceAll('\\', '/')], zhaoEnvironment);
      const zhaoBase = 'http://127.0.0.1:' + zhaoHttpPort; let zhaoReady = false;
      for (let zhaoIndex = 0; zhaoIndex < 100; zhaoIndex += 1) { if (zhaoApp.exitCode !== null) break; try { const zhaoResponse = await fetch(zhaoBase + '/api/system', { signal: AbortSignal.timeout(1000) }); if (zhaoResponse.ok && Number(zhaoMysql("SELECT COUNT(*) FROM zhao_users WHERE zhao_role='admin'", zhaoConfig)) === 1) { zhaoReady = true; break; } } catch {} await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 500)); }
      zhaoAssert.ok(zhaoReady, '独立Java未就绪，正式8081未停止；请核对私有测试日志');
      if (zhaoOptions.zhaoFreshFlyway) {
        zhaoAssert.equal(zhaoMysql('SELECT COUNT(*) FROM flyway_schema_history WHERE success=1', zhaoConfig), '4');
        zhaoMysql(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-public-data.sql'), 'utf8'), zhaoConfig);
        zhaoPass(true, '同一Java在全新隔离库实际执行Flyway四迁移，再导入公开资料');
      }
      zhaoPass(true, '同一JAR在独立MySQL/Redis/HTTP端口运行，随机临时凭据且模型密钥为空');
      await zhaoExercise({ zhaoBase, zhaoConfig, zhaoAdminUsername: 'zhaoStage06Admin', zhaoAdminPassword, zhaoJwtSecret,
        zhaoJar: zhaoPath.join(zhaoBuild, 'target/zhao-damai-web-1.0.0.jar'), zhaoPropertiesFile: zhaoPrivate, zhaoWork,
        zhaoUploads: zhaoPath.join(zhaoWork, 'uploads'), zhaoLogPath: zhaoPath.join(zhaoWork, 'zhao-http.log'),
        zhaoRedis: (...zhaoCommand) => zhaoRedis(zhaoRedisPort, zhaoRedisPassword, ...zhaoCommand),
        zhaoRedisRestart: async () => {
          if (zhaoRedisProcess.exitCode === null) { await zhaoRedis(zhaoRedisPort, zhaoRedisPassword, 'SHUTDOWN', 'NOSAVE').catch(() => {}); await zhaoWaitExit(zhaoRedisProcess); }
          zhaoRedisReady = false;
          zhaoRedisProcess = zhaoSpawn(process.env.ZHAO_REDIS_SERVER || 'E:/Redis/redis-server.exe', [zhaoRedisFile]);
          for (let zhaoIndex = 0; zhaoIndex < 40; zhaoIndex += 1) { try { zhaoAssert.equal(await zhaoRedis(zhaoRedisPort, zhaoRedisPassword, 'PING'), 'PONG'); zhaoRedisReady = true; break; } catch { await new Promise((zhaoResolve) => setTimeout(zhaoResolve, 250)); } }
          zhaoAssert.ok(zhaoRedisReady, '本轮独立Redis未恢复');
        }
      });
    } finally {
      if (zhaoApp && zhaoApp.exitCode === null) { zhaoApp.kill(); await zhaoWaitExit(zhaoApp); }
      if (zhaoRedisProcess && zhaoRedisProcess.exitCode === null) { if (zhaoRedisReady) await zhaoRedis(zhaoRedisPort, zhaoRedisPassword, 'SHUTDOWN', 'NOSAVE').catch(() => {}); else zhaoRedisProcess.kill(); await zhaoWaitExit(zhaoRedisProcess); }
      zhaoFs.closeSync(zhaoLogs); for (const zhaoFile of [zhaoPrivate, zhaoRedisFile]) if (zhaoFs.existsSync(zhaoFile)) zhaoFs.unlinkSync(zhaoFile);
    }
  });
  zhaoPass(true, '仅本轮临时Java/Redis/MySQL已停止，秘密配置已移除，原8081/3306/6379不停止');
  return { zhaoUnit, zhaoSetupChecks, zhaoIsolation: zhaoOptions.zhaoFreshFlyway ? 'same source JAR; separate disposable processes; actual Flyway V1-V4 on a fresh database followed by public data import; original 8081 unchanged' : 'same source JAR; separate disposable processes and data; SQL schema replay, Flyway disabled only for this test; not another course runtime or original 8081 restart' };
}
module.exports = { zhaoIsolatedRuntime };
