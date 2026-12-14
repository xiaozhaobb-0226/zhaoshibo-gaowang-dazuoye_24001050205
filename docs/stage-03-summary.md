<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14 -->
# 阶段三：前台页面开发

## 1. 项目信息与完成边界

- 赵士渤 / 24001050205 / 高级网页设计I / 大麦网移动端。
- 在阶段一、二的同一项目上增量开发：保留既有首页、影院·场馆、现场、我的，补齐VIP及六个独立页面，共11个前台页面。后台不计入此数量。
- 使用HTML5、CSS3、原生JavaScript；页面数据从Node.js + SQLite接口读取。无前端框架、UI库、CDN或远程字体。
- 阶段三已接通登录/注册表单与阶段二认证接口，以验证前台闭环；阶段四仍需独立完成后台管理UI、角色路由等要求。没有真实售票、支付、会员开通或LLM调用。

## 2. 要求对照

| 指导书要求 | 实现与证据 |
| --- | --- |
| 目录英文命名、前后端分离 | 根目录HTML、css/、js/、assests/images/、assests/fonts/、backend/；保留既有assests拼写，不破坏素材路径 |
| 至少8个独立前台页 | 11个，见下表；列表、详情、登录、注册不是弹窗或空占位 |
| 页头/主体/页脚、viewport、共同外部CSS | 11页均具备，统一css/zhaoshibo.css；作者、学号、日期见文件头 |
| 页面相似度、参考稿 | 沿用用户五张原图；原图在docs/references，运行截图在stage-03-evidence，二者分开。详见视觉对照 |
| 列表Flex/Grid | 双列Grid、筛选Flex/Grid，320/390/500/1280宽度检查无横向溢出 |
| 详情URL传id、内容多于卡片 | detail.html?id=anpu，单条API加载标题/价格/日期/城市/场馆/完整介绍，追加观演须知、相关演出、收藏与选票说明 |
| 本地静态资源、至少3处自定义图标 | 分类导航10个及底栏5个本地iconfont SVG symbol；自绘VIP图标、本地海报；未修改第三方库 |
| 至少6个JS效果、至少3处动画 | 下方效果表记录用途、触发、关键代码、截图；过渡和关键帧两种技术，支持减少动态效果 |
| 运行截图 | docs/stage-03-evidence/index.html汇总11页与各交互/状态截图；zhao-results.json记录实际执行结果 |

## 3. 页面清单与浏览路线

| 文件 | 层级与功能 | 数据来源 | 运行截图 |
| --- | --- | --- | --- |
| index.html | 一级首页，分类导航、推荐海报、电影、底栏 | /api/home | zhao-page-index.png |
| venues.html | 一级影院·场馆，影院/场馆切换、搜索、地区/品牌/服务筛选、排序、加载更多 | /api/venues、options、单条接口 | zhao-page-venues.png |
| vip.html | 一级会员中心，原型会员卡、权益、轮播、积分商城、演示兑换 | /api/vip | zhao-page-vip.png |
| live.html | 一级现场，排行、活动、内容分类、双列图文、点赞关注 | /api/live | zhao-page-live.png |
| profile.html | 一级我的，游客原型与真实登录状态区分，账号收藏、票夹/服务示例 | /api/profile、/api/me、/api/me/favorites | zhao-page-profile.png |
| list.html | 二级列表，分类/城市/内容/排序、真实分页 | /api/categories、/api/home、/api/events/search | zhao-page-list.png |
| detail.html | 三级详情，按URL的id加载单条，更多介绍、须知、相关、想看 | /api/events/:id、/api/me/favorites | zhao-page-detail.png |
| login.html | 独立登录，输入验证、密码显示、记住登录、安全返回 | /api/auth/login、/api/me | zhao-page-login.png |
| register.html | 独立注册，邮箱/密码/确认/同意校验，成功转登录 | /api/auth/register | zhao-page-register.png |
| search.html | 独立搜索页，防抖、历史记录、筛选、分页、空状态 | /api/events/search | zhao-page-search.png |
| about.html | 独立关于/帮助，作者信息、指南折叠、完整页面地图 | 静态项目信息 | zhao-page-about.png |

建议演示：`index → 分类 → list → detail → 想看 → login → register → login → 原详情 → 想看 → profile查看/取消收藏 → 退出登录`。五个底栏入口互通，页脚进入关于页；旧首页?id=地址仍跳转独立详情，旧?tab=vip等仍兼容。

## 4. JavaScript效果记录

| 效果 | 用途与触发 | 关键代码 | 真实截图 |
| --- | --- | --- | --- |
| 轮播自动/手动、暂停 | VIP每6秒切换；点击圆点定位并暂停；悬停、聚焦、页面隐藏、减少动态时不自动切换 | js/zhao-vip.js：zhaoVipSlide、zhaoVipInit的setInterval | zhao-effect-carousel.png |
| Tab选项卡 | VIP积分商城/粉丝定制；点击及左右/Home/End键，aria-selected与tabIndex同步 | js/zhao-vip.js：zhaoVipRenderShop及键盘事件；现场/我的也有切换 | zhao-effect-tabs.png |
| 搜索防抖与筛选 | 输入后350ms触发，AbortController取消旧请求避免覆盖新结果，表单提交保存历史；筛选更新URL | js/zhao-catalog.js：zhaoCatalogLoad、zhaoCatalogParams、input事件 | zhao-effect-search.png |
| 真实分页 | 点击页码请求不同SQL分页，回到结果，刷新恢复URL条件 | js/zhao-catalog.js：zhaoCatalogLoad | zhao-effect-pagination.png |
| 滚动监听/返回顶部 | 首页滚动超过180px显示返回按钮，点击滚到顶部 | js/zhao-home.js：zhaoBindEvents中的scroll/click | zhao-effect-scroll.png |
| 本地存储 | 搜索历史最多8条去重/清空；VIP演示积分和兑换记录刷新保持，确认后可重置 | js/zhao-catalog.js：zhaoRenderHistory；js/zhao-vip.js：zhaoVipReadRecords、zhaoVipRedeem | zhao-effect-search.png、zhao-effect-vip-confirm.png |
| 表单验证与密码显示 | 注册用户名、邮箱、长度、字母数字密码、两次密码一致、勾选确认；服务端重复账号验证；点击显示/隐藏密码 | js/zhao-auth.js：submit、setCustomValidity、reportValidity、password-toggle | zhao-effect-validation.png |
| 真实登录与账号收藏 | 收藏未登录跳转登录并携带安全站内返回地址；登录由/api/me验证，想看写数据库，在我的页查询/取消 | js/zhao-common.js：zhaoRequest、zhaoSafeReturn；js/zhao-detail.js：zhaoDetailFavorite；js/zhao-profile.js：zhaoProfileAccountFavorites | zhao-effect-favorite.png、zhao-effect-account.png |
| 可访问模态对话框 | 选票说明、兑换二次确认，原生showModal，Esc/关闭按钮/遮罩关闭，恢复焦点 | js/zhao-common.js：zhaoDialog及DOMContentLoaded；js/zhao-detail.js、zhao-vip.js | zhao-effect-vip-confirm.png |
| 加载/空/失败/重试 | 搜索无结果、详情缺id/404、请求失败后重新加载，均有说明和继续操作 | zhaoUI.zhaoError、zhaoCatalogLoad、zhaoDetailLoad | zhao-state-empty.png、zhao-state-not-found.png、zhao-state-network-error.png |

## 5. 动画记录（至少三处、两种技术）

| 位置 | 技术与参数 | 触发/用途 | 关键代码与截图 |
| --- | --- | --- | --- |
| 列表卡片海报 | CSS transition：transform .3s ease，scale(1.025) | 鼠标悬停增强交互反馈；仅hover设备启用 | css/zhaoshibo.css：.zhao-catalog-card img及hover规则；zhao-animation-transition.png |
| 列表与首页卡片 | CSS @keyframes zhao-card-in，.35s ease both | API渲染后淡入/轻微上移，避免突兀 | css/zhaoshibo.css：.zhao-card、.zhao-catalog-card、zhao-card-in；列表运行截图 |
| VIP轮播指示点 | CSS @keyframes zhao-vip-pulse，1.8s ease-in-out infinite | 当前指示点明暗变化 | css/zhaoshibo.css：.zhao-vip-dot[aria-pressed=true]；zhao-animation-keyframes.png |
| 对话框/Toast | CSS @keyframes zhao-dialog-in / zhao-toast-in | 打开时位移和透明度过渡 | css/zhaoshibo.css对应关键帧；zhao-effect-vip-confirm.png |
| VIP成长条 | CSS transition：width .8s ease | API赋值后展示成长比例，role=progressbar同步数值 | js/zhao-vip.js：zhaoVipInit；css/zhaoshibo.css：.zhao-vip-progress > span |

`prefers-reduced-motion: reduce`下关闭CSS动画/过渡，VIP轮播停止自动切换；依然支持手动切换。浏览器脚本检查默认动画及减少动态后的计算样式，不用静态截图冒充动画播放视频。

## 6. 视觉对照与诚实说明

五张原图均来自用户，归档及哈希在docs/references/README.md。下列相似度是结构说明，未伪造百分比分数。

| 原图 | 当前运行截图 | 保留的视觉结构 | 素材差异 |
| --- | --- | --- | --- |
| zhao-reference-home.jpg | zhao-page-index.png | 搜索栏、两行五列分类、双促销、横向演出/电影、固定五底栏 | 使用本地iconfont对应符号，非官方同款彩色图标 |
| zhao-reference-venues.jpg | zhao-page-venues.png | 优惠/品牌双卡、影院场馆Tab、筛选条、影院白卡、距离价格标签 | 优惠吉祥物与品牌采用本地SVG绘制/文字，无原图截图铺底 |
| zhao-reference-vip.jpg | zhao-page-vip.png | 桃色会员卡、成长值/积分、五权益、双权益面板、紫色活动、商城Tab | 无原钻石皇冠/深海展海报素材，用原创SVG皇冠与已有舞剧海报；企鹅是自绘头像 |
| zhao-reference-live.jpg | zhao-page-live.png | 桃色顶部、热门排行/福利卡、Tab分类、双列内容流 | 现有资料是海报，诚实展示图文而非冒充可播放视频；无参考图中的歌手近照素材 |
| zhao-reference-profile.jpg | zhao-page-profile.png | 头像昵称、观演足迹、VIP条、订单/服务、票夹、创作横幅、双列推荐 | 演示资料与真实登录明确分区；创作横幅用HTML/CSS；数量跟真实收藏变化 |

全页文字、标题、按钮均为HTML/DOM或自绘SVG图标。现有演出海报可含原海报文字，但没有把参考页面整图当成运行背景或大图。

## 7. 数据和安全边界

- 目录数据由接口提供，JS仅处理展示、交互和教学通用说明。API/SQL契约沿用阶段二，不新增未经鉴权的写接口。
- 登录默认令牌保存在sessionStorage；可选“记住登录”保存在localStorage，服务端到期最多8小时。不保存明文密码，不把本地标记当认证。
- 不可信返回地址限制为同源、白名单HTML，防止开放重定向。请求错误显示文本，动态内容使用textContent与DOM创建，不拼接不可信HTML。
- 原型资料/api/profile、/api/vip公开可读，不代表当前账号。真实收藏从/api/me/favorites读取；游客不得把原型当登录；退出登录会撤销服务端会话。
- VIP兑换只保存本机演示记录，检查积分和限次，有二次确认和重置。不会发真实券码、门票、订单或扣款。
- 本地存储中不得放入真实身份证、银行卡、生产密钥等敏感资料。阶段三验证使用内存SQLite、随机测试账号，运行库和有效令牌均不提交。

## 8. 复测与证据

启动：`node backend/zhao-server.js`，访问`http://127.0.0.1:3000`，不要直接打开前台HTML或使用不带API的Live Server。修改服务端静态白名单后需要重启旧服务。

验证脚本：`node scripts/zhao-stage03-check.js`。仅测试工具需要本机安装Playwright与Edge，不是项目运行依赖，不走CDN。通过`ZHAO_PLAYWRIGHT_MODULE`指定Playwright模块路径，`ZHAO_BROWSER_PATH`可指定本机Edge。脚本创建隔离内存数据库并关闭，不接触个人运行库。

执行结果及截图由脚本真实生成：
- `stage-03-evidence/zhao-results.json`：检查项目、执行时间、无异常记录、截图文件名，不含密码/token。
- `stage-03-evidence/index.html`：可在文件管理器双击查看的证据汇总页，不是前台页面数量的一部分。
- `stage-03-evidence/zhao-page-*.png`：11页运行截图。
- `stage-03-evidence/zhao-effect-*.png`、`zhao-state-*.png`、`zhao-animation-*.png`：交互、异常状态和动画触发截图。

本次76项检查通过，生成25张真实浏览器截图。覆盖11页×4种宽度、真实注册登录/失败/退出、服务端收藏增删、分页/搜索/历史、缺失详情、网络失败重试、VIP兑换/限次/重置/轮播、键盘和减少动态效果。逐项结果见zhao-results.json，未执行项不算通过。

## 9. 阶段四仍需完成

独立后台仪表盘和四实体管理UI、受保护管理路由、后续阶段新增测试/报告；不提前宣称七阶段全部完成。后续继续同仓库增量提交，保留已有文件和素材。

## 10. 实际Git记录

- `530a085`：补齐11页、真实API搜索/登录/收藏、VIP原型交互和新增页面布局规划，已单独推送。
- `af19a22`：76项浏览器检查脚本与25张真实截图，已单独推送。
- 阶段总结、README进度和第11条提示词记录另作docs提交。均为2026-12-14实际增量记录，未回填或修改历史日期；以仓库git log为准。
