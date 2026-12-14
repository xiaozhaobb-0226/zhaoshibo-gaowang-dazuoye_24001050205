// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');

function zhaoBuildExamples() {
  const zhaoReport = JSON.parse(zhaoFs.readFileSync(zhaoPath.join(__dirname, '..', 'docs', 'stage-02-evidence', 'zhao-api-results.json'), 'utf8'));
  const zhaoLines = ['<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->', '# 阶段二实际接口请求与响应示例', '', `来源：Newman真实执行结果，运行时间UTC ${zhaoReport.zhaoMeta.zhaoExecutedAt}。共72次请求，密码/Authorization/token已脱敏。随机ID和临时端口保留本次实际值，不是手写模拟数据。`, ''];
  for (const zhaoCase of zhaoReport.zhaoCases) {
    zhaoLines.push(`## ${zhaoCase.zhaoName}`, '', '```text', `${zhaoCase.zhaoMethod} ${zhaoCase.zhaoUrl}`, '```', '', '请求头：', '```json', JSON.stringify(zhaoCase.zhaoRequestHeaders, null, 2), '```', '', '请求体：', '```json', JSON.stringify(zhaoCase.zhaoRequestBody, null, 2), '```', '', `实际响应：HTTP ${zhaoCase.zhaoStatus}`, '```json', JSON.stringify(zhaoCase.zhaoResponseBody, null, 2), '```', '', '断言：' + zhaoCase.zhaoAssertions.map((zhaoCheck) => `${zhaoCheck.zhaoPassed ? 'PASS' : 'FAIL'} ${zhaoCheck.zhaoName}`).join('；'), '');
  }
  return zhaoLines.join('\n');
}

if (require.main === module) {
  const zhaoContent = zhaoBuildExamples();
  if (process.argv.includes('--patch')) {
    const zhaoOld = zhaoFs.readFileSync(zhaoPath.join(__dirname, '..', 'docs', 'stage-02-examples.md'), 'utf8');
    const zhaoPatch = '*** Begin Patch\n*** Update File: docs/stage-02-examples.md\n@@\n' + zhaoOld.trimEnd().split(/\r?\n/).map((zhaoLine) => '-' + zhaoLine).join('\n') + '\n' + zhaoContent.trimEnd().split('\n').map((zhaoLine) => '+' + zhaoLine).join('\n') + '\n*** End Patch\n';
    if (process.env.ZHAO_PATCH_OFFSET !== undefined) process.stdout.write(zhaoPatch.slice(Number(process.env.ZHAO_PATCH_OFFSET), Number(process.env.ZHAO_PATCH_OFFSET) + 18000));
    else process.stdout.write(zhaoPatch);
  } else process.stdout.write(zhaoContent);
}

module.exports = { zhaoBuildExamples };
