-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
ALTER TABLE zhao_events
  ADD COLUMN zhao_price_known BOOLEAN NOT NULL DEFAULT TRUE AFTER zhao_price;
