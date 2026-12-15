// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

function zhaoAccountEdit(zhaoUser, zhaoMode) {
  const zhaoPasswordMode = zhaoMode === 'password', zhaoPreviousFocus = document.activeElement;
  const zhaoDialog = zhaoUI.zhaoNode('dialog', 'zhao-dialog'); zhaoDialog.id = 'zhao-account-dialog'; zhaoDialog.setAttribute('aria-labelledby', 'zhao-account-title');
  const zhaoHeader = zhaoUI.zhaoNode('div', 'zhao-dialog-header'), zhaoTitle = zhaoUI.zhaoNode('h2', '', zhaoPasswordMode ? '修改密码' : '编辑账号资料'); zhaoTitle.id = 'zhao-account-title';
  const zhaoClose = zhaoUI.zhaoButton('×', () => zhaoDialog.close(), 'zhao-dialog-close'); zhaoClose.setAttribute('aria-label', '关闭账号设置'); zhaoHeader.append(zhaoTitle, zhaoClose);
  const zhaoForm = zhaoUI.zhaoNode('form', 'zhao-web-form');
  zhaoForm.append(zhaoUI.zhaoNode('p', 'zhao-muted', zhaoPasswordMode ? '修改成功后，所有设备的原登录凭据都会失效，请使用新密码重新登录。' : '用户名不能更改。联系邮箱尚不提供邮件验证，不作为密码找回凭据。为保护账号，保存前需验证当前密码。'));
  const zhaoFields = zhaoPasswordMode ? [['zhaoCurrentPassword', '当前密码', 'password', 8, 72, 'current-password'], ['zhaoNewPassword', '新密码', 'password', 8, 72, 'new-password'], ['zhaoConfirmPassword', '确认新密码', 'password', 8, 72, 'new-password']] : [['zhaoDisplayName', '昵称', 'text', 2, 32, 'nickname'], ['zhaoEmail', '联系邮箱（未验证）', 'email', 1, 100, 'email'], ['zhaoCurrentPassword', '当前密码', 'password', 8, 72, 'current-password']];
  for (const [zhaoName, zhaoText, zhaoType, zhaoMin, zhaoMax, zhaoAutocomplete] of zhaoFields) {
    const zhaoLabel = zhaoUI.zhaoNode('label', '', zhaoText), zhaoInput = zhaoUI.zhaoNode('input'); zhaoInput.id = 'zhao-account-' + zhaoName; zhaoInput.name = zhaoName; zhaoInput.type = zhaoType; zhaoInput.minLength = zhaoMin; zhaoInput.maxLength = zhaoMax; zhaoInput.autocomplete = zhaoAutocomplete; zhaoInput.required = true; zhaoLabel.htmlFor = zhaoInput.id;
    if (!zhaoPasswordMode && zhaoType !== 'password') zhaoInput.value = zhaoUser[zhaoName] || '';
    zhaoForm.append(zhaoLabel, zhaoInput);
  }
  if (zhaoPasswordMode) zhaoForm.append(zhaoUI.zhaoNode('small', 'zhao-muted', '新密码为8–72位可见ASCII字符，至少包含一个字母和一个数字。'));
  const zhaoMessage = zhaoUI.zhaoNode('p'); zhaoMessage.id = 'zhao-account-message'; zhaoMessage.setAttribute('role', 'status');
  const zhaoSubmit = zhaoUI.zhaoNode('button', 'zhao-primary-button', zhaoPasswordMode ? '确认修改密码' : '保存资料'); zhaoSubmit.type = 'submit'; zhaoForm.append(zhaoMessage, zhaoSubmit);
  zhaoForm.addEventListener('input', () => { zhaoForm.querySelectorAll('input').forEach((zhaoInput) => zhaoInput.setCustomValidity('')); zhaoMessage.textContent = ''; });
  zhaoForm.addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault(); if (zhaoSubmit.disabled) return;
    const zhaoBody = Object.fromEntries(new FormData(zhaoForm));
    if (zhaoPasswordMode) {
      if (!/^(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7e]+$/.test(zhaoBody.zhaoNewPassword)) zhaoForm.elements.zhaoNewPassword.setCustomValidity('新密码格式不符合要求');
      if (zhaoBody.zhaoNewPassword !== zhaoBody.zhaoConfirmPassword) zhaoForm.elements.zhaoConfirmPassword.setCustomValidity('两次输入的新密码不一致');
    } else { zhaoBody.zhaoDisplayName = zhaoBody.zhaoDisplayName.trim(); zhaoBody.zhaoEmail = zhaoBody.zhaoEmail.trim(); if (zhaoBody.zhaoDisplayName.length < 2) zhaoForm.elements.zhaoDisplayName.setCustomValidity('昵称至少2个字符'); }
    if (!zhaoForm.reportValidity()) return;
    zhaoSubmit.disabled = true; zhaoClose.disabled = true; zhaoMessage.textContent = '正在安全保存…';
    try {
      await zhaoUI.zhaoRequest('/api/me/' + (zhaoPasswordMode ? 'password' : 'profile'), { method: 'PUT', body: JSON.stringify(zhaoBody) });
      if (zhaoPasswordMode) { zhaoUI.zhaoClearSession(); location.replace('login.html?passwordChanged=1&return=profile.html'); }
      else { zhaoDialog.close(); await zhaoPlatformProfile(); }
    } catch (zhaoError) {
      if (zhaoError.zhaoStatus === 401) { zhaoDialog.close(); zhaoUI.zhaoLogin(); return; }
      zhaoMessage.textContent = zhaoError.message || '保存失败，请重试';
    } finally { zhaoForm.querySelectorAll('input[type=password]').forEach((zhaoInput) => { zhaoInput.value = ''; }); zhaoSubmit.disabled = false; zhaoClose.disabled = false; }
  });
  zhaoDialog.addEventListener('cancel', (zhaoEvent) => { if (zhaoSubmit.disabled) zhaoEvent.preventDefault(); });
  zhaoDialog.addEventListener('close', () => { zhaoDialog.remove(); if (zhaoPreviousFocus?.isConnected) zhaoPreviousFocus.focus(); }, { once: true });
  zhaoDialog.append(zhaoHeader, zhaoForm); document.body.append(zhaoDialog); zhaoDialog.showModal();
}
