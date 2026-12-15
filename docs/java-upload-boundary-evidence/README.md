<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 上传异常边界补强

本次在原400/415修复基础上继续检查上传边界。先补充真实HTTP回归，发现没有boundary的multipart请求仍返回500，复现失败后才修改处理器；旧证据`../java-upload-fix-evidence/`未覆盖。

## 处理范围

| 请求情况 | 验证状态 |
| --- | --- |
| 缺少`zhaoFile` | 400，原统一提示保持 |
| JSON而非multipart | 415，原统一提示保持 |
| 缺少boundary、multipart内容截断 | 400，提示完整请求格式 |
| 空文件、内容伪装、损坏PNG、非PNG/JPEG | 400，不保存无效文件 |
| 文件超过5MB | 413，保留具体超限处理优先级 |
| 有效multipart未登录、普通用户 | 分别401、403 |
| 合法PNG | 实际HTTP上传、重编码保存及读取成功 |
| 合法PNG/JPEG解码 | 单元测试验证成功 |

新增边界HTTP请求均验证实际状态、统一code、非空message及data=null。错误请求后比较上传目录文件集合和`zhao_files`行数，确认没有新增残留。原先两项修复、正常上传、内容校验及业务集成流程也再次通过。

## 实现边界

- `zhaoErrors`增加multipart解析异常处理，不将普通IOException或其他全部异常一律变成400。
- `zhaoFiles.zhaoDecodeImage`使用内存图片流，仅在图片解码范围内将输入损坏的IOException转为400；写盘和数据库失败仍走服务器错误，内部详情不回传。
- 文件大小检查与容器一致返回413。事务增加IOException回滚，写盘前登记失败清理回调，检查PNG编码结果，避免写盘中途异常留下部分文件。磁盘故障注入本轮未实际执行，不冒称已经覆盖所有操作系统故障。
- 未扩大上传格式，不接受SVG/可执行文件上传；不修改JWT、账号、来源资料或正式库存。

## 实际结果与复测

`zhao-junit-results.json`：21个单元测试及1个真实集成测试，失败/错误/跳过均0；OpenAPI仍为42个业务HTTP操作。

`zhao-api-results.json`：188项真实MySQL/Redis/HTTP细分断言，测试夹具清理完成，保留27活动、25场馆、3轮播、12分类和原管理员，订单/评价/收藏/上传元数据均0。没有调用真实云端AI。

复测时先运行`scripts/zhao-start-java.ps1`，然后设置`ZHAO_JAVA_INTEGRATION=true`、`ZHAO_JAVA_ROOT`为项目绝对路径、`ZHAO_EVIDENCE_DIR`为新的证据目录，再执行`mvn -f backend/java/pom.xml -B -ntp test`。默认不启用集成测试时只执行单元测试。正常服务器IOException的单元测试会打印一条预期ERROR日志，不表示测试失败。

这些结果覆盖本次列出的已知上传缺陷，不能理解为对未知异常、生产存储故障或整个项目作绝对无缺陷保证。服务未启动属于运行状态，不通过添加开机自启或更改系统服务掩盖。
