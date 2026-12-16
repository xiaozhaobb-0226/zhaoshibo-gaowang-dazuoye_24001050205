// 姓名：赵士渤；学号：24001050205；时间：2026-12-16
'use strict';
const { zhaoRun } = require('./zhao-complete-artifacts');
if (require.main === module) zhaoRun().catch(zhaoError => { console.error(zhaoError.message); process.exitCode = 1; });
module.exports = { zhaoArtifacts: zhaoRun };
