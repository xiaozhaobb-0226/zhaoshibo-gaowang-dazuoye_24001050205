<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 第8项：后端技术专项验收

## 验收范围

继续在同一项目验收Spring Boot、MyBatis-Plus/MyBatis、MySQL、Redis、JWT、Swagger、本地上传、后端校验、统一异常及日志；不添加另一套运行后端、不重置正式账号、不补造订单或口碑。实际证据独立保存`docs/unification-evidence/step-08/`，不覆盖历史阶段或前七项。

| 专项 | 代码与实际操作 | 证据 |
| --- | --- | --- |
| Swagger | 本地webjar界面；Chrome/Edge执行公开列表200、本人接口匿名401、Authorize后携带JWT200 | 两张实际Swagger界面截图、同一实例OpenAPI JSON；43业务路径/47操作，另有页面路由不混算 |
| MyBatis-Plus | BaseMapper、QueryWrapper、分页插件；分类真实新增、修改、搜索分页、删除、唯一冲突回滚 | HTTP响应及独立MySQL检查；不是仅打印SQL或写死响应 |
| Redis分类缓存 | 实际GET/TTL/PTTL、命中不刷新TTL、事务提交失效、回滚不失效、损坏与过期后重建 | `zhao-http-evidence.json`及专项清单；分类缓存60秒，不把会话TTL当缓存证据 |
| JWT | 登录签发、Bearer请求、约8小时Redis会话、匿名401/普通403、篡改和注销401 | 实际API与Postman/Swagger请求；凭据和完整JWT不进入截图/文档 |
| 参数校验 | 绕开前台直接请求非法页码/大小/价格/排序、BeanValidation、未知JSON字段、无效JSON | HTTP400；普通用户不能靠本地角色标记变成管理员 |
| 上传 | PNG/JPEG解码重编码、UUID及文件元数据；缺字段、空文件、伪装内容、SVG、截断PNG、像素上限、5MiB文件/6MiB请求、错Content-Type及坏boundary | 实际400/413/415与统一JSON；无失败记录/文件残留 |
| 事务与服务故障 | 临时MySQL触发器拒绝文件元数据插入；临时上传目录变成文件以制造真实I/O失败；停/恢复本轮Redis | 真实500/503，不是拦截HTTP拼造错误；文件回滚、目录恢复及Redis恢复均复核 |
| 日志 | API过滤器记录方法、清洗路径、状态、耗时；不记录JSON、查询串、密码/密钥/完整JWT | 修复前/后原8081记录、临时实例日志白名单摘录；完整私有日志不提交 |
| 单元测试 | 原29项与新增基础设施测试；实际Maven执行，计数只提取Surefire头部 | `zhao-results.json.zhaoUnit`；原大型JUnit集成按开关跳过，不伪称已执行 |
| Postman | 本机已安装桌面客户端，独立临时用户目录、免云账号轻量模式；实际导入单条cURL并点击Send | 列表/详情/搜索、400、401、JWT统计与分类CRUD，共10条请求，3张实际软件截图及结果JSON |

## 修复的实际缺陷

原日志位于MVC拦截器`afterCompletion`。拦截器自身鉴权拒绝、未匹配方法及multipart解析失败不一定进入该回调，因此“接口正确但日志缺失”。本轮在原8081重启前发送只读/拒绝请求，确实得到401/405/400/404，但新增日志只有400/404；保留`zhao-before-log-results.json`，不把缺陷说成从未存在。

将日志移至现有API过滤器`try/finally`，覆盖鉴权及参数解析之前的请求，统一补安全响应头；删去旧拦截器重复日志，避免正常请求记两遍。鉴权本身仍依据Spring匹配路由，未改成只查原始URI，不能重新引入编码路径绕过。仍只记方法/清洗路径/最终状态/耗时，不输出请求体、查询串、Bearer或口令。

没有新增对外故障注入接口，故障只通过测试工具操作本轮临时实例；正式MySQL、Redis和上传目录不用于制造故障。上传I/O失败仍是服务端500，不能为“都是客户端问题”而错误改成400。

另一个实测缺陷是Redis已断连时，连接可能在2秒等待后抛出Spring `QueryTimeoutException`而不是`RedisConnectionFailureException`，原异常处理错误返回500。本轮补数据服务超时503处理（不把通用SQL/磁盘故障改成503），增加独立单元用例，再用实际停止/恢复临时Redis回归。修复前日志摘录独立保存`zhao-redis-before-results.json`，不覆盖失败事实。

## 安全复测

```powershell
node scripts/zhao-specialist-check.js
```

需要本机JDK17/Maven、MySQL服务端/客户端、Redis、Chrome/Edge、已有Playwright及已安装Postman。Playwright可通过`ZHAO_PLAYWRIGHT_MODULE`指定。工具在临时目录构建同一源码JAR、执行单元测试，在独立MySQL数据目录及随机HTTP/Redis端口启动；不会停止原8081/3306/6379。测试重放V1—V4 SQL，临时实例关闭Flyway；不是Flyway执行证据，更不是第二个课程版本。

Postman也用新建临时`user-data-dir`，不会接管已有账号/历史；清除宿主的Electron Node模式变量后启动本机安装版本，执行完只关闭经PID和目录核验的本轮进程，删除自己的临时配置（含本轮请求历史），不把JWT留在用户Postman资料中。出现登录要求时只用客户端允许的免账号方式，不创建云账户、不绕过软件权限。

本次实际软件测试是**10条独立请求，不是47操作集合全量运行**。轻量模式不支持未登录时完整集合导入；集合预请求守卫的既有五个Node VM检查不冒称Postman实测。尝试在该界面自动定位脚本选项未完成，故不把`skipRequest`脚本或整集合执行标记通过。最终报告应明确区分“接口契约47操作”“独立软件请求10条”和“后台专项细分断言”。

完整临时私有配置、原始Surefire XML、Postman内部日志和Java完整运行日志均不随源码提交。只保留通过计数、脱敏JSON、真实界面截图和筛选后的HTTP日志。测试最终成功后才写入专项`zhao-results.json`；失败过程不能被当作已通过，之前阶段结果也不回填。

### 单独运行一个单元测试文件

```powershell
mvn.cmd -f backend/java/pom.xml -Dtest=zhaoInfrastructureTest test
```

文件为`backend/java/src/test/java/zhao/damai/zhaoInfrastructureTest.java`，涵盖分页插件、统一业务异常、Redis503、413/405、超大像素拒绝及本地图片路径约束。该命令不执行`package`，不会替换运行中的JAR；没有启动Spring上下文、写正式数据库或请求模型。测试产生的target/Surefire文件不提交，展示计数即可，不公开含宿主属性的整份XML。

### 课堂现场演示顺序

1. 启动唯一8081，打开`/swagger-ui.html`；展示接口数量及GET列表，页面Try it out真实执行。
2. Workbench按`docs/workbench-guide.md`展开`zhao_damai_web`，说明10正常表、2历史保留表和Flyway元数据，不能把历史生成行当经营数据。
3. CRUD、上传和Redis修改/清缓存演示使用本轮独立实例或另行明确授权的测试记录，不在正式库批量运行集合。Postman可用独立请求Send，截图遮挡完整token与口令。
4. 展示正常图片引用与缺字段400/类型415/超限413；演示参数非法400、不存在404、重复409。500/503现场无需故意破坏正式服务，使用本轮真实隔离故障证据说明。
5. 登录获取本人JWT，展示认证后读取及注销后401；不在投影中展开完整登录响应或Authorization值。
6. 查看分类缓存TTL及修改后失效证据，再查看新请求生成的日志白名单行；只展示运行日志必要部分，不导出私有日志。
7. IDE打开上述单元测试文件并实际运行命令，解释单元测试、HTTP专项、Postman请求不是同一种计数。

## 后续边界

本轮最终通过55项专项、37单元（27＋2＋8，大JUnit集成1条跳过）、10条真实Postman请求。用户明确允许后只重启本项目8081，同一脚本clean构建成功；原PID42624更新为21632，12项当前服务复核通过，401/405/上传415现在都有真实日志，原账号和Flyway四记录未重置。随后独立执行上述命名单元文件8项通过，是37项中的重复运行；重启后191项前台与30项轮播回归也通过。证据分别在`zhao-live-service-results.json`、`zhao-single-unit-results.json`、`frontend/`、`carousel/`，历史证据不覆盖。

另实际源码包检查12项通过：约47.47MiB，逐条目与当前源码哈希一致，保留全部71素材、当前集合和公开SQL清单，无本机秘密/私有运行数据。精确字节、文件数与哈希见`package/zhao-package-results.json`；不是最终公开发布，也不声称该次包包含事后写入的自身校验记录。第9/10项新增材料仍须重新控制50MiB上限。

本轮不进行真实模型问答，云端模型调用0次；当前AI成功效果归第9项。最终命名/报告更新/源码包发布、本人1—3分钟MP4和答辩继续第10项。教师是否要求静态经营数据、是否接受仓库名等仍需本人确认，不因本项技术专项通过就保证课程满分或全部人工交付完成。
