<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# Java版MySQL数据库设计

数据库`zhao_damai_web`，字符集utf8mb4，所有业务表InnoDB。建表SQL为`backend/java/src/main/resources/db/migration/V1__zhao_business.sql`；`V2__zhao_source_schedule.sql`增量添加原始档期`zhao_schedule VARCHAR(200)`与官方卡片链接`zhao_official_url VARCHAR(1000)`，默认空串。`V3__zhao_media_examples.sql`新增视频及独立课程样例3表，现共12张业务表。由Flyway按版本执行，不清空用户数据。`flyway_schema_history`是第三方迁移元数据表，不计入业务表。

当前正式模式使用10张正常业务/资源表，两张样例表数据保留但默认禁用接口、不计统计。`backend/java/database/zhao-public-schema.sql`为本机实际12表脱敏结构快照；`zhao-public-data.sql`只导出分类/场馆/演出/轮播/真实视频五类公开资料，不含账号口令哈希、真实订单/评价、上传记录或生成样例行。重建应在新库首次运行Flyway后，只导入公开data文件；结构文件供查阅，不重复执行在既有Flyway库。导出脚本`scripts/zhao-export-public.js`不修改数据库。

| 业务表 | 主键与主要字段 | 关联与约束 |
| --- | --- | --- |
| `zhao_users`（核心） | zhao_id、zhao_username、zhao_email、zhao_display_name、zhao_password_hash、zhao_role、zhao_active、zhao_created_at | 用户名/邮箱唯一；角色user/admin；密码BCrypt，JSON不返回；初始化管理员邮箱可空 |
| `zhao_events`（核心商品/内容） | zhao_id、zhao_category、zhao_venue_id、zhao_title、zhao_kind、zhao_image、zhao_price、zhao_city、zhao_venue、zhao_date、zhao_description、zhao_stock、zhao_sale_enabled、zhao_source_url、zhao_source_note | 分类/场馆外键；金额DECIMAL≥0、剩余名额≥0；来源必须填写；默认关闭预约 |
| `zhao_banners`（核心） | zhao_id、zhao_title、zhao_image、zhao_event_id、zhao_sort、zhao_active | 关联实际内容；前台只返回启用记录 |
| `zhao_orders`（核心） | zhao_id、zhao_user_id、zhao_event_id、zhao_title、zhao_image、zhao_quantity、zhao_unit_price、zhao_amount、zhao_status、zhao_request_key、zhao_note、创建/更新时间 | 用户/内容外键；数量1-6；用户+请求标识唯一；金额/标题/图片快照；状态仅submitted/confirmed/completed/cancelled |
| `zhao_reviews`（核心） | zhao_id、zhao_order_id、zhao_user_id、zhao_event_id、zhao_rating、zhao_content、zhao_created_at | 订单/用户/内容外键；每订单一条；评分1-5；Service校验本人已完成订单 |
| `zhao_categories` | zhao_id、zhao_name、zhao_sort | 分类名唯一；内容引用时不可直接删除 |
| `zhao_venues` | zhao_id、zhao_type、zhao_name、zhao_city、zhao_district、zhao_brand、zhao_address、zhao_hours、zhao_description、zhao_source_url | 实际场馆地址及可核验来源；不存虚构距离/定位 |
| `zhao_favorites` | zhao_id、zhao_user_id、zhao_event_id | 用户+内容唯一；删除关联对象时级联清理收藏 |
| `zhao_files` | zhao_id、zhao_user_id、zhao_filename、zhao_size、zhao_created_at | 上传者外键；UUID文件名唯一；文件保存在被忽略的本机上传目录 |
| `zhao_videos` | zhao_id、zhao_title、zhao_description、zhao_filename、zhao_poster、zhao_source_url、zhao_creator、zhao_license、zhao_license_url、zhao_active、zhao_sort | 只引用本地MP4及封面，必填来源与授权；不伪装为某个在售演出现场 |
| `zhao_sample_orders` | zhao_id、zhao_title、zhao_participant、zhao_quantity、zhao_unit_price、zhao_status、zhao_note | 独立课程样例，无真实用户/活动外键，不支付、不扣库存、不计入真实统计；人数1-6，金额非负 |
| `zhao_sample_reviews` | zhao_id、zhao_order_id、zhao_rating、zhao_content | 只关联样例订单，一单一条；评分1-5；服务端只允许关联已完成样例订单 |

实体关系：分类1:N内容，场馆1:N内容，内容1:N轮播，用户1:N订单，内容1:N订单，订单1:0..1评价，用户与内容经收藏构成N:N。订单只含一种活动及预约人数，不接受跨活动的购物车订单。

查询索引包含内容分类/类型、城市，用户订单时间、评价内容/时间，以及唯一账号、收藏组合与幂等请求组合。所有用户输入通过Mapper参数绑定；实体名、排序列只从服务端白名单选择。

事务保证：创建订单锁内容行，验证开放/日期/名额，幂等检查，再扣名额与插入订单；取消锁订单和内容，验证状态后归还一次名额。完成预约不归还已使用名额。管理员修改名额也锁内容行。订单不能物理删除，以保留预约操作历史；商品、场馆、分类的引用由外键保护。

Redis不替代MySQL业务表：`zhao:web:session:<jti>`保存用户密码/角色指纹，8小时TTL；`zhao:web:categories`60秒缓存；`zhao:web:limit:*`原子计数限流，固定TTL。注销删除会话，修改密码/角色后指纹不符而拒绝旧JWT；禁止把localStorage字段作为服务端权限依据。

2026-12-15公开资料导入后有27活动、25场馆、12分类、3轮播；用户仍只有原管理员，订单、评价、收藏及上传元数据未因采集增加。活动完整档期与原价区间保留，`zhao_date`仅作实际起始日；`zhao_address`允许空串但不接受null，未知地址/时间留空，不编造街道或全天营业。导入默认名额0、预约关闭。来源清单与图片哈希在`backend/java/data/zhao-damai-public.json`，它是显式导入依据，不是启动时重置数据库的种子。
