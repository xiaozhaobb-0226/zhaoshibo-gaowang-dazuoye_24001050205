<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 大麦网移动端观演服务系统

## 最新素材补充

2026-12-15保留全部原16张本地海报并恢复Java资料展示，现43内容（27公开目录+16海报档案）及4段有来源/使用限制的真实视频。V4增加价格核实状态，未知价格不展示免费或开放预约。已有库更新Java后自动迁移，勿重建库；新库按下方顺序启动Flyway后导入最新公开data.sql。可用`node scripts/zhao-import-media-library.js --apply`显式增量导入原海报及新增视频，已有ID/素材跳过，不覆盖后台修改，详见`docs/media-library.md`。查看本机MySQL表的步骤见`docs/workbench-guide.md`。

作者：赵士渤，学号24001050205；课程：高级网页设计I、Web架构技术。

本源码包为Java正式运行方式。13个原生HTML前台页、6个后台页，共用`css/zhaoshibo.css`，本地图片/SVG/视频；Spring Boot + MyBatis-Plus/MyBatis + MySQL + Redis提供JSON接口，JWT与BCrypt负责登录认证。无前端框架及CDN。不是大麦官方平台，不提供官方出票、支付或未经授权的活动库存。

## 本地运行

1. 准备JDK17、Maven、MySQL、Redis，MySQL默认3306、Redis默认6379；命令行可运行`java`、`mvn`，MySQL安装路径不同需调整初始化脚本或工具环境。
2. 在项目根目录运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-setup-java.ps1`，在本机隐藏输入数据库管理密码、项目管理员用户名/密码，不要发到聊天或提交仓库。该脚本会创建独立库`zhao_damai_web`，已有本机配置不要重复初始化覆盖。
3. 运行`powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1`。首次启动Flyway按V1-V3建表；本地`.env.java.properties`不在源码包内。默认正式模式，不启用独立课程样例。
4. 浏览器访问`http://127.0.0.1:8081`，后台`/admin/index.html`，Swagger`/swagger-ui.html`。管理员为自己刚设置的账号，没有公开默认密码。
5. 全新建库并首次启动后，如需恢复本包公开演出资料，停止应用，在MySQL客户端连接刚创建的项目库，以UTF8执行`SOURCE E:/你的英文路径/backend/java/database/zhao-public-data.sql;`，随后重启。文件中的`INSERT IGNORE`保留既有稳定ID，不覆盖用户修改；请勿在未知旧库直接恢复。结构SQL供查阅，不要在Flyway已建表后再次执行CREATE TABLE。
6. 公开SQL仅含分类、场馆、演出、轮播和有授权视频元数据。账号、密码哈希、订单/评价、上传记录和生成样例均不导出；真实订单为空时前台保持真实空态。

模型密钥只在本机环境变量或私有配置中设置，按`docs/java-web-guide.md`配置服务端代理；前端不含密钥。邮箱目前为未验证联系信息，不提供邮件/短信找回。全新环境若尚未配置模型，助手如实显示未配置，不伪造答案。

## 数据与验收

- 公开内容：27活动、25场馆、3轮播、1本地真实管乐视频；内容来源、采集日期和视频使用限制见`docs/damai-data.md`、`docs/showcase.md`。
- 正式接口：43业务路径、47个HTTP操作，列表/详情/搜索/账号/订单/评价/管理/上传/统计等，响应格式统一。文档入口：根接口、数据库、提示词三份Markdown。
- 业务链路：管理员录入有来源资料；仅有实际组织权限的活动可开放预约；登录用户创建、取消预约，管理员确认/完成后用户评价；库存和订单事务校验由服务端完成。
- `mvn -f backend/java/pom.xml test`执行单元测试；实际MySQL/Redis集成测试另设`ZHAO_JAVA_INTEGRATION=true`与`ZHAO_JAVA_ROOT`，测试后清理夹具。
- 更多双课程对照与未完成的人工交付项：`docs/dual-course-audit.md`；报告稿：`docs/project-report.md`；演示：`docs/defense-runbook.md`。

## 发布与提交边界

Gitee：`https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git`。原仓库保留旧Node课程历史；本包只提供当前Java运行链路，不包含Node服务或其教学数据。Git公开发布不等于公网部署。

源码包不含`node_modules`、编译target、日志、私有配置、上传运行文件和本人演示MP4。报告稿需要本人依学校模板审核，演示视频必须本人真实语音/出镜录制；尚未完成这些步骤时不得宣称已完成最终提交或答辩。
