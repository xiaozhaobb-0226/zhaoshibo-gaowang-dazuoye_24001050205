<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 阶段六：测试与发布

## 1. 项目与验收范围

赵士渤，24001050205，高级网页设计I，大麦网移动端。本阶段在同一项目上开展功能自查、真实双浏览器兼容性、缺陷修复和公开Git发布验证；没有另起项目或覆盖之前的阶段证据。

已读取桌面《高级网页设计I 三级项目实验指导书.docx》第八章表5的20项评分标准，逐项自查见`stage-06-checklist.md`。不以阶段六测试代替教师评分，不伪造本人演示视频、答辩或真实AI调用。

## 2. 三项要求对照

| 阶段六要求 | 本次产出 |
| --- | --- |
| 功能自查，重点URL详情、后台拦截、真实图表、无CDN、无无关文件/node_modules | 第八章20项自查表；兼容性脚本检查17页；静态资源/作者头/viewport/语义结构、SQL恢复、身份/图表断言；完整六套业务回归与Newman |
| Chrome、Edge及不同视口宽度，记录效果与问题 | 使用本机实际Google Chrome与Microsoft Edge二进制，不是更换User-Agent；17页×320/390/768/1280px×2浏览器，136组；真实截图及修复前后证据 |
| 二选一发布并提供链接 | 采用Gitee公开Git发布，真实禁用凭据匿名完整clone并运行克隆源码；提交历史≥3、按feat/fix/test/docs分功能提交；不声称部署公网网站 |

## 3. 实际测试环境

- 日期：2026-12-15；用户时区Asia/Shanghai；JSON的zhaoExecutedAt为UTC ISO，可换算+08:00。
- Node.js26.x、内置node:sqlite；无npm运行依赖。自动化工具Playwright/Newman装在系统临时目录，不提交node_modules。
- Google Chrome **153.0.8010.37**，位于当前用户LocalAppData的Google/Chrome/Application。
- Microsoft Edge **159.0.4402.55**，位于Program Files (x86)/Microsoft/Edge/Application。
- 两个真实浏览器均为Chromium内核；本次没有测试Safari、Firefox或真实手机硬件，不将桌面viewport模拟称为真机测试。
- 每套业务测试使用自己的内存SQLite、随机测试账号/密码、临时端口；不读取或清空用户backend/storage数据库。
- AI仍按阶段五用户选择不配置密钥，状态unconfigured/503是真实运行，AI契约成功场景明确为注入test传输，不计真实LLM调用。

## 4. 测试记录和计数口径

| 证据文件 | 执行内容 | 结果 |
| --- | --- | --- |
| stage-06-evidence/zhao-compatibility.json | 17页×4宽度×2浏览器、URL详情、缺id/404、匿名与伪造token拦截、图表对SQL、自查与SQL恢复、两项修复复测 | 155项通过，其中136组页面/视口检查；18张修复后/兼容截图 |
| stage-06-evidence/zhao-regression.json | Chrome前台76、后台116、AI契约42；Edge同样三套 | 468项业务流程检查通过，非预期JS/资源/外网错误0 |
| 同一zhao-regression.json的zhaoApiReport | 原阶段二Postman集合用Newman重新运行 | 72个实际HTTP请求，165条断言通过，失败0 |
| stage-06-evidence/zhao-release.json | 禁用Git凭据匿名读取/clone、历史/内容核验、克隆项目实际运行、私有路径保护 | 29项公开Git发布验证通过，确切提交/总提交数以本次文件为准 |
| stage-06-evidence/zhao-before-fixes.json | 修复前真实复现，含实际浏览器版本/输入/观察结果 | 两项真实缺陷，不标成通过 |

计数不混淆：155+468=623项兼容/自查/业务检查，另165条API断言（覆盖72请求）、29项发布验证。不能将72请求再加一次当成独立通过数量。截图共19张：18张兼容/修复后，1张修复前；旧阶段业务截图不重复提交。证据以实际JSON为准，重复调试失败不隐藏成从未出错，修复前缺陷单独保留。

## 5. 页面覆盖

前台12页：index、venues、vip、live、profile、list、detail?id=anpu、login、register、search、about、assistant。后台5页：admin/index、events、categories、users、venues。各自有viewport、同一css/zhaoshibo.css、作者文件头及header/main/footer。

每页在两个浏览器的320/390/768/1280px下检查页面总宽等于viewport、主内容实际加载、没有坏图；后台宽表和SVG图在组件内滚动，不把允许的表格横滚误认为整页溢出。

页面截图保留首页/影院/VIP/现场/我的/独立详情/AI及后台仪表盘，两浏览器各一组；另外保留小数page修复后两浏览器截图。证据目录index.html由脚本读取实际JSON生成，不是手写通过结果；文件管理器双击可查看。

证据索引另作本地浏览器检查：19张图片全部可解码，320/390/1280px无整页横向溢出。首轮长地址/哈希撑宽后已限定证据页自动断行；这3组索引宽度检查不加入623项业务计数。

## 6. 功能与异常场景

- 详情：列表/搜索卡片跳独立detail.html，URL id请求单条API；信息多于卡片；缺id有入口，未知id显示404说明。
- 搜索：关键词、防抖、分类/城市/价格排序、分页/刷新URL、历史去重/清空、空结果、网络中断后重试，含本阶段page参数修复。
- 登录注册：用户名/邮箱/密码正则、密码确认、真实注册、失败登录、刷新状态、记住登录跨标签、退出撤销、站内返回白名单。
- 收藏：匿名去登录，真实用户数据库新增/删除、刷新保持、个人中心同步；不是本地标记假鉴权。
- 后台：四实体CRUD/搜索/分页、字段覆盖、服务端401/403、当前管理员自删/降级/禁用保护、引用约束409、空密码保留哈希、禁用撤销会话、网络失败/重试。
- 统计：后台图表请求真实统计API、总量与SQLite一致，新增/编辑/删除后变化；图表使用原生SVG，不是截图或写死数组。
- 动效：Tab键盘操作、轮播自动/手动/暂停、返回顶部、transition/keyframes、减少动态设置尊重，保留原阶段触发/时长说明。
- AI：无密钥503、隐私同意、停止/重试/清会话、对话内存、上下文/目录ID过滤、错误映射/超时/成本限制；只有测试上游成功，不冒充真实模型服务。
- 数据库：提交的zhao-export.sql在空内存库恢复8表，每表有测试数据，外键检查无错误，integrity_check=ok。
- 资源/发布清洁：运行页无CDN脚本/字体/图片，浏览器没有外部请求；Git内部目录与文件英文命名，第三方iconfont不改，无node_modules/真实.env/密钥/运行数据库/无关压缩包。

## 7. 实际问题修复

详见stage-06-fixes.md。

1. **S6-01**：`search.html?page=1.5`原传小数给API，400且卡片为0；前端改为只接受合法安全整数，不放松服务端校验。修复后规范到第1页/6卡片，Chrome和Edge均通过。
2. **S6-02**：损坏sessionStorage真值对象原先遮蔽有效localStorage登录；改为逐个安全读取并验证64位hex格式，继续由服务器判断身份。修复后有效回退通过，伪造token仍401。证据不包含真实token值。

另外为AI验证脚本增加可选ZHAO_EVIDENCE_DIR；阶段六回归输出临时目录，不覆盖阶段五截图与原始日期。新增测试/报告脚本是阶段六内容，不改写历史测试记录。

## 8. 发布链接与方式

选择指导书“Git发布”方案：

- 公开仓库：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang`
- 克隆地址：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`
- 分支：main。提交历史远超3次，按真实实现、验证、文档分别推送，不改提交日期、不force、不补造过去阶段。
- scripts/zhao-stage06-release.js真实禁用credential.helper、交互提示、全局/系统Git配置后完整HTTPS clone到新临时目录，再按克隆源码启动隔离内存SQLite；核对提交与远端main一致、17HTML可访问、16条种子内容初始化正常、管理接口401/私密路径404、AI未配置。
- zhao-release.json记录的是**核验时的提交快照**，之后仅测试脚本、文档/证据及证据专用样式提交，不伪装已被之前测试覆盖；具体核验SHA和日期见文件。可随时重新运行脚本核对最新main。
- 不是网络平台发布：没有部署公网运行的前台/后台/数据库网站，不将`127.0.0.1:3000`写成公网访问网址。Git发布已满足二选一要求。
- 用户运行方式：匿名clone后进入仓库，Node.js26.x执行`node backend/zhao-server.js`；本机访问`http://127.0.0.1:3000`；管理员由安全交互脚本自设密码，AI按阶段五自配服务端密钥。

## 9. 复测命令

只运行项目不需要安装测试工具。复测需要项目外已安装Playwright、Newman和实际Chrome/Edge，可使用环境变量指定路径；不会自动下载第三方浏览器，不会执行真实云端AI请求。

```powershell
$env:ZHAO_PLAYWRIGHT_MODULE="$env:TEMP\zhao-damai-browser-check\node_modules\playwright"
$env:ZHAO_NEWMAN_MODULE="$env:TEMP\zhao-stage02-tools\node_modules\newman"
node scripts/zhao-stage06-check.js
node scripts/zhao-stage06-regression.js
node scripts/zhao-stage06-release.js
node scripts/zhao-stage06-report.js
```

可选ZHAO_CHROME_PATH、ZHAO_EDGE_PATH覆盖实际浏览器路径。统一回归脚本顺序调用三套旧阶段脚本并在两个浏览器执行，生成聚合JSON；临时截图不重复提交，避免把仓库堆满重复成果。发布脚本需联网匿名clone；其余运行页资源与数据库本地，不用CDN。

### 本阶段Git记录

- `bac6d85`：fix(frontend)，修复分页参数与记住登录回退；单独提交并推送。
- `3891057`：test(release)，提交双浏览器/接口/发布验证、截图、真实JSON及证据样式；单独提交并推送。
- 本总结、评分自查、修复记录、README/agents和第15条提示词随独立docs提交发布；最终提交号使用`git log -3 --oneline`核验，不在文件内预造自身提交哈希。
- 匿名完整clone核验快照为`bac6d85a195a694345b752df2190666515ab238a`，当时main共有16个提交。之后的test/docs提交不改动已验证的业务功能；最终同步以远端main与本地HEAD一致为准。

## 10. 未完成项与下一阶段

- **真实LLM调用仍待用户本机配置**：本次0次，评分表14项的实际效果尚未验证，测试夹具不算替代。
- **阶段七正式PDF/DOCX与1–3分钟本人MP4、本人答辩**仍待完成；本阶段不伪造本人语音/出镜、成绩或问答通过。
- 浏览器覆盖仅本机Chrome/Edge与模拟viewport，不含Safari/Firefox/真实手机；公共部署生产级HTTPS/域名、分布式限流/账户级AI预算不在本次Git发布范围。
- 后续继续本仓库增量完成，不另起项目，不删除前五阶段有效资料。
