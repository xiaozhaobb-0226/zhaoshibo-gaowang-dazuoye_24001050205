<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->

> 当前Java数据库：12业务表，其中10张正常业务/资源表、2张默认禁用的独立课程样例表；详见`docs/java-database.md`，公开结构/资料SQL在`backend/java/database/`。下文保留原Node.js/SQLite版阶段记录，不是Java版数据源；Java源码包根数据库文档使用当前Java版全文。
# 阶段二数据库文档：大麦网

## 1. 路径与实际运行方式

采用路径A：原生前端 + Node.js内置HTTP服务 + `node:sqlite`真实SQLite文件。开发环境Node.js v26.13.1；当前SQLite运行时版本为3.54.1。无需npm运行依赖，但不能再用Node.js 18运行这版后端。

默认数据库位置：`backend/storage/zhao-damai.sqlite`。首次启动自动建表并导入已提交的SQL，后续启动保留数据；不再逐请求读取旧JSON文件。可使用 `ZHAO_DB_PATH` 指定独立数据库路径。`backend/storage/` 已被Git忽略，不发布本地账号或会话。

原始 `backend/data/*.json` 仍保留为原型迁移输入及审计依据，不是当前运行时的数据源。主实体拆分为真实表，演出与场馆列表/详情/搜索在SQL查询层完成；静态界面配置、演示权益与示例个人资料存入 `zhao_config`，不声称它们已变成真实会员或订单业务。

## 2. 重建步骤与文件执行顺序

### 2.1 推荐：自动初始化

```powershell
node backend/zhao-server.js
```

初始化调用 `backend/zhao-database.js`，在事务内依次执行：

1. `backend/database/zhao-schema.sql`：创建8张表、约束、索引。
2. `backend/database/zhao-seed.sql`：按依赖顺序导入所有表测试数据，设置模式版本1。
3. `backend/database/zhao-content.js`按独立内容版本标记一次性导入`backend/data/zhao-discovery.json`中的10条新增教学活动与缺失的喜剧分类；使用参数化写入，不覆盖既有记录、账户或收藏。
4. 提交事务；任何一步失败回滚。已有版本1的库不重复导入基础seed，已完成内容补充的库不重复添加；管理员之后删除的示例也不会在重启时复活。

不能直接把种子SQL反复追加到已有数据库，因为主键会冲突。重新演示请使用新的 `ZHAO_DB_PATH`，不要删除原库里的真实修改。

### 2.2 单文件SQL导出

`backend/database/zhao-export.sql` 是从真实的已初始化SQLite种子库导出的结构与数据，包含事务、表和索引，可直接在空SQLite数据库中执行。当前包含schema+基础seed+一次性内容补充的结果，共26条内容、11分类；与完整自动初始化结果一致，不再等同于单独执行旧版seed；已检查外键和完整性。该导出始终从全新内存演示库生成，不导出用户运行库。

可使用SQLite命令行（若另行安装）：

```sh
sqlite3 zhao-restored.sqlite ".read backend/database/zhao-export.sql"
```

没有sqlite3命令也可用现有Node运行时：

```js
const zhaoFs = require('node:fs');
const { DatabaseSync: zhaoDatabase } = require('node:sqlite');
const zhaoDb = new zhaoDatabase('zhao-restored.sqlite');
zhaoDb.exec(zhaoFs.readFileSync('backend/database/zhao-export.sql', 'utf8'));
console.log(zhaoDb.prepare('PRAGMA foreign_key_check').all());
console.log(zhaoDb.prepare('PRAGMA integrity_check').get());
zhaoDb.close();
```

`node backend/database/zhao-export.js --demo` 可向标准输出重新导出新的纯种子库；只允许CLI的 `--demo` 路径，防止误将本机用户与有效会话导出提交。运行器的数据库还原检查使用真实SQL，不是根据JSON模拟“恢复成功”。

### 2.3 种子再生成工具

`backend/database/zhao-build-seed.js` 从原始JSON转成SQL，并使用Node加密随机数生成样例账号的盐与未知口令哈希。仅在有意更新种子时使用；重生成会改变样例哈希，之后需同步重生成导出并重新验证。正常启动只执行已提交SQL，不运行此生成器。

## 3. 实体关系

```text
zhao_categories 1 -- N zhao_events
zhao_categories 1 -- N zhao_live_posts
zhao_venues     1 -- N zhao_events（演出可无场馆关联）
zhao_users      1 -- N zhao_live_posts（作者）
zhao_events     1 -- N zhao_live_posts
zhao_users      1 -- N zhao_sessions
zhao_users      N -- N zhao_events（通过zhao_favorites）
zhao_config     站点静态配置与明确标注的演示资料
```

演出引用分类、场馆，图文引用作者/演出/分类，删除被引用的主实体由外键RESTRICT拒绝（HTTP409）；用户删除级联清理会话和收藏，演出删除级联清理收藏。若用户或演出仍被图文引用，则保留引用保护，不能强制删除。

## 4. 数据字典

全部表及字段以 `zhao_` 开头，表为SQLite STRICT表。未注明可空的字段均为NOT NULL；TEXT主键由接口校验为小写字母数字/连字符/下划线，普通新建用户使用UUID。SQL是字段与约束的最终依据。

### 4.1 zhao_categories：演出分类

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_id | TEXT PK | 分类ID，如concert |
| zhao_name | TEXT UNIQUE，长度1–40 | 分类名称 |
| zhao_sort | INTEGER，默认0，>=0 | 导航排序 |

基础seed含10条：concert、theater、movie、park、sport、festival、live、dance、crosstalk、music。2026-12-15内容补充新增comedy，完整初始化为11分类，首页十项导航均有对应内容；同名自定义分类存在时复用其ID，不强制改写用户分类。

### 4.2 zhao_users：账号与作者

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_id | TEXT PK | 用户/作者标识 |
| zhao_username | TEXT UNIQUE COLLATE NOCASE | 用户名，接口要求字母开头4–32字符 |
| zhao_email | TEXT UNIQUE COLLATE NOCASE | 邮箱，接口校验格式 |
| zhao_display_name | TEXT | 昵称 |
| zhao_password_salt | TEXT | 独立随机16字节盐的hex |
| zhao_password_hash | TEXT | scrypt派生64字节hex，不是明文 |
| zhao_role | TEXT，user/admin，默认user | 服务端角色 |
| zhao_active | INTEGER，0/1，默认1 | 是否启用 |
| zhao_created_at | TEXT | ISO8601 UTC创建时间 |

种子6条：winwin、maizi、tide、rock、stage、zhao-demo，为图文作者和关联样例。不存在默认管理员或公开可登录默认密码；生成样例哈希使用的随机原文已丢弃，不能拿资料页显示的姓名视为已登录。

### 4.3 zhao_venues：影院与场馆

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_id | TEXT PK | 场馆ID |
| zhao_type | TEXT，cinema/venue | 影院或场馆 |
| zhao_name | TEXT | 名称 |
| zhao_city | TEXT | 城市 |
| zhao_district | TEXT | 区域 |
| zhao_brand | TEXT | 影院品牌或场馆类型 |
| zhao_address | TEXT | 地址 |
| zhao_distance_m | INTEGER，>=0 | 演示距离，单位米；接口返回km |
| zhao_price_cents | INTEGER，>=0 | 演示起价，单位分 |
| zhao_member_price_cents | INTEGER，可空，>=0 | 演示会员起价，单位分 |
| zhao_recommended | INTEGER，0/1 | 是否推荐 |
| zhao_offers | TEXT，合法JSON数组 | 优惠标签字符串数组 |
| zhao_services | TEXT，合法JSON数组 | 服务标签字符串数组 |
| zhao_description | TEXT | 完整场馆介绍 |
| zhao_hours | TEXT | 营业时间或场次说明 |
| zhao_created_at | TEXT | ISO8601 UTC创建时间 |

种子12条（7家影院、5个场馆），大连10条、北京2条。距离为示例，未进行GPS计算；接口 `json_each` 查询多个服务条件是否全部匹配。

### 4.4 zhao_events：演出与电影

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_id | TEXT PK | 演出或电影ID |
| zhao_category_id | TEXT FK -> zhao_categories | 必填分类 |
| zhao_venue_id | TEXT 可空FK -> zhao_venues | 场馆关联 |
| zhao_kind | TEXT，event/movie，默认event | 内容类型 |
| zhao_title | TEXT | 标题 |
| zhao_tag | TEXT | 卡片分类文案 |
| zhao_image | TEXT | 本地图片文件名，写接口拒绝远程URL/路径穿越 |
| zhao_price_cents | INTEGER，>=0 | 起价，单位分 |
| zhao_city | TEXT | 城市，可为空串（电影） |
| zhao_venue_text | TEXT | 场馆展示文案 |
| zhao_date | TEXT，可空 | YYYY-MM-DD演出日期，写接口检查有效日历日期 |
| zhao_description | TEXT | 完整详情正文 |
| zhao_badge | TEXT，默认空串 | 优惠角标 |
| zhao_extra | TEXT，合法JSON对象 | 可选按钮文字、预售标识、演示想看文案 |
| zhao_created_at | TEXT | ISO8601 UTC创建时间 |

基础seed为16条：11场演出+5部电影。2026-12-15补充10场虚构教学活动，完整初始化为26条：21场演出+5部电影。金额使用整数分，接口换算为元；新条目明确标注教学演示，使用本地无文字原创插画。已存在的场馆可关联，不存在时FK为NULL并保留展示文案，不创建虚假的场馆主记录。

### 4.5 zhao_live_posts：现场图文

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_id | TEXT PK | 图文ID |
| zhao_author_id | TEXT FK -> zhao_users | 作者 |
| zhao_event_id | TEXT FK -> zhao_events | 相关演出 |
| zhao_category_id | TEXT FK -> zhao_categories | 内容分类 |
| zhao_title | TEXT | 图文标题 |
| zhao_body | TEXT | 正文 |
| zhao_image | TEXT | 本地配图文件名 |
| zhao_likes | INTEGER，默认0，>=0 | 样例基础点赞 |
| zhao_top | INTEGER，0/1，默认0 | 精选标记 |
| zhao_extra | TEXT，合法JSON对象 | 话题、样例讨论数、头像颜色等展示信息 |
| zhao_created_at | TEXT | ISO8601 UTC创建时间 |

种子8条，接口JOIN账号与演出，作者名/关联演出改动会反映在列表中。浏览器原有本地点赞与关注尚未迁移为真实社交写接口，不夸大为完成社区后台。

### 4.6 zhao_favorites：收藏关联

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_user_id | TEXT FK -> zhao_users | 所属用户 |
| zhao_event_id | TEXT FK -> zhao_events | 收藏内容 |
| zhao_created_at | TEXT | ISO8601 UTC时间 |

联合主键 `(zhao_user_id, zhao_event_id)` 禁止重复收藏。种子1条（zhao-demo -> music-moon）。认证API从Bearer会话取得用户ID，不允许请求体指定他人的用户ID。前台现有localStorage收藏仍是兼容旧原型，在后续登录页面完成时接入此API。

### 4.7 zhao_sessions：登录会话

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_token_hash | TEXT PK | 随机令牌的SHA256，不存原令牌 |
| zhao_user_id | TEXT FK -> zhao_users | 用户 |
| zhao_expires_at | INTEGER，>=0 | 到期Unix毫秒时间 |
| zhao_created_at | TEXT | ISO8601 UTC创建时间 |

种子1条不可用的过期会话（expires=0）用于说明字段与提供每表测试数据。登录生成32字节随机Bearer令牌，有效8小时；服务端用哈希查库，每次重新校验账号启用状态和角色；退出删除当前会话，管理端改密码/角色/启用状态会撤销该账号会话。

### 4.8 zhao_config：站点配置与原型兼容资料

| 字段 | 类型/约束 | 含义 |
| --- | --- | --- |
| zhao_key | TEXT PK | 配置名 |
| zhao_value | TEXT，合法JSON | 配置值 |

基础seed含6条：zhao_schema_version、zhao_home、zhao_venues、zhao_live、zhao_profile、zhao_vip。完整初始化另有zhao_discovery_content_version=1，记录一次性内容补充是否完成。主实体列表不塞进config；不保存密钥，不把公开/api/profile当真实账号，真实当前用户通过受保护的/api/me返回。

## 5. 索引、查询与安全约定

- 索引：演出分类+城市、演出场馆、场馆城市+类型、图文作者、会话过期时间；用户名/邮箱/分类名唯一约束自动建立唯一索引。
- 分页由SQL `COUNT(*)` 和 `LIMIT/OFFSET` 实现；关键词使用参数绑定，LIKE中特殊字符被转义；排序字段来自固定白名单，表名也只来自固定内部映射。
- 注册只能创建普通用户，拒绝zhaoRole等越权字段。认证接口限制每IP每15分钟40次请求，15秒请求超时，JSON体限64KiB；公开部署前还应增加HTTPS、反向代理配置、持续审计和更完善的分布式限流。
- 密码scrypt参数：N=16384、r=8、p=1、派生64字节、每账号随机16字节盐，使用timingSafeEqual比较；密码需8–72字符且包含字母与数字。
- `.env`、有效口令、Bearer原令牌和运行库不提交Git；SQL导出仅来自纯种子演示库，测试报告脱敏。

## 6. 管理员创建（无默认口令）

在PowerShell中临时设置私有口令，再运行本地命令：

阶段四新增双次隐藏密码的交互入口，可在根目录直接执行`powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\zhao-create-admin.ps1`。脚本仅临时传环境变量给原有CLI，finally恢复环境，不打印密码，也不覆盖现有账号。创建后在`/login.html?return=admin/index.html`登录。必须使用与运行服务相同的ZHAO_DB_PATH。下方手动命令仍有效。

```powershell
$env:ZHAO_ADMIN_USERNAME='zhao_admin'
$env:ZHAO_ADMIN_EMAIL='admin@example.invalid'
$zhaoSecret=Read-Host '请输入新管理员密码' -AsSecureString
$env:ZHAO_ADMIN_PASSWORD=[System.Net.NetworkCredential]::new('', $zhaoSecret).Password
try { node backend/database/zhao-admin.js }
finally { Remove-Item Env:ZHAO_ADMIN_PASSWORD -ErrorAction SilentlyContinue }
```

必须使用与服务相同的ZHAO_DB_PATH。命令不覆盖既有用户，也不直接向公开注册API传管理员角色；口令不打印到日志，勿写入README或提交记录。测试运行器使用独立临时数据库、随机管理员口令，不污染默认数据库。

## 7. 验证与阶段边界

真实Newman测试记录见 `docs/stage-02-evidence/zhao-api-results.json`。72次HTTP请求、165条集合断言，以及SQL恢复、哈希/会话、重启持久化、过期/私有路径/请求限制等4项补充检查通过。现有四个已完成页面在SQLite服务下复测16种页面/屏宽组合，无资源或JS错误。

以上测试结果为阶段二历史交付。阶段三已完成11个前台页面，阶段四已完成五个后台页面、四实体管理、登录鉴权和SVG统计图；没有修改原表结构或重置运行库。最新操作与SQL验证证据见docs/stage-04-summary.md及stage-04-evidence，不能将VIP演示配置当真实会员或票务数据。
