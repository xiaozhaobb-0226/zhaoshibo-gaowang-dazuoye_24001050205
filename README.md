<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-17 -->
# 大麦网移动端观演服务系统

赵士渤 · 24001050205 ·《高级网页设计I》《Web架构技术》共用同一项目。

## 唯一运行入口

原生HTML5/CSS3/JavaScript前端 + Java17/Spring Boot + MyBatis-Plus/MyBatis + MySQL + Redis；JWT、BCrypt、本地Swagger。13个前台页、6个后台页共用`css/zhaoshibo.css`，没有前端框架、UI库或CDN。

已配置的本机，在项目根目录运行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1
```

- 前台：`http://127.0.0.1:8081/`
- 后台：`http://127.0.0.1:8081/admin/index.html`
- Swagger：`http://127.0.0.1:8081/swagger-ui.html`
- 本机依赖：JDK17或以上、Maven、MySQL、Redis；先确保数据库和Redis已启动。
- 若8081已在运行，直接访问，不重复启动或初始化；停止/重启在原启动终端按Ctrl+C。
- 新电脑先运行`scripts/zhao-setup-java.ps1`，本机隐藏输入密码。没有公开默认管理员密码，MySQL账号不是网页账号。

**运行、配置优先级、目录、故障排查、密钥及唯一打包步骤统一见`docs/runtime-guide.md`。**预检可加`-zhaoCheckOnly`，不构建、不启动或调用模型。不要双击HTML代替完整服务。

## 数据与资源

手机、折叠屏展开、平板和横屏采用同一套弹性布局，适配说明与浏览器复测见`docs/responsive-layout.md`；不按机型复制页面，实体铰链使用浏览器支持的视口分段能力渐进增强。

- 同一MySQL库`zhao_damai_web`，Redis键前缀`zhao:web:`；查看数据库见`docs/workbench-guide.md`。
- 当前59条内容＝55项有来源资料（原43项保留＋新增12项）＋4项明确标识的功能验收任务；39场馆/影院、3轮播、4段有来源/使用限制的真实视频。原`assests/`71个文件逐个保留，另新增12份来源可核验的真实配图，共83份素材，第三方图标不改。
- 新增12项的通用插画已替换，资料介绍和广州草莓历史档期一并补齐；剧院/艺人照片、同名系列海报、单立人厂牌历史海报分别注明用途，不冒充当周阵容。来源、版权边界与复验步骤见`docs/real-covers.md`。
- 未核实的海报档期/票价不冒充实时在售或免费，默认不开放资料活动预约；有合法组织权限后才可设置本系统预约。
- 本轮用户明确授权实际入库12个验收账号、24笔预约、12条流程评价和36条收藏；均明确测试身份，不是观众交易或口碑。原管理员资料/收藏不改；登录验收账号查看本人数据，后台可查看全库记录且提示包含验收数据。第7项旧样例入口仍移除，两历史表不动。
- 测试账号、随机口令的本机文件与操作说明见`docs/test-data-guide.md`；口令/备份/进度仅在忽略的storage内，公开SQL排除验收任务/分类和所有账号、订单、评价、收藏，不随启动自动造数据。
- 不是大麦官方平台，不提供官方选座、支付、出票、付费会员权益或未核实的票务库存。
- 媒体来源与保留说明：`docs/media-library.md`；公开数据重建：`docs/delivery-readme.md`。

## 统一改造进度

两份原件逐项审查见`docs/final-course-audit.md`；随后整改的逐项闭合、测试和仍需本人/教师确认事项见`docs/completion-summary.md`。原审查不回填成当时已完成，技术修复不等于代理替本人答辩或教师签字。

按已审查的十项计划逐项完成，记录见`docs/unification-plan.md`：

1. 中断现场恢复：已完成，保留原资料及账号。
2. 两份指导书现状矩阵：已完成，20项网页设计评分、16项Web核验、11项整改清单，见`docs/dual-course-audit.md`。
3. 唯一启动、配置及源码包：已完成；第3项受阻的冷启动在第6项用户再次授权后，用同一脚本实际重启8081补证，旧记录不覆盖。
4. 前台页面与资料展示：已统一，191项Chrome/Edge前台及30项轮播检查；保留13页、71素材，未知票价/失败/空态如实展示，见`docs/frontend-unification.md`。
5. 数据库/字段/来源：已统一根数据库设计、数据政策、4视频清单与严格公开导出；31项数据/隔离MySQL＋11项实际源码包检查通过，12正式表和71素材未改，见`docs/data-unification.md`。
6. 接口/账号/JWT/401/403：已统一47操作及根接口设计，81项接口/登录专项、29单元和现有8081重启后15项检查通过，见`docs/interface-unification.md`。
7. 后台及预约评价闭环：60项隔离HTTP/Chrome/Edge专项、29单元、授权重启后的20项8081复核通过；详见`docs/admin-business-unification.md`。
8. 后端技术专项：55项实际HTTP/Swagger/Redis/上传/Postman检查、37单元通过；修复日志漏记及数据服务超时误报500，授权重启后12项8081复核、191前台/30轮播回归通过，见`docs/backend-specialist-validation.md`。
9. 交互/动效/真实AI：46专项、49单元及重启后191前台/30轮播通过；修复停止误报、减少动态滚动和模型响应兼容，8081真实两轮问答200，见`docs/interaction-ai-validation.md`。
10. 技术与交付收尾：47操作/53次真实Postman Send、全表安全SQL与新库启动、49单元和完整JUnit集成1项（270细分断言）、参考首页还原及严格体积打包已补；见`docs/completion-summary.md`。两份原模板报告填写见`docs/course-report-delivery.md`。2026-12-17重新交付时桌面已有本人后续修改的高级网页设计DOCX及MP4，本轮保留原字节，未重新审定视频内容；该目录未见报告PDF。仓库改名因目标占用暂缓，本人选题/答辩/学校上传另行完成。

现行完整设计统一见`24001050205-zhaoshibo-database.md`和`24001050205-zhaoshibo-interface.md`，docs下Java设计页仅保留索引。第9项真实模型请求/回答/页面截图见`docs/unification-evidence/step-09/`，不替代旧Node证据或保证永久可用；两份报告已按实际材料填写并需本人审定，本人MP4、答辩和学校提交另行完成。

## 一个源码包与验证

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-package.ps1
```

内部快照输出到`backend/java/storage/deliveries/`；包内README和源文件不替换，保留原71份及12份新增来源图片，共83份本地素材，排除秘密、编译物、运行库、日志与报告二进制；严格小于50,000,000字节。安全全表SQL只含独立临时库明确测试数据，不带可登录口令；恢复及九项提交清单对照见`docs/submission-guide.md`。报告与本人视频作为ZIP外单独成品，不用网站视频代替。

按学校名称整理到用户指定桌面目录，执行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-deliver.ps1
```

上面命令仅替换内容有变动的源码及配套材料，已存在的报告和本人视频只登记实际哈希，不替换或重新认证其内容。2026-12-17交付目录中的报告已由本人后续修改，不应直接重跑旧报告交付工具覆盖；缺少PDF时应从本人当前DOCX导出。不把报告和本人视频塞进50MB源码ZIP。已有同名不同内容先私有备份，不删除原项目或其他桌面文件。该README在桌面外层为概况副本，实际启动需先解压源码ZIP。

`mvn -f backend/java/pom.xml test`执行默认单元测试；真实数据库集成、浏览器测试另按对应专项说明执行，不擅自覆盖旧证据或用户数据。Node只用于可选资料维护/核验脚本，不作为另一个业务后台。

## 仓库及历史

当前同步位置：

- Gitee：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`。
- GitHub：`https://github.com/xiaozhaobb-0226/zhaoshibo-gaowang-dazuoye_24001050205`。
- Netlify前端：`https://hilarious-tarsier-f9f4bd.netlify.app`；**后端尚未公网部署，登录、管理、预约、数据库资料和AI暂不可用**，不能当作完整系统在线地址。

历史归档、非强制同步、Netlify安全发布与本次嵌套交付目录见`docs/publication-sync.md`。Netlify仍保留原Git连接，此次为显式生产部署，不冒称已配置GitHub自动上线。

Gitee仓库：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`，沿用main及真实增量提交，不补造历史。公开Git不等于整个系统公网部署。

旧Node/SQLite阶段成果仅在Git历史和`docs/stage-01-plan.md`、`docs/stage-02-summary.md`至`docs/stage-06-summary.md`等有日期记录中追溯；其中旧3000端口、已删除工具、旧测试数量不是当前操作步骤。不要恢复旧服务作为另一套课程版本。原素材、当前MySQL数据和本机历史备份均保留。
