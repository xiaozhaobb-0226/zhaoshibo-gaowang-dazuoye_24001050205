// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

function zhaoAdminField(zhaoName, zhaoLabel, zhaoType = 'text', zhaoOptions = {}) {
  return { zhaoName, zhaoLabel, zhaoType, zhaoRequired: true, ...zhaoOptions };
}

const zhaoAdminIdField = zhaoAdminField('zhaoId', '记录ID', 'text', { zhaoRequired: false, zhaoMax: 64, zhaoPattern: '[a-z0-9][a-z0-9_-]*', zhaoHint: '新增时可留空自动生成；自定义ID仅支持小写字母、数字、下划线、连字符，创建后不可更改。' });
const zhaoAdminDefinitions = {
  events: {
    zhaoTitle: '演出', zhaoColumns: ['演出 / 电影', '分类 / 类型', '价格 / 城市', '场馆 / 日期', '操作'],
    zhaoFields: [
      zhaoAdminIdField,
      zhaoAdminField('zhaoTitle', '内容标题', 'text', { zhaoMin: 2, zhaoMax: 200 }),
      zhaoAdminField('zhaoKind', '内容类型', 'select', { zhaoOptions: [['event', '演出'], ['movie', '电影']], zhaoDefault: 'event' }),
      zhaoAdminField('zhaoCategory', '分类', 'select', { zhaoSource: 'zhaoCategories' }),
      zhaoAdminField('zhaoTag', '分类标签', 'text', { zhaoMax: 30, zhaoHint: '前台海报角标，如演唱会、音乐会、电影。' }),
      zhaoAdminField('zhaoImage', '本地海报', 'select', { zhaoSource: 'zhaoImages', zhaoHint: '读取assests/images下的本地zhao-poster图片；不使用外链或整页截图。' }),
      zhaoAdminField('zhaoPrice', '起售价格（元）', 'number', { zhaoMin: 0, zhaoMax: 1000000, zhaoStep: '0.01', zhaoDefault: 0 }),
      zhaoAdminField('zhaoCity', '城市', 'text', { zhaoRequired: false, zhaoMax: 40 }),
      zhaoAdminField('zhaoVenueId', '关联影院 / 场馆', 'select', { zhaoRequired: false, zhaoSource: 'zhaoVenues', zhaoHint: '可不关联。选择后填入城市和展示场馆名，仍可手动调整展示文字。' }),
      zhaoAdminField('zhaoVenue', '展示场馆名', 'text', { zhaoRequired: false, zhaoMax: 100 }),
      zhaoAdminField('zhaoDate', '演出 / 上映日期', 'date', { zhaoRequired: false }),
      zhaoAdminField('zhaoBadge', '优惠角标', 'text', { zhaoRequired: false, zhaoMax: 30 }),
      zhaoAdminField('zhaoAction', '按钮文案', 'text', { zhaoRequired: false, zhaoMax: 10 }),
      zhaoAdminField('zhaoWant', '演示想看文案', 'text', { zhaoRequired: false, zhaoMax: 30 }),
      zhaoAdminField('zhaoPresale', '预售展示（非真实库存）', 'checkbox', { zhaoRequired: false, zhaoDefault: false }),
      zhaoAdminField('zhaoDescription', '完整详情介绍', 'textarea', { zhaoMax: 8000, zhaoHint: '展示于独立详情页，支持纯文本换行，不解析HTML。' })
    ]
  },
  categories: {
    zhaoTitle: '分类', zhaoColumns: ['分类名称', 'ID', '排序', '操作'],
    zhaoFields: [zhaoAdminIdField, zhaoAdminField('zhaoName', '分类名称', 'text', { zhaoMax: 40 }), zhaoAdminField('zhaoSort', '排序值', 'number', { zhaoMin: 0, zhaoMax: 10000, zhaoStep: '1', zhaoDefault: 0, zhaoHint: '非负整数，越小越靠前。受演出或现场引用的分类不能直接删除。' })]
  },
  users: {
    zhaoTitle: '用户', zhaoColumns: ['昵称 / 用户名', '演示邮箱', '角色 / 状态', '创建时间', '操作'],
    zhaoFields: [
      zhaoAdminField('zhaoUsername', '用户名', 'text', { zhaoMin: 4, zhaoMax: 32, zhaoPattern: '[A-Za-z][A-Za-z0-9_]{3,31}', zhaoHint: '字母开头的4–32位字母、数字或下划线。' }),
      zhaoAdminField('zhaoDisplayName', '昵称', 'text', { zhaoMin: 2, zhaoMax: 32 }),
      zhaoAdminField('zhaoEmail', '演示邮箱', 'email', { zhaoMax: 100 }),
      zhaoAdminField('zhaoPassword', '密码', 'password', { zhaoMin: 8, zhaoMax: 72, zhaoPattern: '(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9]).*', zhaoHint: '8–72位，至少包含一个字母和数字；编辑时留空表示不改密码，数据库仅存随机盐和scrypt哈希。' }),
      zhaoAdminField('zhaoRole', '角色', 'select', { zhaoOptions: [['user', '普通用户'], ['admin', '管理员']], zhaoDefault: 'user', zhaoHint: '仅管理员有权修改角色；更改后撤销该账号的现有会话。' }),
      zhaoAdminField('zhaoActive', '允许登录', 'checkbox', { zhaoRequired: false, zhaoDefault: true, zhaoHint: '禁用用户后无法登录；当前管理员不能禁用或降级自己。' })
    ]
  },
  venues: {
    zhaoTitle: '场馆', zhaoColumns: ['影院 / 场馆', '城市 / 区域', '品牌 / 地址', '价格 / 演示距离', '操作'],
    zhaoFields: [
      zhaoAdminIdField,
      zhaoAdminField('zhaoType', '类型', 'select', { zhaoOptions: [['cinema', '影院'], ['venue', '演出场馆']], zhaoDefault: 'cinema' }),
      zhaoAdminField('zhaoName', '名称', 'text', { zhaoMin: 2, zhaoMax: 150 }),
      zhaoAdminField('zhaoCity', '城市', 'text', { zhaoMax: 40 }),
      zhaoAdminField('zhaoDistrict', '区域', 'text', { zhaoMax: 40 }),
      zhaoAdminField('zhaoBrand', '品牌', 'text', { zhaoMax: 40 }),
      zhaoAdminField('zhaoAddress', '详细地址', 'text', { zhaoMax: 300 }),
      zhaoAdminField('zhaoDistance', '演示距离（千米）', 'number', { zhaoMin: 0, zhaoMax: 100000, zhaoStep: '0.001', zhaoDefault: 0 }),
      zhaoAdminField('zhaoPrice', '起售价格（元）', 'number', { zhaoMin: 0, zhaoMax: 1000000, zhaoStep: '0.01', zhaoDefault: 0 }),
      zhaoAdminField('zhaoMemberPrice', '会员价格（元）', 'number', { zhaoRequired: false, zhaoMin: 0, zhaoMax: 1000000, zhaoStep: '0.01', zhaoHint: '留空表示暂无会员价，不代表免费。' }),
      zhaoAdminField('zhaoHours', '营业 / 开放时间', 'text', { zhaoMax: 100 }),
      zhaoAdminField('zhaoRecommended', '推荐展示', 'checkbox', { zhaoRequired: false, zhaoDefault: false }),
      zhaoAdminField('zhaoOffers', '优惠标签', 'textarea', { zhaoRequired: false, zhaoMax: 1000, zhaoHint: '每行或中英文逗号分隔；最多20项，每项不超过40字。' }),
      zhaoAdminField('zhaoServices', '服务标签', 'textarea', { zhaoRequired: false, zhaoMax: 1000, zhaoHint: '如退票、改签、可停车；每行或逗号分隔，最多20项，每项不超过40字。' }),
      zhaoAdminField('zhaoDescription', '场馆完整介绍', 'textarea', { zhaoMax: 4000 })
    ]
  }
};
