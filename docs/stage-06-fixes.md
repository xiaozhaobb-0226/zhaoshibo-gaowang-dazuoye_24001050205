<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 阶段六问题与修复记录

仅记录本阶段真实复现并修改的问题，不补造历史缺陷。复现环境：已安装Google Chrome 153.0.8010.37，隔离SQLite，2026-12-15；修复后同时在Chrome与Edge重新验证。

## S6-01：分享URL含小数页码导致搜索页不可用

- 复现：访问`/search.html?page=1.5`。
- 修复前：页码直接通过Number与Math.min/max转换，仍为1.5；请求`/api/events/search?kind=all&sort=recommended&page=1.5&size=6`，服务端正确返回400；界面为错误提示、卡片0条。
- 根因：前端URL参数归一化没有检查整数/安全范围，而后端契约明确要求整数。不是后端错误，不应放松SQL分页校验。
- 修改：`js/zhao-catalog.js`仅接受1–1000000的安全整数；缺失/小数/非数值/负数/超范围返回1，更新规范URL后再请求。
- 证据：`stage-06-evidence/zhao-before-fixes.json`、`zhao-before-pagination.png`为实际修复前状态。
- 验收：Chrome与Edge访问同一小数URL后回到第1页、卡片6条，不再产生400；`chrome-after-pagination.png`、`edge-after-pagination.png`与zhao-compatibility.json记录通过。

## S6-02：损坏的标签页会话遮蔽有效记住登录会话

- 复现：先通过真实登录API取得有效token放localStorage；sessionStorage放一个损坏对象`{zhaoToken:17}`；调用通用zhaoSession。
- 修复前：先对两个存储对象做逻辑或，损坏对象为真值，后续格式检查返回null，未检查仍有效的localStorage会话。没有越权，但造成“记住登录失效”的用户体验问题。
- 根因：把“存储中有对象”和“对象包含可用token”混为一谈；另外浏览器存储属性抛异常时原读取顺序也无法独立降级。
- 修改：`js/zhao-common.js`逐一安全读取sessionStorage/localStorage，只接受服务端64位hex令牌格式，不合法则继续下一个；清理两种存储也分别捕获访问异常。
- 安全边界：格式正确不等于已登录，最终身份和角色仍由/api/me及管理API校验；本阶段验证伪造64位hex令牌仍被服务器401拒绝。
- 证据：zhao-before-fixes.json只记录布尔复现结果，不包含有效token；修复后两个浏览器验证有效会话回退和伪造token拦截。

## 非代码问题 / 已明确的限制

- 新证据索引首轮本地检查发现320px下仓库长地址/提交哈希撑至405px；只对证据页加overflow-wrap:anywhere，未改运行页布局。复测320/390/1280px均无整页横向溢出，19张图片全部可解码；这是本阶段新文档的展示修整，不混作原站点第三个业务缺陷。
- Chrome原不在Program Files；从当前用户注册表位置定位真实Chrome，没有下载浏览器或把Edge改名冒充Chrome。
- 指导书DOCX正由用户程序占用，以共享只读方式读取第八章，没有关闭或改写用户文档。
- Gitee采用公开Git发布方案，真实禁用凭据助手后匿名完整clone成功；不是公网运行网站，不能把localhost写成公网访问地址。
- AI仍按用户阶段五选择暂不配置密钥，未配置503与test传输如实记录，真实LLM0次；这是评分项14的已知未验证部分，不伪造通过。
- 报告/本人讲解MP4/答辩属于阶段七或现场过程，阶段六不能替用户伪造本人视频和答辩。
