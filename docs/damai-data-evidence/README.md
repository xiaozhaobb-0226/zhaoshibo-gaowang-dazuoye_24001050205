<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 公开资料导入证据

说明与复测方法见`../damai-data.md`。本目录记录2026-12-15实际执行，不覆盖初始Java空库及原Node阶段证据。

| 文件 | 含义 |
| --- | --- |
| `zhao-import-result.json` | 首次新增27活动、25场馆、3轮播及1分类；未生成用户、订单或评价 |
| `zhao-image-repair-result.json` | 只修正21活动、2轮播的懒加载占位图片，其他字段不变 |
| `zhao-import-repeat-result.json` | 再次导入新增0，原记录不变 |
| `zhao-check-results.json` | 94项来源/数据库/双浏览器检查，最终27张独立海报 |
| `java-regression/zhao-junit-results.json` | 14个单元测试及1个真实集成测试、42个业务HTTP操作的文档核验 |
| `java-regression/zhao-api-results.json` | 146项集成细分断言、夹具清理与最终9表数量 |
| `zhao-node-regression.json` | 原Node前台Chrome/Edge各76项隔离回归摘要 |
| `zhao-chrome-home.png`、`zhao-edge-home.png` | 实际首页与真实海报；空电影区未伪造补数 |
| `zhao-chrome-detail.png`、`zhao-edge-detail.png` | 原始完整档期、来源链接及预约关闭 |

初次导入和最终来源清单的采集时间不同，是因为发现占位图片后重新读取公开首页并执行受保护的图片字段纠正，不是回填首次报告。每次导入均有本机SQL备份，备份只记文件名，不随仓库分发。

当前数据：1用户、12分类、27活动、25场馆、3轮播；订单、评价、收藏、上传元数据均0。上述为本次清理测试夹具后的快照，不是永远固定的计数。所有证据均未包含本机密码、有效token或AI密钥。
