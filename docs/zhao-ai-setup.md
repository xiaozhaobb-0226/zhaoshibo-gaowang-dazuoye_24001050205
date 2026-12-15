<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 智谱AI接入与本机密钥配置

## 安全前提

- 用户曾在聊天中发送密钥，因此该密钥应视为已暴露，请在智谱控制台撤销后创建新的“模型标准API”密钥。
- 上一轮兼容修改未使用或保存用户密钥；用户随后明确要求“直接给我配置好”，现已按其确认仅写入本机被Git忽略且限制当前用户访问的.env，并完成一次真实问答。密钥仍应尽快撤销更换；本文、提示词记录、截图及Git均不保留其原文或片段。
- 新密钥只在自己电脑隐藏输入，不再通过聊天、截图、前端代码、命令参数或Git传递。编程套餐密钥与模型标准API密钥不能混用。

## 默认配置

| 项目 | 默认值 |
| --- | --- |
| 供应商 | 智谱模型标准API |
| 基础地址 | `https://open.bigmodel.cn/api/paas/v4` |
| 模型 | `glm-4-flash-250414` |
| 密钥 | 无默认值，只允许本机输入 |
| 请求协议 | 服务端HTTPS Bearer + Chat Completions + response_format=json_object |

2026-12-15核对智谱官方模型文档，该模型列为免费且支持JSON输出；实际可用性、计费和限额以用户控制台为准。没有自动切换到付费模型的逻辑。默认值已同步到backend/zhao-ai.js、scripts/zhao-start-ai.ps1及.env.example；显式填写其他兼容HTTPS地址/模型仍可覆盖默认值。

官方依据：`https://docs.bigmodel.cn/cn/guide/models/free/glm-4-flash-250414`、`https://docs.bigmodel.cn/cn/api/introduction`、`https://docs.bigmodel.cn/cn/guide/capabilities/struct-output`。

## 推荐启动：隐藏输入，不写密钥文件

在项目根目录的PowerShell终端执行：

```powershell
$env:PORT = '3001'
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\zhao-start-ai.ps1
```

基础地址、模型名称两次直接回车即可使用智谱默认值；第三项粘贴新建密钥并回车，输入不会明文显示。脚本仅把密钥放入当前服务进程环境，退出后恢复原环境。不要关闭这个终端；Ctrl+C停止。使用3001避免与原3000预览冲突；若3001也被占用，可改3002并同步浏览器端口，不强制关闭其他程序。

浏览器打开`http://127.0.0.1:3001/assistant.html`，检查配置，勾选发送同意项，发送“请用100字以内推荐项目中大连200元以内的演出”。状态显示已配置不等于真实调用通过，需实际200响应和回答。

本方式不会自动持久化密钥，每次重启需重新输入。若选择持久化，将.env.example复制为本机.env，只在本机编辑密钥，再执行`node --env-file=.env backend/zhao-server.js`；.env已忽略Git且HTTP不开放。已有.env中的阿里云地址/模型不会自动被新默认值替换，需自己改为上表或使用推荐隐藏输入脚本。不要向我发送.env。

## 验证与证据

- 当前本机3000服务已通过.env配置，可以直接使用首页Ai入口；重启用`node --env-file=.env backend/zhao-server.js`，普通node命令不自动读取.env。克隆仓库不会取得此私有配置，源码打包也必须排除.env。
- 2026-12-15实际浏览器→本机后端→智谱调用一次成功，HTTP200、模式llm、模型glm-4-flash-250414、输入1662/输出69 tokens、耗时3014ms。证据见`ai-live-evidence/README.md`；/.env和/backend/zhao-ai.js均返回404。没有检查供应商账单，不以免费模型名称推断实际账单金额。
- 无密钥仍返回unconfigured/503；历史未配置与test传输记录保留，不回填修改。
- 服务端额外拦截问题或历史中疑似“32位hex标识.密钥后缀”的API凭据，避免误发给模型；只使用随机生成的无效示例测试，不复用用户聊天密钥。模式识别不能保证发现所有秘密，仍应自行避免发送敏感信息。
- `node scripts/zhao-ai-config-check.js`检查默认地址/模型、空白示例、隐藏输入启动器、自定义地址覆盖、Bearer及JSON格式、推荐卡片与用量字段。使用内存SQLite及显式test传输，实际云端调用0次。
- 现有42项AI专项可用ZHAO_EVIDENCE_DIR输出到项目外临时目录复测，不覆盖阶段五/六历史证据。
- 用户完成新密钥配置后，截图页面回答及F12 Network中本项目/api/ai/chat的200响应、模式llm、模型及用量。不要截密钥、.env或供应商认证头，也不要将test传输记成真实模型效果。
- 401/403相关提示应检查密钥类型、模型权限；429检查额度和频率；504先稍后重试。失败时只提供脱敏报错，不发送新密钥。

当前已经完成本机配置和一次真实模型补验，不代表密钥永久有效或完整生产安全；用户应尽快撤销聊天中暴露的密钥，只在本机.env更换后重启。此前仅契约验证的阶段五/六证据保持原状。
