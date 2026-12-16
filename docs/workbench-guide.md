<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 使用MySQL Workbench查看项目数据库

本机已检查：`MySQL92`服务运行，端口3306；已安装MySQL Workbench 8.0 CE。Java正式项目使用独立MySQL数据库`zhao_damai_web`，不是原Node版SQLite文件，也不是Redis。

## 打开与连接

1. 在开始菜单搜索“MySQL Workbench”并打开。也可以在资源管理器地址栏粘贴`C:\Program Files\MySQL\MySQL Workbench 8.0 CE\MySQLWorkbench.exe`后回车。
2. 在首页“MySQL Connections”旁点击`+`，新建连接：

| 设置 | 本项目填写值 |
| --- | --- |
| Connection Name | `zhao_damai_web_local`（自定义名称） |
| Connection Method | `Standard (TCP/IP)` |
| Hostname | `127.0.0.1` |
| Port | `3306` |
| Username | `zhao_damai_web` |
| Default Schema | `zhao_damai_web` |

3. 点击`Test Connection`，在本机密码对话框输入**MySQL项目数据库用户密码**。它不是网页管理员密码，不是API密钥。
4. 如忘记数据库密码，仅在自己电脑上打开根目录`.env.java.properties`，找到`spring.datasource.password`的值；不要复制到聊天、截图、报告或Git。配置文件可能用反斜线转义属性特殊字符，实际连接应使用初始化时设置的原始密码，不直接把转义符当作密码。若曾通过环境变量覆盖，则使用对应本机环境变量的实际值。
5. 测试成功后点`OK`保存，双击新建连接卡片进入SQL编辑窗口。只有本人可信电脑才考虑保存到密码库。

## 查看表和数据

1. 左侧打开`Navigator → SCHEMAS`；看不到库时点刷新图标，或清除过滤条件。
2. 展开`zhao_damai_web → Tables`。
3. 右键`zhao_events`，选择`Select Rows - Limit 1000`查看演出与电影资料；`zhao_videos`保存视频资料，`zhao_banners`保存轮播，`zhao_venues`保存场馆。
4. 查看表结构：右键表选择`Table Inspector`，或展开表下的`Columns`、`Indexes`、`Foreign Keys`。
5. 建议先只读查看，不点击`Apply`修改资料，不执行删除、清表或旧建表脚本；日常修改从网页后台进行，保留参数校验与业务关联。

## 演示用只读SQL

打开SQL标签页，粘贴后点击闪电按钮执行；有选中文字时只执行选中的语句。

```sql
USE zhao_damai_web;
SELECT DATABASE() AS zhao_database, VERSION() AS zhao_mysql_version;
SHOW TABLES;
SELECT table_name AS zhao_table
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'
ORDER BY table_name;
SELECT COUNT(*) AS zhao_business_tables
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE'
  AND table_name LIKE 'zhao\_%';
SELECT zhao_id, zhao_title, zhao_kind, zhao_image,
       zhao_price, zhao_price_known, zhao_schedule, zhao_sale_enabled
FROM zhao_events ORDER BY zhao_created_at DESC;
SELECT zhao_id, zhao_title, zhao_filename, zhao_creator,
       zhao_source_url, zhao_license_url
FROM zhao_videos ORDER BY zhao_sort;
SELECT 'events' AS zhao_entity, COUNT(*) AS zhao_count FROM zhao_events
UNION ALL SELECT 'videos', COUNT(*) FROM zhao_videos
UNION ALL SELECT 'venues', COUNT(*) FROM zhao_venues
UNION ALL SELECT 'orders', COUNT(*) FROM zhao_orders
UNION ALL SELECT 'reviews', COUNT(*) FROM zhao_reviews;
```

2026-12-16第5项只读核对：43条演出/电影资料（27条公开目录+16项原本地海报档案）、4条真实影像、25个场馆；真实订单/评价仍是0。本项没有新增或覆盖正式资料。项目有12张`zhao_`表＝10正常业务/资源表＋2保留历史表，另有Flyway迁移记录表，`SHOW TABLES`因此会多出迁移表。两个`zhao_sample_`表保留12/6条历史生成记录，默认不在正式前后台展示，不是真实交易；不能拿它们说明真实表有订单/评价。后台/服务端残留清理仍待第7项。

当前12表字段、V1—V4与关联统一见根`24001050205-zhaoshibo-database.md`。第5项临时MySQL约束测试在另一随机端口/临时目录，已关闭，不要将Workbench连接改成该测试实例或导入测试夹具。

本地海报条目`zhao_price_known=0`，其`zhao_price=0`只是数值占位，不表示免费；仍关闭预约。不要把样例或占位值讲成实际销售。

## 本轮功能验收入库后查看

库仍为`zhao_damai_web`，不重建连接或初始化。刷新Schemas后可执行下列只读查询，不显示密码哈希：

```sql
SELECT zhao_username, zhao_display_name, zhao_role, zhao_active
FROM zhao_users WHERE zhao_username LIKE 'zhao_acceptance_%';
SELECT zhao_status, COUNT(*) AS zhao_count FROM zhao_orders GROUP BY zhao_status;
SELECT zhao_rating, zhao_content FROM zhao_reviews;
```

当前12个验收账号、24笔零金额预约（完成12，其余三状态各4）与12条流程评价均实际入库，但不代表真实观众交易/口碑；原管理员未改。账号随机口令只在本机忽略目录，说明见`docs/test-data-guide.md`，勿上传或截图口令文件。

## 常见问题

- `Access denied`：核对用户名及数据库密码，勿用网页管理员账号；密码特殊字符注意使用原始值。不要因此重置MySQL管理员或删除项目库。
- 无法连接：在Windows服务中确认`MySQL92`运行，地址使用`127.0.0.1:3306`，不是网页端口8081或Redis端口6379。
- 提示服务器版本不受支持：本机服务器9.2、Workbench8.0，可能有版本兼容提示；核对确为本人本机服务后可继续连接查看普通SQL。不能据此承诺所有管理功能兼容；若连接仍失败，记录错误文字再排查，不盲目卸载/升级现有数据库。
- SQL中看不到新资料：确认`SELECT DATABASE()`为`zhao_damai_web`，执行查询或刷新结果；不要误连同名以外的课程库。
- 演示截图不要打开用户密码哈希列、私有配置或认证请求头；用演出、分类、场馆和视频表展示即可。
