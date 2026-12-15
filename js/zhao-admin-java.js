// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

async function zhaoAdminJavaConfigure() {
  const zhaoResponse = await fetch('/api/system');
  if (!zhaoResponse.ok) return false;
  const zhaoPayload = await zhaoResponse.json();
  if (zhaoPayload.data?.zhaoPlatform !== 'java') return false;
  document.body.dataset.zhaoPlatform = 'java';
  zhaoAdminDefinitions.events.zhaoFields = zhaoAdminDefinitions.events.zhaoFields.filter((zhaoField) => !['zhaoAction', 'zhaoWant', 'zhaoPresale'].includes(zhaoField.zhaoName));
  zhaoAdminDefinitions.events.zhaoFields.push(
    zhaoAdminField('zhaoPriceKnown', '票价已经核实（取消则显示票价待核实）', 'checkbox', { zhaoRequired: false, zhaoDefault: true, zhaoHint: '仅有海报或尚未公布价格时取消，不把数据库占位0元当作免费。价格未核实不能开放预约，也不参与价格筛选。' }),
    zhaoAdminField('zhaoSchedule', '完整档期（保留起止日期与时间）', 'text', { zhaoRequired: false, zhaoMax: 200, zhaoHint: '原始公开档期，如2026.12.31-2027.01.01；不把多日演出误写成只有一场。' }),
    zhaoAdminField('zhaoOfficialUrl', '官方详情链接（HTTPS，可选）', 'url', { zhaoRequired: false, zhaoMax: 1000 }),
    zhaoAdminField('zhaoSourceUrl', '真实资料来源（HTTPS）', 'url', { zhaoMax: 1000, zhaoHint: '须填写可核验的活动或主办方资料页，不将旧教学条目当作真实售票内容。' }),
    zhaoAdminField('zhaoSourceNote', '来源及预约权限说明', 'textarea', { zhaoMax: 500, zhaoHint: '记录核对日期、信息来源及是否有权在本系统安排预约。' }),
    zhaoAdminField('zhaoStock', '本系统可预约名额', 'number', { zhaoMin: 0, zhaoMax: 1000000, zhaoDefault: 0, zhaoHint: '不是官方票务库存；仅由实际组织者授权后填写，默认0。编辑时填写当前可用名额。' }),
    zhaoAdminField('zhaoSaleEnabled', '开放本系统预约（须有授权及活动日期）', 'checkbox', { zhaoRequired: false, zhaoDefault: false })
  );
  zhaoAdminDefinitions.venues.zhaoFields = zhaoAdminDefinitions.venues.zhaoFields.filter((zhaoField) => !['zhaoDistance', 'zhaoPrice', 'zhaoMemberPrice', 'zhaoRecommended', 'zhaoOffers', 'zhaoServices'].includes(zhaoField.zhaoName));
  zhaoAdminDefinitions.venues.zhaoFields.push(zhaoAdminField('zhaoSourceUrl', '真实场馆资料来源（HTTPS）', 'url', { zhaoMax: 1000 }));
  const zhaoAddress = zhaoAdminDefinitions.venues.zhaoFields.find((zhaoField) => zhaoField.zhaoName === 'zhaoAddress');
  zhaoAddress.zhaoRequired = false; zhaoAddress.zhaoHint = '来源未提供可核验街道地址时留空，前台明确提示待补充，不填写虚构地址。';
  for (const zhaoField of zhaoAdminDefinitions.users.zhaoFields) {
    if (zhaoField.zhaoName === 'zhaoEmail') zhaoField.zhaoLabel = '联系邮箱';
    if (zhaoField.zhaoName === 'zhaoPassword') zhaoField.zhaoHint = '8–72位ASCII字符，含字母和数字。编辑留空不修改；服务端仅保存BCrypt哈希。';
  }
  zhaoAdminDefinitions.users.zhaoColumns[1] = '联系邮箱';
  zhaoAdminDefinitions.venues.zhaoColumns = ['影院 / 场馆', '城市 / 区域', '来源 / 地址', '开放时间', '操作'];
  const zhaoNav = document.querySelector('.zhao-admin-sidebar nav');
  const zhaoLink = zhaoUI.zhaoNode('a', '', '轮播 / 订单 / 评价'); zhaoLink.href = '/admin/commerce.html'; zhaoNav.append(zhaoLink);
  const zhaoDocs = zhaoUI.zhaoNode('a', '', 'Swagger 接口文档'); zhaoDocs.href = '/swagger-ui.html'; zhaoNav.append(zhaoDocs);
  return true;
}

function zhaoAdminJavaUpload(zhaoSelect) {
  if (document.body.dataset.zhaoPlatform !== 'java') return;
  const zhaoInput = zhaoUI.zhaoNode('input'); zhaoInput.type = 'file'; zhaoInput.accept = 'image/png,image/jpeg'; zhaoInput.id = 'zhao-file-upload';
  const zhaoLabel = zhaoUI.zhaoNode('label', '', '上传本地图片（PNG/JPEG ≤5MB）'); zhaoLabel.htmlFor = zhaoInput.id;
  const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.setAttribute('role', 'status');
  zhaoInput.addEventListener('change', async () => {
    const zhaoFile = zhaoInput.files[0]; if (!zhaoFile) return;
    if (zhaoFile.size > 5 * 1024 * 1024) { zhaoMessage.textContent = '文件不能超过5MB'; return; }
    zhaoInput.disabled = true; zhaoMessage.textContent = '正在校验和上传…';
    try {
      const zhaoForm = new FormData(); zhaoForm.append('zhaoFile', zhaoFile);
      const zhaoData = await zhaoUI.zhaoRequest('/api/admin/files', { method: 'POST', body: zhaoForm });
      const zhaoOption = zhaoUI.zhaoNode('option', '', zhaoData.zhaoFilename); zhaoOption.value = zhaoData.zhaoFilename; zhaoSelect.append(zhaoOption); zhaoSelect.value = zhaoData.zhaoFilename; zhaoSelect.dispatchEvent(new Event('change'));
      zhaoMessage.textContent = '图片已保存，可继续填写并保存内容。';
    } catch (zhaoError) { zhaoMessage.textContent = zhaoError.message; } finally { zhaoInput.disabled = false; }
  });
  zhaoSelect.parentElement.append(zhaoLabel, zhaoInput, zhaoMessage);
}
