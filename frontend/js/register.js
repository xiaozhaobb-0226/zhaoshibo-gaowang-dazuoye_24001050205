/*
  文件：js/register.js
  功能：注册页脚本：J6 实时与提交校验（用户名 3-20 位、手机号 11 位、密码≥6、两次一致、协议）
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/

import { zhaoApi, zhaoSaveAuth, zhaoToast } from './common.js';

const zhaoForm = document.querySelector('#zhaoRegisterForm');
const zhaoAlert = document.querySelector('#zhaoRegisterAlert');
const zhaoUsername = document.querySelector('#zhaoUsername');
const zhaoPhone = document.querySelector('#zhaoPhone');
const zhaoNickname = document.querySelector('#zhaoNickname');
const zhaoPassword = document.querySelector('#zhaoRegPassword');
const zhaoConfirm = document.querySelector('#zhaoConfirmPassword');
const zhaoAgree = document.querySelector('#zhaoAgree');
const zhaoRegisterBtn = document.querySelector('#zhaoRegisterBtn');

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
 * 各字段校验，返回错误文案（空字符串表示通过）
 */
function zhaoCheckUsername() {
  const zhaoValue = zhaoUsername ? zhaoUsername.value.trim() : '';
  if (!zhaoValue) return '请输入用户名';
  if (zhaoValue.length < 3 || zhaoValue.length > 20) return '用户名长度需为 3-20 位';
  return '';
}

function zhaoCheckPhone() {
  const zhaoValue = zhaoPhone ? zhaoPhone.value.trim() : '';
  if (!zhaoValue) return '请输入手机号';
  if (!/^1[3-9]\d{9}$/.test(zhaoValue)) return '请输入正确的 11 位手机号';
  return '';
}

function zhaoCheckNickname() {
  const zhaoValue = zhaoNickname ? zhaoNickname.value.trim() : '';
  if (!zhaoValue) return '请输入昵称';
  if (zhaoValue.length > 20) return '昵称不能超过 20 个字符';
  return '';
}

function zhaoCheckPassword() {
  const zhaoValue = zhaoPassword ? zhaoPassword.value : '';
  if (!zhaoValue) return '请输入密码';
  if (zhaoValue.length < 6) return '密码至少 6 位';
  return '';
}

function zhaoCheckConfirm() {
  const zhaoValue = zhaoConfirm ? zhaoConfirm.value : '';
  if (!zhaoValue) return '请再次输入密码';
  if (zhaoValue !== (zhaoPassword ? zhaoPassword.value : '')) return '两次输入的密码不一致';
  return '';
}

function zhaoValidateAll() {
  const zhaoRules = [
    ['zhaoUsernameError', zhaoCheckUsername()],
    ['zhaoPhoneError', zhaoCheckPhone()],
    ['zhaoNicknameError', zhaoCheckNickname()],
    ['zhaoRegPasswordError', zhaoCheckPassword()],
    ['zhaoConfirmPasswordError', zhaoCheckConfirm()],
    ['zhaoAgreeError', zhaoAgree && zhaoAgree.checked ? '' : '请先阅读并同意用户服务协议']
  ];

  let zhaoValid = true;
  zhaoRules.forEach(([zhaoId, zhaoMessage]) => {
    zhaoSetError(zhaoId, zhaoMessage);
    if (zhaoMessage) zhaoValid = false;
  });
  return zhaoValid;
}

/**
 * 实时校验：失焦校验单字段，输入时清除旧错误
 */
function zhaoBindRealtime() {
  const zhaoMap = [
    [zhaoUsername, 'zhaoUsernameError', zhaoCheckUsername],
    [zhaoPhone, 'zhaoPhoneError', zhaoCheckPhone],
    [zhaoNickname, 'zhaoNicknameError', zhaoCheckNickname],
    [zhaoPassword, 'zhaoRegPasswordError', zhaoCheckPassword],
    [zhaoConfirm, 'zhaoConfirmPasswordError', zhaoCheckConfirm]
  ];

  zhaoMap.forEach(([zhaoInput, zhaoErrorId, zhaoChecker]) => {
    if (!zhaoInput) return;
    zhaoInput.addEventListener('blur', () => {
      if (zhaoInput.value.trim()) zhaoSetError(zhaoErrorId, zhaoChecker());
    });
    zhaoInput.addEventListener('input', () => {
      zhaoSetError(zhaoErrorId, '');
      zhaoShowAlert('');
    });
  });

  if (zhaoPassword) {
    zhaoPassword.addEventListener('input', () => {
      if (zhaoConfirm && zhaoConfirm.value) {
        zhaoSetError('zhaoConfirmPasswordError', zhaoCheckConfirm());
      }
    });
  }

  if (zhaoAgree) {
    zhaoAgree.addEventListener('change', () => {
      if (zhaoAgree.checked) zhaoSetError('zhaoAgreeError', '');
    });
  }
}

async function zhaoHandleRegister(zhaoEvent) {
  zhaoEvent.preventDefault();
  zhaoShowAlert('');

  if (!zhaoValidateAll()) {
    zhaoToast('请检查表单填写', 'error');
    return;
  }

  if (zhaoRegisterBtn) {
    zhaoRegisterBtn.disabled = true;
    zhaoRegisterBtn.innerHTML = '<i class="ri-loader-4-line"></i>注册中…';
  }

  try {
    const zhaoData = await zhaoApi('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: zhaoUsername.value.trim(),
        phone: zhaoPhone.value.trim(),
        password: zhaoPassword.value,
        nickname: zhaoNickname.value.trim()
      })
    });

    zhaoSaveAuth(zhaoData.token, zhaoData.user);
    zhaoToast('注册成功，已自动登录', 'success');
    setTimeout(() => {
      window.location.href = 'profile.html';
    }, 600);
  } catch (zhaoError) {
    zhaoShowAlert(zhaoError.message);
    zhaoToast(zhaoError.message, 'error');
    if (zhaoRegisterBtn) {
      zhaoRegisterBtn.disabled = false;
      zhaoRegisterBtn.innerHTML = '<i class="ri-user-add-line"></i>注册并登录';
    }
  }
}

function zhaoInitRegister() {
  zhaoBindRealtime();
  if (zhaoForm) zhaoForm.addEventListener('submit', zhaoHandleRegister);
}

zhaoInitRegister();
