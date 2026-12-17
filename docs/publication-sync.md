<!-- 姓名：赵士渤；学号：24001050205；时间：2026-12-17 -->
# 三处同步与部署记录

## 地址及职责

| 位置 | 地址 | 范围 |
| --- | --- | --- |
| Gitee | https://gitee.com/xiaozhaobb/zhaoshibo0205-gaowang.git | 当前统一项目源码与历史，main |
| GitHub | https://github.com/xiaozhaobb-0226/zhaoshibo-gaowang-dazuoye_24001050205 | 同一源码及合并后完整历史，main |
| Netlify | https://hilarious-tarsier-f9f4bd.netlify.app | 同一前端静态文件；Java/MySQL/Redis后端未上线 |

用户明确确认没有公网后端，允许先同步代码和前端，并显式标注后端未上线。Netlify页面显示黄色说明条；`/api/*`返回静态部署不可用说明，不接入旧Node或伪造成功数据。资料读取、登录注册、后台、预约、收藏和AI不能据此声称已公网可用。完整业务仍使用本机统一8081服务。图片、视频、样式与SVG均可从本地发布文件访问，资料来源和权利限制不变。

## 历史保留

Gitee原main为`bb81f3b`，本机后续自适应和交付提交尚未推送。GitHub原main为`808756e`，是另一套旧Node项目，19条提交，与当前项目没有共同祖先。

用户明确授权先归档再合并。已将GitHub旧main保留到`archive/pre-java-sync-20261217`；本机使用允许无共同祖先的`ours`合并创建`35d97d1`，两条历史都保留，但当前工作树沿用统一Java版本，不混入旧Node源码。不删除旧分支、不强制推送、不改写原提交。

## 发布方式及安全

- `origin`指向Gitee，`github`指向用户指定的GitHub仓库。后续对main使用普通快进推送；发生远端新增提交先拉取比对，不使用force。
- `netlify.toml`与`scripts/zhao-netlify-build.js`只发布13前台、6后台及css/js/assests，素材83份；发布目录为忽略的`backend/java/storage/netlify-public`。禁止把仓库根目录直接当发布目录，以免暴露SQL、日志或私有配置。
- `scripts/zhao-netlify-publish.js --publish-confirmed`读取本机已有Netlify授权，核验站点ID及域名后使用摘要文件部署。令牌不写源码、前端、日志、文档或Git；部署元数据只含公开站点/部署ID和源码版本。
- 此次不修改Netlify原有Git连接（原为netlify-git，不是指定GitHub仓库），因此这是显式生产部署，不声称已建立GitHub提交自动上线。以后更新前端须重新部署，或本人另行授权调整持续部署连接。
- 每次发布保留前一部署ID供回退核对；不替换MySQL、Redis、本机配置、账号与业务资料，不新增云端AI调用。
- 实测Netlify平台会在HTML额外注入托管说明注释和同源`/.netlify/scripts/hud`脚本；它们不在本项目源码中。HTML核对只排除这两种已识别的平台追加再比对，CSS/JS/83素材仍逐文件原字节SHA256核对，不谎称平台返回HTML原字节完全相同，也不修改用户账户全局设置来隐藏平台行为。本机课程运行没有这些注入。
- 原站点Pretty URLs会把`.html`链接改写为无扩展名路径，影响本项目按文件名识别导航；本次仅关闭该站点的Pretty URLs，并写入`netlify.toml`以便复现，不改变用户账户全局设置。

## 复现

```powershell
git push origin main
git push github main
node scripts/zhao-netlify-publish.js --publish-confirmed
```

实际远端读取、站点HTTP状态、资源哈希、浏览器和交付校验由本轮结果记录，不将执行命令本身当作成功证据。Netlify静态站点不等于完成Java后端部署。

2026-12-17实际核验：Gitee与GitHub的main均读取到`91a428a88c7bfb569bbae5832f8190b72db47f58`，GitHub归档分支仍指向原`808756e0dd3c210bc6d67d1777e0443a1180e502`。该同步快照已完成生产部署，后续发布说明/交付记录提交继续普通推送；最终最新提交以两个远端main及交付清单实际快照为准，不把本段SHA误称永远最新。

线上检查279项通过：124个前端资源、原83素材、503不可用API、敏感路径404及Chrome/Edge移动视口页面提示；本机191项前台回归通过，12表和83素材前后未改。JSON/图片等静态资源字节一致；HTML只排除上述Netlify平台注入后比较。没有进行公网真实登录/预约或模型调用，不能用这些检查声称后端部署成功。

## 本次交付目录

用户本次指定：`C:\Users\25013\Desktop\大麦网\高级网页设计\24001050205-赵士渤`。交付脚本现在仅允许这个路径及此前明确指定的桌面同名路径：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-deliver.ps1 -zhaoDestination 'C:\Users\25013\Desktop\大麦网\高级网页设计\24001050205-赵士渤'
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-verify-delivery.ps1 -zhaoDestination 'C:\Users\25013\Desktop\大麦网\高级网页设计\24001050205-赵士渤'
```

只替换变化的源码ZIP及配套文档，原报告/视频不覆盖、不从另一个目录搬入或回退；未变的SQL、数据库/接口文档、agents按哈希跳过，保留时间戳。清单按本次目录实际文件重新记录，不能套用其他目录报告哈希。旧文件只在忽略的storage中备份。本人报告若需写入新发布链接，应另经本人确认，不擅自改动刚规范的报告正文。
