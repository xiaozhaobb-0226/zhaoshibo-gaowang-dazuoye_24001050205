-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
ALTER TABLE zhao_events
  ADD COLUMN zhao_schedule VARCHAR(200) NOT NULL DEFAULT '' AFTER zhao_date,
  ADD COLUMN zhao_official_url VARCHAR(1000) NOT NULL DEFAULT '' AFTER zhao_source_url;
