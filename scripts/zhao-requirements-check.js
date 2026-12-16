// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoCrypto = require('node:crypto');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoPrivateProperty } = require('./zhao-damai-utils');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/step-02'));
const zhaoBase = new URL(process.env.ZHAO_JAVA_URL || 'http://127.0.0.1:8081');
const zhaoGuideDirectory = process.env.ZHAO_GUIDE_DIR || zhaoPath.join(process.env.USERPROFILE, 'Desktop');
const zhaoDesign = zhaoPath.join(zhaoGuideDirectory, '高级网页设计I 三级项目实验指导书.docx');
const zhaoWeb = zhaoPath.join(zhaoGuideDirectory, '《Web架构技术》大作业要求.doc');
const zhaoHash = (zhaoBytes) => zhaoCrypto.createHash('sha256').update(zhaoBytes).digest('hex');
async function zhaoRead(zhaoRoute, zhaoExpected = 200) {
  const zhaoResponse = await fetch(zhaoBase.origin + zhaoRoute, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  zhaoAssert.equal(zhaoResponse.status, zhaoExpected, '只读核验状态不符：' + zhaoRoute); return zhaoResponse.json();
}
function zhaoSourceDocuments() {
  const zhaoPowerShell = "$OutputEncoding=[Console]::OutputEncoding=[Text.UTF8Encoding]::new(); Add-Type -AssemblyName System.IO.Compression; $zhaoStream=[IO.File]::Open($env:ZHAO_DESIGN_GUIDE,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::ReadWrite); try { $zhaoZip=[IO.Compression.ZipArchive]::new($zhaoStream,[IO.Compression.ZipArchiveMode]::Read); $zhaoReader=[IO.StreamReader]::new($zhaoZip.GetEntry('word/document.xml').Open()); [xml]$zhaoXml=$zhaoReader.ReadToEnd(); $zhaoNs=[Xml.XmlNamespaceManager]::new($zhaoXml.NameTable); $zhaoNs.AddNamespace('w','http://schemas.openxmlformats.org/wordprocessingml/2006/main'); $zhaoIndex=0; $zhaoParagraphs=@($zhaoXml.SelectNodes('//w:p',$zhaoNs) | ForEach-Object { $zhaoIndex++; $zhaoText=($_.SelectNodes('.//w:t',$zhaoNs) | ForEach-Object {$_.InnerText}) -join ''; if($zhaoText) { [ordered]@{zhaoParagraph=$zhaoIndex;zhaoText=$zhaoText} } }); $zhaoScores=@(); foreach($zhaoTable in $zhaoXml.SelectNodes('//w:tbl',$zhaoNs)) { foreach($zhaoRow in $zhaoTable.SelectNodes('./w:tr',$zhaoNs)) { $zhaoCells=@($zhaoRow.SelectNodes('./w:tc',$zhaoNs) | ForEach-Object { ($_.SelectNodes('.//w:t',$zhaoNs) | ForEach-Object {$_.InnerText}) -join '' }); if($zhaoCells.Count -eq 4 -and $zhaoCells[0] -match '^([1-9]|1[0-9]|20)$' -and $zhaoCells[3] -eq '5') { $zhaoScores+=[ordered]@{zhaoNumber=[int]$zhaoCells[0];zhaoName=$zhaoCells[1];zhaoPoints=5} } } }; [ordered]@{zhaoParagraphs=$zhaoParagraphs;zhaoScoring=$zhaoScores} | ConvertTo-Json -Depth 8 -Compress } finally { if($zhaoReader){$zhaoReader.Dispose()};if($zhaoZip){$zhaoZip.Dispose()};$zhaoStream.Dispose() }";
  const zhaoResult = zhaoChild.spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', zhaoPowerShell], { env: { ...process.env, ZHAO_DESIGN_GUIDE: zhaoDesign }, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024 });
  zhaoAssert.equal(zhaoResult.status, 0, '原始网页设计指导书读取失败；不以旧总结代替原文');
  const zhaoExtract = JSON.parse(zhaoResult.stdout.trim()); zhaoAssert.equal(zhaoExtract.zhaoScoring.length, 20);
  const zhaoWebText = (zhaoFs.readFileSync(zhaoWeb).toString('utf16le').match(/[\u0020-\u007e\u3000-\u303f\u4e00-\u9fff\uff00-\uffef\r\n\t]{8,}/gu) || []).filter((zhaoPart) => /任务描述|成果提交/u.test(zhaoPart)).join('\n');
  for (const zhaoTerm of ['Spring Boot', 'MyBatis-Plus', 'Redis', '至少满足5张', '至少包含16个接口']) zhaoAssert.ok(zhaoWebText.includes(zhaoTerm), 'Web原文提取不完整：' + zhaoTerm);
  const zhaoSelected = [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 43, 45, 165, 170, 171, 173, 174, 229, 230, 231, 274, 277, 278, 280, 281, 282, 285, 286, 287, 350, 358, 362, 390, 448, 456, 469];
  return { zhaoDesignGuide: { zhaoFilename: zhaoPath.basename(zhaoDesign), zhaoSha256: zhaoHash(zhaoFs.readFileSync(zhaoDesign)), zhaoExtraction: 'read-only DOCX word/document.xml; P编号包含原文空段落', zhaoParagraphs: zhaoExtract.zhaoParagraphs.filter((zhaoParagraph) => zhaoSelected.includes(zhaoParagraph.zhaoParagraph)), zhaoScoring: zhaoExtract.zhaoScoring }, zhaoWebGuide: { zhaoFilename: zhaoPath.basename(zhaoWeb), zhaoSha256: zhaoHash(zhaoFs.readFileSync(zhaoWeb)), zhaoExtraction: 'read-only binary DOC contiguous UTF-16LE text; not Word page-layout extraction', zhaoRequirements: zhaoWebText.trim() } };
}
function zhaoDatabase() {
  const zhaoPrivate = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '.env.java.properties'), 'utf8');
  const zhaoUrl = new URL((process.env.ZHAO_MYSQL_URL || (zhaoPrivate.includes('spring.datasource.url=') ? zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.url') : 'jdbc:mysql://127.0.0.1:3306/zhao_damai_web')).replace(/^jdbc:/u, ''));
  zhaoAssert.ok(['127.0.0.1', 'localhost'].includes(zhaoUrl.hostname) && zhaoUrl.pathname === '/zhao_damai_web');
  const zhaoQueries = ["SELECT table_name FROM information_schema.tables WHERE table_schema='zhao_damai_web' AND table_type='BASE TABLE' ORDER BY table_name", "SELECT 'events',COUNT(*) FROM zhao_events UNION ALL SELECT 'movies',COUNT(*) FROM zhao_events WHERE zhao_kind='movie' UNION ALL SELECT 'unknown-price-archives',COUNT(*) FROM zhao_events WHERE zhao_price_known=0 UNION ALL SELECT 'venues',COUNT(*) FROM zhao_venues UNION ALL SELECT 'banners',COUNT(*) FROM zhao_banners UNION ALL SELECT 'videos',COUNT(*) FROM zhao_videos UNION ALL SELECT 'users',COUNT(*) FROM zhao_users UNION ALL SELECT 'orders',COUNT(*) FROM zhao_orders UNION ALL SELECT 'reviews',COUNT(*) FROM zhao_reviews", 'SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank'];
  const zhaoOutputs = zhaoQueries.map((zhaoSql) => {
    const zhaoResult = zhaoChild.spawnSync('C:/Program Files/MySQL/MySQL Server 9.2/bin/mysql.exe', ['--no-defaults', '--host=' + zhaoUrl.hostname, '--port=' + (zhaoUrl.port || '3306'), '--user=' + zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.username'), '--database=zhao_damai_web', '--batch', '--skip-column-names', '--default-character-set=utf8mb4', '--execute=' + zhaoSql], { env: { ...process.env, MYSQL_PWD: process.env.ZHAO_MYSQL_PASSWORD || zhaoPrivateProperty(zhaoPrivate, 'spring.datasource.password') }, encoding: 'utf8', windowsHide: true, timeout: 30000 });
    zhaoAssert.equal(zhaoResult.status, 0, '只读数据库结构核验失败，不输出含连接信息的原始错误'); return zhaoResult.stdout.trim().split(/\r?\n/u).filter(Boolean).map((zhaoLine) => zhaoLine.split('\t'));
  });
  return { zhaoReadOnly: true, zhaoTables: zhaoOutputs[0].map((zhaoRow) => zhaoRow[0]), zhaoCounts: Object.fromEntries(zhaoOutputs[1].map(([zhaoName, zhaoCount]) => [zhaoName, Number(zhaoCount)])), zhaoMigrations: zhaoOutputs[2].map(([zhaoVersion, zhaoDescription, zhaoSuccess]) => ({ zhaoVersion, zhaoDescription, zhaoSuccess: zhaoSuccess === '1' })) };
}
async function zhaoCollect() {
  zhaoAssert.ok(zhaoBase.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(zhaoBase.hostname));
  const zhaoSource = zhaoSourceDocuments(), zhaoDb = zhaoDatabase();
  const zhaoOpenApi = await zhaoRead('/v3/api-docs'), zhaoSystem = (await zhaoRead('/api/system')).data;
  const zhaoOperations = Object.entries(zhaoOpenApi.paths).filter(([zhaoRoute]) => zhaoRoute.startsWith('/api/')).flatMap(([zhaoRoute, zhaoMethods]) => Object.entries(zhaoMethods).filter(([zhaoMethod]) => ['get', 'post', 'put', 'delete', 'patch'].includes(zhaoMethod)).map(([zhaoMethod, zhaoDefinition]) => ({ zhaoMethod: zhaoMethod.toUpperCase(), zhaoPath: zhaoRoute, zhaoSummary: zhaoDefinition.summary || '', zhaoProtected: Boolean(zhaoDefinition.security) })));
  const zhaoPages = zhaoFs.readdirSync(zhaoRoot).filter((zhaoName) => zhaoName.endsWith('.html')).sort();
  const zhaoAdmin = zhaoFs.readdirSync(zhaoPath.join(zhaoRoot, 'admin')).filter((zhaoName) => zhaoName.endsWith('.html')).sort();
  const zhaoPageStructures = [...zhaoPages, ...zhaoAdmin.map((zhaoName) => 'admin/' + zhaoName)].map((zhaoName) => { const zhaoHtml = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoName), 'utf8'); return { zhaoFile: zhaoName, zhaoViewport: /name="viewport"/u.test(zhaoHtml), zhaoHeader: /<header\b/u.test(zhaoHtml), zhaoMain: /<main\b/u.test(zhaoHtml), zhaoFooter: /<footer\b/u.test(zhaoHtml), zhaoSharedCss: /href="(?:\.\.\/)?css\/zhaoshibo\.css"/u.test(zhaoHtml) }; });
  zhaoAssert.ok(zhaoPageStructures.every((zhaoPage) => zhaoPage.zhaoViewport && zhaoPage.zhaoHeader && zhaoPage.zhaoMain && zhaoPage.zhaoFooter && zhaoPage.zhaoSharedCss));
  const zhaoAdminReject = await zhaoRead('/api/admin/options', 401), zhaoInvalid = await zhaoRead('/api/events?page=0', 400), zhaoUnknown = await zhaoRead('/api/events/zhao-audit-not-existing', 404);
  zhaoAssert.equal(zhaoAdminReject.code, 401); zhaoAssert.equal(zhaoInvalid.code, 400); zhaoAssert.equal(zhaoUnknown.code, 404);
  const zhaoHome = (await zhaoRead('/api/home')).data, zhaoVideos = (await zhaoRead('/api/videos?size=20')).data;
  const zhaoAi = (await zhaoRead('/api/ai/status')).data;
  const zhaoEvidenceFiles = ['docs/unification-evidence/step-01/zhao-results.json', 'docs/unification-evidence/step-01/carousel/zhao-results.json', 'docs/unification-evidence/step-01/visual/zhao-visual-results.json', 'docs/unification-evidence/step-01/account/zhao-browser-results.json', 'docs/media-library-evidence/api/zhao-api-results.json'];
  const zhaoEvidence = zhaoEvidenceFiles.map((zhaoFile) => { const zhaoBytes = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile)); const zhaoValue = JSON.parse(zhaoBytes); return { zhaoFile, zhaoSha256: zhaoHash(zhaoBytes), zhaoChecks: Array.isArray(zhaoValue.zhaoChecks) ? zhaoValue.zhaoChecks.length : zhaoValue.zhaoChecks, zhaoPassed: zhaoValue.zhaoPassed, zhaoScope: 'existing evidence read only; not re-executed during step 02' }; });
  const zhaoPromptCount = (zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, '24001050205-zhaoshibo-prompt.md'), 'utf8').match(/^##\s+\d+\s/gmu) || []).length;
  const zhaoJunit = ['zhaoUnitTest', 'zhaoIntegrationTest'].map((zhaoName) => {
    const zhaoFile = 'backend/java/target/surefire-reports/TEST-zhao.damai.' + zhaoName + '.xml';
    if (!zhaoFs.existsSync(zhaoPath.join(zhaoRoot, zhaoFile))) return { zhaoName, zhaoAvailable: false };
    const zhaoXml = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8'), zhaoHead = zhaoXml.match(/<testsuite\s[^>]+>/u)?.[0] || '';
    return { zhaoName, zhaoAvailable: true, zhaoTests: Number(zhaoHead.match(/\stests="(\d+)"/u)?.[1]), zhaoFailures: Number(zhaoHead.match(/\sfailures="(\d+)"/u)?.[1]), zhaoErrors: Number(zhaoHead.match(/\serrors="(\d+)"/u)?.[1]), zhaoSkipped: Number(zhaoHead.match(/\sskipped="(\d+)"/u)?.[1]), zhaoScope: 'existing local Surefire result; not re-executed during step 02; raw XML not exported' };
  });
  const zhaoDocChecks = [];
  if (process.argv.includes('--verify')) {
    const zhaoAudit = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/dual-course-audit.md'), 'utf8');
    for (const [zhaoPrefix, zhaoCount] of [['D', 20], ['W', 16], ['G', 11]]) for (let zhaoIndex = 1; zhaoIndex <= zhaoCount; zhaoIndex += 1) {
      const zhaoId = zhaoPrefix + String(zhaoIndex).padStart(2, '0'); zhaoAssert.equal((zhaoAudit.match(new RegExp('^\\| ' + zhaoId + ' \\|', 'gmu')) || []).length, 1, '验收项缺失或重复：' + zhaoId);
    }
    zhaoDocChecks.push('20个高级网页设计评分项、16个Web核验项、11个整改项均唯一');
    for (const zhaoMatch of zhaoAudit.matchAll(/`((?:docs|scripts|backend|js|css|assests)\/[^`]+)`/gu)) {
      const zhaoFile = zhaoMatch[1].replace(/:\d+(?::\d+)?$/u, ''); zhaoAssert.ok(zhaoFs.existsSync(zhaoPath.join(zhaoRoot, zhaoFile)), '验收文档失效路径：' + zhaoFile);
    }
    for (const zhaoScore of zhaoSource.zhaoDesignGuide.zhaoScoring) zhaoAssert.ok(zhaoAudit.includes('| D' + String(zhaoScore.zhaoNumber).padStart(2, '0') + ' | ' + zhaoScore.zhaoName + ' |'), '评分项名称不符原文');
    zhaoDocChecks.push('评分项名称逐项对应原始评分表，正文项目内文件路径全部存在');
  }
  const zhaoResult = { zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: '2026-12-15', zhaoExecutedAt: new Date().toISOString(), zhaoGitBase: zhaoChild.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim() }, zhaoSources: zhaoSource, zhaoDatabase: zhaoDb, zhaoRuntime: { zhaoPlatform: zhaoSystem.zhaoPlatform, zhaoExamplesEnabled: zhaoSystem.zhaoExamplesEnabled, zhaoFrontendPages: zhaoPages, zhaoAdminPages: zhaoAdmin, zhaoPageStructures, zhaoBusinessPaths: new Set(zhaoOperations.map((zhaoOperation) => zhaoOperation.zhaoPath)).size, zhaoBusinessOperations: zhaoOperations.length, zhaoOperations, zhaoHomeEvents: zhaoHome.zhaoEvents.length, zhaoHomeMovies: zhaoHome.zhaoMovies.length, zhaoVideos: zhaoVideos.zhaoTotal, zhaoUnauthorizedStatus: 401, zhaoInvalidPageStatus: 400, zhaoMissingDetailStatus: 404, zhaoAiConfigured: zhaoAi.zhaoConfigured, zhaoAiMode: zhaoAi.zhaoMode, zhaoAiModel: zhaoAi.zhaoModel }, zhaoExistingEvidence: zhaoEvidence, zhaoExistingJunit: zhaoJunit, zhaoPromptEntriesAtCheck: zhaoPromptCount, zhaoDocumentationChecks: zhaoDocChecks, zhaoNoBusinessWrites: true, zhaoCloudCalls: 0, zhaoPassed: true };
  zhaoResult.zhaoMeta.zhaoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (!process.argv.includes('--verify') || process.env.ZHAO_EVIDENCE_DIR) {
    const zhaoOutput = zhaoPath.join(zhaoDirectory, 'zhao-inventory.json');
    zhaoAssert.ok(process.env.ZHAO_EVIDENCE_DIR || !zhaoFs.existsSync(zhaoOutput), '已有历史清单，设置ZHAO_EVIDENCE_DIR为新目录后保存；--verify默认只校验不写证据');
    zhaoFs.mkdirSync(zhaoDirectory, { recursive: true }); zhaoFs.writeFileSync(zhaoOutput, JSON.stringify(zhaoResult, null, 2) + '\n');
  }
  console.log(JSON.stringify({ zhaoReadOnly: true, zhaoFrontend: zhaoPages.length, zhaoAdmin: zhaoAdmin.length, zhaoBusinessTables: zhaoDb.zhaoTables.filter((zhaoName) => zhaoName.startsWith('zhao_')).length, zhaoPaths: zhaoResult.zhaoRuntime.zhaoBusinessPaths, zhaoOperations: zhaoOperations.length, zhaoCounts: zhaoDb.zhaoCounts, zhaoDesignScoreItems: zhaoSource.zhaoDesignGuide.zhaoScoring.length, zhaoPromptEntries: zhaoPromptCount, zhaoCloudCalls: 0 }));
}
if (require.main === module) zhaoCollect().catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; });
