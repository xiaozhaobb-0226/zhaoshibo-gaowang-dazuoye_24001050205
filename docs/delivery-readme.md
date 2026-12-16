<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 同一项目的源码包与公开数据恢复

赵士渤，24001050205；同一个项目满足《高级网页设计I》和《Web架构技术》，不分课程运行版本。

运行、首次初始化、私有配置、端口及打包的唯一操作说明见`docs/runtime-guide.md`。源码包的根README与仓库README完全相同，不再通过打包脚本替换成另一份说明。不要从历史阶段文档执行旧3000端口命令。

## 新电脑恢复公开资料

1. 解压到本人可读写的目录，按运行指南准备JDK17或以上、Maven、MySQL、Redis。
2. 首次运行`scripts/zhao-setup-java.ps1`安全生成本机配置，再运行`scripts/zhao-start-java.ps1`。Flyway先执行V1—V4。已有库和已有配置不要重新初始化，不执行结构SQL覆盖现表。
3. 只有全新建库且需要本包公开资料时，先停止应用，在MySQL客户端登录项目库`zhao_damai_web`，以UTF8执行以下命令，路径换为实际解压位置，建议使用无空格路径：

```sql
SOURCE E:/your-project/backend/java/database/zhao-public-data.sql;
```

4. 重新运行同一启动脚本，访问8081。公开data保持外键和严格校验，重复键仅更新ID自身、不覆盖原行；不用`INSERT IGNORE`吞掉非法资料。仍应仅在确认的目标库执行，已有资料先私有备份；不要在未知旧库盲目恢复。
5. 结构文件`backend/java/database/zhao-public-schema.sql`用于查阅和独立审查，不在Flyway已建表之后重复执行。公开SQL不带本机用户、密码哈希、订单、评价、上传记录或历史样例行。

当前公开资料为43内容（27公开目录快照＋16原海报档案）、25场馆、3轮播、4视频。保留来源、日期和视频使用限制，未知票价不显示免费，原素材保留；见`docs/media-library.md`。未获组织授权的资料不开放预约，不代表官方库存、支付或出票。

## 范围与待办

源码包小于50MiB；不含`.env`、`.env.java.properties`、`node_modules`、`target`、`storage`、日志、运行数据库或本机上传。新电脑需要自行安全配置，不复制他人密钥。未配AI时如实显示不可用，本次打包不消耗模型额度。

包内保留原三份根文档、不暗中改写；第5/6项已统一根`24001050205-zhaoshibo-database.md`与`24001050205-zhaoshibo-interface.md`，分别是现行完整设计。当前47操作调试集合`docs/zhao-unified.postman_collection.json`随包，无凭据、默认禁写/AI；需要支持pm.execution.skipRequest()的Postman，其他客户端未验证。第7项移除历史样例运行入口/开关但保留历史表，60项隔离业务专项及授权重启后20项8081复核通过；详情见`docs/admin-business-unification.md`。历史报告、真实模型及最终交付缺项仍见`docs/dual-course-audit.md`，不把中间包说成全部通过。

公开导出数量及SHA256见`backend/java/database/zhao-public-export.json`。`node scripts/zhao-data-check.js`只读正式库并用独立临时MySQL验证恢复/重复导入/约束，本次31项通过；不是正式库写入或真实订单/上传证据。数据分类、价格状态和4视频清单见`docs/data-unification.md`。

报告草稿待本人按学校模板审定，本人连续语音/出镜的1—3分钟MP4和答辩不能由演出视频或自动报告代替。学校不同课程的网盘外层文件名可按要求整理，但使用同一源码；完整历史证据在原Git仓库，包内仅选取当前设计/媒体/统一改造证据以控制体积。

2026-12-16第8项已完成后端技术专项，见`docs/backend-specialist-validation.md`及step-08：55专项/37单元、10条真实Postman独立请求、授权重启8081后12项复核。日志漏记和数据服务超时误报500已修复；故障只在临时实例制造。47操作集合是契约目录，不冒称10条软件请求已覆盖全部条目或脚本。第9项真实模型与第10项最终发布/本人交付仍待完成。
