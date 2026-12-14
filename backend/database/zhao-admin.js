// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
const zhaoCrypto = require('node:crypto');
const { zhaoOpenDatabase } = require('../zhao-database');
const { zhaoPassword } = require('../zhao-security');
const { zhaoAccountFields } = require('../zhao-validation');

async function zhaoProvisionAdmin(zhaoDb, zhaoUsername, zhaoPlain, zhaoEmail) {
  const zhaoFields = zhaoAccountFields({ zhaoUsername, zhaoEmail, zhaoDisplayName: '项目管理员' });
  if (zhaoDb.prepare('SELECT 1 FROM zhao_users WHERE zhao_username = ? OR zhao_email = ?').get(zhaoFields.zhao_username, zhaoFields.zhao_email)) throw new Error('用户名或邮箱已存在，不覆盖现有账号');
  const zhaoHashed = await zhaoPassword(zhaoPlain);
  const zhaoUserId = zhaoCrypto.randomUUID();
  zhaoDb.prepare('INSERT INTO zhao_users VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(zhaoUserId, zhaoFields.zhao_username, zhaoFields.zhao_email, zhaoFields.zhao_display_name, zhaoHashed.zhaoSalt, zhaoHashed.zhaoHash, 'admin', 1, new Date().toISOString());
  return zhaoUserId;
}

if (require.main === module) {
  const zhaoDb = zhaoOpenDatabase();
  zhaoProvisionAdmin(zhaoDb, process.env.ZHAO_ADMIN_USERNAME || 'zhao_admin', process.env.ZHAO_ADMIN_PASSWORD, process.env.ZHAO_ADMIN_EMAIL || 'admin@example.invalid').then((zhaoId) => { console.log(`管理员已创建：${zhaoId}。密码不写入日志或源码。`); }).catch((zhaoError) => { console.error(zhaoError.message); process.exitCode = 1; }).finally(() => zhaoDb.close());
}

module.exports = { zhaoProvisionAdmin };
