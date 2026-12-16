<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 唯一运行、配置与打包指南

适用于同一个《高级网页设计I》及《Web架构技术》项目，不选择课程运行版本。技术链路为原生HTML/CSS/JavaScript → fetch JSON → Spring Boot → MyBatis-Plus/MyBatis → MySQL，Redis用于会话/缓存/限流。所有页面、后台、Swagger由同一个服务提供；不要双击HTML或另外运行Live Server作为完整系统。

## 1. 目录与依赖

```text
project/
  *.html                   13个前台页面
  admin/                   6个后台页面
  css/zhaoshibo.css         共用样式
  js/                      原生页面脚本
  assests/                 原图片、SVG字体、真实视频，保留既有拼写
  backend/java/
    pom.xml                唯一业务后端构建入口
    src/                   Java代码、配置、Flyway、测试
    database/              公开结构及公开资料SQL
    data/                  有来源的公开资料清单
    target/                本机编译结果，不提交或打包
    storage/               本机日志、上传、备份、交付包，不提交或打包
  scripts/                 初始化、启动、打包和维护/验收工具
  docs/                    当前文档及明确有日期的历史证据
  .env.java.properties     本机私有配置，不随源码分发
  .env                     可选模型配置，不随源码分发
```

准备Windows PowerShell、JDK17或以上、Maven、MySQL、Redis；本机验证使用JDK17/MySQL9.2/Redis，服务默认3306/6379。`java.exe`、`mvn.cmd`需加入PATH；首次初始化还需`mysql.exe`。Maven首次构建需下载依赖，这不是前台CDN引用。Node仅用于可选的资料维护/审查工具，不再作为业务服务器。

## 2. 已配置的本机：不重新初始化

在项目根目录运行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1
```

脚本自动切回自身所属项目根目录，检查本机配置、Java/Maven、端口，构建后启动同一个JAR。不创建另一个数据库，不清库，不自动导入资料，不替换已存在的管理员密码。Flyway只执行尚未应用的迁移，当前为V1—V4。启动不是全量测试；`-DskipTests`仅用于缩短构建，专项测试另行执行。

| 入口 | 默认地址或位置 |
| --- | --- |
| 前台 | `http://127.0.0.1:8081/` |
| 后台 | `http://127.0.0.1:8081/admin/index.html` |
| Swagger | `http://127.0.0.1:8081/swagger-ui.html` |
| OpenAPI | `http://127.0.0.1:8081/v3/api-docs` |
| MySQL库/项目数据库用户 | `zhao_damai_web`，不是网页登录账号 |
| Redis业务键前缀 | `zhao:web:` |
| 日志 | `backend/java/storage/logs/zhao-web.log` |

默认仅监听本机127.0.0.1。使用本人初始化的网页管理员账号，没有公开默认密码；普通注册只建普通用户。数据库查看步骤见`docs/workbench-guide.md`。

### 预检、停止与重启

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1 -zhaoCheckOnly
```

预检只核对配置文件存在、Java版本、Maven命令及端口状态，不读取密钥、不构建、不启动；它不能代替MySQL/Redis连接和业务验收。占用端口时正常启动明确失败，不杀进程、不重启其他服务；若原项目已运行，直接访问即可。要更新源码或配置，在原启动终端按Ctrl+C，确认8081释放后再运行同一命令。不要对未知PID执行结束任务。

如需修改本机端口，先停止原服务，然后在新终端设置：

```powershell
$env:ZHAO_JAVA_PORT = '8081'
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1
```

该变量必须为1—65535，脚本以命令行参数明确传递端口，避免私有`server.port`与检测端口不一致。不要同时起两份服务连接同一运行库。

## 3. 新电脑首次配置

1. 先启动本人管理的MySQL与Redis，确认命令可用；不要复制原电脑的私有配置或管理员密码。
2. 在项目根目录运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-setup-java.ps1`。数据库管理员及网页管理员密码在本机隐藏输入，不在聊天、屏幕录像或Git中公开。
3. 脚本生成随机项目数据库口令、JWT密钥及`.env.java.properties`并限制本机访问。配置已存在时拒绝重复初始化。若配置丢失但数据库还在，先备份并恢复私有配置，不要借初始化脚本重置项目数据库用户口令。
4. 非默认MySQL/Redis端口或有Redis密码时，在本机私有配置补充相应Spring属性后再启动；初始化脚本默认MySQL3306，其他连接需本人按实际环境调整，不猜密码。
5. 执行第2节启动命令，首次由Flyway建表。只有全新库需要公开资料时，按`docs/delivery-readme.md`显式导入公开SQL；既有库不要重复执行结构SQL或还原旧运行数据。

## 4. 配置分工

| 文件/变量 | 用途及边界 |
| --- | --- |
| `backend/java/src/main/resources/application.properties` | 可公开的本机默认端口、连接模板、上传和日志设置，不放秘密 |
| `.env.java.properties` | Spring本机覆盖属性：数据源、Redis、JWT、首次管理员；被Git和打包排除 |
| `.env.java.example` | 仅无有效凭据的格式模板，不是可直接运行的账号配置 |
| `.env` / `.env.example` | 可选AI服务端配置；启动只读入ZHAO_AI_API_KEY/BASE_URL/MODEL，已有进程环境变量优先 |
| `ZHAO_JAVA_PORT` | 唯一启动脚本的端口，默认8081 |

Spring私有属性覆盖默认属性；不要在多个地方重复设置不同连接。AI供应商地址/模型仅表示已有项目配置，不保证免费额度或永久可用。未配密钥时页面应如实提示，本步骤不请求真实模型；密钥只在本人电脑配置，更换后重启服务。禁止将`.env`复制进前端或源码包。

第7项已移除历史样例路由/Mapper/运行实体/后台表单及开关，不再提供可启用的第二套模式；系统兼容字段固定false。两张历史表及既有行保留，V1—V4不修改、不重置数据。新源码已隔离验收；本轮用户再次明确允许后，同一脚本已重启8081并通过20项当前服务复核。启动脚本在确认端口空闲后执行`clean package`，避免旧target保留已删除的类；端口占用仍拒绝，不停止其他服务。详见`docs/admin-business-unification.md`。

## 5. 一个源码包

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-package.ps1
```

没有课程选择参数，生成`backend/java/storage/deliveries/24001050205-zhaoshibo-damai-source-时间.zip`。本机无需有效配置或运行服务即可打包；若私有配置存在，会检查打包文本中不包含其秘密值。

包内文件保持与工作树同一路径、同一内容，README和三份根必交文档不在打包时替换。第5/6项已将根数据库/接口文档统一为同一MySQL/Java契约；包内带现行47操作Postman集合，不使用旧stage02集合。资源71个保留，含原16海报、4视频；五张参考图仅作设计依据。公开资料带来源清单、4视频独立清单、数据政策及公开SQL/哈希清单，不带本机账号、订单、评价、收藏、上传或历史生成行。隔离测试夹具不是经营记录。

打包白名单包含前后台源码、资源、维护工具、根文档、docs根Markdown、参考图、最终页面/媒体/统一改造证据；为控制体积不复制所有历史截图和原课程文档，完整历史仍在Git仓库。无`node_modules`、`target`、`storage`、`.git`、运行数据库、日志、真实密钥；拒绝白名单目录内的链接/危险文件，检查50MiB上限，失败不留下成功命名的zip。输出包和临时解压验证目录都只在被忽略的storage内。

这是当前统一改造增量源码快照，不等于最终交付。第9项交互/动效/真实AI验收见`docs/interaction-ai-validation.md`：46专项/49单元，同一8081实际两轮模型200，另行授权重启后生效；不保证供应商永久免费。第10项、本人报告审定、本人1—3分钟MP4和答辩仍待完成。数据来源/严格公开恢复见`docs/data-unification.md`；接口/账号统一见`docs/interface-unification.md`，后台闭环见`docs/admin-business-unification.md`，第8项记录见`docs/backend-specialist-validation.md`。第3项当时受阻记录保留；启动本身不重置运行库或自动调用模型，用户发送问答才可能产生模型用量。
