<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->
# 阶段二接口测试证据

## 实际工具与范围

实际使用Newman 6.2.3运行Postman v2.1集合，发送真实HTTP请求到独立临时端口的Node.js + SQLite服务。不是mock响应，不是生成截图后假称请求成功。管理员与普通用户口令运行时随机生成，报告中的口令、Bearer Authorization、响应token均替换为 `[REDACTED]`，不导出含真实口令的环境文件。

本次不是Postman/Apifox桌面窗口截图；下方PNG是用浏览器从真实Newman执行JSON生成的报告截取，已标明工具来源。教师若要求指定桌面客户端界面，请导入同一集合再运行并补充客户端截图，不将现有证据冒充客户端窗口。

## 证据文件

| 文件 | 内容 |
| --- | --- |
| `zhao-api-results.json` | 72项逐次真实请求/响应/断言、运行时间、工具和汇总，脱敏 |
| `index.html` | 从上面JSON生成的可展开本地报告，双击可查看 |
| `zhao-browser-results.json` | 4个已完成页面×4种宽度 + 影院SQL搜索回归、资源与JS检查、截图清单 |
| `zhao-overview.png` | Newman执行结果汇总与数据库检查 |
| `zhao-list.png` | GET列表分页请求/响应 |
| `zhao-detail.png` | 按ID详情请求/响应 |
| `zhao-search.png` | 搜索请求/响应 |
| `zhao-admin-denied.png` | 未登录请求管理写接口返回401 |
| `zhao-login.png` | 登录响应，token与口令已脱敏 |
| `zhao-admin-create.png` | 管理员新增演出201及请求字段，随后首页可读到新记录 |
| `zhao-statistics.png` | 管理统计由SQL实际计数，新增后演出数量变动 |

## 结果

- 72次HTTP请求，165条集合断言，0失败。
- 4项补充数据库/安全检查：SQL完整重建、密码/会话哈希、重开库持久化、过期会话及私有路径/MIME/请求体限制。
- 四个现有页面在320、390、500、1280像素共16种组合通过，无JS或资源错误；另验证影院搜索从SQL返回预期记录，共17项浏览器检查。
- 列表、详情、搜索、注册、登录、当前用户、收藏、分类/演出/影院/用户CRUD、搜索分页、统计、401/403/409/400边界均覆盖。完整方法/路径和实际示例参见根目录接口文档与 `../stage-02-examples.md`。

## 复现顺序

1. 按根目录接口文档安装临时Newman工具并设置 `ZHAO_NEWMAN_MODULE`。
2. `node scripts/zhao-stage02-check.js`：隔离库运行集合，写入真实脱敏JSON。
3. `node scripts/zhao-render-report.js`：生成HTML。
   如需更新逐项Markdown示例，`node scripts/zhao-build-examples.js`向标准输出生成同次实际报告的完整示例（不要使用可能改变编码的旧PowerShell默认重定向）。
4. 安装临时Playwright工具，设置 `ZHAO_PLAYWRIGHT_MODULE` 为模块绝对路径，必要时设置 `ZHAO_BROWSER_PATH` 为本机浏览器路径，再执行 `node scripts/zhao-stage02-browser-check.js`。

示例工具安装：`npm.cmd install --prefix "$env:TEMP/zhao-damai-browser-check" --no-save --package-lock=false playwright`。工具不进项目node_modules，运行时服务也不依赖它们。

证据重跑会更新执行时间和随机测试ID，这是正常的真实记录，不要伪造固定历史时间。测试使用的临时数据库保留在操作系统临时目录以便本机排查，运行脚本不删除或覆盖用户项目数据库。
