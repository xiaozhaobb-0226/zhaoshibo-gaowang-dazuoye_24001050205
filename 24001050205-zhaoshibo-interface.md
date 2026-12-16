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
- 请求集合：`docs/zhao-unified.postman_collection.json`，与47操作契约一致，无有效口令/JWT，默认拦截写操作和所有云端AI调用。逐操作示例/参数及实际Postman请求见第11节；逐个Send不等于集合运行器可按依赖顺序自动完成。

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
- 当前55条来源资料（含原43条）未开放预约，不把未知档期/价格改成可售；本机另有明确身份的4验收任务、24零金额测试预约、12流程评价，不是实际观众交易。第7项闭环专项已完成，本轮逐接口验收只写独立临时库；见`docs/test-data-guide.md`。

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
- 旧`docs/zhao-stage02.postman_collection.json`仅为历史，不能拿3000端口请求当前服务；新包只带现行集合。第7/8/9项分别已有闭环、后端专项及真实模型记录；本轮全量逐操作软件证据追加第11节，不回填历史十条请求或声称当时已全量完成。
- 本文技术说明不代替本人答辩、教师认可或学校网盘提交；报告与本人视频按用户要求另行处理。

## 11. 全47操作逐项请求、参数与真实响应

2026-12-16使用实际安装的Postman轻量桌面客户端逐项Send；透明本机记录代理原样转发到同源码独立Spring Boot/MySQL/Redis，非浏览器响应夹具。敏感请求/登录响应截图遮罩，JSON口令/JWT脱敏。依赖建立/状态推进可能额外请求，但唯一操作覆盖按47计。不是集合运行器或本轮云端模型成功证明。

### 01 POST /api/admin/banners

新增轮播图；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoTitle | JSON string | true | `{"maxLength":100,"minLength":0}` |
| zhaoImage | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoEventId | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |
| zhaoActive | JSON boolean | true | `{}` |

**实际请求**：`POST /api/admin/banners`

```json
{
  "zhaoId": "zhao-course-banner",
  "zhaoTitle": "接口验收轮播（非商业宣传）",
  "zhaoImage": "zhao-dvids-668714.jpg",
  "zhaoEventId": "zhao-course-event",
  "zhaoSort": 9990,
  "zhaoActive": true
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-banner",
    "zhaoTitle": "接口验收轮播（非商业宣传）",
    "zhaoImage": "zhao-dvids-668714.jpg",
    "zhaoEventId": "zhao-course-event",
    "zhaoSort": 9990,
    "zhaoActive": true
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-26.jpg`。

### 02 PUT /api/admin/banners/{zhaoId}

编辑轮播图；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoTitle | JSON string | true | `{"maxLength":100,"minLength":0}` |
| zhaoImage | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoEventId | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |
| zhaoActive | JSON boolean | true | `{}` |

**实际请求**：`PUT /api/admin/banners/zhao-course-banner`

```json
{
  "zhaoId": "zhao-course-banner",
  "zhaoTitle": "接口验收轮播（非商业宣传）",
  "zhaoImage": "zhao-dvids-668714.jpg",
  "zhaoEventId": "zhao-course-event",
  "zhaoSort": 9990,
  "zhaoActive": false
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-banner",
    "zhaoTitle": "接口验收轮播（非商业宣传）",
    "zhaoImage": "zhao-dvids-668714.jpg",
    "zhaoEventId": "zhao-course-event",
    "zhaoSort": 9990,
    "zhaoActive": false
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-27.jpg`。

### 03 POST /api/admin/categories

新增分类；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoName | JSON string | true | `{"maxLength":40,"minLength":0}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |

**实际请求**：`POST /api/admin/categories`

```json
{
  "zhaoId": "zhao-course-api",
  "zhaoName": "功能验收专用分类",
  "zhaoSort": 9990
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-api",
    "zhaoName": "功能验收专用分类",
    "zhaoSort": 9990
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-16.jpg`。

### 04 PUT /api/admin/categories/{zhaoId}

编辑分类并清除Redis缓存；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoName | JSON string | true | `{"maxLength":40,"minLength":0}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |

**实际请求**：`PUT /api/admin/categories/zhao-course-api`

```json
{
  "zhaoId": "zhao-course-api",
  "zhaoName": "功能验收专用分类（已编辑）",
  "zhaoSort": 9990
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-api",
    "zhaoName": "功能验收专用分类（已编辑）",
    "zhaoSort": 9990
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-17.jpg`。

### 05 POST /api/admin/events

新增有来源信息的演出内容；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoCategory | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoVenueId | JSON string | false | `{"maxLength":64,"minLength":0}` |
| zhaoKind | JSON string | true | `{"minLength":1,"pattern":"event\|movie"}` |
| zhaoTitle | JSON string | true | `{"maxLength":200,"minLength":2}` |
| zhaoTag | JSON string | true | `{"maxLength":30,"minLength":0}` |
| zhaoImage | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoPrice | JSON number | true | `{"maximum":1000000,"minimum":0}` |
| zhaoPriceKnown | JSON boolean | true | `{}` |
| zhaoCity | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoVenue | JSON string | false | `{"maxLength":150,"minLength":0}` |
| zhaoDate | JSON string | false | `{"format":"date"}` |
| zhaoSchedule | JSON string | false | `{"maxLength":200,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":8000,"minLength":0}` |
| zhaoBadge | JSON string | false | `{"maxLength":30,"minLength":0}` |
| zhaoStock | JSON integer | true | `{"format":"int32","maximum":1000000,"minimum":0}` |
| zhaoSaleEnabled | JSON boolean | true | `{}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoOfficialUrl | JSON string | false | `{"maxLength":1000,"minLength":0,"pattern":"^$\|https://[^\\s]+"}` |
| zhaoSourceNote | JSON string | true | `{"maxLength":500,"minLength":0}` |

**实际请求**：`POST /api/admin/events`

```json
{
  "zhaoId": "zhao-course-event",
  "zhaoCategory": "zhao-course-api",
  "zhaoVenueId": "zhao-course-venue",
  "zhaoKind": "event",
  "zhaoTitle": "功能验收预约任务（非公开演出）",
  "zhaoTag": "功能验收",
  "zhaoImage": "zhao-dvids-668714.jpg",
  "zhaoPrice": 0,
  "zhaoPriceKnown": true,
  "zhaoCity": "验收",
  "zhaoVenue": "接口功能验收场所",
  "zhaoDate": "2026-12-17",
  "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
  "zhaoStock": 50,
  "zhaoSaleEnabled": true,
  "zhaoSourceUrl": "https://example.org/acceptance-only",
  "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-event",
    "zhaoCategory": "zhao-course-api",
    "zhaoVenueId": "zhao-course-venue",
    "zhaoKind": "event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoTag": "功能验收",
    "zhaoImage": "zhao-dvids-668714.jpg",
    "zhaoPrice": 0,
    "zhaoPriceKnown": true,
    "zhaoCity": "验收",
    "zhaoVenue": "接口功能验收场所",
    "zhaoDate": "2026-12-17",
    "zhaoSchedule": "",
    "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
    "zhaoBadge": "",
    "zhaoStock": 50,
    "zhaoSaleEnabled": true,
    "zhaoSourceUrl": "https://example.org/acceptance-only",
    "zhaoOfficialUrl": "",
    "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-23.jpg`。

### 06 PUT /api/admin/events/{zhaoId}

编辑内容，按行锁与订单名额操作互斥；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoCategory | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoVenueId | JSON string | false | `{"maxLength":64,"minLength":0}` |
| zhaoKind | JSON string | true | `{"minLength":1,"pattern":"event\|movie"}` |
| zhaoTitle | JSON string | true | `{"maxLength":200,"minLength":2}` |
| zhaoTag | JSON string | true | `{"maxLength":30,"minLength":0}` |
| zhaoImage | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoPrice | JSON number | true | `{"maximum":1000000,"minimum":0}` |
| zhaoPriceKnown | JSON boolean | true | `{}` |
| zhaoCity | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoVenue | JSON string | false | `{"maxLength":150,"minLength":0}` |
| zhaoDate | JSON string | false | `{"format":"date"}` |
| zhaoSchedule | JSON string | false | `{"maxLength":200,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":8000,"minLength":0}` |
| zhaoBadge | JSON string | false | `{"maxLength":30,"minLength":0}` |
| zhaoStock | JSON integer | true | `{"format":"int32","maximum":1000000,"minimum":0}` |
| zhaoSaleEnabled | JSON boolean | true | `{}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoOfficialUrl | JSON string | false | `{"maxLength":1000,"minLength":0,"pattern":"^$\|https://[^\\s]+"}` |
| zhaoSourceNote | JSON string | true | `{"maxLength":500,"minLength":0}` |

**实际请求**：`PUT /api/admin/events/zhao-course-event`

```json
{
  "zhaoId": "zhao-course-event",
  "zhaoCategory": "zhao-course-api",
  "zhaoVenueId": "zhao-course-venue",
  "zhaoKind": "event",
  "zhaoTitle": "功能验收预约任务（非公开演出）",
  "zhaoTag": "功能验收",
  "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
  "zhaoPrice": 0,
  "zhaoPriceKnown": true,
  "zhaoCity": "验收",
  "zhaoVenue": "接口功能验收场所",
  "zhaoDate": "2026-12-17",
  "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
  "zhaoStock": 50,
  "zhaoSaleEnabled": true,
  "zhaoSourceUrl": "https://example.org/acceptance-only",
  "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-event",
    "zhaoCategory": "zhao-course-api",
    "zhaoVenueId": "zhao-course-venue",
    "zhaoKind": "event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoTag": "功能验收",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoPrice": 0,
    "zhaoPriceKnown": true,
    "zhaoCity": "验收",
    "zhaoVenue": "接口功能验收场所",
    "zhaoDate": "2026-12-17",
    "zhaoSchedule": "",
    "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
    "zhaoBadge": "",
    "zhaoStock": 50,
    "zhaoSaleEnabled": true,
    "zhaoSourceUrl": "https://example.org/acceptance-only",
    "zhaoOfficialUrl": "",
    "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-24.jpg`。

### 07 POST /api/admin/files

上传图片：内容校验、重编码、UUID命名；权限：admin。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`POST /api/admin/files`

```json
{
  "zhaoFile": "multipart file selection absent in this negative test; successful binary upload is separately recorded as actual HTTP, not Postman"
}
```

**实际响应 HTTP 400**：

```json
{
  "code": 400,
  "message": "请选择非空的PNG或JPEG图片",
  "data": null
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-02.jpg`。请求为multipart/form-data，本次Postman未绑定文件字节，实际为缺文件400负例；成功二进制HTTP200见下方补充，不能混淆。

补充实际HTTP成功上传：multipart字段`zhaoFile`为本地JPEG字节，服务端重编码PNG并入库；这不是上述软件400的成功证明。响应如下：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "da0090238b4245e0db8fd1221b3a7cc8",
    "zhaoUserId": "2b694a342ea435968e644aeeba4fbbc7",
    "zhaoFilename": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoSize": 399952,
    "zhaoCreatedAt": "2026-12-16T15:43:12.7502119"
  }
}
```

### 08 GET /api/admin/options

表单分类、场馆、内容和本地图片选项；权限：admin。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/admin/options`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoVenues": [
      {
        "zhaoId": "zhao-damai-venue-0d1df0a18ad308faf0dc",
        "zhaoType": "venue",
        "zhaoName": "十渡拒马乐园",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-281a34d37e564e8a11f3",
        "zhaoType": "venue",
        "zhaoName": "北京展览馆剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-420224f8b01b0e51ee7c",
        "zhaoType": "venue",
        "zhaoName": "国家体育馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-45d2881eebf2e10662df",
        "zhaoType": "venue",
        "zhaoName": "首都体育馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-574db4543da8bf128bfa",
        "zhaoType": "venue",
        "zhaoName": "奥体中心体育馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-57540a9d1c3037a837d7",
        "zhaoType": "venue",
        "zhaoName": "保利剧院",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-59a22d69cb67a9a537a3",
        "zhaoType": "venue",
        "zhaoName": "五棵松·爱乐汇艺术空间·都市剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-63c638044d5949fd764a",
        "zhaoType": "venue",
        "zhaoName": "幸福东方剧院",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-7151230bfe7862e917ec",
        "zhaoType": "venue",
        "zhaoName": "未来剧院",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-73a3d80444f0a1963048",
        "zhaoType": "venue",
        "zhaoName": "首钢冰球馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-82a69c9e11c988fbe7a2",
        "zhaoType": "venue",
        "zhaoName": "盛世·寰宇 国际马术赛事中心",
        "zhaoCity": "廊坊",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-916969a294f6dac0b846",
        "zhaoType": "venue",
        "zhaoName": "北京LIVERSE音宇宙艺术中心",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-9439075e4906bd241963",
        "zhaoType": "venue",
        "zhaoName": "天桥艺术中心-大剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-9541a21ad9c83489e142",
        "zhaoType": "venue",
        "zhaoName": "地质礼堂剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-9cd01178b7e8b24d2885",
        "zhaoType": "venue",
        "zhaoName": "798艺术区 第一车间区域",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-af563970d82b5cc844e3",
        "zhaoType": "venue",
        "zhaoName": "天津市潮白河国家湿地公园",
        "zhaoCity": "天津",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-bda7c55fd9b4c5796433",
        "zhaoType": "venue",
        "zhaoName": "天桥1号・星空间・甲戌庚剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-bf82d9c5d4e827de4e1d",
        "zhaoType": "venue",
        "zhaoName": "东图剧场-汇空间",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-c1c8bf596ec56ee7f56b",
        "zhaoType": "venue",
        "zhaoName": "福浪LIVEHOUSE-福",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-cea40b3154054cbd5292",
        "zhaoType": "venue",
        "zhaoName": "中国儿童剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-ddd59c458554eb3206af",
        "zhaoType": "venue",
        "zhaoName": "南锣剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-e1cb35ad142e508036b8",
        "zhaoType": "venue",
        "zhaoName": "HIFIGHT格斗迷拳场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-e8c6c5a4db35eb69b106",
        "zhaoType": "venue",
        "zhaoName": "海淀剧院",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-eaf1ae3827a023be3b4b",
        "zhaoType": "venue",
        "zhaoName": "北京首钢篮球中心",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-damai-venue-f4a77453b035ee232594",
        "zhaoType": "venue",
        "zhaoName": "北京越野光彩体育馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      },
      {
        "zhaoId": "zhao-public-cinema-daguangming",
        "zhaoType": "cinema",
        "zhaoName": "大光明电影院",
        "zhaoCity": "上海",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "名称来自上海文旅部门2019年度影院统计资料；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。",
        "zhaoSourceUrl": "https://whlyj.sh.gov.cn/cmsres/58/58faf673f7014d7e9f351127ddbf24b9/06d123d5dd0e819dcec934d9e50bdb2d.pdf"
      },
      {
        "zhaoId": "zhao-public-cinema-guotai",
        "zhaoType": "cinema",
        "zhaoName": "国泰电影院",
        "zhaoCity": "上海",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "名称来自上海文旅部门2019年度影院统计资料；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。",
        "zhaoSourceUrl": "https://whlyj.sh.gov.cn/cmsres/58/58faf673f7014d7e9f351127ddbf24b9/06d123d5dd0e819dcec934d9e50bdb2d.pdf"
      },
      {
        "zhaoId": "zhao-public-cinema-poly-tiananmen",
        "zhaoType": "cinema",
        "zhaoName": "保利国际影城(天安门店)",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "名称来自北京文旅2026年12月演出场所公示；不是实时经营状态证明。详细地址、营业时间与票价请向影院确认，本系统不提供电影出票。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-42d3512e3dc374f8",
        "zhaoType": "venue",
        "zhaoName": "南阳共享际剧场·绿盒子",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-5222d5ab6048cdd7",
        "zhaoType": "venue",
        "zhaoName": "北京世园飞行营地",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html"
      },
      {
        "zhaoId": "zhao-public-venue-5ddbb4429a5ec093",
        "zhaoType": "venue",
        "zhaoName": "单立人DownTown",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-905e16961a001e3a",
        "zhaoType": "venue",
        "zhaoName": "MAO Livehouse北京(东郎店)",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-9974c8d245e9bcfc",
        "zhaoType": "venue",
        "zhaoName": "上海迪士尼乐园",
        "zhaoCity": "上海",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://www.shanghaidisneyresort.com/"
      },
      {
        "zhaoId": "zhao-public-venue-9f664e7fa00ad77a",
        "zhaoType": "venue",
        "zhaoName": "北京脱口秀空间剧场",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-b422e21511efdcb6",
        "zhaoType": "venue",
        "zhaoName": "国家大剧院音乐厅",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-ea50f0748c6f4f3c",
        "zhaoType": "venue",
        "zhaoName": "国家大剧院歌剧院",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-f0a8e83eb6747bd4",
        "zhaoType": "venue",
        "zhaoName": "长隆欢乐世界",
        "zhaoCity": "广州",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://www.chimelong.com/gz/ticket/?from=gz-hotel-chimelong"
      },
      {
        "zhaoId": "zhao-public-venue-f8b0fa0603a036cf",
        "zhaoType": "venue",
        "zhaoName": "老舍茶馆",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      },
      {
        "zhaoId": "zhao-public-venue-fe246bdf8280ff33",
        "zhaoType": "venue",
        "zhaoName": "广德楼戏园",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "公开来源中列出的场所名称；仅保存可核实信息，详细地址、开放状态和票务须出行前再次核对。",
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html"
      }
    ],
    "zhaoCategories": [
      {
        "zhaoId": "comedy",
        "zhaoName": "喜剧脱口秀",
        "zhaoSort": 9
      },
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会",
        "zhaoSort": 1
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺",
        "zhaoSort": 10
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧",
        "zhaoSort": 8
      },
      {
        "zhaoId": "family",
        "zhaoName": "儿童亲子",
        "zhaoSort": 20
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节",
        "zhaoSort": 6
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse",
        "zhaoSort": 7
      },
      {
        "zhaoId": "movie",
        "zhaoName": "电影",
        "zhaoSort": 3
      },
      {
        "zhaoId": "music",
        "zhaoName": "音乐会",
        "zhaoSort": 11
      },
      {
        "zhaoId": "park",
        "zhaoName": "景点乐园",
        "zhaoSort": 4
      },
      {
        "zhaoId": "sport",
        "zhaoName": "体育电竞",
        "zhaoSort": 5
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧",
        "zhaoSort": 2
      }
    ],
    "zhaoEvents": [
      {
        "zhaoName": "安溥·潮水箴言·诸暨",
        "zhaoId": "zhao-archive-concert-anpu-tide-zhuji"
      },
      {
        "zhaoName": "跨年演唱会·第25小时",
        "zhaoId": "zhao-archive-concert-kuanian-di25xiaoshi"
      },
      {
        "zhaoName": "2027 私奔月球计划 / Music and Moon",
        "zhaoId": "zhao-archive-concert-music-and-moon-2027"
      },
      {
        "zhaoName": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoId": "zhao-archive-concert-shanyichun-chun-2-0-beijing"
      },
      {
        "zhaoName": "和王俊凯一起跨年",
        "zhaoId": "zhao-archive-concert-wangjunkai-kuanian"
      },
      {
        "zhaoName": "德云社成立三十周年系列演出·大连站",
        "zhaoId": "zhao-archive-crosstalk-deyunshe-dalian"
      },
      {
        "zhaoName": "弗拉明戈舞剧《巴黎圣母院》",
        "zhaoId": "zhao-archive-dance-notre-dame-de-paris"
      },
      {
        "zhaoName": "浅水 SHALLOWEND「容器」巡演·大连站",
        "zhaoId": "zhao-archive-live-shallowend-rongqi-dalian"
      },
      {
        "zhaoName": "萨满乐队二十周年全国巡演·RE:SOURCE复原·第二季",
        "zhaoId": "zhao-archive-live-the-samans-resource-season-2"
      },
      {
        "zhaoName": "复仇者联盟5",
        "zhaoId": "zhao-archive-movie-avengers-5"
      },
      {
        "zhaoName": "泥面人",
        "zhaoId": "zhao-archive-movie-clayface"
      },
      {
        "zhaoName": "偷偷藏不住 / Hidden Love",
        "zhaoId": "zhao-archive-movie-hidden-love"
      },
      {
        "zhaoName": "悲惨世界",
        "zhaoId": "zhao-archive-movie-les-miserables"
      },
      {
        "zhaoName": "港乐经典金曲演唱会",
        "zhaoId": "zhao-archive-music-hong-kong-classics"
      },
      {
        "zhaoName": "爱乐之城·金曲音乐会",
        "zhaoId": "zhao-archive-music-la-la-land"
      },
      {
        "zhaoName": "奥地利维也纳新年之声交响乐团·新年音乐会",
        "zhaoId": "zhao-archive-music-vienna-new-year"
      },
      {
        "zhaoName": "马术 英式马术体验",
        "zhaoId": "zhao-damai-1051407453406"
      },
      {
        "zhaoName": "【正版】奥特曼系列舞台剧《奥特传奇之英雄归来》",
        "zhaoId": "zhao-damai-1086344643580"
      },
      {
        "zhaoName": "沉浸式海洋科学与幻想之旅舞台剧《海底两万里》",
        "zhaoId": "zhao-damai-1096202582811"
      },
      {
        "zhaoName": "2026-2027 赛季CBA北京首钢男篮主场赛事（首钢冰球馆）",
        "zhaoId": "zhao-damai-1097456051484"
      },
      {
        "zhaoName": "2026-2027中国排球超级联赛·北京赛区主场年票",
        "zhaoId": "zhao-damai-1097842849588"
      },
      {
        "zhaoName": "中国儿童艺术剧院 儿童剧《吔~北宋那个三苏家》",
        "zhaoId": "zhao-damai-1097867961620"
      },
      {
        "zhaoName": "百老汇国内唯一正版授权互动亲子科学剧《物理秀》-中文版",
        "zhaoId": "zhao-damai-1099226538679"
      },
      {
        "zhaoName": "沉浸式互动亲子戏剧秀《童话镇小演员》|戏剧启蒙素质养成｜游戏化上台共创表演｜遛娃舞台剧儿童剧",
        "zhaoId": "zhao-damai-1100265010795"
      },
      {
        "zhaoName": "开心麻花2027贺岁音乐剧《英雄本色》——永不褪色的港影巅峰",
        "zhaoId": "zhao-damai-1100433044141"
      },
      {
        "zhaoName": "李常超非同寻常 2.0 演唱会-北京",
        "zhaoId": "zhao-damai-1100550009990"
      },
      {
        "zhaoName": "音乐剧《献给阿尔吉侬的花束》",
        "zhaoId": "zhao-damai-1100586542569"
      },
      {
        "zhaoName": "钟汉良2027「O」的N次方演唱会北京站",
        "zhaoId": "zhao-damai-1100908207340"
      },
      {
        "zhaoName": "【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》",
        "zhaoId": "zhao-damai-1100909577695"
      },
      {
        "zhaoName": "MEET MIKA生日会（遇见米卡生日会）",
        "zhaoId": "zhao-damai-1100927617523"
      },
      {
        "zhaoName": "李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站",
        "zhaoId": "zhao-damai-1101221159714"
      },
      {
        "zhaoName": "【限时早鸟5折】北京儿艺--丫丫三部曲之《耗子大爷起晚了》-京味儿 儿童剧",
        "zhaoId": "zhao-damai-1103156362037"
      },
      {
        "zhaoName": "刘慈欣同名科幻小说改编-- 话剧《白垩纪往事》",
        "zhaoId": "zhao-damai-1105081988014"
      },
      {
        "zhaoName": "艺启新年2027·未来狂想音乐演出",
        "zhaoId": "zhao-damai-1105372266936"
      },
      {
        "zhaoName": "2026-2027赛季WCBA北京首钢女篮主场赛事（首钢篮球中心）",
        "zhaoId": "zhao-damai-1105593152798"
      },
      {
        "zhaoName": "“津门羊年”2027天津潮白迎新春长跑节",
        "zhaoId": "zhao-damai-1105599954484"
      },
      {
        "zhaoName": "【正版】开心麻花2027友谊魔法狂欢舞台剧《小马宝莉：友谊音浪》",
        "zhaoId": "zhao-damai-1105918678269"
      },
      {
        "zhaoName": "音乐剧《边城》",
        "zhaoId": "zhao-damai-1106125774331"
      },
      {
        "zhaoName": "“有点儿忘了” 2027 孟慧圆生日专场",
        "zhaoId": "zhao-damai-1106487808712"
      },
      {
        "zhaoName": "原创环境式音乐剧《西风》",
        "zhaoId": "zhao-damai-1107333460187"
      },
      {
        "zhaoName": "舞蹈作品《一梦三境》",
        "zhaoId": "zhao-damai-1107621436914"
      },
      {
        "zhaoName": "HIFIGHT格斗精英赛",
        "zhaoId": "zhao-damai-1107838624374"
      },
      {
        "zhaoName": "十渡蹦极运动票",
        "zhaoId": "zhao-damai-959294549928"
      },
      {
        "zhaoName": "2026北京超级草莓音乐节·历史资料",
        "zhaoId": "zhao-public-beijing-strawberry-2026"
      },
      {
        "zhaoName": "陈萨钢琴独奏音乐会",
        "zhaoId": "zhao-public-chensa-piano"
      },
      {
        "zhaoName": "广州长隆欢乐世界·游园资料",
        "zhaoId": "zhao-public-chimelong-paradise"
      },
      {
        "zhaoName": "德云社相声大会·广德楼戏园",
        "zhaoId": "zhao-public-deyun-guangde"
      },
      {
        "zhaoName": "Fayzz + Shanghai Qiutian 巡演2026",
        "zhaoId": "zhao-public-fayzz-live"
      },
      {
        "zhaoName": "2026广州草莓音乐节·音乐季计划资料",
        "zhaoId": "zhao-public-guangzhou-strawberry-2026"
      },
      {
        "zhaoName": "即兴喜剧爆笑之夜精品秀",
        "zhaoId": "zhao-public-improv-comedy"
      },
      {
        "zhaoName": "老舍茶馆京味儿相声专场",
        "zhaoId": "zhao-public-laoshe-crosstalk"
      },
      {
        "zhaoName": "沉浸式魔术脱口秀《盒子里的奇迹》",
        "zhaoId": "zhao-public-magic-comedy"
      },
      {
        "zhaoName": "上海迪士尼乐园·游园资料",
        "zhaoId": "zhao-public-shanghai-disney"
      },
      {
        "zhaoName": "单立人喜剧脱口秀专场",
        "zhaoId": "zhao-public-single-comedy"
      },
      {
        "zhaoName": "舞剧《徐霞客》",
        "zhaoId": "zhao-public-xuxiake-dance"
      }
    ],
    "zhaoImages": [
      "zhao-art-comedy.svg",
      "zhao-art-park.svg",
      "zhao-art-sport.svg",
      "zhao-art-stage.svg",
      "zhao-brand-huixiao.svg",
      "zhao-brand-yinhe.svg",
      "zhao-damai-1051407453406-0f2dd8509ca1.webp",
      "zhao-damai-1086344643580-197e3593f61d.webp",
      "zhao-damai-1096202582811-c1ca034ae1dc.webp",
      "zhao-damai-1097456051484-42f568273afc.webp",
      "zhao-damai-1097842849588-fbbd0dcd4b94.webp",
      "zhao-damai-1097867961620-f6c652102bf6.webp",
      "zhao-damai-1099226538679-5771a2898d7f.webp",
      "zhao-damai-1100265010795-2a4036cb0f87.webp",
      "zhao-damai-1100433044141-7cfb20d43c05.webp",
      "zhao-damai-1100550009990-05555c7d5369.webp",
      "zhao-damai-1100586542569-a14d136e60a9.webp",
      "zhao-damai-1100908207340-be7842a7bec2.webp",
      "zhao-damai-1100909577695-906d521761f6.webp",
      "zhao-damai-1100927617523-6fe20c0357cd.webp",
      "zhao-damai-1101221159714-ce63fd06392e.webp",
      "zhao-damai-1103156362037-24c2403c2d12.webp",
      "zhao-damai-1105081988014-f9cb6fb3aaa6.webp",
      "zhao-damai-1105372266936-8f800f36b721.webp",
      "zhao-damai-1105593152798-eba216c3fa62.webp",
      "zhao-damai-1105599954484-ea06c9c9b1b1.webp",
      "zhao-damai-1105918678269-a71a3d15c884.webp",
      "zhao-damai-1106125774331-35a8cb303a78.webp",
      "zhao-damai-1106487808712-bd0c8eba9904.webp",
      "zhao-damai-1107333460187-6b6b31a00774.webp",
      "zhao-damai-1107621436914-a342ad3ad057.webp",
      "zhao-damai-1107838624374-a7edef3f4bd8.webp",
      "zhao-damai-959294549928-dcfbea120dd5.webp",
      "zhao-dvids-668714.jpg",
      "zhao-dvids-703607.jpg",
      "zhao-dvids-826286.jpg",
      "zhao-dvids-991108.jpg",
      "zhao-live-stage.svg",
      "zhao-poster-concert-anpu-tide-zhuji.jpg",
      "zhao-poster-concert-kuanian-di25xiaoshi.jpg",
      "zhao-poster-concert-music-and-moon-2027.jpg",
      "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
      "zhao-poster-concert-wangjunkai-kuanian.jpg",
      "zhao-poster-crosstalk-deyunshe-dalian.jpg",
      "zhao-poster-dance-notre-dame-de-paris.jpg",
      "zhao-poster-live-shallowend-rongqi-dalian.jpg",
      "zhao-poster-live-the-samans-resource-season-2.jpg",
      "zhao-poster-movie-avengers-5.jpg",
      "zhao-poster-movie-clayface.jpg",
      "zhao-poster-movie-hidden-love.jpg",
      "zhao-poster-movie-les-miserables.jpg",
      "zhao-poster-music-hong-kong-classics.jpg",
      "zhao-poster-music-la-la-land.jpg",
      "zhao-poster-music-vienna-new-year.jpg",
      "zhao-profile-avatar.svg",
      "zhao-profile-icons.svg",
      "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
      "zhao-vip-art.svg"
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-08.jpg`。

### 09 PUT /api/admin/orders/{zhaoId}/status

确认、完成或取消真实预约订单；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoStatus | JSON string | true | `{"minLength":1,"pattern":"confirmed\|completed\|cancelled"}` |

**实际请求**：`PUT /api/admin/orders/711651ae16cb2a489422aab813da7821/status`

```json
{
  "zhaoStatus": "confirmed"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "711651ae16cb2a489422aab813da7821",
    "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoEventId": "zhao-course-event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoQuantity": 1,
    "zhaoUnitPrice": 0,
    "zhaoAmount": 0,
    "zhaoStatus": "confirmed",
    "zhaoNote": "功能验收预约，不是购票/观演记录",
    "zhaoCreatedAt": "2026-12-16T15:44:37.176",
    "zhaoUpdatedAt": "2026-12-16T15:44:39.2343174"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-45.jpg`。

### 10 GET /api/admin/stat/overview

数据库聚合统计，驱动前台仪表盘；权限：admin。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/admin/stat/overview`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoCategories": [
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会",
        "zhaoCount": 11
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧",
        "zhaoCount": 6
      },
      {
        "zhaoId": "movie",
        "zhaoName": "电影",
        "zhaoCount": 4
      },
      {
        "zhaoId": "park",
        "zhaoName": "景点乐园",
        "zhaoCount": 2
      },
      {
        "zhaoId": "sport",
        "zhaoName": "体育电竞",
        "zhaoCount": 7
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节",
        "zhaoCount": 2
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse",
        "zhaoCount": 3
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧",
        "zhaoCount": 3
      },
      {
        "zhaoId": "comedy",
        "zhaoName": "喜剧脱口秀",
        "zhaoCount": 3
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺",
        "zhaoCount": 3
      },
      {
        "zhaoId": "music",
        "zhaoName": "音乐会",
        "zhaoCount": 4
      },
      {
        "zhaoId": "family",
        "zhaoName": "儿童亲子",
        "zhaoCount": 7
      }
    ],
    "zhaoTotals": {
      "zhaoEvents": 55,
      "zhaoOrders": 0,
      "zhaoUsers": 1,
      "zhaoReviews": 0,
      "zhaoVenues": 39,
      "zhaoCategories": 12
    }
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-09.jpg`。

### 11 POST /api/admin/users

管理员新增用户，BCrypt密码存储；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoUsername | JSON string | true | `{"minLength":1,"pattern":"[A-Za-z][A-Za-z0-9_]{3,31}"}` |
| zhaoPassword | JSON string | false | `{"maxLength":72,"minLength":0}` |
| zhaoEmail | JSON string | true | `{"format":"email","maxLength":100,"minLength":0}` |
| zhaoDisplayName | JSON string | true | `{"maxLength":32,"minLength":2}` |
| zhaoRole | JSON string | true | `{"minLength":1,"pattern":"user\|admin"}` |
| zhaoActive | JSON boolean | true | `{}` |

**实际请求**：`POST /api/admin/users`

```json
{
  "zhaoUsername": "zhaoCourseManaged",
  "zhaoPassword": "[redacted]",
  "zhaoEmail": "zhao-course-managed@example.org",
  "zhaoDisplayName": "功能验收管理账号",
  "zhaoRole": "user",
  "zhaoActive": true
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "664243c4bb1ff84d9ab096b51ef906ca",
    "zhaoUsername": "zhaoCourseManaged",
    "zhaoEmail": "zhao-course-managed@example.org",
    "zhaoDisplayName": "功能验收管理账号",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-16T15:44:07.733"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-30.jpg`。

### 12 PUT /api/admin/users/{zhaoId}

编辑用户及角色状态；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoUsername | JSON string | true | `{"minLength":1,"pattern":"[A-Za-z][A-Za-z0-9_]{3,31}"}` |
| zhaoPassword | JSON string | false | `{"maxLength":72,"minLength":0}` |
| zhaoEmail | JSON string | true | `{"format":"email","maxLength":100,"minLength":0}` |
| zhaoDisplayName | JSON string | true | `{"maxLength":32,"minLength":2}` |
| zhaoRole | JSON string | true | `{"minLength":1,"pattern":"user\|admin"}` |
| zhaoActive | JSON boolean | true | `{}` |

**实际请求**：`PUT /api/admin/users/664243c4bb1ff84d9ab096b51ef906ca`

```json
{
  "zhaoUsername": "zhaoCourseManaged",
  "zhaoPassword": "[redacted]",
  "zhaoEmail": "zhao-course-managed@example.org",
  "zhaoDisplayName": "功能验收管理账号已编辑",
  "zhaoRole": "user",
  "zhaoActive": true
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "664243c4bb1ff84d9ab096b51ef906ca",
    "zhaoUsername": "zhaoCourseManaged",
    "zhaoEmail": "zhao-course-managed@example.org",
    "zhaoDisplayName": "功能验收管理账号已编辑",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-16T15:44:07.733"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-31.jpg`。

### 13 POST /api/admin/venues

新增有来源的真实场馆；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoType | JSON string | true | `{"minLength":1,"pattern":"cinema\|venue"}` |
| zhaoName | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoCity | JSON string | true | `{"maxLength":40,"minLength":0}` |
| zhaoDistrict | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoBrand | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoAddress | JSON string | true | `{"maxLength":300,"minLength":0}` |
| zhaoHours | JSON string | false | `{"maxLength":100,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":4000,"minLength":0}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |

**实际请求**：`POST /api/admin/venues`

```json
{
  "zhaoId": "zhao-course-venue",
  "zhaoType": "venue",
  "zhaoName": "接口功能验收场所",
  "zhaoCity": "验收",
  "zhaoAddress": "",
  "zhaoDescription": "隔离库约束与接口验收，不是真实经营场馆",
  "zhaoSourceUrl": "https://example.org/acceptance-only"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-venue",
    "zhaoType": "venue",
    "zhaoName": "接口功能验收场所",
    "zhaoCity": "验收",
    "zhaoDistrict": "",
    "zhaoBrand": "",
    "zhaoAddress": "",
    "zhaoHours": "",
    "zhaoDescription": "隔离库约束与接口验收，不是真实经营场馆",
    "zhaoSourceUrl": "https://example.org/acceptance-only"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-20.jpg`。

### 14 PUT /api/admin/venues/{zhaoId}

编辑场馆；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoType | JSON string | true | `{"minLength":1,"pattern":"cinema\|venue"}` |
| zhaoName | JSON string | true | `{"maxLength":150,"minLength":0}` |
| zhaoCity | JSON string | true | `{"maxLength":40,"minLength":0}` |
| zhaoDistrict | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoBrand | JSON string | false | `{"maxLength":40,"minLength":0}` |
| zhaoAddress | JSON string | true | `{"maxLength":300,"minLength":0}` |
| zhaoHours | JSON string | false | `{"maxLength":100,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":4000,"minLength":0}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |

**实际请求**：`PUT /api/admin/venues/zhao-course-venue`

```json
{
  "zhaoId": "zhao-course-venue",
  "zhaoType": "venue",
  "zhaoName": "接口功能验收场所",
  "zhaoCity": "验收",
  "zhaoAddress": "",
  "zhaoDescription": "隔离库约束与接口验收，不是真实经营场馆",
  "zhaoSourceUrl": "https://example.org/acceptance-only",
  "zhaoHours": "仅用于功能验收"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-venue",
    "zhaoType": "venue",
    "zhaoName": "接口功能验收场所",
    "zhaoCity": "验收",
    "zhaoDistrict": "",
    "zhaoBrand": "",
    "zhaoAddress": "",
    "zhaoHours": "仅用于功能验收",
    "zhaoDescription": "隔离库约束与接口验收，不是真实经营场馆",
    "zhaoSourceUrl": "https://example.org/acceptance-only"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-21.jpg`。

### 15 POST /api/admin/videos

新增具有来源与授权的本地视频；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoTitle | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":4000,"minLength":0}` |
| zhaoFilename | JSON string | true | `{"minLength":1,"pattern":"zhao-[a-z0-9-]+\\.mp4"}` |
| zhaoPoster | JSON string | true | `{"minLength":1,"pattern":"zhao-[a-z0-9-]+\\.(jpg\|png\|webp)"}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoCreator | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoLicense | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoLicenseUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoActive | JSON boolean | true | `{}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |

**实际请求**：`POST /api/admin/videos`

```json
{
  "zhaoId": "zhao-course-video",
  "zhaoTitle": "来源影像接口验收副本",
  "zhaoDescription": "原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.",
  "zhaoFilename": "zhao-dvids-668714.mp4",
  "zhaoPoster": "zhao-dvids-668714.jpg",
  "zhaoSourceUrl": "https://www.dvidshub.net/video/668714/marine-band-san-diego",
  "zhaoCreator": "Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS",
  "zhaoLicense": "原页标记Public Domain；遵守来源非商业使用及非背书限制",
  "zhaoLicenseUrl": "https://www.dvidshub.net/about/copyright",
  "zhaoActive": true,
  "zhaoSort": 9990
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-video",
    "zhaoTitle": "来源影像接口验收副本",
    "zhaoDescription": "原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.",
    "zhaoFilename": "zhao-dvids-668714.mp4",
    "zhaoPoster": "zhao-dvids-668714.jpg",
    "zhaoSourceUrl": "https://www.dvidshub.net/video/668714/marine-band-san-diego",
    "zhaoCreator": "Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS",
    "zhaoLicense": "原页标记Public Domain；遵守来源非商业使用及非背书限制",
    "zhaoLicenseUrl": "https://www.dvidshub.net/about/copyright",
    "zhaoActive": true,
    "zhaoSort": 9990
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-28.jpg`。

### 16 PUT /api/admin/videos/{zhaoId}

编辑本地视频资料；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |
| zhaoId | JSON string | false | `{"pattern":"[a-zA-Z0-9_-]{1,64}"}` |
| zhaoTitle | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoDescription | JSON string | true | `{"maxLength":4000,"minLength":0}` |
| zhaoFilename | JSON string | true | `{"minLength":1,"pattern":"zhao-[a-z0-9-]+\\.mp4"}` |
| zhaoPoster | JSON string | true | `{"minLength":1,"pattern":"zhao-[a-z0-9-]+\\.(jpg\|png\|webp)"}` |
| zhaoSourceUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoCreator | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoLicense | JSON string | true | `{"maxLength":200,"minLength":0}` |
| zhaoLicenseUrl | JSON string | true | `{"maxLength":1000,"minLength":0,"pattern":"https://[^\\s]+"}` |
| zhaoActive | JSON boolean | true | `{}` |
| zhaoSort | JSON integer | true | `{"format":"int32","maximum":10000,"minimum":0}` |

**实际请求**：`PUT /api/admin/videos/zhao-course-video`

```json
{
  "zhaoId": "zhao-course-video",
  "zhaoTitle": "来源影像接口验收副本",
  "zhaoDescription": "原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.",
  "zhaoFilename": "zhao-dvids-668714.mp4",
  "zhaoPoster": "zhao-dvids-668714.jpg",
  "zhaoSourceUrl": "https://www.dvidshub.net/video/668714/marine-band-san-diego",
  "zhaoCreator": "Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS",
  "zhaoLicense": "原页标记Public Domain；遵守来源非商业使用及非背书限制",
  "zhaoLicenseUrl": "https://www.dvidshub.net/about/copyright",
  "zhaoActive": false,
  "zhaoSort": 9990
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-video",
    "zhaoTitle": "来源影像接口验收副本",
    "zhaoDescription": "原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.",
    "zhaoFilename": "zhao-dvids-668714.mp4",
    "zhaoPoster": "zhao-dvids-668714.jpg",
    "zhaoSourceUrl": "https://www.dvidshub.net/video/668714/marine-band-san-diego",
    "zhaoCreator": "Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS",
    "zhaoLicense": "原页标记Public Domain；遵守来源非商业使用及非背书限制",
    "zhaoLicenseUrl": "https://www.dvidshub.net/about/copyright",
    "zhaoActive": false,
    "zhaoSort": 9990
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-29.jpg`。

### 17 GET /api/admin/{zhaoEntity}

后台实体列表、搜索与MyBatis-Plus分页；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoEntity | path | true | `{"type":"string"}` |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/admin/categories?kw=%E5%8A%9F%E8%83%BD%E9%AA%8C%E6%94%B6&size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 1,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-course-api",
        "zhaoName": "功能验收专用分类（已编辑）",
        "zhaoSort": 9990
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-18.jpg`。

### 18 GET /api/admin/{zhaoEntity}/{zhaoId}

后台读取实体完整信息；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoEntity | path | true | `{"type":"string"}` |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`GET /api/admin/categories/zhao-course-api`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-api",
    "zhaoName": "功能验收专用分类（已编辑）",
    "zhaoSort": 9990
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-19.jpg`。

### 19 DELETE /api/admin/{zhaoEntity}/{zhaoId}

删除可删除实体，引用约束保护业务数据；权限：admin。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoEntity | path | true | `{"type":"string"}` |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`DELETE /api/admin/categories/zhao-course-delete`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoDeleted": true
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-53.jpg`。

### 20 POST /api/ai/chat

服务端真实模型问答，密钥不进入前端；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoMessage | JSON string | true | `{"maxLength":1000,"minLength":0}` |
| zhaoHistory | JSON array | false | `{"items":{"$ref":"#/components/schemas/zhaoAiHistory"},"maxItems":8,"minItems":0}` |

**实际请求**：`POST /api/ai/chat`

```json
{
  "zhaoMessage": "请说明资料票价未知时应如何核实",
  "zhaoHistory": []
}
```

**实际响应 HTTP 503**：

```json
{
  "code": 503,
  "message": "AI服务未配置，请设置本机密钥后重启",
  "data": null
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-15.jpg`。本次隔离实例无密钥，503为实际失败边界，不是成功LLM调用；成功Java问答另见第9项真实证据。

### 21 GET /api/ai/status

AI配置状态，不返回密钥；权限：public。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/ai/status`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoNotice": "问题将发送至服务端配置的模型服务；不发送账号、密码或身份信息。预约和评价以本系统数据库为准。",
    "zhaoCapabilities": [
      "公开演出资料问答",
      "观演指南"
    ],
    "zhaoConfigured": false,
    "zhaoMode": "llm",
    "zhaoModel": "glm-4-flash-250414",
    "zhaoLimits": {
      "zhaoQuestionCharacters": 1000,
      "zhaoHistoryMessages": 8
    }
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-07.jpg`。

### 22 POST /api/auth/login

登录并建立Redis会话，返回JWT；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoUsername | JSON string | true | `{"maxLength":32,"minLength":0}` |
| zhaoPassword | JSON string | true | `{"maxLength":72,"minLength":8}` |

**实际请求**：`POST /api/auth/login`

```json
{
  "zhaoUsername": "zhaoStage06Admin",
  "zhaoPassword": "[redacted]"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoUser": {
      "zhaoId": "2b694a342ea435968e644aeeba4fbbc7",
      "zhaoUsername": "zhaoStage06Admin",
      "zhaoEmail": null,
      "zhaoDisplayName": "项目管理员",
      "zhaoRole": "admin",
      "zhaoActive": true,
      "zhaoCreatedAt": "2026-12-16T15:43:03.727"
    },
    "zhaoExpiresAt": 1797435790062,
    "zhaoToken": "[redacted]"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-01.jpg`。

### 23 POST /api/auth/logout

注销当前JWT会话；权限：user。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`POST /api/auth/logout`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoLoggedOut": true
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-51.jpg`。

### 24 POST /api/auth/register

注册普通用户；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoUsername | JSON string | true | `{"minLength":1,"pattern":"[A-Za-z][A-Za-z0-9_]{3,31}"}` |
| zhaoPassword | JSON string | true | `{"minLength":1,"pattern":"(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+"}` |
| zhaoEmail | JSON string | true | `{"format":"email","maxLength":100,"minLength":0}` |
| zhaoDisplayName | JSON string | true | `{"maxLength":32,"minLength":2}` |

**实际请求**：`POST /api/auth/register`

```json
{
  "zhaoUsername": "zhaoCourseViewer",
  "zhaoPassword": "[redacted]",
  "zhaoEmail": "zhao-course-viewer@example.org",
  "zhaoDisplayName": "功能验收注册账号"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoUsername": "zhaoCourseViewer",
    "zhaoEmail": "zhao-course-viewer@example.org",
    "zhaoDisplayName": "功能验收注册账号",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-16T15:44:12.1624212"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-32.jpg`。

### 25 GET /api/banners

启用的轮播图；权限：public。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/banners`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "zhao-damai-banner-1101221159714",
        "zhaoTitle": "李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站",
        "zhaoImage": "zhao-damai-1101221159714-ce63fd06392e.webp",
        "zhaoEventId": "zhao-damai-1101221159714",
        "zhaoSort": 1,
        "zhaoActive": true
      },
      {
        "zhaoId": "zhao-damai-banner-1100909577695",
        "zhaoTitle": "【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》",
        "zhaoImage": "zhao-damai-1100909577695-906d521761f6.webp",
        "zhaoEventId": "zhao-damai-1100909577695",
        "zhaoSort": 2,
        "zhaoActive": true
      },
      {
        "zhaoId": "zhao-damai-banner-1097842849588",
        "zhaoTitle": "2026-2027中国排球超级联赛·北京赛区主场年票",
        "zhaoImage": "zhao-damai-1097842849588-fbbd0dcd4b94.webp",
        "zhaoEventId": "zhao-damai-1097842849588",
        "zhaoSort": 3,
        "zhaoActive": true
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-06.jpg`。

### 26 GET /api/categories

分类列表，Redis缓存60秒；权限：public。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/categories`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoList": [
      {
        "zhaoId": "concert",
        "zhaoName": "演唱会",
        "zhaoSort": 1
      },
      {
        "zhaoId": "theater",
        "zhaoName": "话剧音乐剧",
        "zhaoSort": 2
      },
      {
        "zhaoId": "movie",
        "zhaoName": "电影",
        "zhaoSort": 3
      },
      {
        "zhaoId": "park",
        "zhaoName": "景点乐园",
        "zhaoSort": 4
      },
      {
        "zhaoId": "sport",
        "zhaoName": "体育电竞",
        "zhaoSort": 5
      },
      {
        "zhaoId": "festival",
        "zhaoName": "音乐节",
        "zhaoSort": 6
      },
      {
        "zhaoId": "live",
        "zhaoName": "Livehouse",
        "zhaoSort": 7
      },
      {
        "zhaoId": "dance",
        "zhaoName": "舞蹈舞剧",
        "zhaoSort": 8
      },
      {
        "zhaoId": "comedy",
        "zhaoName": "喜剧脱口秀",
        "zhaoSort": 9
      },
      {
        "zhaoId": "crosstalk",
        "zhaoName": "相声曲艺",
        "zhaoSort": 10
      },
      {
        "zhaoId": "music",
        "zhaoName": "音乐会",
        "zhaoSort": 11
      },
      {
        "zhaoId": "family",
        "zhaoName": "儿童亲子",
        "zhaoSort": 20
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-04.jpg`。

### 27 GET /api/events

演出列表及关键词搜索、筛选、分页；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/events?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 51,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-public-guangzhou-strawberry-2026",
        "zhaoCategory": "festival",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "2026广州草莓音乐节·音乐季计划资料",
        "zhaoTag": "历史音乐节资料",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "广州",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票",
        "zhaoDescription": "2026广州草莓音乐节·音乐季计划资料。2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoOfficialUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-10.jpg`。

### 28 GET /api/events/search

演出列表及关键词搜索、筛选、分页；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/events/search?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 51,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-public-guangzhou-strawberry-2026",
        "zhaoCategory": "festival",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "2026广州草莓音乐节·音乐季计划资料",
        "zhaoTag": "历史音乐节资料",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "广州",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票",
        "zhaoDescription": "2026广州草莓音乐节·音乐季计划资料。2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoOfficialUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-11.jpg`。

### 29 GET /api/events/{zhaoId}

按URL编号查询完整内容；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`GET /api/events/zhao-course-event`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-event",
    "zhaoCategory": "zhao-course-api",
    "zhaoVenueId": "zhao-course-venue",
    "zhaoKind": "event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoTag": "功能验收",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoPrice": 0,
    "zhaoPriceKnown": true,
    "zhaoCity": "验收",
    "zhaoVenue": "接口功能验收场所",
    "zhaoDate": "2026-12-17",
    "zhaoSchedule": "",
    "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
    "zhaoBadge": "",
    "zhaoStock": 50,
    "zhaoSaleEnabled": true,
    "zhaoSourceUrl": "https://example.org/acceptance-only",
    "zhaoOfficialUrl": "",
    "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-25.jpg`。

### 30 GET /api/home

首页演出、电影及轮播数据；权限：public。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/home`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoBanners": [
      {
        "zhaoId": "zhao-damai-banner-1101221159714",
        "zhaoTitle": "李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站",
        "zhaoImage": "zhao-damai-1101221159714-ce63fd06392e.webp",
        "zhaoEventId": "zhao-damai-1101221159714",
        "zhaoSort": 1,
        "zhaoActive": true
      },
      {
        "zhaoId": "zhao-damai-banner-1100909577695",
        "zhaoTitle": "【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》",
        "zhaoImage": "zhao-damai-1100909577695-906d521761f6.webp",
        "zhaoEventId": "zhao-damai-1100909577695",
        "zhaoSort": 2,
        "zhaoActive": true
      },
      {
        "zhaoId": "zhao-damai-banner-1097842849588",
        "zhaoTitle": "2026-2027中国排球超级联赛·北京赛区主场年票",
        "zhaoImage": "zhao-damai-1097842849588-fbbd0dcd4b94.webp",
        "zhaoEventId": "zhao-damai-1097842849588",
        "zhaoSort": 3,
        "zhaoActive": true
      }
    ],
    "zhaoEvents": [
      {
        "zhaoId": "zhao-public-guangzhou-strawberry-2026",
        "zhaoCategory": "festival",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "2026广州草莓音乐节·音乐季计划资料",
        "zhaoTag": "历史音乐节资料",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "广州",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票",
        "zhaoDescription": "2026广州草莓音乐节·音乐季计划资料。2026年南沙官方音乐季计划；具体档期、场地未从该来源核实，历史计划非当前售票。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoOfficialUrl": "https://www.gzns.gov.cn/zwgk/zwdt/content/post_10978858.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-beijing-strawberry-2026",
        "zhaoCategory": "festival",
        "zhaoVenueId": "zhao-public-venue-5222d5ab6048cdd7",
        "zhaoKind": "event",
        "zhaoTitle": "2026北京超级草莓音乐节·历史资料",
        "zhaoTag": "历史音乐节资料",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "北京世园飞行营地",
        "zhaoDate": "2026-05-02",
        "zhaoSchedule": "2026年5月2日至4日；历史档期，不是当前在售",
        "zhaoDescription": "2026北京超级草莓音乐节·历史资料。2026年5月2日至4日；历史档期，不是当前在售。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html",
        "zhaoOfficialUrl": "https://www.beijing.gov.cn/fwcj/calendar/whyc/69e75c1c0441c419453ae890.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-chimelong-paradise",
        "zhaoCategory": "park",
        "zhaoVenueId": "zhao-public-venue-f0a8e83eb6747bd4",
        "zhaoKind": "event",
        "zhaoTitle": "广州长隆欢乐世界·游园资料",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-park.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "广州",
        "zhaoVenue": "长隆欢乐世界",
        "zhaoDate": null,
        "zhaoSchedule": "开放时间及适用票种以园区官方公告为准",
        "zhaoDescription": "广州长隆欢乐世界·游园资料。开放时间及适用票种以园区官方公告为准。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.chimelong.com/gz/ticket/?from=gz-hotel-chimelong",
        "zhaoOfficialUrl": "https://www.chimelong.com/gz/ticket/?from=gz-hotel-chimelong",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-shanghai-disney",
        "zhaoCategory": "park",
        "zhaoVenueId": "zhao-public-venue-9974c8d245e9bcfc",
        "zhaoKind": "event",
        "zhaoTitle": "上海迪士尼乐园·游园资料",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-park.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "上海",
        "zhaoVenue": "上海迪士尼乐园",
        "zhaoDate": null,
        "zhaoSchedule": "开放时间、预约和票务以园区官方当日公告为准",
        "zhaoDescription": "上海迪士尼乐园·游园资料。开放时间、预约和票务以园区官方当日公告为准。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.shanghaidisneyresort.com/",
        "zhaoOfficialUrl": "https://www.shanghaidisneyresort.com/",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-chensa-piano",
        "zhaoCategory": "music",
        "zhaoVenueId": "zhao-public-venue-b422e21511efdcb6",
        "zhaoKind": "event",
        "zhaoTitle": "陈萨钢琴独奏音乐会",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "国家大剧院音乐厅",
        "zhaoDate": "2026-12-17",
        "zhaoSchedule": "2026年12月17日19:30公示场次",
        "zhaoDescription": "陈萨钢琴独奏音乐会。2026年12月17日19:30公示场次。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-xuxiake-dance",
        "zhaoCategory": "dance",
        "zhaoVenueId": "zhao-public-venue-ea50f0748c6f4f3c",
        "zhaoKind": "event",
        "zhaoTitle": "舞剧《徐霞客》",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "国家大剧院歌剧院",
        "zhaoDate": "2026-12-17",
        "zhaoSchedule": "2026年12月17日19:00公示场次",
        "zhaoDescription": "舞剧《徐霞客》。2026年12月17日19:00公示场次。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-fayzz-live",
        "zhaoCategory": "live",
        "zhaoVenueId": "zhao-public-venue-905e16961a001e3a",
        "zhaoKind": "event",
        "zhaoTitle": "Fayzz + Shanghai Qiutian 巡演2026",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "MAO Livehouse北京(东郎店)",
        "zhaoDate": "2026-12-17",
        "zhaoSchedule": "2026年12月17日20:00公示场次",
        "zhaoDescription": "Fayzz + Shanghai Qiutian 巡演2026。2026年12月17日20:00公示场次。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-laoshe-crosstalk",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": "zhao-public-venue-f8b0fa0603a036cf",
        "zhaoKind": "event",
        "zhaoTitle": "老舍茶馆京味儿相声专场",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "老舍茶馆",
        "zhaoDate": "2026-12-18",
        "zhaoSchedule": "2026年12月18日16:30公示场次",
        "zhaoDescription": "老舍茶馆京味儿相声专场。2026年12月18日16:30公示场次。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-deyun-guangde",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": "zhao-public-venue-fe246bdf8280ff33",
        "zhaoKind": "event",
        "zhaoTitle": "德云社相声大会·广德楼戏园",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-stage.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "广德楼戏园",
        "zhaoDate": "2026-12-14",
        "zhaoSchedule": "2026年12月14日至20日公示周，具体场次见来源",
        "zhaoDescription": "德云社相声大会·广德楼戏园。2026年12月14日至20日公示周，具体场次见来源。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-magic-comedy",
        "zhaoCategory": "comedy",
        "zhaoVenueId": "zhao-public-venue-42d3512e3dc374f8",
        "zhaoKind": "event",
        "zhaoTitle": "沉浸式魔术脱口秀《盒子里的奇迹》",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-comedy.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "南阳共享际剧场·绿盒子",
        "zhaoDate": "2026-12-17",
        "zhaoSchedule": "2026年12月17日19:30公示场次",
        "zhaoDescription": "沉浸式魔术脱口秀《盒子里的奇迹》。2026年12月17日19:30公示场次。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-single-comedy",
        "zhaoCategory": "comedy",
        "zhaoVenueId": "zhao-public-venue-5ddbb4429a5ec093",
        "zhaoKind": "event",
        "zhaoTitle": "单立人喜剧脱口秀专场",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-comedy.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "单立人DownTown",
        "zhaoDate": "2026-12-14",
        "zhaoSchedule": "2026年12月14日至20日公示周，具体场次见来源",
        "zhaoDescription": "单立人喜剧脱口秀专场。2026年12月14日至20日公示周，具体场次见来源。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-public-improv-comedy",
        "zhaoCategory": "comedy",
        "zhaoVenueId": "zhao-public-venue-9f664e7fa00ad77a",
        "zhaoKind": "event",
        "zhaoTitle": "即兴喜剧爆笑之夜精品秀",
        "zhaoTag": "官方资料 · 插画配图",
        "zhaoImage": "zhao-art-comedy.svg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "北京脱口秀空间剧场",
        "zhaoDate": "2026-12-14",
        "zhaoSchedule": "2026年12月14日至20日公示周，具体场次见来源",
        "zhaoDescription": "即兴喜剧爆笑之夜精品秀。2026年12月14日至20日公示周，具体场次见来源。资料名称及场所按官方公开页面核对；配图为本项目已有通用插画，不是该活动官方海报。没有核实的票价不显示免费，也不开放本系统预约。",
        "zhaoBadge": "",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoOfficialUrl": "https://whlyj.beijing.gov.cn/ggfw/wh/202009/t20200904_1997492.html",
        "zhaoSourceNote": "2026-12-16人工核对公开来源；北京周公示发布日期为2026-12-11。仅资料快照，场次可能调整，音乐节为历史资料，不承诺当前在售。"
      },
      {
        "zhaoId": "zhao-archive-live-shallowend-rongqi-dalian",
        "zhaoCategory": "live",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "浅水 SHALLOWEND「容器」巡演·大连站",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-shallowend-rongqi-dalian.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "大连",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：浅水 SHALLOWEND「容器」巡演·大连站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-concert-anpu-tide-zhuji",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "安溥·潮水箴言·诸暨",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-anpu-tide-zhuji.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "诸暨",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：安溥·潮水箴言·诸暨\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-music-hong-kong-classics",
        "zhaoCategory": "music",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "港乐经典金曲演唱会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-hong-kong-classics.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：港乐经典金曲演唱会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-music-vienna-new-year",
        "zhaoCategory": "music",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "奥地利维也纳新年之声交响乐团·新年音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-vienna-new-year.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：奥地利维也纳新年之声交响乐团·新年音乐会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-music-la-la-land",
        "zhaoCategory": "music",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "爱乐之城·金曲音乐会",
        "zhaoTag": "音乐会",
        "zhaoImage": "zhao-poster-music-la-la-land.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：爱乐之城·金曲音乐会\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-dance-notre-dame-de-paris",
        "zhaoCategory": "dance",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "弗拉明戈舞剧《巴黎圣母院》",
        "zhaoTag": "舞蹈舞剧",
        "zhaoImage": "zhao-poster-dance-notre-dame-de-paris.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：弗拉明戈舞剧《巴黎圣母院》\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-concert-shanyichun-chun-2-0-beijing",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "单依纯「纯妹妹2.0」演唱会·北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-shanyichun-chun-2-0-beijing.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "北京",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：单依纯「纯妹妹2.0」演唱会·北京站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-live-the-samans-resource-season-2",
        "zhaoCategory": "live",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "萨满乐队二十周年全国巡演·RE:SOURCE复原·第二季",
        "zhaoTag": "Livehouse",
        "zhaoImage": "zhao-poster-live-the-samans-resource-season-2.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：萨满乐队二十周年全国巡演·RE:SOURCE复原·第二季\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-crosstalk-deyunshe-dalian",
        "zhaoCategory": "crosstalk",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "德云社成立三十周年系列演出·大连站",
        "zhaoTag": "相声曲艺",
        "zhaoImage": "zhao-poster-crosstalk-deyunshe-dalian.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "大连",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：德云社成立三十周年系列演出·大连站\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-concert-wangjunkai-kuanian",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "和王俊凯一起跨年",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-wangjunkai-kuanian.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：和王俊凯一起跨年\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-concert-kuanian-di25xiaoshi",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "跨年演唱会·第25小时",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-kuanian-di25xiaoshi.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：跨年演唱会·第25小时\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-concert-music-and-moon-2027",
        "zhaoCategory": "concert",
        "zhaoVenueId": null,
        "zhaoKind": "event",
        "zhaoTitle": "2027 私奔月球计划 / Music and Moon",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-poster-concert-music-and-moon-2027.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：2027 私奔月球计划 / Music and Moon\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-damai-1099226538679",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-63c638044d5949fd764a",
        "zhaoKind": "event",
        "zhaoTitle": "百老汇国内唯一正版授权互动亲子科学剧《物理秀》-中文版",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1099226538679-5771a2898d7f.webp",
        "zhaoPrice": 180,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "幸福东方剧院",
        "zhaoDate": "2026-12-27",
        "zhaoSchedule": "2026.12.27 周日",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：幸福东方剧院。公开档期：2026.12.27 周日。\n\n来源展示价格区间：180-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1099226538679",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1096202582811",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-281a34d37e564e8a11f3",
        "zhaoKind": "event",
        "zhaoTitle": "沉浸式海洋科学与幻想之旅舞台剧《海底两万里》",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1096202582811-c1ca034ae1dc.webp",
        "zhaoPrice": 117,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "北京展览馆剧场",
        "zhaoDate": "2027-01-09",
        "zhaoSchedule": "2027.01.09 周六 14:00",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：北京展览馆剧场。公开档期：2027.01.09 周六 14:00。\n\n来源展示价格区间：117-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1096202582811",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100265010795",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-bf82d9c5d4e827de4e1d",
        "zhaoKind": "event",
        "zhaoTitle": "沉浸式互动亲子戏剧秀《童话镇小演员》|戏剧启蒙素质养成｜游戏化上台共创表演｜遛娃舞台剧儿童剧",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1100265010795-2a4036cb0f87.webp",
        "zhaoPrice": 129,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "东图剧场-汇空间",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19-12.27",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：东图剧场-汇空间。公开档期：2026.12.19-12.27。\n\n来源展示价格区间：129-660元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100265010795",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1086344643580",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-7151230bfe7862e917ec",
        "zhaoKind": "event",
        "zhaoTitle": "【正版】奥特曼系列舞台剧《奥特传奇之英雄归来》",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1086344643580-197e3593f61d.webp",
        "zhaoPrice": 180,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "未来剧院",
        "zhaoDate": "2027-01-09",
        "zhaoSchedule": "2027.01.09 周六",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：未来剧院。公开档期：2027.01.09 周六。\n\n来源展示价格区间：180-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1086344643580",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1103156362037",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-59a22d69cb67a9a537a3",
        "zhaoKind": "event",
        "zhaoTitle": "【限时早鸟5折】北京儿艺--丫丫三部曲之《耗子大爷起晚了》-京味儿 儿童剧",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1103156362037-24c2403c2d12.webp",
        "zhaoPrice": 100,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "五棵松·爱乐汇艺术空间·都市剧场",
        "zhaoDate": "2027-01-15",
        "zhaoSchedule": "2027.01.15-01.31",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：五棵松·爱乐汇艺术空间·都市剧场。公开档期：2027.01.15-01.31。\n\n来源展示价格区间：100-850元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1103156362037",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1097867961620",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-cea40b3154054cbd5292",
        "zhaoKind": "event",
        "zhaoTitle": "中国儿童艺术剧院 儿童剧《吔~北宋那个三苏家》",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1097867961620-f6c652102bf6.webp",
        "zhaoPrice": 100,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "中国儿童剧场",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19-2027.01.17",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：中国儿童剧场。公开档期：2026.12.19-2027.01.17。\n\n来源展示价格区间：100-380元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1097867961620",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1105918678269",
        "zhaoCategory": "family",
        "zhaoVenueId": "zhao-damai-venue-9541a21ad9c83489e142",
        "zhaoKind": "event",
        "zhaoTitle": "【正版】开心麻花2027友谊魔法狂欢舞台剧《小马宝莉：友谊音浪》",
        "zhaoTag": "儿童亲子",
        "zhaoImage": "zhao-damai-1105918678269-a71a3d15c884.webp",
        "zhaoPrice": 80,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "地质礼堂剧场",
        "zhaoDate": "2027-01-16",
        "zhaoSchedule": "2027.01.16-01.17",
        "zhaoDescription": "资料整理自大麦公开首页的“儿童亲子”推荐卡片。\n\n城市：北京。场馆：地质礼堂剧场。公开档期：2027.01.16-01.17。\n\n来源展示价格区间：80-480元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1105918678269",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1105599954484",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-af563970d82b5cc844e3",
        "zhaoKind": "event",
        "zhaoTitle": "“津门羊年”2027天津潮白迎新春长跑节",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1105599954484-ea06c9c9b1b1.webp",
        "zhaoPrice": 139,
        "zhaoPriceKnown": true,
        "zhaoCity": "天津",
        "zhaoVenue": "天津市潮白河国家湿地公园",
        "zhaoDate": "2027-01-17",
        "zhaoSchedule": "2027.01.17 周日 10:00",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：天津。场馆：天津市潮白河国家湿地公园。公开档期：2027.01.17 周日 10:00。\n\n来源展示价格区间：139-169元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1105599954484",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-959294549928",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-0d1df0a18ad308faf0dc",
        "zhaoKind": "event",
        "zhaoTitle": "十渡蹦极运动票",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-959294549928-dcfbea120dd5.webp",
        "zhaoPrice": 268,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "十渡拒马乐园",
        "zhaoDate": "2027-04-24",
        "zhaoSchedule": "2027.04.24 周六 08:00",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：十渡拒马乐园。公开档期：2027.04.24 周六 08:00。\n\n来源展示价格区间：268元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=959294549928",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1051407453406",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-82a69c9e11c988fbe7a2",
        "zhaoKind": "event",
        "zhaoTitle": "马术 英式马术体验",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1051407453406-0f2dd8509ca1.webp",
        "zhaoPrice": 39.9,
        "zhaoPriceKnown": true,
        "zhaoCity": "廊坊",
        "zhaoVenue": "盛世·寰宇 国际马术赛事中心",
        "zhaoDate": "2026-05-14",
        "zhaoSchedule": "2026.05.14-12.31",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：廊坊。场馆：盛世·寰宇 国际马术赛事中心。公开档期：2026.05.14-12.31。\n\n来源展示价格区间：39.9元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1051407453406",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1097456051484",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-73a3d80444f0a1963048",
        "zhaoKind": "event",
        "zhaoTitle": "2026-2027 赛季CBA北京首钢男篮主场赛事（首钢冰球馆）",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1097456051484-42f568273afc.webp",
        "zhaoPrice": 50,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "首钢冰球馆",
        "zhaoDate": "2026-12-20",
        "zhaoSchedule": "2026.12.20-12.26",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：首钢冰球馆。公开档期：2026.12.20-12.26。\n\n来源展示价格区间：50-1280元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1097456051484",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1105593152798",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-eaf1ae3827a023be3b4b",
        "zhaoKind": "event",
        "zhaoTitle": "2026-2027赛季WCBA北京首钢女篮主场赛事（首钢篮球中心）",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1105593152798-eba216c3fa62.webp",
        "zhaoPrice": 100,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "北京首钢篮球中心",
        "zhaoDate": "2026-12-20",
        "zhaoSchedule": "2026.12.20-2027.02.21",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：北京首钢篮球中心。公开档期：2026.12.20-2027.02.21。\n\n来源展示价格区间：100元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1105593152798",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1107838624374",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-e1cb35ad142e508036b8",
        "zhaoKind": "event",
        "zhaoTitle": "HIFIGHT格斗精英赛",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1107838624374-a7edef3f4bd8.webp",
        "zhaoPrice": 99,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "HIFIGHT格斗迷拳场",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19-12.26",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：HIFIGHT格斗迷拳场。公开档期：2026.12.19-12.26。\n\n来源展示价格区间：99-599元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1107838624374",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1097842849588",
        "zhaoCategory": "sport",
        "zhaoVenueId": "zhao-damai-venue-f4a77453b035ee232594",
        "zhaoKind": "event",
        "zhaoTitle": "2026-2027中国排球超级联赛·北京赛区主场年票",
        "zhaoTag": "体育赛事",
        "zhaoImage": "zhao-damai-1097842849588-fbbd0dcd4b94.webp",
        "zhaoPrice": 400,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "北京越野光彩体育馆",
        "zhaoDate": "2026-11-07",
        "zhaoSchedule": "2026.11.07-2027.03.25",
        "zhaoDescription": "资料整理自大麦公开首页的“体育比赛”推荐卡片。\n\n城市：北京。场馆：北京越野光彩体育馆。公开档期：2026.11.07-2027.03.25。\n\n来源展示价格区间：400元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1097842849588",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1105081988014",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-ddd59c458554eb3206af",
        "zhaoKind": "event",
        "zhaoTitle": "刘慈欣同名科幻小说改编-- 话剧《白垩纪往事》",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1105081988014-f9cb6fb3aaa6.webp",
        "zhaoPrice": 100,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "南锣剧场",
        "zhaoDate": "2026-12-26",
        "zhaoSchedule": "2026.12.26-2027.01.03",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：南锣剧场。公开档期：2026.12.26-2027.01.03。\n\n来源展示价格区间：100-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：吴彼、张露。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1105081988014",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100586542569",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-57540a9d1c3037a837d7",
        "zhaoKind": "event",
        "zhaoTitle": "音乐剧《献给阿尔吉侬的花束》",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1100586542569-a14d136e60a9.webp",
        "zhaoPrice": 180,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "保利剧院",
        "zhaoDate": "2027-01-08",
        "zhaoSchedule": "2027.01.08-01.10",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：保利剧院。公开档期：2027.01.08-01.10。\n\n来源展示价格区间：180-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100586542569",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1107333460187",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-bda7c55fd9b4c5796433",
        "zhaoKind": "event",
        "zhaoTitle": "原创环境式音乐剧《西风》",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1107333460187-6b6b31a00774.webp",
        "zhaoPrice": 199,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "天桥1号・星空间・甲戌庚剧场",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19-2027.01.10",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：天桥1号・星空间・甲戌庚剧场。公开档期：2026.12.19-2027.01.10。\n\n来源展示价格区间：199-399元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1107333460187",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1107621436914",
        "zhaoCategory": "dance",
        "zhaoVenueId": "zhao-damai-venue-57540a9d1c3037a837d7",
        "zhaoKind": "event",
        "zhaoTitle": "舞蹈作品《一梦三境》",
        "zhaoTag": "舞蹈舞剧",
        "zhaoImage": "zhao-damai-1107621436914-a342ad3ad057.webp",
        "zhaoPrice": 180,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "保利剧院",
        "zhaoDate": "2027-01-15",
        "zhaoSchedule": "2027.01.15-01.17",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：保利剧院。公开档期：2027.01.15-01.17。\n\n来源展示价格区间：180-780元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：胡阳、舞者张翰、王思龙、苏鹏。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1107621436914",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100433044141",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-e8c6c5a4db35eb69b106",
        "zhaoKind": "event",
        "zhaoTitle": "开心麻花2027贺岁音乐剧《英雄本色》——永不褪色的港影巅峰",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1100433044141-7cfb20d43c05.webp",
        "zhaoPrice": 80,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "海淀剧院",
        "zhaoDate": "2026-12-24",
        "zhaoSchedule": "2026.12.24-2027.01.03",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：海淀剧院。公开档期：2026.12.24-2027.01.03。\n\n来源展示价格区间：80-1080元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100433044141",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1106125774331",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-9439075e4906bd241963",
        "zhaoKind": "event",
        "zhaoTitle": "音乐剧《边城》",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1106125774331-35a8cb303a78.webp",
        "zhaoPrice": 180,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "天桥艺术中心-大剧场",
        "zhaoDate": "2027-01-29",
        "zhaoSchedule": "2027.01.29-01.31",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：天桥艺术中心-大剧场。公开档期：2027.01.29-01.31。\n\n来源展示价格区间：180-680元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1106125774331",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100909577695",
        "zhaoCategory": "theater",
        "zhaoVenueId": "zhao-damai-venue-e8c6c5a4db35eb69b106",
        "zhaoKind": "event",
        "zhaoTitle": "【明星场】开心麻花爆笑奇谈大戏《开心聊斋·三生PLUS》",
        "zhaoTag": "话剧音乐剧",
        "zhaoImage": "zhao-damai-1100909577695-906d521761f6.webp",
        "zhaoPrice": 80,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "海淀剧院",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19-12.20",
        "zhaoDescription": "资料整理自大麦公开首页的“话剧歌剧”推荐卡片。\n\n城市：北京。场馆：海淀剧院。公开档期：2026.12.19-12.20。\n\n来源展示价格区间：80-1080元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：陈宥维。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100909577695",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100927617523",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-916969a294f6dac0b846",
        "zhaoKind": "event",
        "zhaoTitle": "MEET MIKA生日会（遇见米卡生日会）",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1100927617523-6fe20c0357cd.webp",
        "zhaoPrice": 280,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "北京LIVERSE音宇宙艺术中心",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19 周六 19:30",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：北京LIVERSE音宇宙艺术中心。公开档期：2026.12.19 周六 19:30。\n\n来源展示价格区间：280-980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：米卡MIKA。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100927617523",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1105372266936",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-9cd01178b7e8b24d2885",
        "zhaoKind": "event",
        "zhaoTitle": "艺启新年2027·未来狂想音乐演出",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1105372266936-8f800f36b721.webp",
        "zhaoPrice": 118,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "798艺术区 第一车间区域",
        "zhaoDate": "2026-12-31",
        "zhaoSchedule": "2026.12.31-2027.01.01",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：798艺术区 第一车间区域。公开档期：2026.12.31-2027.01.01。\n\n来源展示价格区间：118-188元；本页金额仅表示采集时的起售价，不代表实时可售票价。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1105372266936",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100550009990",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-45d2881eebf2e10662df",
        "zhaoKind": "event",
        "zhaoTitle": "李常超非同寻常 2.0 演唱会-北京",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1100550009990-05555c7d5369.webp",
        "zhaoPrice": 380,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "首都体育馆",
        "zhaoDate": "2027-01-16",
        "zhaoSchedule": "2027.01.16 周六 19:00",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：首都体育馆。公开档期：2027.01.16 周六 19:00。\n\n来源展示价格区间：380-1122元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：李常超。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100550009990",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1106487808712",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-c1c8bf596ec56ee7f56b",
        "zhaoKind": "event",
        "zhaoTitle": "“有点儿忘了” 2027 孟慧圆生日专场",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1106487808712-bd0c8eba9904.webp",
        "zhaoPrice": 280,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "福浪LIVEHOUSE-福",
        "zhaoDate": "2027-01-10",
        "zhaoSchedule": "2027.01.10 周日 19:00",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：福浪LIVEHOUSE-福。公开档期：2027.01.10 周日 19:00。\n\n来源展示价格区间：280-380元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：孟慧圆。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1106487808712",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1100908207340",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-420224f8b01b0e51ee7c",
        "zhaoKind": "event",
        "zhaoTitle": "钟汉良2027「O」的N次方演唱会北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1100908207340-be7842a7bec2.webp",
        "zhaoPrice": 480,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "国家体育馆",
        "zhaoDate": "2027-01-09",
        "zhaoSchedule": "2027.01.09 周六 19:00",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：国家体育馆。公开档期：2027.01.09 周六 19:00。\n\n来源展示价格区间：480-1980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：钟汉良。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1100908207340",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      },
      {
        "zhaoId": "zhao-damai-1101221159714",
        "zhaoCategory": "concert",
        "zhaoVenueId": "zhao-damai-venue-574db4543da8bf128bfa",
        "zhaoKind": "event",
        "zhaoTitle": "李大奔BENZO 2026「RUNWAY TO SHOW·即刻登场」个人巡回演唱会-北京站",
        "zhaoTag": "演唱会",
        "zhaoImage": "zhao-damai-1101221159714-ce63fd06392e.webp",
        "zhaoPrice": 380,
        "zhaoPriceKnown": true,
        "zhaoCity": "北京",
        "zhaoVenue": "奥体中心体育馆",
        "zhaoDate": "2026-12-19",
        "zhaoSchedule": "2026.12.19 周六 19:00",
        "zhaoDescription": "资料整理自大麦公开首页的“演唱会”推荐卡片。\n\n城市：北京。场馆：奥体中心体育馆。公开档期：2026.12.19 周六 19:00。\n\n来源展示价格区间：380-980元；本页金额仅表示采集时的起售价，不代表实时可售票价。来源列出的演出艺人：李大奔、Melo墨龙。\n\n本页仅提供资料浏览和想看收藏；尚未取得主办方授权，不开放本系统预约，不提供官方出票或支付。实际场次、票档和购票规则请前往官方渠道核对。",
        "zhaoBadge": "资料快照",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://www.damai.cn/",
        "zhaoOfficialUrl": "https://detail.damai.cn/item.htm?id=1101221159714",
        "zhaoSourceNote": "采集时间：2026-12-15T07:29:48.345Z；来源：大麦公开首页正常浏览器显示的卡片及同页公开数据。价格/档期为采集快照；详情链接来自原卡片，未采集登录页面；不代表官方库存或预约授权。"
      }
    ],
    "zhaoCategoryIds": {
      "喜剧脱口秀": "comedy",
      "演唱会": "concert",
      "相声曲艺": "crosstalk",
      "舞蹈舞剧": "dance",
      "儿童亲子": "family",
      "音乐节": "festival",
      "Livehouse": "live",
      "电影": "movie",
      "音乐会": "music",
      "景点乐园": "park",
      "体育电竞": "sport",
      "话剧音乐剧": "theater"
    },
    "zhaoMovies": [
      {
        "zhaoId": "zhao-archive-movie-clayface",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "泥面人",
        "zhaoTag": "电影",
        "zhaoImage": "zhao-poster-movie-clayface.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：泥面人\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-movie-hidden-love",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "偷偷藏不住 / Hidden Love",
        "zhaoTag": "电影",
        "zhaoImage": "zhao-poster-movie-hidden-love.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：偷偷藏不住 / Hidden Love\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-movie-avengers-5",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "复仇者联盟5",
        "zhaoTag": "电影",
        "zhaoImage": "zhao-poster-movie-avengers-5.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：复仇者联盟5\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      },
      {
        "zhaoId": "zhao-archive-movie-les-miserables",
        "zhaoCategory": "movie",
        "zhaoVenueId": null,
        "zhaoKind": "movie",
        "zhaoTitle": "悲惨世界",
        "zhaoTag": "电影",
        "zhaoImage": "zhao-poster-movie-les-miserables.jpg",
        "zhaoPrice": 0,
        "zhaoPriceKnown": false,
        "zhaoCity": "",
        "zhaoVenue": "",
        "zhaoDate": null,
        "zhaoSchedule": "档期待核实，以官方公告为准",
        "zhaoDescription": "本地海报资料：悲惨世界\n\n这张图片由项目所有者提供，原文件保留在assests/images中。此条目恢复素材浏览、分类搜索、详情和想看收藏，不将海报标题当作实时官方票务。\n\n票价、实际档期和场馆未完成独立核验；数据库中的价格0仅为数值占位，页面显示“票价待核实”，不表示免费。电影海报同样不代表已经上映或正在预售。\n\n本系统不开放此资料的预约、支付或出票。后续可由管理员补充可核验的官方来源、价格和档期。",
        "zhaoBadge": "海报资料",
        "zhaoStock": 0,
        "zhaoSaleEnabled": false,
        "zhaoSourceUrl": "https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang/blob/main/assests/images/zhao-poster-index.md",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "用户原有本地海报及资源索引，标题仅用于素材识别；未独立核验实际档期、票价或票务授权。未迁移旧教学价格、库存或订单。"
      }
    ],
    "zhaoCities": [
      "广州",
      "北京",
      "上海",
      "大连",
      "诸暨",
      "天津",
      "廊坊"
    ],
    "zhaoPromotions": {
      "zhaoTicketId": "",
      "zhaoSaleId": ""
    },
    "zhaoPlatform": "java"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-05.jpg`。

### 31 GET /api/me

获取当前用户；权限：user。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/me`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoUsername": "zhaoCourseViewer",
    "zhaoEmail": "zhao-course-viewer@example.org",
    "zhaoDisplayName": "功能验收注册账号",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-16T15:44:12.162"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-34.jpg`。

### 32 GET /api/me/favorites

本人想看收藏；权限：user。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/me/favorites`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-course-event",
        "zhaoCategory": "zhao-course-api",
        "zhaoVenueId": "zhao-course-venue",
        "zhaoKind": "event",
        "zhaoTitle": "功能验收预约任务（非公开演出）",
        "zhaoTag": "功能验收",
        "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
        "zhaoPrice": 0,
        "zhaoPriceKnown": true,
        "zhaoCity": "验收",
        "zhaoVenue": "接口功能验收场所",
        "zhaoDate": "2026-12-17",
        "zhaoSchedule": "",
        "zhaoDescription": "真实接口执行的课程功能验收任务，不是官方票务、观众到场或支付交易。",
        "zhaoBadge": "",
        "zhaoStock": 50,
        "zhaoSaleEnabled": true,
        "zhaoSourceUrl": "https://example.org/acceptance-only",
        "zhaoOfficialUrl": "",
        "zhaoSourceNote": "明确功能验收身份，隔离实例实际入库"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-37.jpg`。

### 33 POST /api/me/favorites

添加想看收藏；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoEventId | JSON string | true | `{"maxLength":64,"minLength":0}` |

**实际请求**：`POST /api/me/favorites`

```json
{
  "zhaoEventId": "zhao-course-event"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoFavorited": true
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-36.jpg`。

### 34 DELETE /api/me/favorites/{zhaoId}

取消本人想看收藏；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`DELETE /api/me/favorites/zhao-course-event`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoFavorited": false
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-38.jpg`。

### 35 PUT /api/me/password

验证旧密码修改本人密码，所有旧JWT因密码指纹变化失效；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoCurrentPassword | JSON string | true | `{"maxLength":72,"minLength":8}` |
| zhaoNewPassword | JSON string | true | `{"minLength":1,"pattern":"(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\\x21-\\x7e]+"}` |
| zhaoConfirmPassword | JSON string | true | `{"maxLength":72,"minLength":8}` |

**实际请求**：`PUT /api/me/password`

```json
{
  "zhaoCurrentPassword": "[redacted]",
  "zhaoNewPassword": "[redacted]",
  "zhaoConfirmPassword": "[redacted]"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoReloginRequired": true,
    "zhaoPasswordChanged": "[redacted]"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-49.jpg`。

### 36 PUT /api/me/profile

修改本人昵称和联系邮箱，验证当前密码；不代表邮箱已验证；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoDisplayName | JSON string | true | `{"maxLength":32,"minLength":2}` |
| zhaoEmail | JSON string | true | `{"format":"email","maxLength":100,"minLength":0}` |
| zhaoCurrentPassword | JSON string | true | `{"maxLength":72,"minLength":8}` |

**实际请求**：`PUT /api/me/profile`

```json
{
  "zhaoDisplayName": "功能验收资料已编辑",
  "zhaoEmail": "zhao-course-viewer@example.org",
  "zhaoCurrentPassword": "[redacted]"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoUsername": "zhaoCourseViewer",
    "zhaoEmail": "zhao-course-viewer@example.org",
    "zhaoDisplayName": "功能验收资料已编辑",
    "zhaoRole": "user",
    "zhaoActive": true,
    "zhaoCreatedAt": "2026-12-16T15:44:12.162"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-35.jpg`。

### 37 GET /api/orders

本人订单列表、搜索和分页；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/orders?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 1,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "ae774a040ad5478931770ae9a2908b15",
        "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
        "zhaoEventId": "zhao-course-event",
        "zhaoTitle": "功能验收预约任务（非公开演出）",
        "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
        "zhaoQuantity": 1,
        "zhaoUnitPrice": 0,
        "zhaoAmount": 0,
        "zhaoStatus": "submitted",
        "zhaoNote": "功能验收预约，不是购票/观演记录",
        "zhaoCreatedAt": "2026-12-16T15:44:29.275",
        "zhaoUpdatedAt": "2026-12-16T15:44:29.275"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-41.jpg`。

### 38 POST /api/orders

创建实际预约订单，事务扣减名额，幂等重试；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoEventId | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoQuantity | JSON integer | false | `{"format":"int32","maximum":6,"minimum":1}` |
| zhaoRequestKey | JSON string | true | `{"minLength":1,"pattern":"[a-zA-Z0-9_-]{16,64}"}` |
| zhaoNote | JSON string | true | `{"maxLength":500,"minLength":0}` |

**实际请求**：`POST /api/orders`

```json
{
  "zhaoEventId": "zhao-course-event",
  "zhaoQuantity": 1,
  "zhaoRequestKey": "e8ded500-a350-4bcd-ab8b-cf99d131a52e",
  "zhaoNote": "功能验收预约，不是购票/观演记录"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "ae774a040ad5478931770ae9a2908b15",
    "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoEventId": "zhao-course-event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoQuantity": 1,
    "zhaoUnitPrice": 0,
    "zhaoAmount": 0,
    "zhaoStatus": "submitted",
    "zhaoNote": "功能验收预约，不是购票/观演记录",
    "zhaoCreatedAt": "2026-12-16T15:44:29.2754342",
    "zhaoUpdatedAt": "2026-12-16T15:44:29.2754342"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-40.jpg`。

### 39 GET /api/orders/{zhaoId}

本人订单详情，防止越权读取；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`GET /api/orders/ae774a040ad5478931770ae9a2908b15`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "ae774a040ad5478931770ae9a2908b15",
    "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoEventId": "zhao-course-event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoQuantity": 1,
    "zhaoUnitPrice": 0,
    "zhaoAmount": 0,
    "zhaoStatus": "submitted",
    "zhaoNote": "功能验收预约，不是购票/观演记录",
    "zhaoCreatedAt": "2026-12-16T15:44:29.275",
    "zhaoUpdatedAt": "2026-12-16T15:44:29.275"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-42.jpg`。

### 40 POST /api/orders/{zhaoId}/cancel

取消本人待确认订单并归还名额；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`POST /api/orders/ae774a040ad5478931770ae9a2908b15/cancel`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "ae774a040ad5478931770ae9a2908b15",
    "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoEventId": "zhao-course-event",
    "zhaoTitle": "功能验收预约任务（非公开演出）",
    "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
    "zhaoQuantity": 1,
    "zhaoUnitPrice": 0,
    "zhaoAmount": 0,
    "zhaoStatus": "cancelled",
    "zhaoNote": "功能验收预约，不是购票/观演记录",
    "zhaoCreatedAt": "2026-12-16T15:44:29.275",
    "zhaoUpdatedAt": "2026-12-16T15:44:35.252059"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-43.jpg`。

### 41 GET /api/reviews

真实已完成订单的评价列表；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/reviews?event=zhao-course-event&size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 1,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoImage": "zhao-upload-f17a846c3fec4194b1a307718c7e7902.png",
        "zhaoCreatedAt": "2026-12-16T15:44:43.203",
        "zhaoContent": "【功能验收记录，不是观演口碑】预约、确认完成与评价接口实际执行。",
        "zhaoTitle": "功能验收预约任务（非公开演出）",
        "zhaoRating": 5,
        "zhaoEventId": "zhao-course-event",
        "zhaoAuthor": "功能验收资料已编辑",
        "zhaoId": "2efd72ab5242a244963656cfd1f7f1e1"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-48.jpg`。

### 42 POST /api/reviews

对本人已完成订单提交一次评价；权限：user。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoOrderId | JSON string | true | `{"maxLength":64,"minLength":0}` |
| zhaoRating | JSON integer | false | `{"format":"int32","maximum":5,"minimum":1}` |
| zhaoContent | JSON string | true | `{"maxLength":1000,"minLength":2}` |

**实际请求**：`POST /api/reviews`

```json
{
  "zhaoOrderId": "711651ae16cb2a489422aab813da7821",
  "zhaoRating": 5,
  "zhaoContent": "【功能验收记录，不是观演口碑】预约、确认完成与评价接口实际执行。"
}
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "2efd72ab5242a244963656cfd1f7f1e1",
    "zhaoOrderId": "711651ae16cb2a489422aab813da7821",
    "zhaoUserId": "fb0f5c0feed13bc6e67e1f345ccec03e",
    "zhaoEventId": "zhao-course-event",
    "zhaoRating": 5,
    "zhaoContent": "【功能验收记录，不是观演口碑】预约、确认完成与评价接口实际执行。",
    "zhaoCreatedAt": "2026-12-16T15:44:43.2026694"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-47.jpg`。

### 43 GET /api/system

系统运行方式和业务范围；权限：public。

参数：无额外业务参数；需JWT的接口使用Bearer请求头。

**实际请求**：`GET /api/system`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoStorage": "MySQL",
    "zhaoPlatform": "java",
    "zhaoNotice": "本系统存储用户实际录入的数据和预约订单，不对接官方出票或支付；旧教学资料入口已移除。",
    "zhaoExamplesEnabled": false
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-03.jpg`。

### 44 GET /api/venues

场馆列表及搜索分页；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/venues?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 39,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-damai-venue-0d1df0a18ad308faf0dc",
        "zhaoType": "venue",
        "zhaoName": "十渡拒马乐园",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-12.jpg`。

### 45 GET /api/venues/search

场馆列表及搜索分页；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/venues/search?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 39,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-damai-venue-0d1df0a18ad308faf0dc",
        "zhaoType": "venue",
        "zhaoName": "十渡拒马乐园",
        "zhaoCity": "北京",
        "zhaoDistrict": "",
        "zhaoBrand": "",
        "zhaoAddress": "",
        "zhaoHours": "",
        "zhaoDescription": "大麦公开首页在2026-12-15T07:29:48.345Z列有此场馆及相关活动。来源提供了名称与城市，未提供可核验的街道地址、开放时间或设施，故这些字段留空，不使用虚构地址或距离。",
        "zhaoSourceUrl": "https://www.damai.cn/"
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-13.jpg`。

### 46 GET /api/venues/{zhaoId}

场馆详情；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoId | path | true | `{"type":"string"}` |

**实际请求**：`GET /api/venues/zhao-course-venue`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoId": "zhao-course-venue",
    "zhaoType": "venue",
    "zhaoName": "接口功能验收场所",
    "zhaoCity": "验收",
    "zhaoDistrict": "",
    "zhaoBrand": "",
    "zhaoAddress": "",
    "zhaoHours": "仅用于功能验收",
    "zhaoDescription": "隔离库约束与接口验收，不是真实经营场馆",
    "zhaoSourceUrl": "https://example.org/acceptance-only"
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-22.jpg`。

### 47 GET /api/videos

有来源及授权说明的本地真实演出影像；权限：public。

| 参数 | 位置/类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| zhaoParams | query | true | `{"type":"object","additionalProperties":{"type":"string"}}` |

**实际请求**：`GET /api/videos?size=1`

```json
null
```

**实际响应 HTTP 200**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoTotal": 4,
    "zhaoSize": 1,
    "zhaoPage": 1,
    "zhaoList": [
      {
        "zhaoId": "zhao-video-dvids-668714",
        "zhaoTitle": "真实影像｜圣迭戈管乐团演奏片段",
        "zhaoDescription": "原作：Marine Band San Diego。原来源记录为2019年3月26日的管乐演奏，非大麦在售活动现场，不关联本项目票务。仅作非商业课程影像欣赏。The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.",
        "zhaoFilename": "zhao-dvids-668714.mp4",
        "zhaoPoster": "zhao-dvids-668714.jpg",
        "zhaoSourceUrl": "https://www.dvidshub.net/video/668714/marine-band-san-diego",
        "zhaoCreator": "Sgt Shekinah Lowe / Marine Band San Diego；来源：DVIDS",
        "zhaoLicense": "原页标记Public Domain；遵守来源非商业使用及非背书限制",
        "zhaoLicenseUrl": "https://www.dvidshub.net/about/copyright",
        "zhaoActive": true,
        "zhaoSort": 1
      }
    ]
  }
}
```

截图：`docs/unification-evidence/completion/api/zhao-postman-14.jpg`。
