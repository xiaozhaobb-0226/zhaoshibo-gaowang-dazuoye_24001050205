// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');
const { chromium: zhaoChromium } = require(process.env.TEMP + '/zhao-damai-browser-check/node_modules/playwright');
const zhaoRoot = zhaoPath.resolve(__dirname, '..');
const zhaoWork = zhaoPath.join(zhaoRoot, 'backend/java/storage/report-work');
async function zhaoRun() {
  const zhaoProfile = zhaoPath.join(zhaoWork, 'chrome-network');
  zhaoFs.mkdirSync(zhaoPath.join(zhaoProfile, 'Default'), { recursive: true });
  zhaoFs.writeFileSync(zhaoPath.join(zhaoProfile, 'Default/Preferences'), JSON.stringify({ devtools: { preferences: { currentDockState: '"undocked"', 'panel-selectedTab': '"network"', 'network-log.preserve-log': 'true' } } }));
  const zhaoContext = await zhaoChromium.launchPersistentContext(zhaoProfile, { executablePath: process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', headless: false, viewport: { width: 1280, height: 850 }, args: ['--auto-open-devtools-for-tabs', '--remote-debugging-port=9336'], ignoreDefaultArgs: ['--disable-extensions'] });
  const zhaoPage = zhaoContext.pages()[0];
  await zhaoPage.goto('http://127.0.0.1:8081/detail.html?id=zhao-public-fayzz-live', { waitUntil: 'networkidle' });
  await zhaoPage.waitForTimeout(1400);
  const zhaoDebug = await zhaoChromium.connectOverCDP('http://127.0.0.1:9336');
  const zhaoTools = zhaoDebug.contexts().flatMap(zhaoItem => zhaoItem.pages()).find(zhaoItem => zhaoItem.url().includes('devtools_app.html'));
  await zhaoTools.setViewportSize({ width: 1440, height: 900 });
  await zhaoTools.getByRole('tab', { name: 'Network', exact: true }).click();
  await zhaoPage.reload({ waitUntil: 'networkidle' });
  await zhaoTools.getByRole('cell', { name: 'Fetch zhao-public-fayzz-live', exact: true }).click({ position: { x: 90, y: 10 } });
  await zhaoTools.getByRole('tab', { name: 'Headers', exact: true }).click();
  await zhaoTools.screenshot({ path: zhaoPath.join(zhaoWork, 'images/network-headers.png') });
  await zhaoTools.getByRole('tab', { name: 'Response', exact: true }).click();
  await zhaoTools.waitForTimeout(1200);
  await zhaoTools.screenshot({ path: zhaoPath.join(zhaoWork, 'images/network-response.png') });
  console.log('Actual Chrome DevTools Headers / Response captured; public read only.');
  await zhaoDebug.close();
  await zhaoContext.close();
}
zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
