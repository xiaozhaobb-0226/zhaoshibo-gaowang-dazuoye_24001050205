<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 大麦网统一项目数据库设计

本文件是《高级网页设计I》《Web架构技术》同一项目的现行数据库说明；旧Node/SQLite设计仅在Git与有日期的阶段文档追溯，不是另一套运行方案。作者赵士渤，学号24001050205。

2026-12-16真实封面补充：仅通过管理API修改12条`zhao-public-`公开资料的封面、说明和已核实的广州历史档期；其他47条内容及11张表前后不变，无结构变更。公开SQL与安全全表交付SQL同步这12条公开行，独立新库实际启动JAR并验证12张图片字节；不导出正式账号/订单/评价。原71素材另有Git对象哈希基线，12份新增配图见`backend/java/data/zhao-real-covers.json`与`docs/real-covers.md`。

## 1. 数据库与迁移

- 唯一业务库：`zhao_damai_web`，MySQL、InnoDB、utf8mb4；Java17/Spring Boot/MyBatis-Plus持久化，Redis仅作缓存/会话/限流。
- 10张正常业务/资源表＋2张保留历史表；`flyway_schema_history`是第三方迁移元数据，不计业务表。五张核心表：用户、内容/商品、轮播、订单、评价，均为实际MySQL表。
- 新库由Flyway按序执行迁移；已应用迁移不得回改校验和，不手工重复执行结构快照。当前V1—V4均成功。
- SQL目录：`backend/java/src/main/resources/db/migration/`。V1建9表及11基础分类；V2增加原始档期/官方链接；V3增加视频和2张历史表；V4增加`zhao_price_known`。迁移文件保持原样；公开资料行仅按文首记载进行受控更新。
- `backend/java/database/zhao-public-schema.sql`是实际12表结构参考，不含记录；新应用库先Flyway再显式导入公开data，不把结构快照当迁移。
- 私有配置只在本机`.env.java.properties`，不复制密码/JWT/数据库备份进文档、源码包或Git。

## 2. 表与真实数量

以下为2026-12-16第5项只读快照，不承诺以后数量固定。详细证据见`docs/unification-evidence/step-05/zhao-schema-inventory.json`。

**本轮授权增量后的当前数量**：用户13（含12验收账号）、分类13（1验收分类）、场馆/影院39、内容59（55来源资料＋4验收任务）、预约24、流程评价12、收藏36；轮播3、视频4、上传0、两历史表仍12/6。24笔均是明确标识的零金额功能验收预约，不是实际观众交易。公开SQL仅导出12原分类、39场所、55来源内容、3轮播、4视频；验收任务/分类与全部私有行不导出。下表保留第5项当时快照而非声称当前仍为0；增量过程见`docs/test-data-guide.md`和`docs/unification-evidence/data-enrichment/`，表结构与V1—V4未改变。

| 表 | 用途 | 本次行数 | 公开导出 |
| --- | --- | --- | --- |
| zhao_users | 核心：账号/BCrypt哈希/角色 | 1 | 否 |
| zhao_categories | 内容分类 | 12 | 是 |
| zhao_venues | 场馆公开资料 | 25 | 是 |
| zhao_events | 核心：演出/电影内容资料 | 43 | 是 |
| zhao_banners | 核心：关联内容的轮播 | 3 | 是 |
| zhao_orders | 核心：本系统预约，不是官方支付出票 | 0 | 否 |
| zhao_reviews | 核心：本人已完成预约的评价 | 0 | 否 |
| zhao_favorites | 本人收藏 | 0 | 否 |
| zhao_files | 实际上传元数据，不是视频资源清单 | 0 | 否 |
| zhao_videos | 真实本地影像及来源限制 | 4 | 是 |
| zhao_sample_orders | 保留历史生成记录，不是真实交易 | 12 | 否 |
| zhao_sample_reviews | 仅关联历史生成订单，不是真实口碑 | 6 | 否 |

历史两表保留而不迁入真实表，不为满足“各表测试数据”伪造经营记录。第7项已清除运行路由/实体/开关，旧配置不能重新启用；当前接口不读取历史行。安全全表交付使用同源码隔离库的实际验收记录，与原3306库独立；导出账号全部禁用、无可用哈希，步骤见`docs/submission-guide.md`。

## 3. 关系、索引与业务约束

- 分类1:N内容，场馆1:N内容，内容1:N轮播；用户/内容各1:N订单，订单1:0..1评价；用户与内容经收藏构成N:N。
- 所有主键为`zhao_id VARCHAR(64)`；用户名、邮箱（允许NULL）、分类名、上传文件名唯一。
- 订单`(zhao_user_id,zhao_request_key)`唯一实现同用户幂等；收藏用户/内容组合唯一；评价订单号唯一。
- 内容分类/类型、城市、用户订单创建时间、内容评价时间有查询索引。MyBatis参数绑定；排序列/实体名必须服务端白名单，不拼用户SQL。
- 内容/场馆/分类被引用时外键保护；收藏对用户/内容删除级联。订单保留历史，不开放物理删除。
- MySQL CHECK：角色user/admin、内容金额/名额非负、订单人数1—6、订单状态四种、评价评分1—5；历史表单独有对应约束。
- “本人订单”“订单已完成”“金额由服务端计算”“日期/预约权限”等跨表语义由Service校验，不能说成全部由CHECK完成。
- 预约创建锁内容行、校验开放/日期/名额与幂等、扣本系统名额并保存金额/标题/图片快照；取消按状态锁单/内容只归还一次，完成不归还已使用名额。
- 状态为`submitted → confirmed → completed`；未完成允许符合服务约束的取消，终态`cancelled`。没有paid、官方支付凭据或官方出票状态。
- Redis `zhao:web:session:<jti>`保存密码/角色指纹，8小时TTL；分类缓存`zhao:web:categories`60秒，限流键`zhao:web:limit:*`固定TTL。不是另一套业务数据源。

## 4. 字段契约与来源

机器可读规则：`backend/java/data/zhao-data-policy.json`。JavaJSON字段为zhao驼峰，MySQL列为zhao下划线，字段含义相同。

| JSON字段 | 数据库列 / 规则 |
| --- | --- |
| zhaoId | zhao_id；稳定来源/系统ID，重复导入不得覆盖用户改动 |
| zhaoPrice / zhaoPriceKnown | DECIMAL(10,2) / BOOLEAN；只有known=true才将价格解释为采集时起价，JSON返回真正boolean |
| zhaoDate / zhaoSchedule | DATE可null / 原文档期VARCHAR(200)；不从海报标题编造日期 |
| zhaoVenueId | nullable场馆外键；来源文字venue/city保留，不猜关联/距离/街道 |
| zhaoStock / zhaoSaleEnabled | 本系统名额/开放状态，不是大麦库存或授权证明；现有43资料全部0/false |
| zhaoSourceUrl / zhaoOfficialUrl | 来源HTTPS及原文详情地址，未知详情留空串；链接存在不表示版权或售票授权 |
| zhaoSourceNote | 保存原采集时刻与快照局限；created_at是入库时间，不能冒充采集时间 |
| zhaoFilename / zhaoPoster | 视频本地文件及封面，不能用远程CDN替代本地资源 |
| zhaoCreator / zhaoLicense / zhaoLicenseUrl | 原影像来源署名与使用限制；不保证第三方音乐/肖像无限制授权 |

27项公开首页快照来自2026-12-15既有采集，来源/价区间/档期/图片哈希在`backend/java/data/zhao-damai-public.json`；本次显式补齐known=true，不改原采集时刻或假称重新联网核验。16项用户原海报在`zhao-media-library.json`，未知价格为0且known=false、日期null、不开放预约，不能称免费。4影像统一清单`zhao-video-library.json`只含真实影像/封面/来源，不带历史生成订单评价；不冒充大麦在售活动现场。

## 5. 完整字段字典

以下列名/类型/NULL/默认值来自本次information_schema只读查询；“无”表示COLUMN_DEFAULT为NULL（具体是否允许NULL看单独列），不是字符串NULL。布尔在MySQL显示tinyint(1)，JSON仍按boolean输出。以下无账号行或哈希值。

### zhao_users：账号（核心）

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_username | varchar(32) | 否 | 无 |
| zhao_email | varchar(100) | 是 | 无 |
| zhao_display_name | varchar(32) | 否 | 无 |
| zhao_password_hash | varchar(100) | 否 | 无 |
| zhao_role | varchar(10) | 否 | user |
| zhao_active | tinyint(1) | 否 | 1 |
| zhao_created_at | datetime(3) | 否 | 无 |

### zhao_events：内容/商品（核心）

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_category | varchar(64) | 否 | 无 |
| zhao_venue_id | varchar(64) | 是 | 无 |
| zhao_kind | varchar(10) | 否 | 无 |
| zhao_title | varchar(200) | 否 | 无 |
| zhao_tag | varchar(30) | 否 | 无 |
| zhao_image | varchar(150) | 否 | 无 |
| zhao_price | decimal(10,2) | 否 | 0.00 |
| zhao_price_known | tinyint(1) | 否 | 1 |
| zhao_city | varchar(40) | 否 | 空串 |
| zhao_venue | varchar(150) | 否 | 空串 |
| zhao_date | date | 是 | 无 |
| zhao_schedule | varchar(200) | 否 | 空串 |
| zhao_description | text | 否 | 无 |
| zhao_badge | varchar(30) | 否 | 空串 |
| zhao_stock | int | 否 | 0 |
| zhao_sale_enabled | tinyint(1) | 否 | 0 |
| zhao_source_url | varchar(1000) | 否 | 无 |
| zhao_official_url | varchar(1000) | 否 | 空串 |
| zhao_source_note | varchar(500) | 否 | 无 |
| zhao_created_at | datetime(3) | 否 | 无 |

### zhao_banners：轮播（核心）

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_title | varchar(100) | 否 | 无 |
| zhao_image | varchar(150) | 否 | 无 |
| zhao_event_id | varchar(64) | 否 | 无 |
| zhao_sort | int | 否 | 0 |
| zhao_active | tinyint(1) | 否 | 1 |

### zhao_orders：预约订单（核心）

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_user_id | varchar(64) | 否 | 无 |
| zhao_event_id | varchar(64) | 否 | 无 |
| zhao_title | varchar(200) | 否 | 无 |
| zhao_image | varchar(150) | 否 | 无 |
| zhao_quantity | int | 否 | 无 |
| zhao_unit_price | decimal(10,2) | 否 | 无 |
| zhao_amount | decimal(12,2) | 否 | 无 |
| zhao_status | varchar(16) | 否 | submitted |
| zhao_request_key | varchar(64) | 否 | 无 |
| zhao_note | varchar(500) | 否 | 空串 |
| zhao_created_at | datetime(3) | 否 | 无 |
| zhao_updated_at | datetime(3) | 否 | 无 |

### zhao_reviews：评价（核心）

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_order_id | varchar(64) | 否 | 无 |
| zhao_user_id | varchar(64) | 否 | 无 |
| zhao_event_id | varchar(64) | 否 | 无 |
| zhao_rating | int | 否 | 无 |
| zhao_content | varchar(1000) | 否 | 无 |
| zhao_created_at | datetime(3) | 否 | 无 |

### zhao_categories：分类

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_name | varchar(40) | 否 | 无 |
| zhao_sort | int | 否 | 0 |

### zhao_venues：场馆

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_type | varchar(10) | 否 | 无 |
| zhao_name | varchar(150) | 否 | 无 |
| zhao_city | varchar(40) | 否 | 无 |
| zhao_district | varchar(40) | 否 | 空串 |
| zhao_brand | varchar(40) | 否 | 空串 |
| zhao_address | varchar(300) | 否 | 无 |
| zhao_hours | varchar(100) | 否 | 空串 |
| zhao_description | text | 否 | 无 |
| zhao_source_url | varchar(1000) | 否 | 无 |

### zhao_favorites：收藏

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_user_id | varchar(64) | 否 | 无 |
| zhao_event_id | varchar(64) | 否 | 无 |

### zhao_files：上传元数据

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_user_id | varchar(64) | 否 | 无 |
| zhao_filename | varchar(150) | 否 | 无 |
| zhao_size | bigint | 否 | 无 |
| zhao_created_at | datetime(3) | 否 | 无 |

### zhao_videos：视频

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_title | varchar(200) | 否 | 无 |
| zhao_description | text | 否 | 无 |
| zhao_filename | varchar(150) | 否 | 无 |
| zhao_poster | varchar(150) | 否 | 无 |
| zhao_source_url | varchar(1000) | 否 | 无 |
| zhao_creator | varchar(200) | 否 | 无 |
| zhao_license | varchar(200) | 否 | 无 |
| zhao_license_url | varchar(1000) | 否 | 无 |
| zhao_active | tinyint(1) | 否 | 1 |
| zhao_sort | int | 否 | 0 |

### zhao_sample_orders：历史生成订单

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_title | varchar(200) | 否 | 无 |
| zhao_participant | varchar(60) | 否 | 无 |
| zhao_quantity | int | 否 | 无 |
| zhao_unit_price | decimal(10,2) | 否 | 无 |
| zhao_status | varchar(20) | 否 | 无 |
| zhao_note | varchar(500) | 否 | 无 |

### zhao_sample_reviews：历史生成评价

| 字段 | MySQL类型 | 可NULL | 默认值 |
| --- | --- | --- | --- |
| zhao_id | varchar(64) | 否 | 无 |
| zhao_order_id | varchar(64) | 否 | 无 |
| zhao_rating | int | 否 | 无 |
| zhao_content | varchar(1000) | 否 | 无 |

## 6. 导入、导出与可复现校验

- `node scripts/zhao-export-public.js`只读正式库，导出12表结构及5张公开资料表记录，附`zhao-public-export.json`数量和SHA256；禁止账号/哈希、订单/评价/收藏/上传和两历史表行。备份属于本机私有storage，不能把备份当公开SQL。
- 新库先运行同一应用Flyway，停止应用后在确认的目标库以UTF8执行公开data文件；具体操作见`docs/delivery-readme.md`。外键保持启用、严格模式，重复键仅ID自身更新不覆盖原行；其他非法值/断链必须报错，不用INSERT IGNORE吞掉。
- 两资料导入工具默认只校验清单；显式写入须先私有备份，稳定ID/相同素材跳过。不会启动时清库补种，不随采集覆盖管理员编辑。新的执行记录用实际日期及唯一文件名存私有storage，不能覆盖历史证据。
- `node scripts/zhao-data-check.js`需本机MySQL客户端/mysqld、可读私有配置、现有8081及Node维护环境。原第5项31条；数据增加后当前32条，历史记录不回填。
- 验证只读正式12表CHECKSUM/公开资料/迁移/字段；另在Windows临时目录初始化独立MySQL、随机本机端口/随机临时口令，实际重放V1—V4 SQL及公开data、重复导入、外键/CHECK/唯一约束负向用例，最后核实数据目录后只关闭该临时实例。
- 测试SQL用户不可登录、订单/评价/文件行只是隔离约束夹具，不作为HTTP登录/上传/真实交易证据；V1—V4重放也不冒称本轮运行了Flyway程序。正式12表、71素材及私有配置前后不变，云端/来源联网请求0次。
- 第6/7/8/9项接口/账号、后台闭环、后端专项与实际模型分别已有完成记录；本轮补全表安全验收导出及逐接口材料，最终边界见`docs/completion-summary.md`。数据库能还原不替代本人答辩或教师评分。

## 12. 学校提交用全表SQL（不含本机私有库）

`backend/java/database/zhao-submission.sql`来自本轮临时实例的实际MySQL结构/记录和真实Flyway V1—V4历史；先用同一API执行注册、CRUD、上传、预约、完成、评价与收藏，导出前禁用全部临时账号并替换为不可登录占位哈希。不是本机3306全库备份。10正常表均有实际来源/验收记录，两历史表仅含明确的结构约束行，不冒充经营或恢复旧运行入口。

逐表数量、SQL与实际上传图片SHA256见`backend/java/database/zhao-submission-manifest.json`；实际上传重编码图片在同目录`zhao-delivery-images/`。此SQL只能导入空库，随后将图片复制到自己配置的上传目录，首次启动创建自己的管理员；不能导入原项目库覆盖用户数据。公开来源SQL仍保留原本的私有行排除规则，两种导出是同一项目的数据交付用途，不是两种课程运行版本。详细恢复步骤见`docs/submission-guide.md`。

相关说明：`docs/data-unification.md`；Workbench操作：`docs/workbench-guide.md`。
