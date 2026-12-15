<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# Java版接口设计

基地址`http://127.0.0.1:8081`；接口实况以本机`/v3/api-docs`和Swagger UI为准。当前默认正式模式为43个业务路径、47个HTTP操作；可选样例明确开启时为49路径、53操作。另有静态HTML/字体的4组GET映射，不计业务接口。统计按HTTP方法计算，不将实体枚举展开重复计数。原42操作和视频接入时的51操作均为历史数量。

`/api/system`返回`zhaoExamplesEnabled`。默认false：样例公共/管理接口统一404，管理接口仍先校验登录及角色；前台不请求样例，后台移除选项，Swagger不列其专属操作/模型。显式`zhao.examples-enabled=true`后重启才开放下表标有课程样例的操作，不与真实订单/评价混合。

响应统一：成功`{"code":0,"message":"ok","data":{...}}`，错误例如HTTP401时`{"code":401,"message":"请先登录","data":null}`。业务列表data均包含`zhaoList/zhaoTotal/zhaoPage/zhaoSize`；类别与收藏不分页时仅返回列表和适用的总数。分页page正整数、size1-50；关键词≤60字。

认证：登录返回`zhaoToken`（JWT）、`zhaoExpiresAt`毫秒、`zhaoUser`。受保护接口必须携带`Authorization: Bearer <本机登录返回的JWT>`；登录不等于管理员，普通账号管理接口返回403。

| 方法 | 路径 | 功能 / 权限 |
| --- | --- | --- |
| GET | /api/system | 运行方式与真实性范围，公开 |
| POST | /api/auth/register | 普通用户注册，公开但限流；不能指定role |
| POST | /api/auth/login | BCrypt验证，签发JWT与Redis会话 |
| POST | /api/auth/logout | 删除本人Redis会话，登录 |
| GET | /api/me | 当前数据库账号，登录 |
| PUT | /api/me/profile | 本人昵称、联系邮箱修改；zhaoDisplayName/zhaoEmail/zhaoCurrentPassword，验证当前密码，不允许指定ID/角色；邮箱不视为已验证 |
| PUT | /api/me/password | 本人密码修改；zhaoCurrentPassword/zhaoNewPassword/zhaoConfirmPassword，旧密码验证、强度/一致性/不可复用；成功须重新登录 |
| GET | /api/home | 首页JSON：内容/电影/分类映射/城市/启用轮播 |
| GET | /api/categories | 分类，Redis缓存 |
| GET | /api/events | 列表：page/size/kw/kind/category/city/venue/minPrice/maxPrice/sort |
| GET | /api/events/search | 相同查询服务的搜索入口 |
| GET | /api/events/{zhaoId} | URL传参详情 |
| GET | /api/banners | 启用轮播图 |
| GET | /api/videos | 启用的本地真实影像、作者/来源/授权及分页，公开 |
| GET | /api/examples/orders | 独立课程订单样例，固定标记zhaoSample=true，不是当前用户订单 |
| GET | /api/examples/reviews | 独立课程评价样例，含样例作者/标题，固定标记zhaoSample=true |
| POST / PUT | /api/admin/videos、/api/admin/videos/{zhaoId} | 管理员登记/编辑有来源及授权的本地视频，校验文件存在 |
| POST / PUT | /api/admin/sample-orders、/api/admin/sample-orders/{zhaoId} | 管理员新增/编辑课程订单样例，不支持paid/真实支付状态 |
| POST / PUT | /api/admin/sample-reviews、/api/admin/sample-reviews/{zhaoId} | 管理员新增/编辑课程评价样例，仅可关联完成的样例订单 |
| GET | /api/venues | 场馆分页，可按type/city/district/brand/kw过滤 |
| GET | /api/venues/search | 场馆搜索 |
| GET | /api/venues/{zhaoId} | 场馆详情 |
| GET / POST | /api/orders | 本人订单分页 / 实际创建预约订单，登录 |
| GET | /api/orders/{zhaoId} | 仅本人订单；他人订单404 |
| POST | /api/orders/{zhaoId}/cancel | 仅本人待确认订单可取消，事务归还名额 |
| GET / POST | /api/reviews | 公开评价分页 / 本人完成预约后评价一次 |
| GET / POST | /api/me/favorites | 本人收藏 / 添加收藏 |
| DELETE | /api/me/favorites/{zhaoId} | 取消本人对指定内容的收藏 |
| GET | /api/admin/{zhaoEntity} | 管理实体列表/搜索/分页；events/categories/venues/users/banners/orders/reviews |
| GET | /api/admin/{zhaoEntity}/{zhaoId} | 读取管理实体完整信息 |
| POST | /api/admin/events | 新增有来源的内容 |
| PUT | /api/admin/events/{zhaoId} | 编辑内容，名额变更与订单串行 |
| POST / PUT | /api/admin/categories、/api/admin/categories/{zhaoId} | 分类新增 / 编辑 |
| POST / PUT | /api/admin/venues、/api/admin/venues/{zhaoId} | 场馆新增 / 编辑 |
| POST / PUT | /api/admin/users、/api/admin/users/{zhaoId} | 用户新增 / 编辑；不能删除、禁用或降级当前管理员 |
| POST / PUT | /api/admin/banners、/api/admin/banners/{zhaoId} | 轮播新增 / 编辑 |
| DELETE | /api/admin/{zhaoEntity}/{zhaoId} | 删除受允许实体；订单不物理删除，外键引用409 |
| PUT | /api/admin/orders/{zhaoId}/status | confirmed/completed/cancelled，状态机验证 |
| GET | /api/admin/options | 管理表单类别、场馆、内容、实际图片选项 |
| GET | /api/admin/stat/overview | 数据库实际数量与分类分布，驱动仪表盘 |
| POST | /api/admin/files | multipart/form-data字段zhaoFile，实际图片上传 |
| GET | /api/ai/status | 配置状态，不含密钥 |
| POST | /api/ai/chat | 实际服务端模型代理，问题/历史验证、限流、并发上限 |

## 请求与响应示例

账号自助接口不接收用户ID，始终从JWT读取本人身份；额外角色字段按未知字段400拒绝。资料编辑错误当前密码403、重复联系邮箱409；密码修改错误当前密码403、弱密码/不一致/复用旧密码400，未登录401。账号变更同一用户行锁串行处理，每用户15分钟最多20次账号修改尝试。返回仍为统一结构，不返回密码/哈希。

改密成功data为`{"zhaoPasswordChanged":true,"zhaoReloginRequired":true}`。BCrypt哈希修改后，原Redis会话中的密码指纹与数据库不符，所有旧JWT后续请求401（并非立刻扫描删除所有Redis键；旧键按原TTL过期）。前台清除本机登录并提示使用新密码重登。

活动响应及后台新增/编辑支持`zhaoSchedule`（原始完整档期，≤200字）与`zhaoOfficialUrl`（可选HTTPS原卡片链接，≤1000字）。它们与已有`zhaoDate`、`zhaoSourceUrl`并存；旧记录默认空串，前台档期回退到`zhaoDate`，不截断跨年范围。场馆`zhaoAddress`可为空串表示尚未核实，但不能为null。上述只是字段扩展，不新增或重复计算接口。

以下占位ID需替换为本人实际录入的数据库记录，不是预置可用演出。真实响应状态、总数和生成ID不得抄写为固定值。

登录请求：`{"zhaoUsername":"本人设置的用户名","zhaoPassword":"仅在本机输入"}`，响应data含JWT及脱敏用户资料；密码、哈希、密钥从不返回。

创建预约：`POST /api/orders`，请求`{"zhaoEventId":"实际内容ID","zhaoQuantity":1,"zhaoRequestKey":"每次意图生成的UUID，重试复用","zhaoNote":""}`。服务器计算金额与读取标题图片快照，返回实际订单ID、数量、金额、状态和时间；客户端不能提交金额、用户ID或已付款状态。相同请求标识不同内容返回409；相同意图重试返回原订单，不重复扣名额。

完成后评价：`POST /api/reviews`请求`{"zhaoOrderId":"本人已完成的订单ID","zhaoRating":5,"zhaoContent":"本人实际体验"}`。未完成、他人订单或重复评价被拒绝。

上传成功data：`zhaoId/zhaoUserId/zhaoFilename/zhaoSize/zhaoCreatedAt`。前台用`/assests/images/<返回的zhaoFilename>`读取本地图片。上传目录与原始配置没有直接静态暴露。

上传错误仍使用统一`code/message/data`：multipart请求缺少`zhaoFile`返回HTTP400、`code=400`、`data=null`，提示选择文件及正确字段名；向上传接口提交JSON等不支持的Content-Type返回HTTP415、`code=415`、`data=null`，提示使用`multipart/form-data`。这两类请求错误不再进入500兜底。正常PNG上传及伪装图片拒绝逻辑保持不变，回归证据见`docs/java-upload-fix-evidence/README.md`。

后续边界补强：缺少boundary、截断的multipart、空文件、损坏/截断图片返回400；超过5MB返回413；有效multipart下未登录401、普通用户403。图片解码只在内存内处理，内容损坏不再误报500；实际存储I/O及数据库故障仍属于服务器错误，不能伪装成客户端参数错误。失败上传不新增文件或元数据。新增证据见`docs/java-upload-boundary-evidence/README.md`，原修复证据保留。

测试记录见`docs/java-evidence/zhao-api-results.json`及JUnit测试代码；浏览器截图是实际运行生成，不制作虚假Postman响应截图。Swagger可在本机Authorize输入刚登录的JWT逐个调试，但不要截图包含完整token的面板。
