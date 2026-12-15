// 姓名：赵士渤；学号：24001050205；时间：2026-12-15
'use strict';

const zhaoAuthForm = zhaoUI.zhaoSelect('#zhao-auth-form');
const zhaoAuthRegister = document.body.dataset.zhaoPage === 'register';
const zhaoAuthParams = new URLSearchParams(location.search);
const zhaoAuthReturn = zhaoUI.zhaoSafeReturn(zhaoAuthParams.get('return'));
const zhaoAuthMessage = zhaoUI.zhaoSelect('#zhao-auth-message');
const zhaoAuthPassword = zhaoUI.zhaoSelect('#zhao-password');
const zhaoAuthSubmit = zhaoUI.zhaoSelect('#zhao-auth-submit');
const zhaoAuthPlatform = fetch('/api/system').then((zhaoResponse) => zhaoResponse.ok ? zhaoResponse.json() : null).then((zhaoPayload) => {
  const zhaoJava = zhaoPayload?.data?.zhaoPlatform === 'java';
  if (zhaoJava && zhaoAuthRegister) zhaoUI.zhaoSelect('#zhao-password-hint').textContent = '8–72位可见ASCII字符，至少包含一个字母和一个数字';
  return zhaoJava;
}).catch(() => false);

zhaoUI.zhaoSelect('#zhao-auth-other').href = (zhaoAuthRegister ? 'login.html' : 'register.html') + '?return=' + encodeURIComponent(zhaoAuthReturn);
if (zhaoAuthParams.get('registered') === '1') zhaoAuthMessage.textContent = '注册成功，请使用新账号登录。';
if (zhaoAuthParams.get('passwordChanged') === '1') zhaoAuthMessage.textContent = '密码已修改，原登录已失效，请使用新密码登录。';
zhaoUI.zhaoSelect('#zhao-password-toggle').addEventListener('click', (zhaoEvent) => {
  const zhaoVisible = zhaoAuthPassword.type === 'password';
  zhaoAuthPassword.type = zhaoVisible ? 'text' : 'password';
  zhaoEvent.currentTarget.textContent = zhaoVisible ? '隐藏' : '显示';
  zhaoEvent.currentTarget.setAttribute('aria-pressed', String(zhaoVisible));
});
zhaoAuthForm.addEventListener('input', () => {
  zhaoAuthForm.querySelectorAll('input').forEach((zhaoInput) => zhaoInput.setCustomValidity(''));
  zhaoAuthMessage.textContent = '';
});
zhaoAuthForm.addEventListener('submit', async (zhaoEvent) => {
  zhaoEvent.preventDefault();
  if (zhaoAuthSubmit.disabled) return;
  const zhaoJava = await zhaoAuthPlatform;
  if (zhaoAuthSubmit.disabled) return;
  const zhaoUsername = zhaoUI.zhaoSelect('#zhao-username');
  zhaoUsername.value = zhaoUsername.value.trim();
  if (!/^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(zhaoUsername.value)) zhaoUsername.setCustomValidity('用户名须为4–32位，字母开头，仅包含字母、数字、下划线');
  if (!/^(?=[\s\S]{8,72}$)(?=[\s\S]*[A-Za-z])(?=[\s\S]*[0-9])[\s\S]*$/.test(zhaoAuthPassword.value)) zhaoAuthPassword.setCustomValidity('密码须为8–72位，至少包含一个字母和一个数字');
  if (zhaoAuthRegister) {
    const zhaoEmail = zhaoUI.zhaoSelect('#zhao-email');
    zhaoEmail.value = zhaoEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zhaoEmail.value) || zhaoEmail.value.length > 100) zhaoEmail.setCustomValidity('请输入不超过100字符的有效联系邮箱');
    const zhaoDisplayName = zhaoUI.zhaoSelect('#zhao-display-name'); zhaoDisplayName.value = zhaoDisplayName.value.trim();
    if (zhaoJava && !/^(?=.{8,72}$)(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7e]+$/.test(zhaoAuthPassword.value)) zhaoAuthPassword.setCustomValidity('密码须为8–72位可见ASCII字符，包含字母和数字');
    if (zhaoUI.zhaoSelect('#zhao-confirm').value !== zhaoAuthPassword.value) zhaoUI.zhaoSelect('#zhao-confirm').setCustomValidity('两次输入的密码不一致');
  }
  if (!zhaoAuthForm.reportValidity()) return;
  const zhaoBody = Object.fromEntries(new FormData(zhaoAuthForm));
  zhaoBody.zhaoUsername = zhaoBody.zhaoUsername.trim();
  zhaoAuthSubmit.disabled = true; zhaoAuthMessage.textContent = '正在提交，请稍候…';
  try {
    const zhaoData = await zhaoUI.zhaoRequest('/api/auth/' + (zhaoAuthRegister ? 'register' : 'login'), { method: 'POST', body: JSON.stringify(zhaoBody) });
    zhaoAuthPassword.value = '';
    if (zhaoAuthRegister) { location.replace('login.html?registered=1&return=' + encodeURIComponent(zhaoAuthReturn)); return; }
    zhaoUI.zhaoClearSession();
    const zhaoStorage = zhaoUI.zhaoSelect('#zhao-remember').checked ? localStorage : sessionStorage;
    if (!zhaoUI.zhaoWrite('zhao-session', { zhaoToken: zhaoData.zhaoToken, zhaoExpiresAt: zhaoData.zhaoExpiresAt }, zhaoStorage)) {
      await fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + zhaoData.zhaoToken } });
      throw new Error('浏览器禁用了存储，无法保持登录。请允许站点存储后重试。');
    }
    await zhaoUI.zhaoRequest('/api/me');
    location.replace(zhaoAuthReturn);
  } catch (zhaoError) {
    zhaoAuthMessage.textContent = zhaoError.message || '网络异常，提交失败，请重试。';
    zhaoAuthMessage.classList.remove('zhao-form-shake');
    void zhaoAuthMessage.offsetWidth;
    zhaoAuthMessage.classList.add('zhao-form-shake');
    zhaoAuthSubmit.disabled = false;
  }
});
