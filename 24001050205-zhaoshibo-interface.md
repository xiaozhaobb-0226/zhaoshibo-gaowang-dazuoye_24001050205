<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 大麦网统一接口文档

赵士渤，24001050205；同一套原生前端＋Spring Boot/MyBatis-Plus/MySQL/Redis同时用于两门课程。本文件是现行完整接口设计，旧Node/SQLite接口只在Git及有日期的阶段记录追溯，不再指导启动或账号使用。

## 1. 服务、格式与统计

- 本机默认基地址`http://127.0.0.1:8081`，同源HTML/静态资源/API；启动配置见`docs/runtime-guide.md`，不运行3000端口的另一套业务服务器。
- Swagger入口`/swagger-ui.html`，OpenAPI为`/v3/api-docs`。当前默认契约**43个业务路径、47个HTTP操作**，按方法计数，通用实体占位路径不按实体展开重复计数；静态HTML/字体映射不计业务接口。
- 成功HTTP200：`{"code":0,"message":"ok","data":{...}}`；错误保持真实HTTP状态，如401：`{"code":401,"message":"请先登录","data":null}`。注册/新增/删除当前均返回200，不沿用旧201说明。
- 请求JSON为UTF8，使用`Content-Type: application/json`；上传例外使用multipart，字段`zhaoFile`。未知JSON字段400拒绝，不能传隐藏角色/哈希强行赋值。
- 分页结构为`zhaoList/zhaoTotal/zhaoPage/zhaoSize`；page默认1且1—1000000，size默认6且1—50，关键词及普通筛选文本最多60字符。分类/轮播/收藏等非分页读取按相应列表返回，不杜撰分页字段。
- API响应设置`Cache-Control: no-store`；这不等于服务端Redis分类缓存失效。异常与网络失败不得在前台冒充空列表/登录成功。
- 请求集合：`docs/zhao-unified.postman_collection.json`，与47操作契约一致，无有效口令/JWT，默认拦截写操作和所有云端AI调用。它是调试目录，不是已逐条在Postman/Apifox运行的证据。

## 2. 唯一账号、JWT与权限

### 登录保持

1. 注册只创建普通账号，MySQL存BCrypt哈希，不保存明文；无公开默认管理员密码，管理员由本人初始化。
2. 登录成功data为`zhaoToken/zhaoExpiresAt/zhaoUser`；JWT含issuer=`zhao-damai-web`、sub、jti、exp，返回到期时间为Unix毫秒。Redis对应jti会话约8小时TTL；签名及当前数据库账号/启用状态/密码角色指纹由服务端校验。
3. 后续请求携带`Authorization: Bearer <本机实际登录返回的JWT>`。不得把旧64位hex令牌、localStorage里的角色标记、URL用户ID当凭据。
4. 前台未勾选“记住登录”存sessionStorage，勾选存localStorage；只存JWT及到期时间。过期/残缺/旧格式记录清理，刷新仍须调用真实接口，浏览器有效期检查不代替服务端鉴权。
5. 正常注销删除对应Redis会话；改密/改角色后旧指纹失配，所有旧JWT后续401；禁用/删除用户也失效。旧Redis键可能按原TTL过期，不声称已主动扫描删除所有设备键。
6. 前台请求层只发送本项目同源API、禁止重定向携带凭据；规范化Authorization，忽略调用方另塞的认证头。站点脚本仍须避免XSS，当前本机HTTP不等于公网生产安全。

### 401与403

- 私有路径`/api/me`及子路径、`/api/orders`及子路径、`/api/auth/logout`、POST评价在Spring实际匹配路由后统一先验身份，再绑定JSON参数；匿名发送缺字段或破损JSON也先401。管理接口先管理员校验；不只按原始URI前缀判断，编码/矩阵参数不能绕过。
- 401表示凭据无效；前台清除两种存储、隐藏管理工作区并仅跳根登录一次，保留安全的站内return。即使401正文不是JSON也执行清理；迟到的旧会话401不清除刚建立的新会话。登录口令错误401只在表单报错，不触发循环跳转或抹除其他有效会话。
- 403表示有效用户权限不足；不注销本人有效登录，不当作401。普通用户后台显示无权限并隐藏管理操作；当前密码错误的账号编辑403显示错误，不丢登录。
- return仅允许明确的本站前后台页面，拒绝外站、脚本地址及login/register循环目标。跨标签localStorage变化使私有页面重新校验；浏览器历史缓存恢复私有页也刷新，不能长留上一账号资料。
- 用户自助接口不接收用户ID/角色；订单/收藏始终从JWT取本人，其他人的订单详情404。API权限不依赖按钮隐藏。

## 3. 47个实际HTTP操作

权限“公开”不等于无参数校验/限流；“本人”为JWT账号，“管理员”为服务端角色。以下来自同一源码隔离运行的实际OpenAPI，原8081已按用户再次授权重启，另有只读复核记录。

| 方法 | 路径 | 功能 | 权限 |
| --- | --- | --- | --- |
| DELETE | `/api/admin/{zhaoEntity}/{zhaoId}` | 删除可删除实体，引用约束保护业务数据 | 管理员 |
| GET | `/api/admin/{zhaoEntity}/{zhaoId}` | 后台读取实体完整信息 | 管理员 |
| GET | `/api/admin/{zhaoEntity}` | 后台实体列表、搜索与MyBatis-Plus分页 | 管理员 |
| PUT | `/api/admin/banners/{zhaoId}` | 编辑轮播图 | 管理员 |
| POST | `/api/admin/banners` | 新增轮播图 | 管理员 |
| PUT | `/api/admin/categories/{zhaoId}` | 编辑分类并清除Redis缓存 | 管理员 |
| POST | `/api/admin/categories` | 新增分类 | 管理员 |
| PUT | `/api/admin/events/{zhaoId}` | 编辑内容，按行锁与订单名额操作互斥 | 管理员 |
| POST | `/api/admin/events` | 新增有来源信息的演出内容 | 管理员 |
| POST | `/api/admin/files` | 上传图片：内容校验、重编码、UUID命名 | 管理员 |
| GET | `/api/admin/options` | 表单分类、场馆、内容和本地图片选项 | 管理员 |
| PUT | `/api/admin/orders/{zhaoId}/status` | 确认、完成或取消真实预约订单 | 管理员 |
| GET | `/api/admin/stat/overview` | 数据库聚合统计，驱动前台仪表盘 | 管理员 |
| PUT | `/api/admin/users/{zhaoId}` | 编辑用户及角色状态 | 管理员 |
| POST | `/api/admin/users` | 管理员新增用户，BCrypt密码存储 | 管理员 |
| PUT | `/api/admin/venues/{zhaoId}` | 编辑场馆 | 管理员 |
| POST | `/api/admin/venues` | 新增有来源的真实场馆 | 管理员 |
| PUT | `/api/admin/videos/{zhaoId}` | 编辑本地视频资料 | 管理员 |
| POST | `/api/admin/videos` | 新增具有来源与授权的本地视频 | 管理员 |
| POST | `/api/ai/chat` | 服务端真实模型问答，密钥不进入前端 | 公开 |
| GET | `/api/ai/status` | AI配置状态，不返回密钥 | 公开 |
| POST | `/api/auth/login` | 登录并建立Redis会话，返回JWT | 公开 |
| POST | `/api/auth/logout` | 注销当前JWT会话 | 本人 |
| POST | `/api/auth/register` | 注册普通用户 | 公开 |
| GET | `/api/banners` | 启用的轮播图 | 公开 |
| GET | `/api/categories` | 分类列表，Redis缓存60秒 | 公开 |
| GET | `/api/events/{zhaoId}` | 按URL编号查询完整内容 | 公开 |
| GET | `/api/events/search` | 演出列表及关键词搜索、筛选、分页 | 公开 |
| GET | `/api/events` | 演出列表及关键词搜索、筛选、分页 | 公开 |
| GET | `/api/home` | 首页演出、电影及轮播数据 | 公开 |
| DELETE | `/api/me/favorites/{zhaoId}` | 取消本人想看收藏 | 本人 |
| GET | `/api/me/favorites` | 本人想看收藏 | 本人 |
| POST | `/api/me/favorites` | 添加想看收藏 | 本人 |
| PUT | `/api/me/password` | 验证旧密码修改本人密码，所有旧JWT因密码指纹变化失效 | 本人 |
| PUT | `/api/me/profile` | 修改本人昵称和联系邮箱，验证当前密码；不代表邮箱已验证 | 本人 |
| GET | `/api/me` | 获取当前用户 | 本人 |
| POST | `/api/orders/{zhaoId}/cancel` | 取消本人待确认订单并归还名额 | 本人 |
| GET | `/api/orders/{zhaoId}` | 本人订单详情，防止越权读取 | 本人 |
| GET | `/api/orders` | 本人订单列表、搜索和分页 | 本人 |
| POST | `/api/orders` | 创建实际预约订单，事务扣减名额，幂等重试 | 本人 |
| GET | `/api/reviews` | 真实已完成订单的评价列表 | 公开 |
| POST | `/api/reviews` | 对本人已完成订单提交一次评价 | 本人 |
| GET | `/api/system` | 系统运行方式和业务范围 | 公开 |
| GET | `/api/venues/{zhaoId}` | 场馆详情 | 公开 |
| GET | `/api/venues/search` | 场馆列表及搜索分页 | 公开 |
| GET | `/api/venues` | 场馆列表及搜索分页 | 公开 |
| GET | `/api/videos` | 有来源及授权说明的本地真实演出影像 | 公开 |

通用管理实体白名单：`events/categories/venues/users/banners/orders/reviews/videos`。订单通过状态操作保留记录，不物理删除；真实评价由本人已完成订单产生，后台不伪造新增口碑。第7项已移除历史样例路由、Mapper、运行实体、开关和后台表单；两张历史表及既有数据保留，不计真实统计、不导出。`/api/system.zhaoExamplesEnabled`固定false，仅兼容既有调用者，旧配置true也不能重新启用；未匹配方法按普通已移除路由404/405处理。详见`docs/admin-business-unification.md`。

## 4. 列表、搜索与URL详情

| 接口 | 查询参数及返回 |
| --- | --- |
| GET /api/events、/api/events/search | page/size/kw，kind=event/movie/all（默认event），category/city/venue（结构化场馆ID），minPrice/maxPrice，sort=recommended/price/date；返回统一分页 |
| GET /api/events/{zhaoId} | URL中的实际ID，一份模板加载多条记录，返回完整描述、来源、档期等；不存在404 |
| GET /api/venues、/api/venues/search | page/size/kw/type/city/district/brand；未知地址可空串，不返回虚构距离或影院票价 |
| GET /api/venues/{zhaoId} | 结构化场馆详情，不存在404 |
| GET /api/videos | page/size；本地影像文件名、封面、创作者、来源和使用限制，不冒充具体在售演出现场 |
| GET /api/reviews | page/size/event；返回真实已完成订单评价、作者昵称/内容标题；真实表空则真实空态 |
| GET /api/orders | JWT本人，page/size/kw；金额/标题/图片是预约时快照 |
| GET /api/admin/{zhaoEntity} | 管理员，page/size/kw；按内容/轮播/订单/视频标题、用户名、评价正文或分类/场馆名称搜索；不支持前台专属价格/分类筛选，普通账号403 |

金额为JSON数字/数据库DECIMAL元，不沿用旧SQLite整数分说明。`zhaoPriceKnown`为真正JSON boolean；false时0仅占位，不能显示免费；价格筛选及price排序排除未知价。minPrice/maxPrice为0—1000000、最多2位小数，最低不能超过最高。档期`zhaoSchedule`为原文，`zhaoDate`可null；`zhaoVenueId`可null。`zhaoSourceUrl/zhaoOfficialUrl/zhaoSourceNote`保存来源与快照限制，不代表实时在售或官方授权。完整字段见根数据库设计。

## 5. 登录、注册、账号请求体

| 接口 | JSON字段与校验 |
| --- | --- |
| POST /api/auth/register | zhaoUsername：字母开头4—32位字母数字下划线；zhaoPassword：8—72位可见ASCII且含字母/数字；zhaoEmail：有效格式≤100；zhaoDisplayName：trim后≥2、≤32。不能指定role/active/id/hash |
| POST /api/auth/login | zhaoUsername、zhaoPassword；登录失败统一401，不区分账号不存在/口令错误；成功data含JWT/到期时间/安全用户 |
| POST /api/auth/logout | 无JSON体，Bearer本人；删除当前会话，data.zhaoLoggedOut=true |
| GET /api/me | 无体，安全用户字段；不返回BCrypt哈希或任何密钥 |
| PUT /api/me/profile | zhaoDisplayName、zhaoEmail、zhaoCurrentPassword；锁本人行、验当前密码、唯一邮箱，邮箱不冒称已验证 |
| PUT /api/me/password | zhaoCurrentPassword、zhaoNewPassword、zhaoConfirmPassword；新密码强度/一致性/不可复用；成功data.zhaoPasswordChanged=true、zhaoReloginRequired=true，须重登 |

安全用户字段为`zhaoId/zhaoUsername/zhaoEmail/zhaoDisplayName/zhaoRole/zhaoActive/zhaoCreatedAt`，不是前台缓存用户的权限凭据。格式错误400，重复账号/邮箱409，错误当前密码403，缺失/过期凭据401。注册/登录同IP共享每15分钟40次限流；本人账号修改每15分钟20次。当前无邮箱验证码/邮件找回/短信验证，不通过更改文案伪称已实现。

## 6. 预约、收藏与评价请求体

- POST `/api/me/favorites`：`{"zhaoEventId":"实际内容ID"}`；DELETE路径ID是要取消收藏的内容ID。按本人隔离，不传用户ID。
- POST `/api/orders`：`{"zhaoEventId":"实际内容ID","zhaoQuantity":1,"zhaoRequestKey":"同一次意图重试复用的16至64位请求标识","zhaoNote":""}`。人数1—6，服务器读取资料并计算金额，客户端不能指定金额/账号/付款状态；关联不存在404、预约未开放/名额不足/幂等冲突409。
- POST `/api/orders/{zhaoId}/cancel`：无体，按本人及状态机处理归还名额。管理PUT状态体为`{"zhaoStatus":"confirmed"}`，可选confirmed/completed/cancelled，不接受paid。
- POST `/api/reviews`：`{"zhaoOrderId":"本人已完成订单ID","zhaoRating":5,"zhaoContent":"本人实际体验"}`；评分1—5、内容2—1000字符，一单一评；未完成/重复409，其他人订单不开放读取/评价。
- 现有43条公开快照/海报资料全部名额0、未开放预约。不得为演示把它们改成虚构可售；完整预约/完成/评价业务专项留第7项隔离验证，不在正式表补造订单/口碑。

## 7. 后台请求字段与上传

后台所有请求需同一JWT管理员权限；新增/编辑完整字段与长度以Swagger及根数据库文档为准。典型字段：

| 实体 | 请求体主要字段 |
| --- | --- |
| categories | zhaoName、zhaoSort（0—10000）；新增可给稳定zhaoId，PUT ID须与路径一致 |
| events | zhaoCategory、可空zhaoVenueId、zhaoKind、zhaoTitle、zhaoTag、zhaoImage、zhaoPrice/zhaoPriceKnown、zhaoCity/zhaoVenue、zhaoDate/zhaoSchedule、zhaoDescription、zhaoBadge、zhaoStock/zhaoSaleEnabled、zhaoSourceUrl/zhaoOfficialUrl/zhaoSourceNote |
| venues | zhaoType、zhaoName、zhaoCity、zhaoDistrict/zhaoBrand、zhaoAddress、zhaoHours、zhaoDescription、zhaoSourceUrl；未知地址为空串非null |
| users | zhaoUsername、zhaoEmail、zhaoDisplayName、zhaoRole(user/admin)、zhaoActive；新增必填zhaoPassword，编辑留空不改；不能删除/禁用/降级当前管理员 |
| banners | zhaoTitle、zhaoImage、zhaoEventId、zhaoSort、zhaoActive；关联存在的内容 |
| videos | zhaoTitle、zhaoDescription、zhaoFilename、zhaoPoster、zhaoSourceUrl、zhaoCreator、zhaoLicense、zhaoLicenseUrl、zhaoSort、zhaoActive；只用本地实际文件及来源 |

`POST /api/admin/files`使用multipart/form-data的`zhaoFile`文件字段，PNG/JPEG≤5MB。成功返回`zhaoId/zhaoUserId/zhaoFilename/zhaoSize/zhaoCreatedAt`；前端按`/assests/images/<返回文件名>`读取重编码后的图片，不把原上传目录或配置文件暴露给用户。

错误：缺字段/空或损坏文件/不完整multipart为400，不支持Content-Type为415，超限413；有效上传请求无登录401、普通账号403；真实I/O或非超时数据库故障为500，数据服务响应超时为503。第8项已在独立实例实际复测完整上传边界、数据库插入回滚、目录I/O失败与Redis断连恢复，详见`docs/backend-specialist-validation.md`；不对正式服务故意制造故障。

## 8. AI接口边界

`GET /api/ai/status`只返回配置状态/服务模式，无密钥；`POST /api/ai/chat`体为`zhaoMessage`（1—1000字符）、可选`zhaoHistory`（最多8条，角色user/assistant、每条≤3000），合计≤9000字符，问题和历史均拒绝疑似密钥。模型仅由Java服务端HTTPS请求，无前端密钥；公开目录白名单最多80项，未知价为null，不发送账号/订单/评价/库存。完整上游响应最多30秒、128KiB，未配置503、上游连接/格式错误502、超时504，限流429。

成功`data`含`zhaoAnswer`、`zhaoEvents`（只保留公开上下文内ID、最多4条）、`zhaoMode=llm`、`zhaoModel`（配置标识）、`zhaoDurationMs`、`zhaoRequestId`、`zhaoNotice`、`zhaoUsage`（输入/输出Token，缺失为null）、`zhaoResponseFormat`（json/plain-text）。兼容模型JSON/字段别名/围栏或纯文本；纯文本只展示模型原文，不推测推荐。格式损坏、空回答、截断、非法推荐仍明确拒绝；不会生成本地替代答案。

第9项用户知悉额度后，同一8081实际两轮HTTP200，原失败/独立诊断另存，见`docs/interaction-ai-validation.md`及`docs/unification-evidence/step-09/`。两次实际为纯文本，不冒称真实模型推荐卡片。Postman集合仍主动阻止云端调用；隔离夹具及旧Node记录不充当前成功证据，不保证模型永久可用或免费。

## 9. 第6项接口专项证据（保留原记录）

- `docs/unification-evidence/step-06/zhao-openapi.json`与`zhao-interface-inventory.json`来自同一源码的隔离JAR，含43/47契约；不是手工猜接口数量。
- `zhao-api-examples.json`是实际隔离HTTP请求响应，登录口令/JWT已脱敏；公开列表/详情/搜索、401/403/400等为真实响应，不是Postman软件截图。
- 81项接口/账号/Chrome/Edge专项：真实JWT/Redis TTL/注销、修改密码/角色/禁用失效、编码路径、本人收藏、分类CRUD；浏览器登录保持/跨标签注销/403/安全回跳。明确标注的非JSON401/迟到401等浏览器夹具只证明请求层行为，不伪称真实后端异常。
- 本次Maven实际通过29单元测试（原27＋路由规则2），现有大集成JUnit1条未启用而跳过；不能把JS HTTP专项叫作该JUnit集成已跑。
- 写入、临时账号/收藏/分类均只在独立MySQL/Redis/随机HTTP端口，结束只停本轮实例；不是第二套课程版本。正式12表/71素材/私有配置保持原状。
- 用户再次授权“你来帮我进行重启操作”后，核实原PID7764并停止，使用同一启动脚本构建重启8081，Flyway校验V1—V4无新迁移；当前服务复核另存`zhao-live-service-results.json`。不改写第3项当时受阻事实。
- 复测`node scripts/zhao-interface-check.js`只操作其隔离实例，不自动重启原8081；`node scripts/zhao-interface-artifacts.js`从本次OpenAPI重新生成当前调试集合。集合缺省body={}的契约条目需本人按Swagger填写，不声称47条均可顺序批量执行。

## 10. 第8项专项复验

2026-12-16实际通过55项同源码临时Java/MySQL/Redis/Swagger/Postman专项及37单元（原29＋基础设施8），大JUnit集成1条跳过。Postman12.35.1轻量桌面客户端实际发送10条独立请求，包括列表/详情/搜索、400/401、JWT统计与分类CRUD，3张实际软件截图；不是47操作全量集合运行，未登录云账户/未验证集合脚本，原五个VM守卫测试也不冒称软件执行。

第8项修复日志漏记及Redis断连后QueryTimeoutException误报500，数据服务响应超时统一503，普通I/O/数据库插入故障仍500。API过滤器统一记录状态及耗时（含401、multipart解析拒绝等），不记请求体/查询串/凭据。用户本轮明确允许后，核实停止旧PID42624，同一启动脚本实际重建并恢复8081；12项原服务复核通过，正式12表/71素材/私有配置不变，MySQL/Redis未重启。新证据`docs/unification-evidence/step-08/`，原失败证据保留；第9项真实模型及第10项最终交付未提前标完成。
- 旧`docs/zhao-stage02.postman_collection.json`仅为旧阶段历史，不能拿它的3000端口请求当前服务；新包只带现行集合。实际Postman/Apifox逐条执行及真实软件截图仍待第8项，不拼造截图。
- 本项不替代第7项全部后台/预约/评价闭环，第8项上传/日志等专项、第9项真实模型、第10项报告/本人视频/最终发布。没有声称所有课程要求已经完成。
