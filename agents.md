<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 项目开发约定

## 项目信息与阶段工作

- 姓名：赵士渤；学号：24001050205；课程：《高级网页设计I》；项目选题：大麦网。
- 用户指定 Gitee 仓库：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`。
- 后续七个阶段均在当前项目基础上增量完成，保留已有页面、素材、命名和有效功能，不另建项目或从头替换。
- 按指导书推进：选题与规划、数据与接口设计、前台页面开发、登录注册与后台管理、AI辅助开发与LLM调用、测试与发布、开发过程记录及演示视频与项目报告。
- 用户已要求后续按阶段进行 Git 提交。阶段完成后先验证、检查差异及敏感文件，再进行与实际改动对应的提交，信息使用 feat、fix、docs 等规范前缀。
- 当前阶段授权不意味着补造历史：已有成果应如实记为基线，不能伪装成过去分阶段完成的记录，不伪造提交时间。
- 首次使用 Git 时先检查本地仓库、远端历史与提交身份；不覆盖远端已有成果，不强制推送，不擅自改写历史；缺少认证信息时向用户确认。
- 首次登记时未立即提交；阶段一现已初始化 main、连接 origin 并按实际工作提交推送，后续沿用当前仓库和历史。

## 技术与资源约定

- 2026-12-16第3项已统一运行/配置/打包：docs/runtime-guide.md为唯一操作主线，scripts/zhao-start-java.ps1为启动入口（可-zhaoCheckOnly预检），scripts/zhao-package.ps1不再接受课程版本参数，包内文件与工作树同路径同内容，不替换README或根文档。29项专项及实际解压构建通过，71素材、12表与本机配置未改。自动重启在执行前被策略拦截，现有服务未停止；不得声称新脚本冷启动已实测，不绕过拦截。第4—10项仍待逐项验收；G03样例残留与根旧文档按后续步骤处理，本轮不擅自清数据。

- 当前最高优先约定：按用户审定的docs/unification-plan.md十项计划逐项统一两门课程，前端共用同一Spring Boot/MySQL/Redis服务，不再提供独立Node运行版本。上次中断已移除的Node服务/旧工具只在Git历史追溯，不恢复为第二套运行路径。下方有关Node独立运行、阶段旧测试和旧数量的叙述只作历史事实，不能当作当前启动要求；原素材、MySQL运行数据、账号和本机历史库不删除。第1项恢复、第2项原始指导书现状矩阵、第3项运行与打包改造已完成，冷启动限制见上一条；docs/dual-course-audit.md的D/W/G项为后续验收依据，11项缺项不得整体虚标修复。后续七项及本人视频/报告审定仍按实际推进，不把旧测试或模型调用说成本轮执行。

- 2026-12-15按用户明确要求保留assests全部原演出素材，不因真实性改进删除或隐藏原16张海报；Java以zhao-archive-资料条目恢复，档期/价格未核实则明确标注、关闭预约。V4增加zhao_price_known，未知价格的0仅数值占位，不得显示免费或进入价格筛选/AI免费推荐。新增3段有来源和限制的移动端影像，当前43内容（27公开目录+16海报档案）/4视频/25场馆。导入前备份、稳定ID/相同素材跳过，不覆盖管理员修改；不自动重置运行库。见docs/media-library.md与workbench-guide.md。

- 2026-12-15深入验收修复原始URI前缀鉴权绕过：后台权限必须依据Spring实际匹配路由，不得仅getRequestURI().startsWith；样例隔离还要核验解码后的zhaoEntity。编码和矩阵参数路由须覆盖匿名401、普通账号403、管理员正常访问与关闭样例404。当前集成252项细分断言；修复前只读证据保留，不伪装成从未存在。生成的17页报告docx/pdf为稿件，13页首屏截图与完整截图均保留；报告导出使用文件方式而非自动操作用户Word文档。

- 2026-12-15按用户指定只读参考邻接“大麦网-赵士渤-24001050205”改善本项目，未搬运其账号/业务数据或调用证据。当前Java默认正式模式zhao.examples-enabled=false，样例库保留但前台不请求、后台不提供选项、服务端拒绝其读写，Swagger过滤专属操作/模型；正式43路径47业务HTTP操作，显式开启样例时49路径53操作。13前台/6后台、12表（10正常+2可选）。新增Canvas与可暂停轮播、本地皇冠SVG、场馆venue关联列表、统一视觉。不得恢复Java假定位/无效悬浮入口或删除真实数据以换界面。当前验收见docs/dual-course-audit.md，改动和证据见docs/visual-upgrade.md、visual-upgrade-evidence；公开SQL仅结构及公开目录，不导出账号/密码哈希/订单/评价/样例行。源码打包脚本排除秘密、运行文件及旧Node教学数据；报告/本人视频/Java云端效果等人工待办不得虚标完成。

- 2026-12-15补齐Java本人资料编辑与密码修改：/api/me/profile、/api/me/password，仅JWT本人、当前密码校验、用户行锁、参数白名单及限流；改密后密码指纹变化使所有旧JWT失效。登录注册/Java个人中心不再称演示账号，但未验证联系邮箱、无邮件找回、非官方出票及独立课程样例的限制必须如实保留。当前53业务HTTP操作；详见docs/account-improvements.md。不要把未实现服务改名为已实现。

- 2026-12-15用户明确要求生成订单/评价填充，新增独立zhao_sample_orders/zhao_sample_reviews，课程样例必须醒目标记，不写入真实订单/评价、不属于真实账号、不计入真实统计；不伪造支付、库存、真实口碑。新增zhao_videos保存有来源/作者/授权的真实本地影像，不冒充在售演出现场。当前12业务表、51业务HTTP操作；来源/导入/限制见docs/showcase.md。不得随启动重置样例或覆盖管理员编辑。

- 2026-12-15按用户新Web课程要求在backend/java内新增Java17/Spring Boot/MyBatis-Plus/MySQL/Redis后端，8081与原Node3000独立运行。前台通过/api/system识别后端，保留原资源/单页导航和旧阶段历史，不混用账号或迁移虚构教学内容。当前Java架构/接口/数据库见docs/java-web-guide.md、java-api.md、java-database.md。
- Java私有配置仅在.env.java.properties，项目数据库zhao_damai_web独立，Redis使用zhao:web:前缀；源码、target、storage、上传文件及日志不得含/提交秘密。9张业务表真实持久化，前台预约为本系统预约，不伪造官方出票、库存或支付。2026-12-15按用户授权采集公开首页可见资料，已导入27活动/25场馆/3轮播及本地海报，见docs/damai-data.md。仅采集快照；未知地址留空，默认禁止预约；不伪造订单、评价，不采集禁爬搜索站点，不绕过登录/验证码。再次导入须先备份、按稳定ID跳过原记录，不随启动覆盖后台修改。Java模型代理复用本机密钥，本轮验证不消耗云端额度，不把旧Node真实调用证据冒称Java调用实测。

- 阶段二已接入路径 A：Node.js HTTP服务 + node:sqlite真实数据库。旧JSON保留为迁移来源，运行时读SQLite；修改后须保持现有页面字段兼容。目标运行环境Node.js26.x，运行库backend/storage不提交。
- 阶段二接口/数据库文档位于根目录24001050205-zhaoshibo-interface.md与24001050205-zhaoshibo-database.md；SQL位于backend/database。管理员无默认公开密码，用CLI+环境变量创建，不在文档或测试输出中泄露有效token/口令。
- 阶段一规划见 docs/stage-01-plan.md 和 docs/stage-01-pages.md；参考图归档到 docs/references/，仅用于设计对照，不得作为运行页面素材。
- 页面规划为11个独立前台页面，后台独立计算；列表、详情、登录和注册必须真实独立实现，不能用弹窗或空页面充数。
- 阶段三已补齐11页：独立列表/搜索由zhao-catalog.js驱动，详情通过id查询API，登录注册经真实接口和/api/me校验；真实收藏只走/api/me/favorites，不恢复旧首页本地收藏作为登录数据。VIP积分和profile足迹等仍是明确标示的课程演示。阶段三证据见docs/stage-03-summary.md及stage-03-evidence，后台UI留待阶段四。
- 阶段四已完成admin/下五页、四实体CRUD和原生SVG统计图，统一使用共用CSS与zhao-admin.js/zhao-admin-fields.js；先/api/me验证admin，管理API独立鉴权，后台401统一清存储跳根登录，普通账号403。新增/api/admin/options只提供表单选项。无公开默认管理员密码，通过scripts/zhao-create-admin.ps1安全交互或原CLI创建；运行库不提交。阶段四证据见docs/stage-04-summary.md。后续不要恢复“后台待完成”旧状态或把SVG说成ECharts。
- 阶段五新增assistant.html（合计12个前台页），首页左上Ai入口；backend/zhao-ai.js仅服务端HTTPS代理，公开演出目录上下文，密钥用环境变量或本机.env，禁止前端密钥/聊天索取。阶段五当时实际云端调用0次，test回复不可作真实AI证据；原证据见docs/stage-05-summary.md。后续真实调用须另存记录，不能回填旧证据；继续保存脱敏提示词，底层模型版本未知不得补造。

- 阶段六完成Chrome/Edge真实浏览器、四宽度及隔离库回归，证据与复测命令见docs/stage-06-summary.md和stage-06-evidence。新增测试不得覆盖历史阶段证据或用户运行库；修复前证据保留。已验证无凭据匿名完整clone并运行main，采用公开Git发布，不等于公网部署。核验JSON为当时提交快照，不能冒称覆盖之后的提交。阶段六当时真实LLM待配置，阶段七报告/本人视频/答辩未完成。
- 2026-12-15起AI默认智谱标准API与glm-4-flash-250414。用户后续明确要求直接配置，已按其确认仅在本机被Git忽略且限制访问的.env保存密钥，重启3000服务并完成一次真实HTTP200问答；脱敏证据见docs/ai-live-evidence，历史test记录不覆盖。密钥不写前端/文档/提示词/日志/Git，也不得加入源码包；因曾在聊天中暴露，仍建议用户撤销并仅在本机更换。后续启动用node --env-file=.env backend/zhao-server.js，不将一次成功泛化为永久可用或生产级安全。
- 使用 HTML5、CSS3 和原生 JavaScript，不使用前端框架、UI 库或 CDN。
- 内容优化后完整演示库为26内容/11分类；原schema+seed为16条基础数据，zhao-content.js在初始化事务内按独立版本只补充一次，数据源为zhao-discovery.json。不得通过清库或每次启动重置完成补数；保留用户编辑/账号/收藏及管理员删除。首页分类和个人服务按用户要求各保留一页，无分页标记。当前导出SQL从全新内存库生成；本机运行库及备份、.env不提交。说明见docs/content-improvements.md；旧阶段证据不回填。
- 自有类名、变量、函数和数据表名以 `zhao` 开头；第三方 SVG symbol 名称和浏览器标准 API 保持原名。
- 所有页面共用 `css/zhaoshibo.css`，脚本放在 `js/`，接口服务和原始数据放在 `backend/`。
- 沿用已有的 `assests/` 资源目录，图片在 `assests/images/`，本地 SVG 图标库在 `assests/fonts/`。
- HTML、CSS、JavaScript、Markdown 文件头注明姓名、学号、时间；JSON 通过首个 `zhaoMeta` 字段记录作者信息。
- 页面主数据由接口返回 JSON，不能将演出卡片数据写死在 HTML 中。
- 采用移动端布局，使用语义化标签、原生按钮、可访问的表单标签和对话框。
- 不伪造真实支付、票务库存、AI 模型调用或 Git 提交记录；演示功能明确说明范围。
- 不修改第三方图标库，不提交 node_modules、密钥和运行时临时文件。
- 自有代码使用UTF-8、语义化HTML、CSS自定义属性与有意义的zhao前缀命名；JavaScript使用const/let、严格等号与原生addEventListener，网络请求处理加载/空/失败状态，数据渲染优先textContent与DOM节点，避免插入不可信HTML。
- 代码延续现有缩进和风格，修改前查适用规则；阶段二SQL访问使用参数化查询，账号/管理员权限必须由服务端校验，不把localStorage标记当鉴权。
