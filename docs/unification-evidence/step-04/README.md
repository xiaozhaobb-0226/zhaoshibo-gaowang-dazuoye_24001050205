<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 第4项：前台统一验证证据

说明与复核命令见`docs/frontend-unification.md`。

- `zhao-results.json`：实际Chrome/Edge前台专项，含104组常规页面视口及故障/重试/交互；这是浏览器检查，不是JUnit计数。
- `chrome-index.png`、`chrome-venues.png`、`chrome-vip.png`、`chrome-live.png`、`chrome-profile.png`、`chrome-assistant.png`、`chrome-orders.png`、`chrome-detail.png`：390px实际首屏，正常接口数据。个人页是未登录态；订单页仅本人已有账号的空/实际预约，不导出登录凭据。
- `carousel/zhao-results.json`：单独验证轮播播放/暂停、鼠标/触屏、减少动态、虚拟6000ms周期及双浏览器真实墙钟。执行时间单独记录，不覆盖第1项或更早的轮播证据。

所有失败注入和AI推荐渲染夹具只在测试浏览器中使用，不入库、不作为真实模型/业务证据；实际云端调用0次。不提交口令、JWT、私有配置或其哈希、完整运行日志；12表及71素材保持校验仅记录是否一致。

本项不重启Java，不声称第3项冷启动已经补验；后续业务/数据/接口/模型/最终交付仍须逐项完成。相似度不由工具自动打分。
