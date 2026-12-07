/*
  文件：admin/js/login.js
  功能：后台登录：加载/刷新图形验证码、表单校验、登录并校验管理员角色、按 redirect 回跳
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-07
*/

import { zhaoAdminApi, zhaoAdminToast } from './admin-common.js';
import { ZHAO_TOKEN_KEY, ZHAO_USER_KEY } from '../../js/config.js';

const ZHAO_PHONE_RE = /^1[3-9]\d{9}$/;

const zhaoForm = document.querySelector('#zhaoAdminLoginForm');
const zhaoAccountEl = document.querySelector('#zhaoAccount');
const zhaoPasswordEl = document.querySelector('#zhaoPassword');
const zhaoCaptchaCodeEl = document.querySelector('#zhaoCaptchaCode');
const zhaoCaptchaBox = document.querySelector('#zhaoCaptchaBox');
const zhaoAlertEl = document.querySelector('#zhaoLoginAlert');
const zhaoLoginBtn = document.querySelector('#zhaoLoginBtn');

let zhaoCaptchaId = '';

function zhaoShowAlert(zhaoMessage) {
  if (zhaoAlertEl) zhaoAlertEl.textContent = zhaoMessage || '';
}

/**
 * 拉取图形验证码并渲染为 SVG
 */
async function zhaoLoadCaptcha() {
  if (!zhaoCaptchaBox) return;
  zhaoCaptchaBox.innerHTML = '<span style="font-size:12px;color:#9ca3af;">加载中…</span>';
  try {
    const zhaoData = await zhaoAdminApi('/api/auth/captcha');
    zhaoCaptchaId = zhaoData.captchaId || '';
    zhaoCaptchaBox.innerHTML = zhaoData.svg || '';
  } catch {
    zhaoCaptchaBox.innerHTML = '<span style="font-size:12px;color:#d03050;">加载失败，点击重试</span>';
  }
}

/**
 * 读取 URL 中的回跳地址，仅允许站内后台页面
 */
function zhaoGetRedirect() {
  const zhaoRaw = new URLSearchParams(location.search).get('redirect');
  if (!zhaoRaw) return 'dashboard.html';
  const zhaoDecoded = String(zhaoRaw).trim();
  return /^[a-z0-9-]+\.html(\?[^#]*)?$/i.test(zhaoDecoded) ? zhaoDecoded : 'dashboard.html';
}

/**
 * 已登录管理员则直接进入控制台
 */
async function zhaoAutoLogin() {
  const zhaoToken = localStorage.getItem(ZHAO_TOKEN_KEY);
  if (!zhaoToken) return;
  try {
    const zhaoUser = await zhaoAdminApi('/api/auth/me');
    if (zhaoUser && zhaoUser.role === 'admin') {
      window.location.replace(zhaoGetRedirect());
    }
  } catch {
    /* token 无效，留在登录页 */
  }
}

zhaoForm.addEventListener('submit', async (zhaoEvent) => {
  zhaoEvent.preventDefault();
  zhaoShowAlert('');

  const zhaoAccount = zhaoAccountEl.value.trim();
  const zhaoPassword = zhaoPasswordEl.value;
  const zhaoCaptchaCode = zhaoCaptchaCodeEl.value.trim();

  if (!zhaoAccount) {
    zhaoShowAlert('请输入账号');
    zhaoAccountEl.focus();
    return;
  }
  if (zhaoAccount.length < 3 || zhaoAccount.length > 20) {
    zhaoShowAlert('账号需为 3-20 个字符');
    zhaoAccountEl.focus();
    return;
  }
  if (!zhaoPassword || zhaoPassword.length < 6) {
    zhaoShowAlert('密码至少 6 位');
    zhaoPasswordEl.focus();
    return;
  }
  if (!zhaoCaptchaCode) {
    zhaoShowAlert('请输入图形验证码');
    zhaoCaptchaCodeEl.focus();
    return;
  }

  zhaoLoginBtn.disabled = true;
  zhaoLoginBtn.innerHTML = '<i class="ri-loader-4-line"></i>登录中…';
  try {
    const zhaoData = await zhaoAdminApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        account: zhaoAccount,
        password: zhaoPassword,
        captchaId: zhaoCaptchaId,
        captchaCode: zhaoCaptchaCode
      })
    });
    const zhaoUser = zhaoData.user || {};
    if (zhaoUser.role !== 'admin') {
      zhaoShowAlert('该账号不是管理员，无法进入后台');
      localStorage.removeItem(ZHAO_TOKEN_KEY);
      localStorage.removeItem(ZHAO_USER_KEY);
      await zhaoLoadCaptcha();
      zhaoCaptchaCodeEl.value = '';
      return;
    }
    localStorage.setItem(ZHAO_TOKEN_KEY, zhaoData.token);
    localStorage.setItem(ZHAO_USER_KEY, JSON.stringify(zhaoUser));
    zhaoAdminToast('登录成功，正在进入控制台', 'success');
    setTimeout(() => {
      window.location.href = zhaoGetRedirect();
    }, 400);
  } catch (zhaoError) {
    zhaoShowAlert(zhaoError.message || '登录失败，请重试');
    await zhaoLoadCaptcha();
    zhaoCaptchaCodeEl.value = '';
  } finally {
    zhaoLoginBtn.disabled = false;
    zhaoLoginBtn.innerHTML = '<i class="ri-login-box-line"></i>登 录';
  }
});

zhaoCaptchaBox.addEventListener('click', zhaoLoadCaptcha);
zhaoCaptchaBox.addEventListener('keydown', (zhaoEvent) => {
  if (zhaoEvent.key === 'Enter' || zhaoEvent.key === ' ') {
    zhaoEvent.preventDefault();
    zhaoLoadCaptcha();
  }
});

zhaoLoadCaptcha();
zhaoAutoLogin();
