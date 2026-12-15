// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
zhaoPlatformReady.then((zhaoJava) => {
  if (!zhaoJava) return;
  const { zhaoMain } = zhaoPlatformPanel('关于与观演指南', '以热爱为名，奔赴每一个现场。');
  for (const [zhaoTitle, zhaoText] of [
    ['技术架构', '保留原生HTML、CSS、JavaScript前台；Java 17 / Spring Boot / MyBatis-Plus / MySQL / Redis提供真实数据库接口。Swagger在 /swagger-ui.html。'],
    ['实际业务范围', '管理员录入可核验来源的内容、场馆和轮播图。普通用户注册、登录、收藏；内容开放本系统预约后可创建订单、取消预约。管理员确认并实际完成预约后，用户方可提交一次评价。'],
    ['资料与服务边界', '演出和场馆为注明来源的公开资料快照，档期、票价与地址以官方实时说明为准。没有销售授权的活动仅供浏览，默认名额0、预约关闭。订单和评价来自实际预约；另设的课程样例单独标识，不代表真实交易或口碑。本系统不提供官方支付、选座、出票或会员充值。'],
    ['账号与联系邮箱', '普通用户通过注册创建独立账号，在详情页点击“想看”保存收藏。个人中心可修改昵称、联系邮箱和密码；保存资料需验证当前密码，改密后所有原登录凭据失效。邮箱尚未验证，不作为密码找回凭据，不要复用其他平台密码。'],
    ['观演前的核对清单', '请在官方渠道核对演出时间、城市、场馆入口、实名要求和退改规则。场馆页可以按城市或类型筛选，并进入该场馆关联演出的列表；地址未核实的场馆不会编造位置或导航距离。'],
    ['数据安全', '密码只存BCrypt哈希。JWT和Redis会话共同鉴权。密钥仅在本机私有配置，前端无法读取。请勿提交身份证、银行卡或模型密钥。'],
    ['启动方式', '在项目根目录运行 powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1，再访问 http://127.0.0.1:8081。旧Node版仍单独保留，不与Java数据混用。']
  ]) { const zhaoSection = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoSection.append(zhaoUI.zhaoNode('h2', '', zhaoTitle), zhaoUI.zhaoNode('p', 'zhao-muted', zhaoText)); zhaoMain.append(zhaoSection); }
  const zhaoMap = zhaoUI.zhaoNode('section', 'zhao-surface'); zhaoMap.append(zhaoPlatformHeading('探索大麦'));
  const zhaoLinks = zhaoUI.zhaoNode('nav', 'zhao-page-map'); zhaoLinks.setAttribute('aria-label', '前台页面地图');
  for (const [zhaoName, zhaoFile] of [['首页', 'index.html'], ['演出列表', 'list.html'], ['搜索', 'search.html'], ['影院·场馆', 'venues.html'], ['大麦VIP', 'vip.html'], ['现场', 'live.html'], ['我的', 'profile.html'], ['登录', 'login.html'], ['注册', 'register.html'], ['我的预约', 'orders.html'], ['AI观演助手', 'assistant.html']]) zhaoLinks.append(zhaoPlatformLink(zhaoName, zhaoFile));
  zhaoMap.append(zhaoLinks, zhaoUI.zhaoNode('p', 'zhao-muted', '作者：赵士渤 · 学号：24001050205 · 高级网页设计I / Web架构技术')); zhaoMain.append(zhaoMap);
});
