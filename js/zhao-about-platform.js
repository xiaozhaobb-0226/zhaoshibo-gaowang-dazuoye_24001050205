// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';
zhaoPlatformReady.then((zhaoJava) => {
  if (!zhaoJava) return;
  const { zhaoSection } = zhaoPlatformPanel('大麦Web系统 · 使用说明');
  for (const [zhaoTitle, zhaoText] of [
    ['技术架构', '保留原生HTML、CSS、JavaScript前台；Java 17 / Spring Boot / MyBatis-Plus / MySQL / Redis提供真实数据库接口。Swagger在 /swagger-ui.html。'],
    ['实际业务范围', '管理员录入可核验来源的内容、场馆和轮播图。普通用户注册、登录、收藏；内容开放本系统预约后可创建订单、取消预约。管理员确认并实际完成预约后，用户方可提交一次评价。'],
    ['真实性边界', '不导入原教学虚构演出、用户、点赞和积分。初始业务表没有活动及订单记录；请用后台录入实际资料。管理员需有权安排活动才可开放预约，默认名额0、预约关闭。本系统不提供官方票务授权、支付、选座、出票、会员充值或虚构卡券。'],
    ['数据安全', '密码只存BCrypt哈希。JWT和Redis会话共同鉴权。密钥仅在本机私有配置，前端无法读取。请勿提交身份证、银行卡或模型密钥。'],
    ['启动方式', '在项目根目录运行 powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/zhao-start-java.ps1，再访问 http://127.0.0.1:8081。旧Node版仍单独保留，不与Java数据混用。']
  ]) zhaoSection.append(zhaoUI.zhaoNode('h2', '', zhaoTitle), zhaoUI.zhaoNode('p', '', zhaoText));
  zhaoSection.append(zhaoPlatformLink('我的订单', 'orders.html'), zhaoPlatformLink('管理工作台', 'admin/index.html'), zhaoPlatformLink('AI助手', 'assistant.html'));
});
