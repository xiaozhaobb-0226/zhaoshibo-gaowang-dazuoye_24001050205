// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoFs = require('node:fs');
const zhaoPath = require('node:path');

const zhaoDirectory = zhaoPath.resolve(__dirname, '../docs/stage-06-evidence');
const zhaoRead = (zhaoName) => JSON.parse(zhaoFs.readFileSync(zhaoPath.join(zhaoDirectory, zhaoName), 'utf8'));
const zhaoCompatibility = zhaoRead('zhao-compatibility.json');
const zhaoRegression = zhaoRead('zhao-regression.json');
const zhaoRelease = zhaoRead('zhao-release.json');
const zhaoBefore = zhaoRead('zhao-before-fixes.json');
const zhaoEsc = (zhaoValue) => String(zhaoValue).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const zhaoRows = zhaoRegression.zhaoBrowserSuites.map((zhaoSuite) => '<tr><td>' + zhaoEsc(zhaoSuite.zhaoBrowser) + '</td><td>' + zhaoEsc(zhaoSuite.zhaoSuite) + '</td><td>' + zhaoSuite.zhaoCheckCount + ' 通过</td></tr>').join('');
const zhaoBrowserNames = zhaoCompatibility.zhaoBrowsers.map((zhaoBrowser) => zhaoEsc(zhaoBrowser.zhaoName + ' ' + zhaoBrowser.zhaoVersion)).join(' / ');
const zhaoHtml = '<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->\n<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>阶段六：测试与公开Git发布</title><link rel="stylesheet" href="../../css/zhaoshibo.css"></head><body class="zhao-evidence-page"><div class="zhao-app"><header class="zhao-sub-header"><h1>阶段六：测试与发布</h1></header><main class="zhao-sub-main">' +
  '<section class="zhao-surface"><h2>真实验收摘要</h2><p>赵士渤 · 24001050205 · 2026-12-15</p><p>' + zhaoBrowserNames + '，均使用本机实际浏览器可执行文件，非更换User-Agent。两者同属Chromium内核，不代表已测试Safari/Firefox。</p><p>17页 × 4宽度 × 2浏览器 = 136组视口；兼容性与静态/SQL自查 ' + zhaoCompatibility.zhaoChecks.length + ' 项。前后台/AI契约回归 ' + zhaoRegression.zhaoBrowserCheckTotal + ' 项；Newman ' + zhaoRegression.zhaoApiReport.zhaoRequestCount + ' 请求 / ' + zhaoRegression.zhaoApiReport.zhaoAssertionCount + ' 断言；匿名Git发布验证 ' + zhaoRelease.zhaoChecks.length + ' 项。</p><p>真实LLM调用0次，依用户选择待本机密钥配置；本人视频/正式报告/答辩待阶段七。不伪造100分或上线网站。</p></section>' +
  '<section class="zhao-surface"><h2>公开Git发布</h2><p>' + zhaoEsc(zhaoRelease.zhaoRepository) + '</p><p>真实匿名完整clone成功，禁用Git凭据/全局系统配置/交互提示。</p><p>本次核验提交：' + zhaoEsc(zhaoRelease.zhaoVerifiedCommit) + '</p><p>已发布提交数：' + zhaoRelease.zhaoCommitCount + '；最新文档提交可能晚于核验快照，历史证据不会伪称覆盖未来提交。</p><p>发布方式为Git仓库，不是公网运行的数据库网站。取得源码后按README启动Node.js+SQLite。</p></section>' +
  '<section class="zhao-surface"><h2>完整流程回归</h2><table class="zhao-evidence-table"><thead><tr><th>浏览器</th><th>流程</th><th>结果</th></tr></thead><tbody>' + zhaoRows + '</tbody></table><p>AI测试上游明确test，不当真实模型调用；运行于隔离库，无需污染个人运行数据。</p></section>' +
  '<section class="zhao-surface"><h2>两项实际问题已修复</h2>' + zhaoBefore.zhaoIssues.map((zhaoIssue) => '<h3>' + zhaoEsc(zhaoIssue.zhaoId) + '</h3><p>' + zhaoEsc(zhaoIssue.zhaoInput) + '</p>').join('') + '<p>小数page原触发400/0条卡片，已归一为合法整数；损坏tab会话原遮蔽有效记住登录，已逐存储验证并继续回退。服务器仍独立验证真实会话。</p><a href="../stage-06-fixes.md">修复记录Markdown</a><p>修复前真实截图：</p><img src="zhao-before-pagination.png" alt="修复前小数页码导致400提示"></section>' +
  '<section class="zhao-surface"><h2>原始检查记录</h2><nav class="zhao-page-map"><a href="zhao-compatibility.json">兼容性及静态/SQL自查</a><a href="zhao-regression.json">六套回归及Newman</a><a href="zhao-release.json">匿名克隆/发布验证</a><a href="zhao-before-fixes.json">实际修复前复现</a></nav><p>文件均含作者、学号、日期/执行时间；不含有效密码、token或密钥。证据HTML用于本地阅读，不计入站点前台页数。</p></section>' +
  zhaoCompatibility.zhaoScreenshots.map((zhaoFile) => '<section class="zhao-surface"><h2>' + zhaoEsc(zhaoFile) + '</h2><a href="' + zhaoEsc(zhaoFile) + '"><img loading="lazy" src="' + zhaoEsc(zhaoFile) + '" alt="' + zhaoEsc(zhaoFile) + '"></a></section>').join('') +
  '</main><footer class="zhao-footer">大麦网课程项目 · 赵士渤 · 24001050205 · 2026-12-15</footer></div></body></html>\n';
zhaoFs.writeFileSync(zhaoPath.join(zhaoDirectory, 'index.html'), zhaoHtml);
console.log('Stage 6 report generated from actual compatibility, regression, anonymous release and pre-fix evidence.');
