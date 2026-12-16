<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-16 -->
# 第9项：交互、动效与真实AI验收

仍是同一13前台/6后台、8081 Spring Boot/MySQL/Redis项目，不新增业务版本。2026年12月16日先告知真实问答可能消耗额度；后端修复经隔离验证，用户另行允许仅重启8081。未更换或公开密钥。

## 六种JavaScript效果

| 效果 | 用途与触发 | 当前实现与参数 | 本项实测 |
| --- | --- | --- | --- |
| 轮播 | 首页精选资料自动/手动切换 | `js/zhao-commerce.js`与`js/zhao-common.js`；6000ms，圆点/方向键/播放/暂停，后台标签暂停推进，减少动态默认暂停 | 双浏览器圆点切换；另30项轮播含28虚拟时钟及Chrome/Edge各1项真实墙钟播放/暂停 |
| Tab | 现场影像与观演评价切换 | `js/zhao-platform.js`；click、左右/Home/End，ARIA选中/焦点/面板关联；离开面板暂停视频 | Chrome/Edge播放本地真实视频后切换，视频实际暂停；四键及选中态正确 |
| 搜索过滤 | 找演出、分类/城市/价格排序与分页 | `js/zhao-catalog.js`；input后350ms防抖，submit/select change重置页码，AbortController取消旧请求，URL与真实API参数同步 | 连续三次输入仅发1次搜索，URL关键词和结果一致；既有前台专项补充分页/空态/重试 |
| 表单校验 | 注册/登录防止无效提交 | `js/zhao-auth.js`；submit正则、HTML约束、reportValidity；服务端仍独立校验 | 双浏览器非法用户名/密码阻断且无注册请求，不写入测试账号；密码显隐状态正确 |
| 本地存储 | 搜索历史与登录保持 | `js/zhao-catalog.js`提交去重最多8条/刷新/清除；`js/zhao-common.js`登录JWT/到期校验，权限仍由服务端判断 | 搜索历史跨刷新保持，清除后存储与界面同步；登录/注销等沿用第6/8项真实验证，本轮不重复宣称新增 |
| 滚动监听 | 长首页返回顶部 | `js/zhao-home.js`；被动scroll监听，scrollY≥180显示按钮，点击返回 | 双浏览器真实滚动/显隐/返回0；系统减少动态时改用instant |

原分类导航和个人服务仍各只有一页，未添加用户不需要的分页内容。

## 三处实际生效的动效

| 位置与类型 | 参数、缓动、触发 | 验证与减少动态处理 |
| --- | --- | --- |
| 首页轮播Canvas装饰 | `js/zhao-motion.js`；14粒子，半径1/2/3px；requestAnimationFrame按时间位置绘制，纵向60000ms一轮，非CSS easing；像素比例最多2 | 真实浏览器观察arc连续帧；离屏停绘，减少动态停帧，偏好恢复后继续；原实现还响应页面隐藏与离开清理 |
| 首页内容卡片animation | `css/zhaoshibo.css`；`zhao-card-in`，0.35s ease both；DOM渲染触发，从opacity .3/translateY(5px)至1/0 | 读取实际卡片计算样式确认名称/时长/缓动；减少动态关闭 |
| 首页灵感卡片transition | 同CSS；transform/box-shadow，0.2s ease；hover上移2px并增加阴影 | 双浏览器真实hover读取矩阵及计算样式；减少动态duration为0 |

覆盖Canvas、animation、transition三种，而非拿未使用的旧VIP样式充数。截图只能展示某一帧，连续动效由运行断言核验，不冒称静态图是动画录像。

## 本项修复

1. 公共fetch读取JSON期间发生AbortError原来被catch吞掉，导致停止等待误报接口异常，也可能让过期搜索覆盖新状态；改为保留取消异常。`zhao-before.json`为修复前隔离浏览器夹具，不是真实上游证据。
2. AI状态检查旧请求失败可覆盖新请求结果；成功、失败与finally均核对版本号。
3. 返回顶部、横向键盘滚动及分页滚动尊重减少动态偏好；修正助手noscript仍指向Node旧服务。
4. 原8081真实问答返回502，实际失败保存在`zhao-ai-live-before.json`，未伪装成功。独立Java HTTPS诊断真实200，模型使用`answer`别名；原应用失败原文未保存，不能断言它恰好是该别名导致。新代理兼容标准JSON/别名/围栏JSON及模型纯文本；纯文本原样以textContent展示、**不推测推荐卡片**。损坏JSON、缺字段、非法推荐、截断、空答案仍明确失败；不是本地拼出的伪AI回复。
5. 原InputStream方式对读完整响应没有独立总时限；改异步有界BodySubscriber，128KiB即取消，完整响应最多30秒，HTTP超时/中断分别504/503。
6. 公开上下文使用白名单：最新最多80条，当前43条均可覆盖、同时间按ID稳定排序；不上传账号/订单/评价/库存，描述最多320字，未知价格发送null，提供上海当天日期与资料快照边界。输入及历史均拦疑似密钥，合计≤9000字符；null历史消息在DTO即400而非运行时500。
7. 缺少模型Token用量时返回null并显示“未提供”，不补成0。配置模型名不等于已独立核实底层部署版本。

## 当前真实模型结果

修复后Chrome页面实际经过 **浏览器→同一8081→服务端HTTPS模型** 完成两轮200，不拦截响应、不由浏览器直连供应商。模型配置标识`glm-4-flash-250414`；两次约3.2秒，输入/输出Token分别12723/36、12803/49，供应商返回计数不代表费用已核算。第二次请求带第一轮上下文。

- 第一问：是否提供官方出票/支付、怎样确认票价；模型说明不提供官方出票/支付，需官方渠道确认。回答不是系统功能的穷尽说明，AI仍可能漏述预约等功能。
- 第二问：海报档案未知票价的占位0能否当免费；模型明确尚未核实、不代表免费、不应提交订单。
- 两次实际均为纯文本，推荐数组为空。推荐卡片JSON/筛选逻辑有测试覆盖，**本轮没有证明真实模型返回推荐卡片**，也不保证回答永远正确或模型永久免费/可用。
- 本轮问答共4次尝试：原8081失败1次、独立Java诊断200一次、修复后8081成功2次；不能写成4次应用成功。另有无密钥HTTPS连通性GET，不是模型问答。停止等待不保证供应商不计费。

脱敏请求体、真实状态、回答、请求编号与用量见`docs/unification-evidence/step-09/zhao-ai-live.json`；两张真实页面截图`zhao-ai-live-1.jpg`、`zhao-ai-live-2.jpg`，已查看文字/调用说明/输入区/底栏无遮挡。错误/停止/状态竞争通过隔离浏览器夹具验证，不冒充云端失败注入。

## 验证与复测

- `scripts/zhao-interaction-check.js --live-ai`：46项，Chrome/Edge交互/动效/故障状态，含上述2次真实调用；默认不带参数只跑43项且不消耗云端额度。重复真实调用须再次知悉额度影响；用新输出目录保留历史。
- `scripts/zhao-ai-check.js`：独立临时JAR/MySQL/Redis，无模型密钥；49单元通过（原37＋AI协议12），大型集成1条跳过，不冒称已跑；实际未配置接口503。原8081与正式数据库不受隔离故障影响。
- 重启前与重启后各191前台/30轮播通过；全量前台本轮关闭重复截图以控制源码包体积，非跳过浏览器/视口/断言。四张新交互JPEG与两张真实AI JPEG保存在本项目录。
- 按本轮明确授权，只停止原8081 PID21632，同一启动脚本clean package后恢复PID39360；MySQL8992、Redis26316未重启。无新增API路径/数据库迁移。
- 最终边界核对补充null历史400后，再在本轮授权范围内验证并用同一脚本更新8081为PID42560，不追加模型调用；13项实际当前服务复核通过，包含7类非法AI请求统一400、43路径47操作、原服务/数据/素材/配置与精确秘密值扫描。证据`zhao-live-service-results.json`，最终49单元见`java-final/`；最终服务再次通过191前台/30轮播，见`frontend-final/`、`carousel-final/`。
- 正式12表CHECKSUM、全部71素材与两份私有配置前后相同；不新增账号、订单或评价。当前49单元/46交互、191前台、30轮播是不同类型检查，不合并称“316个单元测试”。

复测（需先启动同一8081，Playwright位于本机临时工具目录）：

```powershell
$env:ZHAO_EVIDENCE_DIR = 'docs/unification-evidence/step-09-rerun'
node scripts/zhao-ai-check.js
node scripts/zhao-interaction-check.js
$env:ZHAO_SKIP_SCREENSHOTS = 'true'
node scripts/zhao-frontend-check.js
$env:ZHAO_PLAYWRIGHT_MODULE = Join-Path $env:TEMP 'zhao-damai-browser-check/node_modules/playwright'
node scripts/zhao-carousel-check.js
```

私有配置/日志/Surefire完整XML不随证据提交。第10项才做最终全量回归、报告全篇/导出、发布及本人材料清单；本项不代表教师已验收两课程或本人MP4已完成。

维护核验时还发现旧要求检查工具`--verify`仍保存默认第2项清单；已恢复原Git内容并验证一致，改成默认只校验、保存须显式新目录，新增输出使用当前上海日期。本轮清单另存`requirements/`，不把它写回旧阶段证据。

12项实际源码包检查通过，保留71素材、当前接口集合与公开SQL，逐条目哈希一致，无私有配置/运行数据；精确大小及SHA256见`package/zhao-package-results.json`（约48.8MiB，须继续守住50MiB）。是本次增量快照，不是第10项最终交付，也不声称包含事后生成的自身校验JSON。
