<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15 -->
# 原海报恢复与视频资料扩充

2026-12-16追加：下方43项/25场馆是本文件初次恢复时的历史数量。现有59条内容/39场馆，原71份素材不变，新增12份真实配图；新增资料的插画替换与来源核对见`real-covers.md`，不要恢复为通用插画。

## 保留与恢复

核对后原16张`zhao-poster-*.jpg`均仍在`assests/images/`，没有被删除，只是之前Java正式版只读取27条公开目录，未引用这些旧海报。现按用户要求将16项作为本地海报档案显式入库，12项演出、4项电影；首页海报、电影资料区、分类/搜索列表、独立详情、账号收藏和后台管理均可访问。没有复制旧教学库的虚构票价、库存、档期、订单或评价。

来源如实登记为本人提供的本地图片及仓库资源索引，不冒称重新核验过的官方售票页。原索引文件和图片内容均未改动，SHA256在`backend/java/data/zhao-media-library.json`保存。第三方海报仅用于非商业课程素材展示，不表示获得商业推广授权。

当前43条内容＝27条原公开目录＋16项海报档案；25场馆、3轮播保持原记录不变。档案仍可正常搜索和查看，不因来源未核实而从界面清除。

## 未知票价

新增V4增量迁移，仅在`zhao_events`增加`zhao_price_known`，原记录默认已知，保持原价格/其他字段。海报档案设为false、金额0、档期未核实、名额0、预约关闭；0仅数据库数值占位，不代表免费。

- 首页、列表、详情、推荐和后台显示“票价待核实”，电影按钮为“查看资料”而非虚构预售/购票。
- 后端价格排序/区间筛选排除未知票价，首页预算推荐也不纳入它们。
- 后台增加“票价已经核实”复选框；未知价格不能开放预约，订单服务另作防御校验。
- AI上下文明确禁止将未知价格0解释为免费，档案不得推断为在售活动。本轮未向云端发送问答，不把提示词更改说成实测模型效果。
- 本地来源链接较长，已修复详情须知区320px下长URL换行溢出。

## 新增真实视频

保留原`zhao-dvids-668714.mp4`，新增3段完整原声片段，移动端H.264/AAC压缩、最长边480px，共约2.68MiB，不拼接、更换音画或冒充大麦活动现场：

| 来源ID | 原作 | 作者 | 新文件 |
| --- | --- | --- | --- |
| 703607 | USAF Concert Band and Singing Sergeants B-roll | Senior Master Sgt. Dennis Hoffmann | `zhao-dvids-703607-mobile.mp4` |
| 826286 | Navy Band Northwest's Christmas Concert at Naval Base Kitsap-Bangor Theater | Petty Officer 2nd Class Emilia Hilliard | `zhao-dvids-826286-mobile.mp4` |
| 991108 | USAREUR-AF Band & Chorus Social Media Reel | Airman 1st Class Olivia Marino | `zhao-dvids-991108-mobile.mp4` |

来源页面：

```text
https://www.dvidshub.net/video/703607/usaf-concert-band-and-singing-sergeants-b-roll
https://www.dvidshub.net/video/826286/navy-band-northwests-christmas-concert-naval-base-kitsap-bangor-theater
https://www.dvidshub.net/video/991108/usareur-af-band-chorus-social-media-reel
https://www.dvidshub.net/about/copyright
```

逐页检查公开播放器、作者、Public Domain标签、非商业使用说明及robots；未访问禁爬search/download路径、未登录、未绕过访问限制。只从原页公开播放器取文件并本地保存。来源标签不排除第三方音乐、肖像等权利，页面保留作者、许可链接及非背书说明；仅作非商业课程欣赏，商用须另核权利。不把海外影像关联成国内在售活动现场。

每条视频记录与播放器均显示原始来源/授权说明；播放新视频时暂停其他视频，离开影像标签页全部暂停。保持`preload=none`，不自动整段下载，资源支持206范围请求。原始文件与转码中间产物只留本机被忽略storage；新发布文件、封面、原文件地址/哈希、处理说明留在资料清单，不提交工具依赖。

## 导入与本地运行

先更新并启动Java服务，使Flyway自动执行V4；不要在已有库导入建表SQL。运行：

```powershell
node scripts/zhao-import-media-library.js
node scripts/zhao-import-media-library.js --apply
```

第一条只校验16张原图和新视频/封面哈希。第二条只允许本机独立项目库，先私有备份，再经管理员接口增量新增，已有稳定ID或相同图片/视频文件跳过，不覆盖后台修改。重复执行本轮新增0，原记录逐项保持不变。导入并非跨请求事务，中途失败可核对本机备份后重试，不能宣称全批次原子提交。

本次迁移前、导入前均有被Git忽略的本机MySQL备份。不修改真实账号口令、私有配置或原SQLite库，不生成订单、评价或虚假热度；真实订单与评价仍为0。

如需重新联网准备资源，设置本机`ZHAO_FFMPEG`为FFmpeg可执行文件后运行`scripts/zhao-prepare-media-library.js`。它校验来源和许可，原素材同名不同内容则停止，不覆盖；普通使用不需要FFmpeg或联网下载。准备脚本不写数据库。

## 检查证据

本轮证据保存在`docs/media-library-evidence/`，不覆盖历史阶段。新增专项包括16海报API详情/搜索、本地资源哈希、未知价格排序排除、4段视频Range读取及Chrome/Edge实际解码播放/互斥暂停/标签切换、4宽度无横向溢出。源图与原视频均保留。

本次通过：43项素材/影像专项、30项视觉正式模式回归、158项Java前后台回归、76项原Node隔离回归；27个JUnit单元测试及1个真实MySQL/Redis/HTTP集成测试，集成含270项细分断言。两次导入第二次新增0，原记录逐项一致；只读SQL确认12张业务表、43内容/4视频/25场馆，真实订单/评价均0。视频实际解码尺寸和时长记在专项JSON中，不用来源文字冒充播放成功。

测试命令：

```powershell
node scripts/zhao-media-library-check.js
```

需先启动Java8081，设置本机测试工具`ZHAO_PLAYWRIGHT_MODULE`，依赖不进入源码。数据库查看步骤另见`docs/workbench-guide.md`；公开SQL重新导出仍排除账号、订单/评价及样例行，包含新价格状态字段和资料清单，不替代私有运行库备份。

## 2026-12-16统一数据口径

第5项保留上述历史证据、不把旧Node回归当现行运行步骤；当前只有同一Java服务。4段既有真实影像集中于`backend/java/data/zhao-video-library.json`，逐项对照入库字段和8个资源哈希，不包含旧生成订单/评价，本次未新增/重新下载视频。27快照和16海报的来源/价格/档期规则见根`24001050205-zhaoshibo-database.md`及`docs/data-unification.md`；本次31项数据/隔离MySQL检查、71资源未改证据另存step-05，不覆盖此前播放截图或冒称重新验证授权。
