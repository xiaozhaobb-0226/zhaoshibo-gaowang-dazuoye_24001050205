// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoNet = require('node:net');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const zhaoCrypto = require('node:crypto');
const { zhaoRoot, zhaoMysql, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const { zhaoIsolatedRuntime } = require('./zhao-isolated-runtime');
async function zhaoRun() {
  const zhaoBefore = zhaoSnapshot(), zhaoChecks = [];
  const zhaoPass = (zhaoOk, zhaoText) => { zhaoAssert.ok(zhaoOk, zhaoText); zhaoChecks.push(zhaoText); console.log('PASS ' + zhaoText); };
  await zhaoIsolatedRuntime(zhaoPass, async zhaoRuntime => {
    const zhaoConfig = { ...zhaoRuntime.zhaoConfig, zhaoDatabase: 'zhao_submission_start' };
    zhaoMysql('CREATE DATABASE zhao_submission_start CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci', zhaoRuntime.zhaoConfig);
    const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission-manifest.json'), 'utf8'));
    const zhaoSql = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission.sql'), 'utf8');
    zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(zhaoSql).digest('hex'), zhaoManifest.zhaoSqlSha256);
    zhaoMysql(zhaoSql, zhaoConfig);
    for (const [zhaoTable, zhaoCount] of Object.entries(zhaoManifest.zhaoTableRows)) zhaoAssert.equal(Number(zhaoMysql('SELECT COUNT(*) FROM `' + zhaoTable + '`', zhaoConfig)), zhaoCount);
    for (const zhaoFile of zhaoManifest.zhaoFiles) zhaoFs.copyFileSync(zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-delivery-images', zhaoFile.zhaoFilename), zhaoPath.join(zhaoRuntime.zhaoUploads, zhaoFile.zhaoFilename));
    const zhaoSocket = zhaoNet.createServer(); await new Promise(zhaoResolve => zhaoSocket.listen(0, '127.0.0.1', zhaoResolve));
    const zhaoPort = zhaoSocket.address().port; await new Promise(zhaoResolve => zhaoSocket.close(zhaoResolve));
    const zhaoProperties = zhaoPath.join(zhaoRuntime.zhaoWork, 'zhao-restored-private.properties');
    const zhaoText = zhaoFs.readFileSync(zhaoRuntime.zhaoPropertiesFile, 'utf8').replace(/^server.port=.+$/mu, 'server.port=' + zhaoPort).replace('/zhao_delivery_runtime?', '/zhao_submission_start?').replace(/^zhao.bootstrap.username=.+$/mu, 'zhao.bootstrap.username=zhaoRestoredAdmin');
    zhaoFs.writeFileSync(zhaoProperties, zhaoText);
    zhaoAssert.equal(zhaoChild.spawnSync('icacls.exe', [zhaoProperties, '/inheritance:r', '/grant:r', process.env.USERDOMAIN + '\\' + process.env.USERNAME + ':(F)'], { windowsHide: true }).status, 0);
    const zhaoLog = zhaoFs.openSync(zhaoPath.join(zhaoRuntime.zhaoWork, 'zhao-restored-private.log'), 'a');
    const zhaoEnvironment = { ...process.env }; for (const zhaoName of Object.keys(zhaoEnvironment)) if (/^(?:ZHAO_|SPRING_|LOGGING_)/u.test(zhaoName)) delete zhaoEnvironment[zhaoName];
    const zhaoApp = zhaoChild.spawn('java.exe', ['-Dfile.encoding=UTF-8', '-jar', zhaoRuntime.zhaoJar, '--spring.config.additional-location=file:' + zhaoProperties.replaceAll('\\', '/')], { cwd: zhaoRuntime.zhaoWork, windowsHide: true, stdio: ['ignore', zhaoLog, zhaoLog], env: zhaoEnvironment });
    try {
      const zhaoBase = 'http://127.0.0.1:' + zhaoPort; let zhaoReady = false;
      for (let zhaoIndex = 0; zhaoIndex < 100; zhaoIndex += 1) {
        if (zhaoApp.exitCode !== null) break;
        try { if ((await fetch(zhaoBase + '/api/system', { signal: AbortSignal.timeout(1000) })).ok && zhaoMysql("SELECT COUNT(*) FROM zhao_users WHERE zhao_username='zhaoRestoredAdmin' AND zhao_active=1 AND zhao_role='admin'", zhaoConfig) === '1') { zhaoReady = true; break; } } catch {}
        await new Promise(zhaoResolve => setTimeout(zhaoResolve, 400));
      }
      zhaoPass(zhaoReady, '导出的完整SQL在全新隔离库启动同一JAR，Flyway实际校验通过并创建自己的新管理员');
      zhaoPass(zhaoMysql('SELECT COUNT(*) FROM flyway_schema_history WHERE success=1', zhaoConfig) === '4', '四条迁移历史无重复执行或校验和篡改');
      zhaoPass(zhaoMysql("SELECT COUNT(*) FROM zhao_users WHERE zhao_username<>'zhaoRestoredAdmin' AND zhao_active<>0", zhaoConfig) === '0', '导出账号仍全部禁用，不复用本机管理员或公开通用口令');
      const zhaoLogin = await fetch(zhaoBase + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zhaoUsername: 'zhaoRestoredAdmin', zhaoPassword: zhaoRuntime.zhaoAdminPassword }) });
      zhaoAssert.equal(zhaoLogin.status, 200); const zhaoToken = (await zhaoLogin.json()).data.zhaoToken;
      try {
        for (const zhaoEntity of ['users', 'events', 'categories', 'venues', 'orders', 'reviews', 'banners', 'videos']) {
          const zhaoResponse = await fetch(zhaoBase + '/api/admin/' + zhaoEntity + '?size=1', { headers: { Authorization: 'Bearer ' + zhaoToken } });
          zhaoAssert.equal(zhaoResponse.status, 200); zhaoAssert.ok((await zhaoResponse.json()).data.zhaoTotal > 0);
        }
        zhaoPass(true, '还原后八个后台实体真实API均读取非空数据库记录');
      } finally { await fetch(zhaoBase + '/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoToken } }); }
      const zhaoImage = await fetch(zhaoBase + '/assests/images/' + zhaoManifest.zhaoFiles[0].zhaoFilename);
      zhaoPass(zhaoImage.status === 200 && (await zhaoImage.arrayBuffer()).byteLength === zhaoManifest.zhaoFiles[0].zhaoBytes, '还原的实际上传图片可经同一静态资源路径读取，不是只有虚构文件表行');
      const { zhaoRead, zhaoValidate } = require('./zhao-real-covers'); const zhaoCovers = zhaoRead(); zhaoValidate(zhaoCovers);
      for (const zhaoCover of zhaoCovers.zhaoRecords) {
        const zhaoEventReply = await fetch(zhaoBase + '/api/events/' + zhaoCover.zhaoId); zhaoAssert.equal(zhaoEventReply.status, 200);
        const zhaoEvent = (await zhaoEventReply.json()).data; zhaoAssert.equal(zhaoEvent.zhaoImage, zhaoCover.zhaoPatch.zhaoImage);
        const zhaoCoverReply = await fetch(zhaoBase + '/assests/images/' + zhaoEvent.zhaoImage); zhaoAssert.equal(zhaoCoverReply.status, 200);
        zhaoAssert.equal(zhaoCrypto.createHash('sha256').update(Buffer.from(await zhaoCoverReply.arrayBuffer())).digest('hex'), zhaoCover.zhaoSha256);
      }
      zhaoPass(true, '全新还原JAR的十二条来源配图经实际详情API与静态图片逐一核对SHA256');
    } finally {
      if (zhaoApp.exitCode === null) { const zhaoExited = new Promise(zhaoResolve => zhaoApp.once('exit', zhaoResolve)); zhaoApp.kill(); await zhaoExited; }
      zhaoFs.closeSync(zhaoLog); zhaoFs.unlinkSync(zhaoProperties);
    }
  }, { zhaoFreshFlyway: true });
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  zhaoPass(true, '原12表/全部现有素材/私有配置不变，仅本轮还原服务停止，模型0次');
  const zhaoManifestFile = zhaoPath.join(zhaoRoot, 'backend/java/database/zhao-submission-manifest.json');
  const zhaoManifest = JSON.parse(zhaoFs.readFileSync(zhaoManifestFile, 'utf8'));
  zhaoManifest.zhaoRestoreVerified = true;
  zhaoManifest.zhaoMediaRestoreVerifiedAt = new Date().toISOString();
  zhaoFs.writeFileSync(zhaoManifestFile, JSON.stringify(zhaoManifest, null, 2) + '\n');
  const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/completion/restore')); zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-results.json'), JSON.stringify({ zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate() }, zhaoChecks, zhaoPassed: true, zhaoOriginalDataAssetsConfigsUnchanged: true, zhaoCloudCalls: 0 }, null, 2) + '\n');
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
