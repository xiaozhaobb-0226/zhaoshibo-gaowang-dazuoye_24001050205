// 姓名：赵士渤；学号：24001050205；时间：2026-12-14
'use strict';

document.querySelectorAll('.zhao-surface details').forEach((zhaoDetails) => {
  zhaoDetails.addEventListener('toggle', () => {
    if (!zhaoDetails.open) return;
    document.querySelectorAll('.zhao-surface details').forEach((zhaoOther) => { if (zhaoOther !== zhaoDetails) zhaoOther.open = false; });
  });
});
