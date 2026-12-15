<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 大麦Web开发课程接入说明

## 1. 两门课程兼容，不覆盖原数据

本次在原项目内增加`backend/java/`，沿用原HTML、共用CSS、本地图片和SVG图标，不改成Vue/React项目。原高级网页设计版本仍由Node.js + SQLite在3000端口独立运行；Web开发版本由Java在8081端口运行，使用独立MySQL数据库`zhao_damai_web`与`zhao:web:`前缀Redis键。两者不共用账号或订单，也不自动迁移旧演示内容。

Web版实际运行链路：原生页面 → fetch JSON → Spring MVC Controller → DTO参数校验 → JWT与Redis会话/角色校验 → Service事务 → MyBatis-Plus BaseMapper/MyBatis行锁SQL → MySQL → 统一响应。

新配置只保存于被Git忽略的`.env.java.properties`；既有`.env`中的AI配置由启动脚本传入服务进程，不写入Java资源文件。初始化脚本采用隐藏密码输入，MySQL管理员口令不持久化；项目数据库使用独立随机口令，JWT使用32字节随机密钥。

## 2. 环境与启动

本机已检测到Java17、Maven3.9.8、MySQL9.2服务与Redis服务；使用已有服务，不安装替代服务、不修改其他数据库、不占用原8080端口。

1. 首次运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-setup-java.ps1`，按提示设置本项目管理员用户名和密码。没有公开默认密码。不要发送配置内容或把它加入源码包。
2. 在项目根目录运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1`。脚本检查端口、构建JAR、读取本机AI配置并启动Java服务。
3. 访问`http://127.0.0.1:8081/index.html`；后台`http://127.0.0.1:8081/admin/index.html`；Swagger交互接口文档`http://127.0.0.1:8081/swagger-ui.html`；OpenAPI JSON为`/v3/api-docs`。
4. 用自己设置的项目管理员账号登录，不是MySQL管理员账号。普通注册只创建普通用户。
5. 先录入真实场馆/演出来源，再设置轮播。详情、收藏、预约、订单及评价均与Java数据库接口连接。
6. 停止服务：在启动终端按Ctrl+C；改Java代码后停止再启动，避免Windows锁定正在运行的JAR。脚本不擅自终止占用端口的其他程序。

端口可通过`ZHAO_JAVA_PORT`修改；数据库连接/Redis参数可用同名Spring配置项在本机私有配置覆盖。没有公开部署或HTTPS终止代理，本次验证仅限本机。不要把默认本机配置直接暴露公网。

## 3. 已实现的评分点

| 评分点 | 实现位置与范围 |
| --- | --- |
| Spring Boot/Java | Java17、Spring Boot3.5.15；独立Maven工程，包名`zhao.damai` |
| MyBatis/MyBatis-Plus | MP3.5.17，9个BaseMapper；分页拦截器；参数化QueryWrapper CRUD；订单/演出`SELECT ... FOR UPDATE`为MyBatis注解SQL |
| MySQL/数据库设计 | Flyway版本迁移，9张InnoDB业务表、外键、唯一约束、CHECK及查询索引；不是把SQLite改名 |
| Redis | JWT会话8小时TTL、密码/角色指纹校验、分类缓存60秒、事务提交后失效、Lua原子限流 |
| Swagger | springdoc2.8.17，`@Operation`、模型/校验约束、逐操作Bearer授权配置（公开接口不误标为需登录），本地打包UI，无CDN |
| JWT | JJWT0.13.0，签名、issuer、有效期；用户仍须存在/启用；注销删除Redis会话；密码或角色变化使原会话无效 |
| 参数校验 | Jakarta Validation DTO，用户名/邮箱/密码/数量/金额/来源/文件验证；拒绝未知JSON字段，禁止注册时指定角色 |
| 异常处理 | 统一`code/message/data`，对应400/401/403/404/405/409/413/415/429/500/502/503/504；缺少上传文件字段400、不支持的Content-Type415；不回传SQL、密钥或堆栈 |
| 文件上传 | 管理员上传≤5MB PNG/JPEG；实际解码、1600万像素限制、PNG重编码、UUID名称、本地文件元数据入库；不采信原文件路径或Content-Type |
| 日志 | 控制台及本机`backend/java/storage/logs/zhao-web.log`滚动日志，记录请求方法、清洗后的路径、HTTP状态、耗时；不记录请求体、密码、Authorization、聊天内容或模型响应原文 |
| 前后台匹配 | 原演出/分类/用户/场馆管理；新增轮播CRUD、订单状态管理、评价管理；前台轮播、真实详情、账号收藏、预约下单、订单取消、完成后评价 |
| 单元/集成测试 | `zhaoUnitTest`与`zhaoIntegrationTest`；后者连接真实MySQL、Redis和运行中的HTTP服务，临时夹具执行后清理 |
| 附加功能 | 幂等订单请求、名额事务锁、所有权防越权、快照金额、可追溯来源、服务端AI代理、本地SVG统计图与无障碍表格 |

依赖版本固定在`backend/java/pom.xml`，没有声称其为所有组件的最新版本。开发时核对Spring Boot官方系统要求、MyBatis-Plus官方安装说明、springdoc官方兼容说明及JJWT官方README；Maven实际解析、编译和本机集成测试是本项目的运行证据。当前Flyway11.7.2对本机MySQL9.2输出“高于已测试版本”的警告，实际迁移和业务测试成功；该警告不等于已取得生产兼容保证。后续正式部署应重新验证受支持组合与备份恢复。

## 4. 数据真实性与业务边界

- Java初始只创建业务表、课程使用的内容分类以及用户本人设置的管理员账号。不导入旧版虚构活动、价格、用户、订单、评价、热度、优惠券或积分。
- 初始接入时业务空列表；用户随后授权从公开资料补充。2026-12-15已从大麦公开首页可见卡片导入27个真实活动、25个场馆及3张关联轮播，不迁移旧虚构内容。来源与导入证据见`docs/damai-data.md`，当前数据只是采集快照，订单与评价仍为空。管理员继续核对来源，保留`zhaoSourceUrl`、`zhaoSourceNote`与原卡片`zhaoOfficialUrl`。
- V2迁移为活动增加`zhaoSchedule`与`zhaoOfficialUrl`，保留完整跨年/多日档期而非只展示起始日期。场馆未公开街道地址、开放时间的字段留空，前台明确提示待核实，不生成地址、距离或定位。
- 资料链接只能记录信息来源，系统无法自动判断来源真伪或取得主办方授权。管理员必须自行核对，不能把填写网址说成官方已授权。
- 默认`zhaoSaleEnabled=false`、`zhaoStock=0`。有实际组织权限并安排活动时才填写本系统可预约名额和活动日期。此名额不是大麦官方票务库存。
- 订单是真实持久化的**本系统预约记录**，不是官方门票。`submitted → confirmed → completed`由实际业务操作推进；可取消的订单事务归还名额。没有虚构付款接口、已支付状态、选座或出票。
- 每个订单只关联一种内容，以数量、单价、总价及标题图片快照组成；不需要把一张订单拆成多个虚构商品行。金额由服务器计算，不接受前端传总价。
- 评价只允许本人已完成预约订单提交一次，公开列表显示昵称、评分、正文与时间；管理员可删除不适宜评价，不能冒充用户造评价。
- Java会员页明确未发行会员/积分，不继续展示旧版630积分、付费卡券或本地兑换。现场页显示实际评价，不虚构帖子点赞；场馆页不虚构距离、定位或票价。
- 旧版教学数据及历史阶段证据保留在原目录是为了不破坏另一门课程成果和Git历史；它们不是Java版数据源。不要把旧阶段截图充当本次真实业务数据或Java后端运行证据。
- 自动化测试中的临时账号、内容、订单、评价与测试图片仅用于验证真实接口，名称明确标注测试、执行后删除；不作为网站初始业务数据和真实活动。截图中的“浏览器隔离测试条目”也是测试证据，不是正式内容。

## 5. 测试与证据

```powershell
mvn -f backend/java/pom.xml -B -ntp test
$env:ZHAO_JAVA_INTEGRATION='true'
$env:ZHAO_JAVA_ROOT=(Get-Location).Path
mvn -f backend/java/pom.xml -B -ntp test
```

第一条目前默认运行21个单元测试，集成测试明确跳过；后两条需先启动Java、本机MySQL/Redis，运行完整集成流程。集成脚本只读取本机已有初始化管理员配置，用于测试登录，不将其打印或写入测试报告。若以后已删除bootstrap私有配置，需要在本机补齐用于测试的账号配置，勿提交密码。复测历史功能时先设置`ZHAO_EVIDENCE_DIR`为新的证据目录，避免覆盖旧记录。

初始Java接入结果：13个单元测试+1个真实集成测试通过，集成细分146项断言；Chrome/Edge158项界面与资源检查通过；原Node版76项前台+116项后台+42项AI契约检查共234项通过。本次导入后另存14个单元测试及1个真实集成测试、146项细分断言和真实海报专项检查至`docs/damai-data-evidence/`。测试夹具全部清理，不能把测试通过解释成已接入官方售票。

上传异常修复后新增2个单元测试及8项HTTP集成断言：缺少文件字段返回400，错误Content-Type返回415，均检查统一响应；正常PNG上传仍成功。当前16单元测试与1个真实集成测试通过，集成细分154项。证据另存`docs/java-upload-fix-evidence/`，保留上述历史计数与证据不改写。

进一步边界检查发现缺少multipart boundary仍会进入500，补充解析异常400及损坏图片解码400，验证超限413、未登录401、普通用户403、错误上传无文件/元数据残留。当前21个单元测试及1个真实集成测试通过，集成细分188项；证据另存`docs/java-upload-boundary-evidence/`。单元测试中的预期IOException会产生一条ERROR测试日志，它验证服务端错误仍返回500，不是测试失败。

浏览器检查：先设置`ZHAO_PLAYWRIGHT_MODULE`为本机Playwright模块目录，再运行`node scripts/zhao-java-browser-check.js`；测试依赖在系统临时目录，不加入项目node_modules。真实Chrome/Edge覆盖17个业务页面与360/390/768/1440四种宽度，包含登录刷新、分类表单CRUD、轮播保存、本地资源与原单页菜单检查。运行结果和截图位于`docs/java-evidence/`；浏览器测试不调用真实云端模型。

首轮集成测试将Swagger正常302跳转误写成200直返断言，修正HTTP客户端跟随同源正常跳转后通过。双浏览器测试发现初始化收藏状态与用户首次点击存在竞争，现加载期间禁用收藏按钮，完成后允许操作；还修正了测试在第二个浏览器重复切换同一账号收藏的假设。旧阶段证据没有覆盖或回填。

AI：Java服务复用本机私有密钥并提供实际HTTPS代理，测试只核对配置状态，不消耗云端额度；旧Node版的一次真实调用证据仍只代表当时的Node调用，不冒称本次Java调用已经实测成功。

## 6. 已知限制与后续工作

- 现有公开活动只是资料快照，尚无主办方预约/售票授权，场馆街道地址仍待核实。没有虚构电影、会员权益、订单或评价补齐空区；不能将采集资料或自动化截图当成已运营活动。
- 本系统是本地课程预约管理，不具备官方票务授权、支付对账、生产库存、退款、实名审核或付费会员系统。
- 生产级数据库备份、HTTPS、分布式缓存一致性、安全运维及公网发布未在本次交付中声称完成。
- 提交前保留原高级网页设计成果，Java源码包应排除本机私有配置、target、storage、旧运行库、node_modules和不属于Web版的历史教学数据。Git忽略规则已覆盖私有配置、构建输出与上传目录。
