<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 同一MySQL数据库说明索引

现行完整设计统一在根目录`24001050205-zhaoshibo-database.md`，包含五核心表、12表完整字段、外键/索引/事务、V1—V4、价格核实与来源规则、公开SQL恢复和隔离测试。本页保留旧引用入口，不再维护不同版本的表数/字段主体。

- 唯一业务库`zhao_damai_web`：10正常业务/资源表＋2保留历史表；另有Flyway元数据。Java/MyBatis-Plus是真实持久化，不使用JSON代替运行库。
- 当前43内容＝27公开快照＋16原海报档案，25场馆、12分类、3轮播、4真实视频；真实订单/评价仍0，不编造交易。
- V4的`zhao_price_known`不能省略；未知价占位0不表示免费。全部资料名额0、预约关闭。
- 数据分类和字段契约：`backend/java/data/zhao-data-policy.json`；4视频独立来源清单：`backend/java/data/zhao-video-library.json`。
- 导出仅12表结构及5表公开记录，不能含用户/哈希/订单/评价/收藏/上传或历史生成行。新库Flyway后只导入公开data，保留外键/严格校验，重复键不覆盖原行。
- 本次31项数据/隔离重建专项及正式记录/71素材未改证明：`docs/unification-evidence/step-05/`，实施说明`docs/data-unification.md`。
- 原历史样例服务/后台残留的彻底清理仍待第7项；SQL夹具不是实际HTTP业务或真实经营证据。Redis作用及运行/Workbench分别见根设计、`docs/runtime-guide.md`、`docs/workbench-guide.md`。
