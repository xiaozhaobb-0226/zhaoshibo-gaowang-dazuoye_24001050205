<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 同一Java接口设计索引

现行完整设计统一在根`24001050205-zhaoshibo-interface.md`，包含全部43路径/47 HTTP操作、请求字段、统一响应、JWT/Redis登录保持与401/403规则。本页保留旧引用入口，不维护第二套接口正文或样例开启操作。

- 唯一默认服务8081、同一MySQL账号体系，Swagger `/swagger-ui.html`、OpenAPI `/v3/api-docs`；不是旧Node3000/64位hex会话。
- 当前47操作清单与JSON来源：`docs/unification-evidence/step-06/zhao-interface-inventory.json`。历史样例行保留不导出；服务/后台可启用残留彻底清理留第7项，不虚称已清除。
- 注册/新增当前均HTTP200；错误真实HTTP状态和统一code，JSON未知字段400，普通管理403不注销、失效凭据401清理并安全回跳。
- 所有私有接口基于实际匹配路由先鉴权，再解析参数；JSON缺失/损坏不能改变匿名应有401。后台仍独立校验管理员，前端标记不赋权。
- 当前集合`docs/zhao-unified.postman_collection.json`无密码/JWT，默认禁写/禁止AI，缺省空请求体须手填；不是Postman实际执行证据。旧stage02集合仅历史。
- 本项81专项＋29单元实测，正式8081已按用户再次授权重启；隔离测试、真实服务复核、故障夹具界限见`docs/interface-unification.md`及step-06。
- 第7—10项、Postman实际截图、完整业务、真实AI及本人交付仍须据实验收，不将本项当全部完成。
