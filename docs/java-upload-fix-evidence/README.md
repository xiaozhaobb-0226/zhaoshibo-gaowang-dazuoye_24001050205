<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 上传异常状态码修复

## 缺陷与修复

`POST /api/admin/files`的两类错误请求曾进入全局500兜底。现由`zhaoErrors`分别处理：

| 请求 | 修复前 | 修复后统一响应 |
| --- | --- | --- |
| multipart未包含`zhaoFile` | HTTP500 | HTTP400，`{"code":400,"message":"请选择上传文件，并使用zhaoFile字段提交","data":null}` |
| 使用application/json提交 | HTTP500 | HTTP415，`{"code":415,"message":"请求内容类型不支持，请使用接口要求的Content-Type；图片上传须使用multipart/form-data","data":null}` |

新增处理仅针对`MissingServletRequestPartException`及`HttpMediaTypeNotSupportedException`，不把其他服务端异常一律降为400。未改动认证、文件大小限制、真实图片校验及保存方式。

## 实际验证

- 先补充HTTP回归，在修复前运行，实际复现“预期400、实际500”的失败；不是只修改测试预期掩盖问题。
- 增加两个单元测试，检查HTTP状态与统一响应；重建并重启本项目8081服务后，运行真实MySQL/Redis/HTTP集成测试，核对两个请求的状态、code、message、data。
- 最终16个单元测试及1个集成测试均通过；集成细分154项，包含原正常PNG上传、伪装图片拒绝、JWT、CRUD等回归。
- `zhao-junit-results.json`来自实际JUnit XML和OpenAPI核验，业务接口仍为42个操作；`zhao-api-results.json`记录154项细分检查、测试夹具清理及最终业务数量。
- 未生成正式用户、订单或评价；实际活动27、场馆25、轮播3、分类12保留。云端AI调用0次，旧阶段证据未覆盖。

复测：启动Java/MySQL/Redis，设置`ZHAO_JAVA_INTEGRATION=true`、`ZHAO_JAVA_ROOT`为项目绝对路径、`ZHAO_EVIDENCE_DIR`为新的证据目录，然后执行`mvn -f backend/java/pom.xml -B -ntp test`。
