/*
  文件：js/login.js
  功能：登录页脚本：图形验证码加载与刷新、J6 表单校验、登录成功保存登录态并按 redirect 跳转
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import {
  zhaoApi,
  zhaoSaveAuth,
  zhaoToast,
  zhaoGetRedirect
} from './common.js';

const zhaoForm = document.querySelector('#zhaoLoginForm');
const zhaoAlert = document.querySelector('#zhaoLoginAlert');
const zhaoAccountInput = document.querySelector('#zhaoAccount');
const zhaoPasswordInput = document.querySelector('#zhaoPassword');
const zhaoCaptchaInput = document.querySelector('#zhaoCaptchaCode');
const zhaoCaptchaImg = document.querySelector('#zhaoCaptchaImg');
const zhaoCaptchaRefresh = document.querySelector('#zhaoCaptchaRefresh');
const zhaoLoginBtn = document.querySelector('#zhaoLoginBtn');

let zhaoCaptchaId = '';

function zhaoSetError(zhaoId, zhaoMessage) {
  const zhaoEl = document.querySelector(`#${zhaoId}`);
  if (zhaoEl) zhaoEl.textContent = zhaoMessage || '';
}

function zhaoShowAlert(zhaoMessage) {
  if (!zhaoAlert) return;
  zhaoAlert.textContent = zhaoMessage || '';
  zhaoAlert.classList.toggle('zhao-form__alert--show', Boolean(zhaoMessage));
}

/**
 * 获取图形验证码（点击图片或刷新按钮重新获取）
 */
async function zhaoLoadCaptcha() {
  if (!zhaoCaptchaImg) return;
  zhaoCaptchaImg.alt = '验证码加载中';
  try {
    const zhaoData = await zhaoApi('/api/auth/captcha');
    zhaoCaptchaId = (zhaoData && zhaoData.captchaId) || '';
    zhaoCaptchaImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(zhaoData.svg)}`;
    zhaoCaptchaImg.alt = '图形验证码，点击刷新';
  } catch (zhaoError) {
    zhaoCaptchaId = '';
    zhaoCaptchaImg.removeAttribute('src');
    zhaoCaptchaImg.alt = '验证码加载失败，请刷新';
    zhaoToast(zhaoError.message, 'error');
  }
}

/**
 * J6：登录表单校验
 */
function zhaoValidate() {
  const zhaoAccount = zhaoAccountInput ? zhaoAccountInput.value.trim() : '';
  const zhaoPassword = zhaoPasswordInput ? zhaoPasswordInput.value : '';
  const zhaoCaptchaCode = zhaoCaptchaInput ? zhaoCaptchaInput.value.trim() : '';
  let zhaoValid = true;

  zhaoSetError('zhaoAccountError', '');
  zhaoSetError('zhaoPasswordError', '');
  zhaoSetError('zhaoCaptchaError', '');

  if (!zhaoAccount) {
    zhaoSetError('zhaoAccountError', '请输入手机号或用户名');
    zhaoValid = false;
  }

  if (!zhaoPassword) {
    zhaoSetError('zhaoPasswordError', '请输入密码');
    zhaoValid = false;
  } else if (zhaoPassword.length < 6) {
    zhaoSetError('zhaoPasswordError', '密码至少 6 位');
    zhaoValid = false;
  }

  if (!zhaoCaptchaCode) {
    zhaoSetError('zhaoCaptchaError', '请输入图形验证码');
    zhaoValid = false;
  }

  return zhaoValid;
}

async function zhaoHandleSubmit(zhaoEvent) {
  zhaoEvent.preventDefault();
  zhaoShowAlert('');

  if (!zhaoValidate()) {
    zhaoToast('请检查表单填写', 'error');
    return;
  }
  if (!zhaoCaptchaId) {
    zhaoShowAlert('验证码未加载，请点击验证码区域刷新后重试');
    zhaoLoadCaptcha();
    return;
  }

  if (zhaoLoginBtn) {
    zhaoLoginBtn.disabled = true;
    zhaoLoginBtn.innerHTML = '<i class="ri-loader-4-line"></i>登录中…';
  }

  try {
    const zhaoData = await zhaoApi('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        account: zhaoAccountInput.value.trim(),
        password: zhaoPasswordInput.value,
        captchaId: zhaoCaptchaId,
        captchaCode: zhaoCaptchaInput.value.trim()
      })
    });

    zhaoSaveAuth(zhaoData.token, zhaoData.user);
    zhaoToast('登录成功，正在跳转', 'success');

    const zhaoTarget = zhaoGetRedirect('profile.html');
    setTimeout(() => {
      window.location.href = zhaoTarget;
    }, 500);
  } catch (zhaoError) {
    zhaoShowAlert(zhaoError.message);
    zhaoToast(zhaoError.message, 'error');
    if (zhaoCaptchaInput) zhaoCaptchaInput.value = '';
    zhaoLoadCaptcha();
    if (zhaoLoginBtn) {
      zhaoLoginBtn.disabled = false;
      zhaoLoginBtn.innerHTML = '<i class="ri-login-box-line"></i>登录';
    }
  }
}

function zhaoInitLogin() {
  if (zhaoForm) zhaoForm.addEventListener('submit', zhaoHandleSubmit);
  if (zhaoCaptchaImg) zhaoCaptchaImg.addEventListener('click', zhaoLoadCaptcha);
  if (zhaoCaptchaRefresh) zhaoCaptchaRefresh.addEventListener('click', zhaoLoadCaptcha);

  [zhaoAccountInput, zhaoPasswordInput, zhaoCaptchaInput].forEach((zhaoInput) => {
    if (!zhaoInput) return;
    zhaoInput.addEventListener('input', () => {
      zhaoShowAlert('');
    });
  });

  zhaoLoadCaptcha();
}

zhaoInitLogin();
