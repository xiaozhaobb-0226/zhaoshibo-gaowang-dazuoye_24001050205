<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->
# 大麦移动端课程项目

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

阶段一现已开展并整理交付，二至七仍是后续安排，不是完成声明。按真实进度验证并提交，已有实现如实记录为开发基线，不补造过去的阶段记录。当前 Git 已初始化，分支 main 跟踪 origin/main，基线及原始参考图已分次提交并推送；后续继续按功能增量提交。

## 阶段一交付入口

- `docs/stage-01-plan.md`：选题说明、移动端选择、路径A决策、架构、资源规范、阶段边界及验收清单。
- `docs/stage-01-pages.md`：11个前台页面及独立后台页面规划，含层级、必选项、当前状态和跳转关系。
- `docs/references/README.md`：五张用户原始参考图的来源、尺寸、用途与SHA256；图片仅作对照，不用于页面拼贴。
- `agents.md`：命名、目录、代码风格、阶段提交及安全约定。
- 已有成果基线为 `6817924`，参考图归档为 `cf8b1b7`；本次规划另作阶段一文档提交，不混充历史开发记录。

## 技术路径与当前架构

已落实路径A：在现有原生前端与Node.js HTTP服务基础上接入SQLite真实数据库，不另建项目。阶段二完成实体、迁移SQL、认证和管理API、真实查询统计；阶段三/四继续完成对应前台和后台UI。

现有运行链路为：HTML/CSS/原生JavaScript -> fetch请求 -> Node.js参数校验/登录与角色鉴权 -> 参数化SQL查询SQLite -> 统一JSON响应。原页面和素材保留，公开原型数据与受保护账号接口明确分开。

## 当前进度

**阶段二已接入真实SQLite**：运行接口不再逐请求读取原型JSON。当前后端具备演出列表/详情/搜索、分类、影院场馆查询、注册登录、用户会话、收藏、4实体管理员CRUD/搜索分页和统计接口。登录注册页、后台管理页、真实账号与原型UI整合仍待阶段三/四；VIP仍为草稿。下方早期页面说明中的“JSON原型”“本地数据”描述保留为历史背景，当前后端以本节和阶段二文档为准。

### 阶段二交付

- `docs/stage-02-summary.md`：阶段要求对照与实际完成边界。
- `24001050205-zhaoshibo-database.md`：8张表字段、关系、种子与重建说明。
- `24001050205-zhaoshibo-interface.md`：公开/认证/管理接口及请求响应契约。
- `backend/database/zhao-schema.sql`、`zhao-seed.sql`、`zhao-export.sql`：结构、测试数据和完整SQL导出。
- `docs/zhao-stage02.postman_collection.json`、`docs/stage-02-examples.md`：可导入集合与72项实际请求/响应示例。
- `docs/stage-02-evidence/index.html`：双击查看真实脱敏Newman报告及8张截图；72请求、165断言和4项额外数据库检查通过。截图不是Postman/Apifox桌面窗口，若要求客户端界面可导入同一集合补截。

《高级网页设计I》课程项目，按用户提供的页面参考图实现。当前完成首页、影院·场馆页、现场页与我的页，不代表指导书规定的完整八页面、登录注册、后台管理和 LLM 功能均已完成。VIP 页在切换任务前仅建立了结构和数据草稿，尚未完成，主导航暂保留原会员说明入口。

## 本地运行

需要 Node.js 26.x（本机验证v26.13.1，内置node:sqlite），无需安装 npm 运行依赖。

首次获取项目可先执行 `git clone https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`，再 `cd zhaoshibo0205-gaowang`，按下方命令启动。首次启动在backend/storage中建库并导入SQL，后续启动保留修改；不要使用Live Server代替此后端。

运行库为 `backend/storage/zhao-damai.sqlite`，已忽略提交。可用 `$env:ZHAO_DB_PATH='E:/temp/zhao-demo.sqlite'` 指定新的隔离库；不要覆盖个人运行库。管理员没有公开默认密码，按数据库文档使用环境变量和 `node backend/database/zhao-admin.js` 创建。SQL导出仅为种子演示库，不包含本机账号或有效会话。

```sh
node backend/zhao-server.js
```

浏览器打开 `http://127.0.0.1:3000`。建议使用开发者工具的移动设备模式，宽度 390–560 像素；页面也兼容 320 像素小屏，桌面端居中显示。不要直接双击 HTML，也不要只用 Live Server，因为页面数据需要本地 `/api/home` 接口。

影院·场馆页：`http://127.0.0.1:3000/venues.html`，也可从首页底部“影院 · 场馆”进入。修改服务端代码后需要重启 Node.js 服务。

如 3000 端口被占用，可在 PowerShell 中运行 `$env:PORT=3001; node backend/zhao-server.js`。按 Ctrl+C 停止服务。

## 结构与技术

```text
index.html                       首页结构和本地 SVG symbol 引用
venues.html                      独立影院·场馆列表页
css/zhaoshibo.css                 共用外部 CSS、移动端布局、动画
js/zhao-home.js                   数据渲染与原生 JavaScript 交互
js/zhao-venues.js                 影院·场馆筛选、分页、详情预览
assests/fonts/                   用户提供的本地 iconfont SVG 图标库
assests/images/                  用户提供的本地海报
backend/zhao-server.js            Node.js 内置 HTTP 服务与首页接口
backend/zhao-api.js               公开/认证/收藏接口及原页面兼容响应
backend/zhao-admin-api.js         管理员CRUD/搜索分页与统计接口
backend/zhao-repository.js        SQL查询与实体映射
backend/zhao-database.js          SQLite初始化、连接、配置和记录映射
backend/zhao-security.js          密码哈希、会话、请求校验
backend/zhao-validation.js        业务字段与外键/本地图片校验
backend/database/                schema、seed、完整SQL导出及管理员CLI
backend/storage/                 本地运行SQLite（Git忽略）
backend/data/                    原型JSON迁移来源，不是运行查询数据源
scripts/                         阶段二集合、接口、报告及浏览器验证脚本
agents.md                        项目命名、目录和代码约定
```

保留原资源目录拼写 `assests`，未移动或修改用户提供的图片及图标库。分类导航 10 处与底部导航 5 处全部使用该目录 `fonts/iconfont.js` 中的 SVG symbol，通过 `<svg><use href="#icon-…"></use></svg>` 引用，不使用 emoji 或截图代替导航图标。

## 首页功能

- JSON 接口驱动的演出列表、电影列表及两个推广位。
- 关键词搜索，支持标题、分类、城市和场馆；空结果提示与清除筛选。
- 十个分类入口及分类筛选；电影入口滚动定位到电影区。
- 城市选择、同城筛选、城市偏好持久化。
- 卡片、推广位与购票按钮打开详情弹窗；URL `?id=anpu` 可直接展示对应详情。
- 收藏、取消收藏、我的收藏入口及 localStorage 持久化。
- 全部演出、全部电影、场馆列表、Livehouse、会员说明和本地观演指南。
- 横向滑动卡片、键盘左右滚动、滚动监听和返回顶部。
- 卡片悬停过渡、列表进入动画、弹窗进入动画、提示消息动画；尊重减少动态效果偏好。
- 数据加载失败时提供提示和重试，不暴露后端源码与原始数据文件。

参考图含部分电影与艺人影像混排，页面沿用用户海报复现排版。票价、时间、上映信息均为演示，不提供真实购票、支付或实时票务。观演小助手为本地规则筛选，未调用大模型，不可作为指导书“实际 LLM 调用”完成项。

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

上述为页面兼容接口。阶段二已迁移真实SQLite，并新增演出查询、认证、收藏和管理员接口，完整契约见根目录interface文档。首页和影院详情目前仍为弹窗预览，不替代完整项目要求的独立详情页。

## 现场页

入口为 `http://127.0.0.1:3000/live.html`，首页与影院·场馆页底栏的“现场”均跳转至该独立页面；原 `index.html?tab=live` 入口也兼容跳转。

- 页面：`live.html`；脚本：`js/zhao-live.js`；样式仍共用 `css/zhaoshibo.css`。
- 接口：`GET /api/live`，无参数，响应统一为 `{ "code": 0, "message": "ok", "data": { "zhaoMeta": {}, "zhaoCategories": [], "zhaoRanking": [], "zhaoActivities": [], "zhaoPosts": [] } }`；支持 HEAD。数据来源为 `backend/data/zhao-live.json`。
- `zhaoPosts` 的 `zhaoId` 唯一，`zhaoAuthorId` 关联本地关注，`zhaoEventId` 关联首页演出；主内容由接口 JSON 驱动，而非写死在 HTML。
- 包含热榜、每日福利说明、热门活动轮播、关注/推荐/顶级现场选项卡、横向分类、双列图文流、加载更多、点赞、关注、详情及演出跳转。
- 点赞与关注通过 localStorage 持久化；热榜加热及每日福利体验按上海时区的自然日记录，全部为本地体验，不影响真实平台，也不发放优惠券。
- 图文详情支持 URL：`live.html?id=chun-first`；选项卡支持左右方向键/Home/End；详情支持 Escape 关闭。
- 轮播每6秒切换，悬停、聚焦、手动选页、页面隐藏时停止，减少动态效果偏好下不自动轮播。
- 现有资源没有参考图的现场照片或视频，卡片因此使用已提供的本地海报，并明确标注“图文”；预览按钮不冒充视频播放。顶部舞台氛围图为本地原创 SVG，文字使用 HTML。
- 作者、热度、讨论、点赞为课程样例，并非真实用户互动数据。接口仍是 JSON 演示路径，不代表完成真实数据库、登录鉴权或社区发布后台。

## 我的页

入口为 `http://127.0.0.1:3000/profile.html`，首页、影院·场馆与现场页底栏的“我的”均可进入。旧入口 `index.html?tab=profile` 也跳转至独立个人中心。

- 页面为 `profile.html`，脚本为 `js/zhao-profile.js`，复用 `css/zhaoshibo.css`；头像为本地原创企鹅 SVG，不是参考图原照片。底栏继续使用原本地 iconfont SVG，个人服务图标使用自绘本地 SVG sprite。
- `GET /api/profile`（支持 HEAD，无参数）返回 `{ "code": 0, "message": "ok", "data": { "zhaoMeta": {}, "zhaoUser": {}, "zhaoFootprints": [], "zhaoSouvenirs": [], "zhaoCoupons": [], "zhaoMessages": [], "zhaoRecommendations": [], "zhaoActivities": [] } }`，并包含会员说明文案 `zhaoVipDescription`。原数据为 `backend/data/zhao-profile.json`。
- 页面同时请求 `/api/home` 与 `/api/live`，通过演出 ID 关联海报、推荐和足迹，通过作者 ID 联动现场关注；主列表由 JSON 渲染，不写死卡片内容。
- “想看”读取首页 `zhao-favorites` 收藏，“关注”读取现场 `zhao-live-following`，支持在个人中心取消收藏/关注；数量按有效实际本地记录计算，不硬凑参考图中的数字。不同标签页的本地修改通过 storage 事件同步。
- 支持演示昵称编辑与长度校验、演示地址备注、消息已读状态、徽章本地展示状态、专属推荐/动态选项卡及键盘切换、订单和票夹空状态、卡券说明、关联演出跳转。
- `profile.html?action=favorites`、`?action=following`、`?action=messages` 可直接打开对应面板。
- `zhao-profile-preferences` 仅存放本机昵称、虚构地址备注、徽章展示和已读偏好；设置中的重置需要确认，只重置这些字段，不删除首页收藏和现场关注。
- 这是课程演示账号，不是登录态或身份认证；足迹、纪念票、卡券和动态为明确标注的样例，订单为空。未提供真实下单、支付、身份证存储、视频上传、现金奖励、人工客服或商城交易。
- 观演人/地址表单仅用于虚构资料演示，请勿输入身份证、真实住址或其他敏感信息；完整项目仍需另行实现服务端登录鉴权及合规的数据保护。

## 交付待办

尚需完成完整站点其余页面、独立详情页、后台管理UI、登录注册UI与真实用户状态整合、LLM、项目报告和演示视频。参考图已归档，阶段二数据库、独立详情API、CRUD API、注册登录API及接口/数据库文档已完成；提示词按真实进度已累计10条，不补造记录。代码已持续推送Gitee，是否公开可匿名clone仍以平台权限核验为准，不把本机认证push成功当作已完成公开发布。
