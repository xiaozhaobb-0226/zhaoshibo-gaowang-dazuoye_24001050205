<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 真实视频与课程样例证据

来源、权利限制与复测见`../showcase.md`。

- `zhao-import.json`：实际新增1条真实视频、12笔独立课程订单、6条课程评价样例，真实业务统计不变。
- `zhao-repeat.json`：重复导入全部跳过、新增0，不覆盖管理员编辑。
- `zhao-check.json`：47项专项及Chrome/Edge真实播放时长、尺寸、媒体错误状态；不是仅检查标签存在。
- `zhao-chrome-live.png`、`zhao-edge-live.png`：实际视频帧与清晰标记的评价样例。
- `zhao-chrome-orders.png`、`zhao-edge-orders.png`：本人订单仍为空，课程样例单独显示和分页。
- `java-regression/`：23单元测试及1个真实集成测试，188项细分断言、原业务清理结果与51操作核验。
- `java-browser/`：原Java前后台158项双浏览器回归，原目录旧证据未覆盖。
- `zhao-node-regression.json`：原Node前台76项隔离回归摘要，完整输出/截图存系统临时目录。

SQL备份、本机密码、有效token、运行库、target及node_modules不在本目录。样例独立存储，不是官方订单或真实用户口碑，不能将其计入真实活动评价数量。
