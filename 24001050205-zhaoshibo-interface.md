<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->

> 当前Java正式模式：43业务路径、47个HTTP操作，详见`docs/java-api.md`；Swagger入口为`http://127.0.0.1:8081/swagger-ui.html`。显式开启独立课程样例时为53操作。下文保留原Node.js版接口阶段记录，两种后端账号和数据库不混用；Java源码包根接口文档使用当前Java版全文。
# 大麦网接口文档（阶段二设计，AI与内容增量更新）

## 1. 服务与统一响应

2026-12-15内容补充：现有接口路径、鉴权及统一响应不变。全新演示库为26条内容（21演出/5电影）、11分类；GET /api/home新增zhaoCategoryIds（分类显示名称到数据库ID的映射），用于兼容用户已有的同名自定义分类。首页精选直接使用返回的zhaoEvents进行城市/预算筛选，不另写死卡片；详情继续按URL id请求，并按描述中的空行分段。同分类推荐使用现有/api/events?kind=event&category=...&size=5，空结果回退同类型。原阶段二响应示例和历史测试证据保持原样；当前Postman集合已更新演示库基数。

- 本地默认地址：`http://127.0.0.1:3000`；`node backend/zhao-server.js` 启动真实SQLite后端，Node.js 26.x。
- 所有API响应为 `{ "code": 0, "message": "ok", "data": ... }`；错误为 `{ "code": HTTP状态码, "message": "错误原因", "data": null }`。HTTP200/201都代表业务code=0，不把HTTP错误伪装成200。
- 读接口支持GET/HEAD；写接口使用POST/PUT/DELETE。HEAD不返回正文。JSON请求需Content-Type: application/json，最大64KiB。
- 除兼容旧页面的聚合接口外，列表统一为 `{ "zhaoList": [], "zhaoTotal": 0, "zhaoPage": 1, "zhaoSize": 10 }`。`page`范围1–1000000；`size`默认10、范围1–50（影院默认4）。
- 需要认证的请求头为 `Authorization: Bearer <登录返回的64位hex令牌>`。令牌有效8小时；只在登录响应返回原令牌，数据库只保存哈希。未登录/过期HTTP401；普通用户访问后台HTTP403。
- 请求字段为zhao前缀。只读分页参数为page、size、kw等常见参数；这是URL查询约定，不是自有JS变量名。
- 每个实际接口的完整请求头、参数/请求体、HTTP状态、JSON响应和断言见 `docs/stage-02-evidence/zhao-api-results.json`、可视化 `docs/stage-02-evidence/index.html` 及本文件配套附录 `docs/stage-02-examples.md`。所有示例来自本次真实请求并脱敏，不是编造响应。

## 2. 公开数据接口

| 方法 / 路径 | 查询/路径参数 | 返回data与用途 |
| --- | --- | --- |
| GET `/api/events` | page、size、kind=event/movie/all（默认event）、category、city、venue、kw、minPrice、maxPrice、sort=recommended/price/date | SQLite演出分页列表，金额单位元 |
| GET `/api/events/search` | 与列表相同，kw为关键词（最多60字符） | SQL关键词过滤后分页，标题/正文/城市/场馆匹配；空kw与列表一致 |
| GET `/api/events/:id` | id为演出或电影ID | 一条完整详情，含正文、日期、城市、场馆ID；不存在404 |
| GET `/api/categories` | 无 | `{zhaoList:[{zhaoId,zhaoName,zhaoSort}]}`，按分类排序 |
| GET `/api/venues` | page、size、type=cinema/venue、city、district、brand、services、kw、sort | 影院场馆SQL分页；type默认cinema、city默认大连 |
| GET `/api/venues/search` | 同上，kw最多60字符 | 名称/地址/品牌关键词搜索 |
| GET `/api/venues/options` | city、type | 城市、区域、品牌、服务、厂牌、演示位置等当前筛选项 |
| GET `/api/venues/:id` | id | 影院场馆完整详情，不存在404；距离仍为样例 |
| GET `/api/home` | 无 | 保留zhaoMeta、zhaoCities、zhaoPromotions、zhaoEvents、zhaoMovies；演出电影主数据来自SQLite |
| GET `/api/live` | 无 | 配置+SQLite图文/作者/演出JOIN，保留当前页面返回结构 |
| GET `/api/profile` | 无 | 公开的课程演示资料配置，不是登录用户的私密档案 |
| GET `/api/vip` | 无 | 会员卡、权益、商城原型配置；VIP页阶段三已完成，仍不代表真实会员 |

`services`为逗号分隔的服务名称，最多10项，要求每项全部匹配。影院sort为recommended/distance/price，拒绝未知排序。输入关键词中的SQL语法、%与_作为文本处理，不拼接SQL条件；minPrice不能大于maxPrice。

### 演出详情响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| zhaoId / zhaoCategory / zhaoKind | string | ID、分类ID、event/movie |
| zhaoVenueId | string/null | 外键场馆ID |
| zhaoTitle / zhaoTag / zhaoImage | string | 标题、标签、本地海报文件名 |
| zhaoPrice | number | 元；库内为整数分 |
| zhaoCity / zhaoVenue | string | 城市、场馆展示文案 |
| zhaoDate | string/null | YYYY-MM-DD |
| zhaoDescription / zhaoBadge | string | 完整详情、角标 |
| zhaoAction / zhaoPresale / zhaoWant | 可选string/bool/string | 电影按钮、预售标识、演示想看文案 |

影院详情字段保持原页面接口：zhaoId、zhaoType、zhaoName、zhaoCity、zhaoDistrict、zhaoBrand、zhaoAddress、zhaoDistance(km)、zhaoPrice、可选zhaoMemberPrice、zhaoRecommended、zhaoOffers[]、zhaoServices[]、zhaoDescription、zhaoHours。

## 3. 注册、登录与用户接口

| 方法 / 路径 | 请求 | 认证 | 返回data |
| --- | --- | --- | --- |
| POST `/api/auth/register` | zhaoUsername、zhaoPassword、zhaoEmail、可选zhaoDisplayName | 无 | 201，安全用户对象，固定普通用户；不自动登录 |
| POST `/api/auth/login` | zhaoUsername、zhaoPassword | 无 | zhaoToken、zhaoExpiresAt（Unix毫秒）、zhaoUser |
| POST `/api/auth/logout` | 无请求体 | Bearer用户 | zhaoLoggedOut=true，删除当前会话 |
| GET `/api/me` | 无 | Bearer用户 | 当前账号安全字段，不返回口令哈希和盐 |
| GET `/api/me/favorites` | 无 | Bearer用户 | zhaoList演出数组、zhaoTotal |
| POST `/api/me/favorites` | zhaoEventId | Bearer用户 | 首次201/重复200，zhaoEventId、zhaoFavorited=true |
| DELETE `/api/me/favorites/:id` | id为演出ID | Bearer用户 | zhaoEventId、zhaoFavorited=false，幂等 |

用户名：字母开头、4–32字符、仅字母数字下划线，大小写不敏感唯一；邮箱需符合格式且大小写不敏感唯一；昵称2–32字符。密码8–72字符，包含字母和数字。注册拒绝zhaoRole、zhaoActive等未允许字段，不支持自行注册管理员。账号重复HTTP409，格式错误400；登录失败统一401且不区分“用户不存在/密码错误”。注册/登录同IP共用每15分钟40次请求限制，超过429。

安全用户字段：zhaoId、zhaoUsername、zhaoEmail、zhaoDisplayName、zhaoRole、zhaoActive、zhaoCreatedAt。该格式用于注册、me和管理员用户读取，不包含password/salt/token。

收藏从会话确定用户，不接受用户ID，不允许读写他人收藏。阶段三已接通独立详情/个人中心真实账号收藏，阶段四新增后台UI；公开profile配置仍为原型资料，不替代/api/me身份校验。

## 4. 管理接口（全部必须管理员登录）

对以下4种资源使用同一REST契约：events、categories、users、venues。

| 方法 / 路径 | 请求参数/体 | 响应 |
| --- | --- | --- |
| GET `/api/admin/{resource}` | kw、page、size；events另支持公开演出列表参数且默认kind=all | SQL搜索分页 |
| GET `/api/admin/{resource}/:id` | 资源ID | 安全详情；不存在404 |
| POST `/api/admin/{resource}` | 以下实体字段 | 201，新增记录；非用户可指定zhaoId，否则生成UUID |
| PUT `/api/admin/{resource}/:id` | 完整业务字段；users可部分更新 | 200，更新后记录；不能改变ID |
| DELETE `/api/admin/{resource}/:id` | ID，无请求体 | 200，`{zhaoId,zhaoDeleted:true}`；被外键引用409 |
| GET `/api/admin/stat/overview` | 无 | 当前库真实COUNT和分类统计，供后续仪表盘使用 |

未登录不先解析敏感请求体即返回401；普通用户403。表名、可写列与排序固定白名单；SQL数据值参数绑定。未知字段拒绝400，防止批量赋值写入密码哈希或隐藏角色。当前无admin HTML管理页，不能据此声称已完成后台UI。

### 4.1 categories请求体

必填zhaoName（1–40字符、唯一）；可选zhaoId（仅POST使用）、zhaoSort（默认0，0–10000整数）。PUT提交完整名称和排序；如带zhaoId必须与URL相同。分类仍被演出或图文引用时不可删除。

### 4.2 events请求体

必填：zhaoCategory、zhaoTitle(2–200)、zhaoTag(1–30)、zhaoImage、zhaoPrice(0–1000000)、zhaoDescription(1–8000)。可选：zhaoId、zhaoVenueId(null或存在ID)、zhaoKind(默认event)、zhaoCity、zhaoVenue、zhaoDate(null或有效YYYY-MM-DD)、zhaoBadge、zhaoAction、zhaoPresale、zhaoWant。图片必须为已存在的本地 `zhao-*.jpg/png/webp/svg` 文件名，不能传CDN地址或路径穿越。PUT为完整表单更新，可选字段未传时恢复默认值。

### 4.3 venues请求体

必填：zhaoType(cinema/venue)、zhaoName(2–150)、zhaoCity、zhaoDistrict、zhaoBrand、zhaoAddress、zhaoDistance(km，非负)、zhaoPrice、zhaoDescription、zhaoHours。可选：zhaoId、zhaoMemberPrice(null/非负金额)、zhaoRecommended(bool)、zhaoOffers[]、zhaoServices[]。标签最多20项，每项1–40字符；PUT为完整表单替换。新增城市会自动纳入影院选项城市列表。

### 4.4 users请求体

POST必填zhaoUsername、zhaoEmail、zhaoPassword，可选zhaoDisplayName、zhaoRole(user/admin)、zhaoActive(bool)。用户ID只能由服务端生成。PUT支持部分更新，至少一个允许字段；不传密码保留原密码，传密码重新生成盐与scrypt哈希。密码、角色、启用状态修改会撤销该用户已有会话。不能降级、禁用或删除当前操作管理员。被现场图文引用的作者用户删除时409。用户列表和详情绝不返回salt/hash。

### 4.5 统计响应

`zhaoUsers`、`zhaoEvents`、`zhaoVenues`为总数；`zhaoCategoryCount`为分类总数；`zhaoTotals`内含四实体总数，其中zhaoCategories是数字；顶层 `zhaoCategories` 是分类统计数组，元素含zhaoId、zhaoName、zhaoCount。数量实时查库，新增测试演出后从16变17，删除后恢复；不是硬编码图表数据。

### 4.6 阶段四管理表单选项

GET或HEAD `/api/admin/options`，无查询参数，仅管理员Bearer可用。返回格式与其他接口一致：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "zhaoCategories": [{ "zhaoId": "concert", "zhaoName": "演唱会", "zhaoSort": 1 }],
    "zhaoVenues": [{ "zhaoId": "示例ID", "zhaoName": "示例场馆", "zhaoCity": "大连" }],
    "zhaoImages": ["zhao-poster-concert-anpu-tide-zhuji.jpg"]
  }
}
```

上方只说明结构，不是完整实际响应；真实数量和内容由SQL分类/场馆及本地assests/images文件扫描生成。zhaoImages限zhao-poster命名且后缀jpg/png/webp/svg，不返回用户文件路径、账户、密码或令牌。无token401、普通用户403；读目录后再次鉴权避免异步期间角色状态变化。阶段四实际HTTP状态检查见docs/stage-04-evidence/zhao-results.json。

五个管理HTML允许访问页面壳，但初始工作区hidden，必须先通过/api/me校验admin后才请求管理数据。前端通用zhaoRequest统一拦截后台401、清会话并跳根登录；403提示无权限，API本身独立保护，不能靠静态页面壳保密。

## 5. 状态码与边界

### 阶段五AI接口

| 方法/路径 | 请求 | data与用途 |
| --- | --- | --- |
| GET/HEAD /api/ai/status | 无 | zhaoConfigured、zhaoMode=unconfigured/llm/test、可空zhaoModel、zhaoNotice、zhaoSuggestions；只表示已配置，不保证上游可调用；不返回密钥或基础地址 |
| POST /api/ai/chat | JSON zhaoMessage(1–1000字符)、可选zhaoHistory(最多8条，每项zhaoRole=user/assistant和zhaoContent最多2000字符，总长度≤9000) | zhaoAnswer、zhaoEvents（已核验真实目录卡片，最多4个去重）、zhaoMode、zhaoModel、zhaoRequestId、zhaoDurationMs、zhaoUsage(zhaoInputTokens/zhaoOutputTokens，供应商未提供则null)、zhaoNotice |

示例请求体：`{"zhaoMessage":"大连200元以内有什么演出？","zhaoHistory":[]}`。沿用统一{code,message,data}，正常200；字段不允许zhaoApiKey或system角色，拒绝可识别的疑似密钥/令牌文本。无配置503（本次没有模型调用），限额/并发/上游429为429，上游认证/网络/格式异常502，超时504。未知路径404，方法不符405。密钥只从服务端环境读，不接收前端配置，不返回供应商原始错误。

上游为服务器配置的HTTPS兼容Chat Completions JSON接口：model/messages/response_format=json_object/max_tokens=900/stream=false。目录取SQLite最新最多30条公开演出，模型推荐ID须在该目录存在，忽略未知ID，不允许生成前端导航外链。每IP15分钟10次、进程100次、并发2、超时25秒、上游响应限128KiB；这是本地教学保护，不是分布式生产限流。聊天接口为公开教学服务，未接付费用户额度系统。

本阶段用户选择稍后配置密钥，实际云端调用0次。stage-05-evidence中模式test是显式注入传输测试，不应写为真实模型调用；unconfigured状态与503是实际无密钥运行。案例详见docs/stage-05-summary.md、stage-05-evidence/zhao-results.json。

| 状态 | 原因 |
| --- | --- |
| 200 / 201 | 查询或变更成功 / 新增成功，code均为0 |
| 400 | 字段、日期、图片、分页、排序、JSON语法等无效 |
| 401 | 未登录、口令错误、会话过期/注销/账号禁用 |
| 403 | 普通用户访问管理员接口，或试图破坏当前管理员账号 |
| 404 | 资源或API不存在；后端源码/运行库不允许静态访问 |
| 405 | 不支持的方法 |
| 409 | 唯一约束冲突、删除被引用的分类/场馆/作者/演出 |
| 413 / 415 / 429 | 请求体超64KiB / Content-Type错误 / 认证请求过于频繁 |
| 500 | 未预料服务错误；不回传栈、SQL或内部文件路径 |

## 6. Postman / Apifox导入与重跑

可导入 `docs/zhao-stage02.postman_collection.json`（Postman v2.1集合）。本次真实执行工具是Newman 6.2.3（Postman官方命令行集合运行器），没有伪称使用桌面窗口手动测试。报告截图由真实执行结果渲染，明示不是桌面客户端截图；若教师要求特定客户端窗口，可将同一集合导入Postman/Apifox再执行并补截屏。

集合会新增、修改和删除测试数据，**只在新的隔离数据库运行**，不要在个人运行库执行。推荐用脚本自动创建随机管理员、普通用户、私有口令、临时端口与临时数据库，运行结束不将密码或token写入证据。

PowerShell复现：

```powershell
npm.cmd install --prefix "$env:TEMP/zhao-stage02-tools" --no-save --package-lock=false newman
$env:ZHAO_NEWMAN_MODULE="$env:TEMP/zhao-stage02-tools/node_modules/newman"
node scripts/zhao-stage02-check.js
node scripts/zhao-render-report.js
```

主程序无需npm依赖。测试工具安装在临时目录，不进入项目源码包。手动导入时需要设置zhaoBaseUrl、zhaoAdminUsername、zhaoAdminPassword、zhaoUsername、zhaoPassword、zhaoManagedUsername、zhaoCategoryId、zhaoEventId、zhaoVenueId。集合中的zhaoToken等运行变量由测试脚本保存到测试环境，不上传或导出含真实值的环境文件。

当前结果：72次请求、165条断言，0失败；另4项补充检查全部通过。各接口请求/响应示例、状态边界、数据库重开持久化与页面回归记录在证据目录。注册登录API已实现，但正式登录/注册页、管理员页面与真实用户UI整合仍留待后续阶段。
