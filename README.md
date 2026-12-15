<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 大麦移动端课程项目

## 统一改造进度（当前入口）

本项目按用户审定的十项计划统一满足《高级网页设计I》和《Web架构技术》，不是两套课程运行版本。第1项“中断现场恢复”和第2项“指导书与现状矩阵”已完成，计划与逐项验收记录见`docs/unification-plan.md`。本轮核对两份原件、20项网页设计评分和16项Web核验，列出11项后续整改，见`docs/dual-course-audit.md`；不表示全部课程要求已完成。

**目前只使用现有Spring Boot服务**：在项目根目录运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1`，前台`http://127.0.0.1:8081`、后台`/admin/index.html`、接口文档`/swagger-ui.html`。若8081已运行，直接访问即可；不要重复初始化数据库。

旧Node服务和测试工具已从当前工作树移除，原素材、MySQL账号/资料以及本机历史运行库保留，旧实现可查Git历史。下文尚未统一的旧阶段说明仅为历史记录，旧3000端口、Node启动/测试命令不再适用；文档和单一打包入口在后续步骤集中统一。本轮不是最终交付验收。

## 原海报恢复与真实视频补充

原`assests/images/`的16张演出/电影海报全部保留，并恢复到Java版首页、列表、搜索及详情；现43条内容（27条公开目录+16项本地海报档案）。原素材没有删除，未知票价显示“票价待核实”，未知档期不编造，资料条目不开放预约。新增3段带来源、作者与使用限制的真实演出视频，连同原视频共4段，本地播放且不会同时出声。说明、备份/幂等导入与验证见`docs/media-library.md`。

**查看数据库表**：本机已安装MySQL Workbench，连接`127.0.0.1:3306`，数据库及用户名都是`zhao_damai_web`，密码使用本机初始化的MySQL项目密码，不是网页管理员密码。完整点击步骤和只读SQL见`docs/workbench-guide.md`。

## 本轮全站改进与双课程验收

已只读对照用户指定的邻接参考项目与两份课程原始指导书，重做Java版首页、场馆、VIP、现场、我的，并统一其余页面的卡片、输入、按钮与底栏；保留五栏本地SVG导航、首页AI入口、十项分类/四项个人服务各一页。新增Canvas、可暂停/键盘控制轮播、真实场馆关联列表，去掉Java模式遗留假定位和无效悬浮按钮。说明及改前/改后证据见`docs/visual-upgrade.md`、`docs/visual-upgrade-evidence/`。

轮播播放/暂停后续修复：手动播放不再被按钮自身的焦点或悬停阻止，系统减少动态效果时默认暂停但仍允许主动播放。共享控制同时用于Java首页与原Node会员页；说明及58项专项回归见`docs/carousel-controls.md`。

安全复核另修复后台特殊编码/矩阵参数路径鉴权绕过；现在按Spring实际匹配路由验证角色，原始URI拼写不能避开校验。已新增匿名/普通账号/管理员回归；当前26单元+1集成（252细分断言）通过。不要使用本轮修复前的中间源码包。

**当前以Java正式模式为验收入口**：13个前台页、6个后台页，12张业务表中10张正常业务/资源表、2张独立可选样例表；正式OpenAPI为43业务路径、47个HTTP操作。默认`zhao.examples-enabled=false`，前后台不展示样例，服务端拒绝其读写，Swagger移除样例专属操作。旧样例独立保留，确需查看时本机显式开启并重启，不冒充真实交易。下方53操作/样例展示说明为开启模式与历史接入说明，不是当前默认界面。

两门课程逐项对照见`docs/dual-course-audit.md`；报告稿见`docs/project-report.md`；本人演示与Web十项验收见`docs/defense-runbook.md`。**Java云端请求效果单独实测、报告本人审定、本人MP4/答辩仍属待办**，不把代码回归通过说成全部课程已完成。

新公开SQL在`backend/java/database/`：12表结构及5类公开资料，不含账号/密码哈希、订单/评价、上传记录或样例行。`node scripts/zhao-export-public.js`可重新导出；`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-package.ps1`生成小于50MB、排除秘密/运行文件/旧Node教学数据的Java源码包，位于被忽略的`backend/java/storage/deliveries/`。重建及运行顺序见`docs/delivery-readme.md`，不要把结构SQL直接重复执行在已有库。

本轮已生成带13页实际首屏截图的17页DOCX/PDF报告稿，与两门课程各自源码包一同放在上述deliveries目录；通过`scripts/zhao-build-report.js`可重建（需本机Chrome及Playwright模块，使用现有`ZHAO_PLAYWRIGHT_MODULE`）。报告生成不操作用户已打开的Word文档；仍需本人按学校模板审阅、录视频，不等于最终报告已审定。

## Web开发课程 · Java版入口

在原项目内新增`backend/java/`，使用Java17、Spring Boot、MyBatis-Plus/MyBatis、MySQL、Redis、JWT及Swagger。现有12张业务表（原9表及视频、独立课程订单/评价样例3表），53个业务HTTP操作，前台与后台实际连接数据库；包含预约订单、完成后评价、轮播管理、图片上传、账号资料/密码管理与真实统计。旧Node.js/SQLite版和原资源保留，两种运行方式不混用数据。

已完成本机初始化后，在根目录执行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1
```

前台`http://127.0.0.1:8081`，后台`http://127.0.0.1:8081/admin/index.html`，接口文档`http://127.0.0.1:8081/swagger-ui.html`。项目管理员账号由本人初始化时设置，没有公开默认密码。

**真实资料已导入**：2026-12-15按用户授权，从大麦公开首页正常浏览器显示的卡片整理27个活动、25个场馆及27张对应本地海报，新增3张关联活动的轮播；覆盖北京、廊坊、天津。保留来源、原档期、价格区间与官方卡片链接，未知街道地址留空。它们是采集快照，不代表实时票务；预约全部关闭、名额0，没有生成用户、订单或评价，也没有迁移原虚构教学内容。Java版会员页不发行虚构积分/卡券，现场页显示实际评价。本系统预约不等于官方门票、选座、支付或出票。来源、复用导入和验证见`docs/damai-data.md`。

完整运行与评分对照见`docs/java-web-guide.md`，数据库见`docs/java-database.md`，接口见`docs/java-api.md`。初始接入测试证据见`docs/java-evidence/`，本次数据导入与回归另存`docs/damai-data-evidence/`，不覆盖历史。下面保留原《高级网页设计I》阶段说明，它们不是Java版实时业务数据或测试结果。

**真实视频与课程样例已入库**：现场页新增1段本地真实管乐演出视频（约51秒，保留DVIDS原作来源、作者及使用限制，不是大麦在售演出现场）；按用户明确要求生成12笔课程订单、6条评价样例，独立存储，不冒充真实用户或交易。登录后的订单页有单独样例分页，现场页有单独样例评价区；后台业务管理可切换视频/课程订单样例/课程评价样例并管理。真实订单/评价及统计不被样例污染。说明及证据见`docs/showcase.md`、`docs/showcase-evidence/`。

**账号体系已完善**：登录注册使用实际账号与数据库，不再称“演示账号/演示邮箱”；Java版“我的”可修改昵称、联系邮箱与密码，保存前验证当前密码，改密后所有旧登录凭据失效。邮箱仍为未验证联系信息，未接入邮件/短信找回；样例与非官方票务说明继续保留，不通过删掉限制来冒充商业平台。说明及验证见`docs/account-improvements.md`。

## 作者与仓库

- 姓名：赵士渤
- 学号：24001050205
- 课程：《高级网页设计I》
- 项目选题：大麦网
- Gitee 仓库：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`（已核验并配置为 origin，main 跟踪 origin/main）
- 工作基础：后续阶段均在本项目已有代码和资源上增量完成，不另起项目。

## 后续七阶段计划

1. 选题与规划。
2. 数据与接口设计。
3. 前台页面开发。
4. 登录注册与后台管理。
5. AI辅助开发与LLM调用。
6. 测试与发布。
7. 开发过程记录、演示视频与项目报告。

阶段一至四已按实际进度交付；阶段五完成AI助手界面/代理/验证，2026-12-15在用户再次明确要求直接配置后补验一次真实智谱模型调用成功。阶段六已完成双浏览器测试、两项缺陷修复和公开Git发布核验；阶段七仍待完成。Git分支main跟踪origin/main，按真实功能验证、提交、推送，不补造记录。

## 阶段一交付入口

- `docs/stage-01-plan.md`：选题说明、移动端选择、路径A决策、架构、资源规范、阶段边界及验收清单。
- `docs/stage-01-pages.md`：11个前台页面及独立后台页面规划，含层级、必选项、当前状态和跳转关系。
- `docs/references/README.md`：五张用户原始参考图的来源、尺寸、用途与SHA256；图片仅作对照，不用于页面拼贴。
- `agents.md`：命名、目录、代码风格、阶段提交及安全约定。
- 已有成果基线为 `6817924`，参考图归档为 `cf8b1b7`；本次规划另作阶段一文档提交，不混充历史开发记录。

## 技术路径与当前架构

已落实路径A：在现有原生前端与Node.js HTTP服务基础上接入SQLite真实数据库，不另建项目。阶段二完成实体、迁移SQL、认证和管理API、真实查询统计；阶段三完成11个前台页面，阶段四完成后台管理UI和仪表盘。

现有运行链路为：HTML/CSS/原生JavaScript -> fetch请求 -> Node.js参数校验/登录与角色鉴权 -> 参数化SQL查询SQLite -> 统一JSON响应。原页面和素材保留，公开原型数据与受保护账号接口明确分开。

## 当前进度

**内容与体验优化**：完整演示库现为26条内容（21演出/5电影）、11分类，补齐空分类及喜剧入口；新增首页同城/百元/全国精选、详情分段和同分类推荐。原十项分类与四项个人服务仍各一页。旧运行库先备份后一次性增量补充，不覆盖账号、收藏或后台编辑；说明与验证见`docs/content-improvements.md`。

**阶段六测试与公开Git发布已完成**：实际Chrome/Edge覆盖17页、四种宽度，共136组视口；623项兼容/自查/业务检查、165条API断言和29项匿名克隆发布检查通过。修复小数page参数及损坏标签页会话遮蔽持久登录两项问题，保留修复前后证据。发布方式为公开仓库，不是公网运行网站。

### 阶段六交付

- `docs/stage-06-summary.md`：环境、覆盖、计数口径、复测命令、公开发布链接与范围。
- `docs/stage-06-checklist.md`：对照指导书第八章20项评分标准，真实LLM、阶段七视频/报告、答辩明确待完成，不伪造总分。
- `docs/stage-06-fixes.md`：两项实际缺陷的复现、根因、修复和双浏览器复测。
- `docs/stage-06-evidence/index.html`：双击查看19张真实截图和原始JSON；旧阶段证据不覆盖。
- `scripts/zhao-stage06-check.js`、`zhao-stage06-regression.js`、`zhao-stage06-release.js`、`zhao-stage06-report.js`：兼容自查、六套回归/Newman、无凭据完整克隆并运行、证据索引生成。
- 公开仓库：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang`；发布证据记录核验时的main提交快照，不声称覆盖其后的文档提交。

**AI助手已在本机配置，真实模型补验通过**：首页左上角Ai进入assistant.html，支持演出推荐/摘要/观演问答、多轮、停止/重试与清会话。服务端代理保护密钥、限流/超时、SQLite上下文和ID核验；未配置仍返回503。阶段五当时的42项检查及9张截图为test/未配置证据；2026-12-15另存一次真实glm-4-flash-250414调用，HTTP200、模式llm、输入1662/输出69 tokens，约3秒。见`docs/ai-live-evidence/README.md`，不覆盖原历史证据。

### 阶段五交付与配置

- 当前智谱接入：`docs/zhao-ai-setup.md`。默认地址/模型为智谱标准API与`glm-4-flash-250414`；用户再次要求直接配置后，仅在本机被忽略的.env保存服务端密钥并完成一次真实调用。密钥不在前端、文档、截图或Git中；因其曾出现在聊天，仍建议用户撤销更换。
- `docs/stage-05-summary.md`：要求对照、目的/实现/安全/证据边界、用户稍后本机配置步骤。
- `assistant.html`、`js/zhao-assistant.js`：独立移动端聊天页，入口为首页左上角Ai；公开资料问答，不读取用户/订单。
- `backend/zhao-ai.js`：HTTPS兼容Chat Completions代理；GET /api/ai/status、POST /api/ai/chat。密钥只在服务端，浏览器不直接请求供应商。
- `scripts/zhao-start-ai.ps1`：隐藏输入模型密钥并临时启动后端；`.env.example`提供不含密钥的配置示例。
- `docs/stage-05-evidence/index.html`：无配置真实运行+标为test的契约验证截图与HTTP记录；不是实际云端模型效果。
- 阶段五原验证：42项AI专项 + 76项前台回归 + 116项后台回归，共234项通过；当时实际云端调用0次。后续真实调用单独记录于`docs/ai-live-evidence`，不把历史test回复当模型效果。
- `24001050205-zhaoshibo-prompt.md`：当前累计22条；时间和开发工具/未知底层版本如实记录，不保存提示词中的密钥。

当前可直接体验界面：`http://127.0.0.1:3000/assistant.html`。准备好密钥后停止原服务，在项目根目录运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\zhao-start-ai.ps1
```

按提示填兼容基础地址、模型名和隐藏密钥，不要发到聊天或提交Git。也可将.env.example复制为本机.env，填写后运行`node --env-file=.env backend/zhao-server.js`。普通node命令不会自动加载.env；地址/模型按供应商控制台地域和业务空间配置，示例不保证免费额度。密钥后续是否有效必须以真实请求验证为准。

2026-12-15起，隐藏输入脚本的地址/模型两次留空回车使用智谱默认值。当前本机已配置私有.env，并使用`node --env-file=.env backend/zhao-server.js`在3000端口启动，访问`http://127.0.0.1:3000/assistant.html`即可；此.env不会随仓库分发，其他电脑仍须自行配置。后续撤销旧密钥后，只在本机编辑.env中的密钥并重启，不要发送到聊天。脚本方式也可继续使用；配置契约复测：`node scripts/zhao-ai-config-check.js`。

### 阶段四交付

- `docs/stage-04-summary.md`：要求对照、字段覆盖、鉴权/哈希说明、管理矩阵、首次使用、实际验证与范围。
- `docs/stage-04-plan.md`：在原项目上增量开发的后台页面与技术规划。
- `admin/index.html`：真实总量卡片、各分类数量柱状图、可访问统计表与刷新。
- `admin/events.html`、`categories.html`、`users.html`、`venues.html`：四实体完整CRUD工作台。
- `docs/stage-04-evidence/index.html`：双击查看登录、权限拦截、四实体操作、仪表盘真实截图及脱敏JSON记录；116项阶段四检查通过、33张截图，另有76项前台回归通过。
- `scripts/zhao-stage04-check.js`：随机账号+内存SQLite验证，不碰个人运行库；`scripts/zhao-create-admin.ps1`：安全交互创建管理员，无默认公开密码。
- 图表使用原生SVG替代阶段一的ECharts计划，满足“ECharts等”统计图要求并维持原生JS约定，不声称使用ECharts。

### 阶段三交付

- `docs/stage-03-summary.md`：要求对照、11页清单、JS效果与动画规划/关键代码、视觉对照、测试和边界。
- `docs/stage-03-wireframes.md`：新增页面信息结构与布局原型。
- `docs/stage-03-evidence/index.html`：双击查看11页、交互、异常状态、动画触发截图；`zhao-results.json`为真实逐项结果。
- `scripts/zhao-stage03-check.js`：使用Playwright + 本机Edge + 内存SQLite复测，不修改个人运行库，不记录测试密码/token。
- 新增列表、详情、搜索、登录、注册、关于页；补齐VIP，原五个主入口互通。底栏与分类使用`assests/fonts/`本地图标。
- 首页分类进入`list.html`，搜索进入`search.html`，卡片进入`detail.html?id=...`；详情想看需要真实登录，可在我的页查看/取消；VIP积分明确仅为本机演示。

### 阶段二交付

- `docs/stage-02-summary.md`：阶段要求对照与实际完成边界。
- `24001050205-zhaoshibo-database.md`：8张表字段、关系、种子与重建说明。
- `24001050205-zhaoshibo-interface.md`：公开/认证/管理接口及请求响应契约。
- `backend/database/zhao-schema.sql`、`zhao-seed.sql`、`zhao-export.sql`：结构、测试数据和完整SQL导出。
- `docs/zhao-stage02.postman_collection.json`、`docs/stage-02-examples.md`：可导入集合与72项实际请求/响应示例。
- `docs/stage-02-evidence/index.html`：双击查看真实脱敏Newman报告及8张截图；72请求、165断言和4项额外数据库检查通过。截图不是Postman/Apifox桌面窗口，若要求客户端界面可导入同一集合补截。

《高级网页设计I》课程项目，按用户提供的五张页面参考图实现核心布局，未使用整页截图拼贴。阶段五扩展为12个前台页面，保留五个后台页面；阶段六完成测试及公开Git发布，不代表真实LLM、最终报告与本人视频已完成。

## 本地运行

需要 Node.js 26.x（本机验证v26.13.1，内置node:sqlite），无需安装 npm 运行依赖。

首次获取项目可先执行 `git clone https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`，再 `cd zhaoshibo0205-gaowang`，按下方命令启动。首次启动在backend/storage中建库并导入SQL，后续启动保留修改；不要使用Live Server代替此后端。

运行库为 `backend/storage/zhao-damai.sqlite`，已忽略提交。可用 `$env:ZHAO_DB_PATH='E:/temp/zhao-demo.sqlite'` 指定新的隔离库；不要覆盖个人运行库。管理员没有公开默认密码，按数据库文档使用环境变量和 `node backend/database/zhao-admin.js` 创建。SQL导出仅为种子演示库，不包含本机账号或有效会话。

```sh
node backend/zhao-server.js
```

浏览器打开 `http://127.0.0.1:3000`。建议使用开发者工具的移动设备模式，宽度 390–560 像素；页面也兼容 320 像素小屏，桌面端居中显示。不要直接双击 HTML，也不要只用 Live Server，因为页面数据需要本地 `/api/home` 接口。

影院·场馆页：`http://127.0.0.1:3000/venues.html`，也可从首页底部“影院 · 场馆”进入。修改服务端代码后需要重启 Node.js 服务。

管理后台：`http://127.0.0.1:3000/admin/index.html`，未登录自动跳登录。首次在项目根目录另开PowerShell执行`powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\zhao-create-admin.ps1`，按提示输入自选用户名/演示邮箱和两次私有密码（不会回显）。使用与服务相同的ZHAO_DB_PATH；不会覆盖已有账号，不提供写死默认密码。管理员登录后，个人中心也会显示“管理后台”入口。

如 3000 端口被占用，可在 PowerShell 中运行 `$env:PORT=3001; node backend/zhao-server.js`。按 Ctrl+C 停止服务。

## 结构与技术

```text
index.html                       首页结构和本地 SVG symbol 引用
venues.html                      独立影院·场馆列表页
vip.html                         会员中心、权益和本地积分演示
live.html                        现场图文内容流
profile.html                     我的、真实账号状态与数据库收藏
list.html / detail.html          独立列表 / URL传id的详情页
login.html / register.html       真实注册登录表单
search.html / about.html         独立搜索 / 关于与帮助
assistant.html                   AI观演助手（新增，合计12前台页）
admin/index.html                 后台真实统计仪表盘
admin/events.html                演出与电影CRUD
admin/categories.html            分类CRUD
admin/users.html                 用户CRUD与角色/状态管理
admin/venues.html                影院场馆CRUD
css/zhaoshibo.css                 共用外部 CSS、移动端布局、动画
js/zhao-common.js                DOM、请求、会话与站内安全跳转
js/zhao-catalog.js               列表/搜索、筛选、分页、历史
js/zhao-detail.js                单条详情、登录后数据库收藏
js/zhao-auth.js / zhao-vip.js     登录注册 / 会员演示交互
js/zhao-admin.js                 后台鉴权、表单、列表、统计绘图
js/zhao-admin-fields.js          四实体字段与校验定义
js/zhao-assistant.js              AI聊天、多轮、停止/重试、数据库推荐卡片
js/zhao-home.js                   数据渲染与原生 JavaScript 交互
js/zhao-venues.js                 影院·场馆筛选、分页、详情预览
assests/fonts/                   用户提供的本地 iconfont SVG 图标库
assests/images/                  用户提供的本地海报
backend/zhao-server.js            Node.js 内置 HTTP 服务与首页接口
backend/zhao-api.js               公开/认证/收藏接口及原页面兼容响应
backend/zhao-ai.js                服务端AI代理、公开上下文、结构校验与限流
backend/zhao-admin-api.js         管理员CRUD/搜索分页与统计接口
backend/zhao-repository.js        SQL查询与实体映射
backend/zhao-database.js          SQLite初始化、连接、配置和记录映射
backend/zhao-security.js          密码哈希、会话、请求校验
backend/zhao-validation.js        业务字段与外键/本地图片校验
backend/database/                schema、seed、完整SQL导出及管理员CLI
backend/storage/                 本地运行SQLite（Git忽略）
backend/data/                    原型JSON迁移来源，不是运行查询数据源
scripts/                         阶段二接口、阶段三/四浏览器验证及安全管理员创建脚本
docs/stage-03-evidence/           真实前台运行截图与结果
docs/stage-04-evidence/           真实后台操作截图与结果
docs/stage-05-evidence/           AI未配置运行与显式测试上游证据
agents.md                        项目命名、目录和代码约定
```

保留原资源目录拼写 `assests`，未移动或修改用户提供的图片及图标库。分类导航 10 处与底部导航 5 处全部使用该目录 `fonts/iconfont.js` 中的 SVG symbol，通过 `<svg><use href="#icon-…"></use></svg>` 引用，不使用 emoji 或截图代替导航图标。

## 首页功能

- JSON 接口驱动的演出列表、电影列表及两个推广位。
- 关键词搜索进入独立搜索页，支持标题、分类、城市和场馆；空结果提示与清除筛选。
- 十个分类入口进入独立列表，电影入口选择电影内容；支持筛选/排序/分页和URL状态。
- 城市选择、同城筛选、城市偏好持久化。
- 卡片、推广位与购票按钮进入独立`detail.html?id=...`；旧首页`?id=anpu`兼容跳转。
- 登录后详情想看保存到数据库，个人中心查看/取消；不再以首页localStorage收藏代替真实账号收藏。
- 全部演出、全部电影、场馆列表、VIP中心和独立观演指南。
- 横向滑动卡片、键盘左右滚动、滚动监听和返回顶部。
- 卡片悬停过渡、列表进入动画、弹窗进入动画、提示消息动画；尊重减少动态效果偏好。
- 数据加载失败时提供提示和重试，不暴露后端源码与原始数据文件。

参考图含部分电影与艺人影像混排，页面沿用用户海报复现排版。票价、时间、上映信息均为演示，不提供真实购票、支付或实时票务。观演助手为独立模型聊天页，已补验一次真实智谱调用；演出资料仍来自教学数据库，不能把AI回答当成真实票务保证。

## 影院·场馆功能

- 按参考图实现独立页面：城市与搜索栏、卡券包、必看厂牌、影院/场馆选项卡、四项筛选、推荐影院与普通列表、固定位置栏及底部导航。
- 影院/场馆选项卡支持鼠标、触摸及左右方向键；当前选项卡设置正确的 ARIA 状态。
- 后端支持关键词、城市、区域、品牌或场馆类型、多个服务条件组合筛选，以及综合、距离、价格排序。
- 每次显示4条，加载更多追加下一页；支持空状态、网络错误、重试与快速切换请求取消。
- 城市偏好与首页共享 localStorage；筛选状态写入 URL，刷新保留筛选，`?id=shangying-jinhui` 可直达详情预览。
- 点击影院/场馆按 ID 请求详情，展示完整地址、营业时间、演示价格、服务信息，可复制地址并返回首页内容。
- 厂牌展示数量由接口节目数组计算；卡券包与位置栏可查看说明，不伪装真实购买和 GPS 定位。
- 厂牌插画为本地手绘 SVG，旁边的名称与文案均使用 HTML；卡券包角色用 CSS 绘制，未使用带文字的截图。
- 底部5个图标继续使用原本地 SVG symbol 库，影院·场馆项高亮；首页与列表页可以互相跳转。

## 接口

`GET /api/home`：无请求参数，返回所有首页数据。成功结构：

```json
{ "code": 0, "message": "ok", "data": { "zhaoMeta": {}, "zhaoCities": [], "zhaoEvents": [], "zhaoMovies": [], "zhaoPromotions": {} } }
```

新增影院·场馆接口（均支持 GET 和 HEAD，统一返回 `code/message/data`）：

| 路径 | 参数 | data 内容 |
| --- | --- | --- |
| `/api/venues/options` | `city`、`type` | 城市、区域、品牌、服务、厂牌、演示位置 |
| `/api/venues` | `type`、`city`、`district`、`brand`、`services`、`sort`、`page`、`size` | `zhaoList`、`zhaoTotal`、`zhaoPage`、`zhaoSize` |
| `/api/venues/search` | 上述参数及 `kw` | 关键词搜索后的分页结果 |
| `/api/venues/:id` | 路径中的影院或场馆 ID | 一条完整详情；不存在返回404 |

`type` 为 `cinema` 或 `venue`，默认 `cinema`；`city` 默认大连；`services` 为逗号分隔的服务名称，要求全部匹配；`sort` 为 `recommended`、`distance`、`price`；`page` 默认1，`size` 默认4，上限50。无效城市、类型、分页、排序或过长搜索词返回400。

请求示例：`GET /api/venues/search?city=大连&type=cinema&kw=软件园&page=1&size=4`。响应示例：

```json
{ "code": 0, "message": "ok", "data": { "zhaoList": [{ "zhaoId": "xingmei-software", "zhaoType": "cinema", "zhaoCity": "大连", "zhaoDistrict": "甘井子区", "zhaoBrand": "中影星美", "zhaoName": "大连中影星美国际影城（软件园店）", "zhaoAddress": "甘井子区高新园区软件园路1A-12（软景中心商业街）", "zhaoDistance": 0.6, "zhaoPrice": 25.9, "zhaoOffers": ["影城卡", "券包·5.3折起"], "zhaoServices": ["退票", "改签", "观影小食", "艺术影厅"], "zhaoDescription": "软件园周边的便捷观影去处，可在下班或课余时间与朋友相聚。", "zhaoHours": "10:00–23:30（演示）" }], "zhaoTotal": 1, "zhaoPage": 1, "zhaoSize": 4 } }
```

上述为页面兼容接口。运行数据来自SQLite，完整契约见根目录interface文档。首页演出卡片跳独立detail.html?id=...，影院场馆保留弹窗预览；列表、搜索与独立详情均已实现，不再将首页演出详情描述为弹窗。

## 现场页

入口为 `http://127.0.0.1:3000/live.html`，首页与影院·场馆页底栏的“现场”均跳转至该独立页面；原 `index.html?tab=live` 入口也兼容跳转。

- 页面：`live.html`；脚本：`js/zhao-live.js`；样式仍共用 `css/zhaoshibo.css`。
- 接口：`GET /api/live`，无参数，响应统一为 `{ "code": 0, "message": "ok", "data": { "zhaoMeta": {}, "zhaoCategories": [], "zhaoRanking": [], "zhaoActivities": [], "zhaoPosts": [] } }`；支持 HEAD。运行时查询SQLite图文、用户、演出及配置表；`backend/data/zhao-live.json`仅为原型迁移来源。
- `zhaoPosts` 的 `zhaoId` 唯一，`zhaoAuthorId` 关联本地关注，`zhaoEventId` 关联首页演出；主内容由接口 JSON 驱动，而非写死在 HTML。
- 包含热榜、每日福利说明、热门活动轮播、关注/推荐/顶级现场选项卡、横向分类、双列图文流、加载更多、点赞、关注、详情及演出跳转。
- 点赞与关注通过 localStorage 持久化；热榜加热及每日福利体验按上海时区的自然日记录，全部为本地体验，不影响真实平台，也不发放优惠券。
- 图文详情支持 URL：`live.html?id=chun-first`；选项卡支持左右方向键/Home/End；详情支持 Escape 关闭。
- 轮播每6秒切换，悬停、聚焦、手动选页、页面隐藏时停止，减少动态效果偏好下不自动轮播。
- 现有资源没有参考图的现场照片或视频，卡片因此使用已提供的本地海报，并明确标注“图文”；预览按钮不冒充视频播放。顶部舞台氛围图为本地原创 SVG，文字使用 HTML。
- 作者、热度、讨论、点赞为课程样例，并非真实用户互动数据；接口查询真实SQLite，但本地点赞/关注不冒充真实社交写接口，未实现社区发布后台。

## 我的页

入口为 `http://127.0.0.1:3000/profile.html`，首页、影院·场馆与现场页底栏的“我的”均可进入。旧入口 `index.html?tab=profile` 也跳转至独立个人中心。

- 页面为 `profile.html`，脚本为 `js/zhao-profile.js`，复用 `css/zhaoshibo.css`；头像为本地原创企鹅 SVG，不是参考图原照片。底栏继续使用原本地 iconfont SVG，个人服务图标使用自绘本地 SVG sprite。
- `GET /api/profile`（支持 HEAD，无参数）返回 `{ "code": 0, "message": "ok", "data": { "zhaoMeta": {}, "zhaoUser": {}, "zhaoFootprints": [], "zhaoSouvenirs": [], "zhaoCoupons": [], "zhaoMessages": [], "zhaoRecommendations": [], "zhaoActivities": [] } }`，并包含会员说明文案 `zhaoVipDescription`。原数据为 `backend/data/zhao-profile.json`。
- 页面同时请求 `/api/home` 与 `/api/live`，通过演出 ID 关联海报、推荐和足迹，通过作者 ID 联动现场关注；主列表由 JSON 渲染，不写死卡片内容。
- “想看”读取已登录用户`/api/me/favorites`数据库收藏，游客点击想看进入登录；“关注”仍读取现场`zhao-live-following`本机演示数据。数量据实计算，不硬凑参考图数字；演示偏好通过storage事件同步。
- 支持演示昵称编辑与长度校验、演示地址备注、消息已读状态、徽章本地展示状态、专属推荐/动态选项卡及键盘切换、订单和票夹空状态、卡券说明、关联演出跳转。
- `profile.html?action=favorites`、`?action=following`、`?action=messages` 可直接打开对应面板。
- `zhao-profile-preferences` 仅存放本机昵称、虚构地址备注、徽章展示和已读偏好；设置中的重置需要确认，只重置这些字段，不删除首页收藏和现场关注。
- 账号状态栏通过`/api/me`校验真实登录，可退出并撤销会话；未登录时明确显示游客原型，不能把赵士渤示例资料当已登录。足迹、纪念票、卡券和动态仍为样例，订单为空，不因登录就变成真实观演记录。
- 观演人/地址表单仅用于虚构资料演示，请勿输入身份证、真实住址或其他敏感信息。未提供真实下单、支付、视频上传、现金奖励、人工客服或商城交易。

## 交付待办

真实LLM已按用户明确要求在本机配置并完成一次真实补验；用户仍应撤销聊天中暴露的密钥并仅在本机更换。阶段七正式报告、本人演示视频与答辩仍待完成。提示词累计22条，含密钥的请求仅脱敏记录，不补造历史或保留敏感原文。公开仓库不包含私有.env；打包源码同样必须排除.env、运行数据库与node_modules。后续继续在本项目增量提交Gitee，不改写历史。
