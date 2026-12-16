// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { chromium: zhaoChromium } = require(process.env.TEMP + '/zhao-damai-browser-check/node_modules/playwright');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoImages = zhaoPath.join(zhaoRoot, 'backend/java/storage/report-work/images');
async function zhaoRun() {
  const zhaoBrowser = await zhaoChromium.connectOverCDP('http://127.0.0.1:9335');
  const zhaoPage = zhaoBrowser.contexts().flatMap(zhaoContext => zhaoContext.pages()).find(zhaoItem => zhaoItem.url().includes('workbench.html'));
  await zhaoPage.setViewportSize({ width: 1000, height: 820 });
  const zhaoAgentClose = zhaoPage.locator('a.codicon-icube-Close');
  if (await zhaoAgentClose.isVisible()) await zhaoAgentClose.click();
  const zhaoClose = zhaoPage.locator('[aria-label="关闭面板"]');
  if (await zhaoClose.isVisible()) await zhaoClose.click();
  const zhaoClear = zhaoPage.locator('[aria-label="清除通知 (Delete)"]');
  if (await zhaoClear.isVisible()) await zhaoClear.click();
  if (await zhaoPage.locator('.part.sidebar').isVisible()) await zhaoPage.keyboard.press('Control+b');
  const zhaoOpen = async zhaoFile => {
    await zhaoPage.keyboard.press('Escape');
    await zhaoPage.keyboard.press('Control+p');
    await zhaoPage.keyboard.insertText(zhaoFile);
    await zhaoPage.waitForTimeout(650);
    await zhaoPage.keyboard.press('Enter');
    await zhaoPage.waitForTimeout(850);
  };
  const zhaoJava = 'backend/java/src/main/java/zhao/damai/';
  const zhaoShots = process.env.ZHAO_REPORT_SUPPLEMENT ? [
    ['code-log', zhaoJava + 'config/zhaoConfiguration.java:44'],
    ['code-upload', zhaoJava + 'service/zhaoFiles.java:61'],
    ['code-fetch', 'js/zhao-common.js:128'],
    ['code-prompt', '24001050205-zhaoshibo-prompt.md:1'],
    ['upload-evidence', 'docs/unification-evidence/step-08/zhao-http-evidence.json:1380']
  ] : [
    ['code-pom', 'backend/java/pom.xml:7'],
    ['code-mapper', zhaoJava + 'mapper/zhaoEventMapper.java:1'],
    ['code-crud', zhaoJava + 'web/zhaoAdminController.java:68'],
    ['code-validation', zhaoJava + 'model/zhaoRequests.java:10'],
    ['code-result', zhaoJava + 'web/zhaoResult.java:1'],
    ['code-errors', zhaoJava + 'web/zhaoErrors.java:45'],
    ['code-jwt', zhaoJava + 'security/zhaoJwt.java:24'],
    ['code-cache', zhaoJava + 'service/zhaoCatalog.java:76'],
    ['code-upload', zhaoJava + 'service/zhaoFiles.java:67'],
    ['code-log', zhaoJava + 'config/zhaoConfiguration.java:44'],
    ['code-unit', 'backend/java/src/test/java/zhao/damai/zhaoAiProtocolTest.java:26'],
    ['code-fetch', 'js/zhao-common.js:128'],
    ['code-prompt', '24001050205-zhaoshibo-prompt.md:1'],
    ['directory', 'README.md:1']
  ];
  for (const [zhaoName, zhaoFile] of zhaoShots) {
    if (zhaoName === 'directory') await zhaoPage.keyboard.press('Control+b');
    await zhaoOpen(zhaoFile);
    await zhaoPage.screenshot({ path: zhaoPath.join(zhaoImages, zhaoName + '.png') });
    console.log('TRAE ' + zhaoName);
  }
  if (process.env.ZHAO_REPORT_SUPPLEMENT || process.env.ZHAO_REPORT_CODE_ONLY) { await zhaoBrowser.close(); return; }
  await zhaoPage.keyboard.press('Control+Shift+Backquote');
  await zhaoPage.waitForTimeout(1400);
  const zhaoPanel = zhaoPage.locator('.part.panel');
  const zhaoPanelBox = await zhaoPanel.boundingBox();
  await zhaoPage.mouse.move(zhaoPanelBox.x + zhaoPanelBox.width / 2, zhaoPanelBox.y);
  await zhaoPage.mouse.down();
  await zhaoPage.mouse.move(zhaoPanelBox.x + zhaoPanelBox.width / 2, 135, { steps: 12 });
  await zhaoPage.mouse.up();
  await zhaoPage.locator('.xterm-helper-textarea').last().focus();
  await zhaoPage.keyboard.insertText('powershell.exe -NoProfile -ExecutionPolicy Bypass');
  await zhaoPage.keyboard.press('Enter');
  await zhaoPage.waitForTimeout(1100);
  for (const zhaoMode of ['database', 'cache', 'logs', 'git']) {
    await zhaoPage.keyboard.insertText('cls; node scripts/zhao-report-console.js ' + zhaoMode);
    await zhaoPage.keyboard.press('Enter');
    await zhaoPage.waitForTimeout(2800);
    await zhaoPage.screenshot({ path: zhaoPath.join(zhaoImages, 'console-' + zhaoMode + '.png') });
    console.log('CONSOLE ' + zhaoMode);
  }
  await zhaoPage.keyboard.insertText('cls; mvn.cmd -f backend/java/storage/report-work/unit/pom.xml -B -ntp -Dtest=zhaoAiProtocolTest test');
  await zhaoPage.keyboard.press('Enter');
  await zhaoPage.waitForTimeout(11000);
  await zhaoPage.screenshot({ path: zhaoPath.join(zhaoImages, 'console-unit.png') });
  console.log('CONSOLE unit');
  await zhaoBrowser.close();
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
