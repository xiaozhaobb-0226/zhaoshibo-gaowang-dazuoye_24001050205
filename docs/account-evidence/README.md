<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 账号功能完善证据

- `java-regression/zhao-junit-results.json`：25个单元测试、1个真实集成测试，53个业务HTTP操作核验。
- `java-regression/zhao-api-results.json`：228项细分断言、测试夹具清理及实际表计数。
- `zhao-browser-results.json`：Chrome/Edge共26项账号注册/登录/资料保存/改密/旧凭据拒绝/退出与视口专项。
- `zhao-chrome-profile.png`、`zhao-edge-profile.png`：真实保存后的测试账号资料，不是本机管理员资料。
- `zhao-chrome-password.png`、`zhao-edge-password.png`：实际改密对话框，密码框为空。
- `java-browser/`：原前后台158项双浏览器回归；历史证据未覆盖。
- `zhao-node-regression.json`：原Node前台76项隔离回归摘要，完整截图在系统临时目录。

账号测试全用临时数据，完成后删除，不更改本人管理员密码，不记录有效密码、token或私有配置。完整说明见`../account-improvements.md`。
