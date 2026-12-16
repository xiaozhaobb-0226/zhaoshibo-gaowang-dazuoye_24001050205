// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const zhaoChild = require('node:child_process');
const zhaoAssert = require('node:assert/strict');
const { zhaoRoot, zhaoShanghaiDate } = require('./zhao-data-utils');
const { zhaoSnapshot } = require('./zhao-business-check');
const zhaoDirectory = zhaoPath.resolve(process.env.ZHAO_EVIDENCE_DIR || zhaoPath.join(zhaoRoot, 'docs/unification-evidence/final-audit'));
async function zhaoRun() {
  const zhaoBefore = zhaoSnapshot();
  const zhaoFiles = [...new Set(zhaoChild.execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: zhaoRoot, encoding: 'utf8' }).split('\0').filter(Boolean))];
  const zhaoSources = zhaoFiles.filter(zhaoFile => /\.(?:html|css|js|md|java|ps1|sql)$/u.test(zhaoFile) && !zhaoFile.startsWith('assests/fonts/'));
  const zhaoMissingHeaders = zhaoSources.filter(zhaoFile => {
    const zhaoHead = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8').slice(0, 450);
    return !zhaoHead.includes('赵士渤') || !zhaoHead.includes('24001050205') || !/2026-\d{2}-\d{2}/u.test(zhaoHead);
  });
  const zhaoChinesePaths = zhaoFiles.filter(zhaoFile => /[\u4e00-\u9fff]/u.test(zhaoFile));
  const zhaoDeclarations = [];
  for (const zhaoFile of zhaoFiles.filter(zhaoName => /^(?:js|scripts)\/.+\.js$/u.test(zhaoName))) {
    const zhaoText = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8');
    for (const zhaoMatch of zhaoText.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gu)) {
      if (!zhaoMatch[1].startsWith('zhao')) zhaoDeclarations.push({ zhaoFile, zhaoName: zhaoMatch[1] });
    }
  }
  const zhaoPrivate = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'backend/java/storage/acceptance/zhao-progress.json'), 'utf8'));
  const zhaoSecretLeaks = [];
  for (const zhaoFile of zhaoFiles.filter(zhaoName => /\.(?:html|css|js|md|java|ps1|sql|json|xml|properties|example)$/u.test(zhaoName))) {
    const zhaoText = zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, zhaoFile), 'utf8');
    if (zhaoPrivate.zhaoAccounts.some(zhaoUser => zhaoText.includes(zhaoUser.zhaoPassword))) zhaoSecretLeaks.push(zhaoFile);
  }
  zhaoAssert.deepEqual(zhaoMissingHeaders, []);
  zhaoAssert.deepEqual(zhaoChinesePaths, []);
  zhaoAssert.deepEqual(zhaoDeclarations, []);
  zhaoAssert.deepEqual(zhaoSecretLeaks, []);
  const zhaoCollection = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoRoot, 'docs/zhao-unified.postman_collection.json'), 'utf8'));
  const zhaoRequests = [];
  function zhaoWalk(zhaoItems) {
    for (const zhaoItem of zhaoItems || []) {
      if (zhaoItem.request) zhaoRequests.push(zhaoItem);
      zhaoWalk(zhaoItem.item);
    }
  }
  zhaoWalk(zhaoCollection.item);
  const zhaoRequestExamples = {
    zhaoOperations: zhaoRequests.length,
    zhaoSavedResponseExamples: zhaoRequests.filter(zhaoItem => zhaoItem.response?.length).length,
    zhaoEmptyJsonBodies: zhaoRequests.filter(zhaoItem => zhaoItem.request.body?.mode === 'raw' && zhaoItem.request.body.raw.trim() === '{}').length,
    zhaoScope: 'collection structure only; separate Markdown and HTTP evidence may contain examples, but this is not a complete runnable collection or a GUI execution claim'
  };
  const zhaoClone = process.env.ZHAO_PUBLIC_CLONE;
  let zhaoPublicClone = { zhaoVerified: false, zhaoScope: 'set ZHAO_PUBLIC_CLONE to a newly anonymously cloned repository; no network claim by default' };
  if (zhaoClone) {
    const zhaoHead = zhaoChild.execFileSync('git', ['-C', zhaoClone, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const zhaoExpected = zhaoChild.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8' }).trim();
    zhaoAssert.equal(zhaoHead, zhaoExpected);
    zhaoPublicClone = { zhaoVerified: true, zhaoCommit: zhaoHead, zhaoScope: 'fresh shallow clone with global/system Git configuration and credential helper disabled; no checkout or cold start claimed' };
  }
  const { chromium: zhaoChromium } = require(process.env.ZHAO_PLAYWRIGHT_MODULE || zhaoPath.join(process.env.TEMP, 'zhao-damai-browser-check/node_modules/playwright'));
  const zhaoBrowser = await zhaoChromium.launch({ executablePath: zhaoPath.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'), headless: true });
  zhaoFs.mkdirSync(zhaoDirectory, { recursive: true });
  try {
    const zhaoPage = await zhaoBrowser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await zhaoPage.goto('http://127.0.0.1:8081/index.html');
    await zhaoPage.locator('.zhao-banner-pause').waitFor();
    const zhaoHeight = await zhaoPage.evaluate(() => document.documentElement.scrollHeight);
    for (let zhaoOffset = 0; zhaoOffset < zhaoHeight; zhaoOffset += 600) {
      await zhaoPage.evaluate(zhaoPosition => window.scrollTo(0, zhaoPosition), zhaoOffset);
      await zhaoPage.waitForTimeout(150);
    }
    await zhaoPage.evaluate(() => window.scrollTo(0, 0));
    await zhaoPage.waitForTimeout(800);
    await zhaoPage.screenshot({ path: zhaoPath.join(zhaoDirectory, 'zhao-current-home.jpg'), type: 'jpeg', quality: 65, fullPage: true });
  } finally { await zhaoBrowser.close(); }
  zhaoAssert.deepEqual(zhaoSnapshot(), zhaoBefore);
  const zhaoResult = {
    zhaoMeta: { zhaoAuthor: '赵士渤', zhaoStudentId: '24001050205', zhaoDate: zhaoShanghaiDate(), zhaoExecutedAt: new Date().toISOString() },
    zhaoScannedFiles: zhaoFiles.length, zhaoHeaderFiles: zhaoSources.length, zhaoMissingHeaders, zhaoChinesePaths,
    zhaoDeclarationExceptions: zhaoDeclarations, zhaoDeclarationScope: 'JS declaration token scan only; not a semantic analysis of every parameter, property, Java override or third-party identifier',
    zhaoAcceptancePasswordsLeaked: zhaoSecretLeaks.length, zhaoPublicClone,
    zhaoRequestExamples,
    zhaoCommits: Number(zhaoChild.execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: zhaoRoot, encoding: 'utf8' }).trim()),
    zhaoBusinessWrites: 0, zhaoCloudCalls: 0, zhaoOriginalDataAssetsConfigsUnchanged: true,
    zhaoConclusion: 'technical checks are not a full course pass; outstanding documentary, submission, data-policy and teacher-assessed requirements remain'
  };
  zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'zhao-static-public-check.json'), JSON.stringify(zhaoResult, null, 2) + '\n');
  console.log(JSON.stringify(zhaoResult));
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
