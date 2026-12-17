// 姓名：赵士渤；学号：24001050205；时间：2026-12-17
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoSiteId = '288e2d22-b6dc-49d3-8c17-703d37c2fc36';
const zhaoExpectedHost = 'hilarious-tarsier-f9f4bd.netlify.app';
async function zhaoRun() {
  if (!process.argv.includes('--publish-confirmed')) throw new Error('生产发布需显式传入--publish-confirmed');
  const zhaoConfigPath = process.env.ZHAO_NETLIFY_CONFIG || zhaoPath.join(process.env.APPDATA || '', 'netlify/Config/config.json');
  const zhaoConfig = JSON.parse(zhaoFs.readFileSync(zhaoConfigPath, 'utf8'));
  const zhaoUser = zhaoConfig.users?.[zhaoConfig.userId];
  const zhaoToken = process.env.NETLIFY_AUTH_TOKEN || zhaoUser?.auth?.token || zhaoUser?.auth?.access_token;
  if (!zhaoToken) throw new Error('缺少本机Netlify授权，请在本机登录，不在聊天发送令牌');
  const zhaoApi = async (zhaoRoute, zhaoMethod = 'GET', zhaoBody, zhaoBinary = false) => {
    const zhaoReply = await fetch('https://api.netlify.com/api/v1' + zhaoRoute, { method: zhaoMethod, headers: { Authorization: 'Bearer ' + zhaoToken, ...(zhaoBody ? { 'Content-Type': zhaoBinary ? 'application/octet-stream' : 'application/json' } : {}) }, ...(zhaoBody ? { body: zhaoBinary ? zhaoBody : JSON.stringify(zhaoBody) } : {}), signal: AbortSignal.timeout(120000) });
    if (!zhaoReply.ok) throw new Error('Netlify API HTTP ' + zhaoReply.status + '，不输出认证信息');
    const zhaoText = await zhaoReply.text();
    try { return zhaoText ? JSON.parse(zhaoText) : {}; } catch { return {}; }
  };
  const zhaoSite = await zhaoApi('/sites/' + zhaoSiteId);
  if (new URL(zhaoSite.ssl_url).hostname !== zhaoExpectedHost) throw new Error('站点不匹配，停止发布');
  if (zhaoSite.processing_settings?.html?.pretty_urls !== false) {
    await zhaoApi('/sites/' + zhaoSiteId, 'PATCH', { processing_settings: { ...zhaoSite.processing_settings, html: { ...zhaoSite.processing_settings?.html, pretty_urls: false } } });
  }
  zhaoChild.execFileSync(process.execPath, ['scripts/zhao-netlify-build.js'], { cwd: zhaoRoot, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  const zhaoOutput = zhaoPath.join(zhaoRoot, 'backend/java/storage/netlify-public');
  const zhaoFiles = {}, zhaoSources = {};
  function zhaoCollect(zhaoDirectory, zhaoRelative = '') {
    for (const zhaoItem of zhaoFs.readdirSync(zhaoDirectory, { withFileTypes: true })) {
      const zhaoName = zhaoRelative + '/' + zhaoItem.name;
      const zhaoFile = zhaoPath.join(zhaoDirectory, zhaoItem.name);
      if (zhaoItem.isDirectory()) zhaoCollect(zhaoFile, zhaoName);
      else {
        const zhaoDigest = zhaoCrypto.createHash('sha1').update(zhaoFs.readFileSync(zhaoFile)).digest('hex');
        zhaoFiles[zhaoName] = zhaoDigest;
        zhaoSources[zhaoDigest] = { zhaoName, zhaoFile };
      }
    }
  }
  zhaoCollect(zhaoOutput);
  const zhaoRevision = zhaoChild.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8', windowsHide: true }).trim();
  const zhaoDeploy = await zhaoApi('/sites/' + zhaoSiteId + '/deploys', 'POST', { files: zhaoFiles, draft: false, title: 'Unified Java project frontend ' + zhaoRevision.slice(0, 7) + ' (backend not deployed)' });
  console.log('Created deploy ' + zhaoDeploy.id + '; required files=' + (zhaoDeploy.required || []).length);
  for (const zhaoDigest of zhaoDeploy.required || []) {
    const zhaoSource = zhaoSources[zhaoDigest];
    if (!zhaoSource) throw new Error('服务端请求未知文件摘要');
    await zhaoApi('/deploys/' + zhaoDeploy.id + '/files' + zhaoSource.zhaoName.split('/').map(encodeURIComponent).join('/'), 'PUT', zhaoFs.readFileSync(zhaoSource.zhaoFile), true);
  }
  let zhaoCurrent;
  for (let zhaoAttempt = 0; zhaoAttempt < 90; zhaoAttempt += 1) {
    zhaoCurrent = await zhaoApi('/deploys/' + zhaoDeploy.id);
    if (zhaoCurrent.state === 'ready') break;
    if (['error', 'failed'].includes(zhaoCurrent.state)) throw new Error('Netlify部署处理失败，请在本机站点控制台查看详细原因');
    await new Promise(zhaoResolve => setTimeout(zhaoResolve, 2000));
  }
  if (zhaoCurrent.state !== 'ready') throw new Error('部署尚未就绪，不能声称成功');
  const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-17' }, zhaoSiteId, zhaoDeployId: zhaoDeploy.id, zhaoPreviousDeployId: zhaoSite.published_deploy?.id, zhaoState: zhaoCurrent.state, zhaoUrl: 'https://' + zhaoExpectedHost, zhaoRevision, zhaoFileCount: Object.keys(zhaoFiles).length, zhaoBackendAvailable: false, zhaoPrettyUrls: false, zhaoGitAutoDeployChanged: false };
  const zhaoEvidence = zhaoPath.join(zhaoRoot, 'backend/java/storage/publish-20261217');
  zhaoFs.mkdirSync(zhaoEvidence, { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoEvidence, 'zhao-netlify.json'), JSON.stringify(zhaoResult, null, 2));
  console.log(JSON.stringify(zhaoResult, null, 2));
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message?.startsWith('Netlify') || zhaoError.message?.startsWith('部署') ? zhaoError.message : '发布未完成，请核对本机授权及网络，不输出私有配置'); process.exitCode = 1; });
