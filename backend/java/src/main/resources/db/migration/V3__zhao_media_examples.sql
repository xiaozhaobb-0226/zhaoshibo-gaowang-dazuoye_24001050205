-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
CREATE TABLE zhao_videos (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_title VARCHAR(200) NOT NULL,
  zhao_description TEXT NOT NULL,
  zhao_filename VARCHAR(150) NOT NULL,
  zhao_poster VARCHAR(150) NOT NULL,
  zhao_source_url VARCHAR(1000) NOT NULL,
  zhao_creator VARCHAR(200) NOT NULL,
  zhao_license VARCHAR(200) NOT NULL,
  zhao_license_url VARCHAR(1000) NOT NULL,
  zhao_active BOOLEAN NOT NULL DEFAULT TRUE,
  zhao_sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE zhao_sample_orders (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_title VARCHAR(200) NOT NULL,
  zhao_participant VARCHAR(60) NOT NULL,
  zhao_quantity INT NOT NULL,
  zhao_unit_price DECIMAL(10,2) NOT NULL,
  zhao_status VARCHAR(20) NOT NULL,
  zhao_note VARCHAR(500) NOT NULL,
  CONSTRAINT zhao_sample_quantity CHECK (zhao_quantity BETWEEN 1 AND 6),
  CONSTRAINT zhao_sample_price CHECK (zhao_unit_price >= 0),
  CONSTRAINT zhao_sample_status CHECK (zhao_status IN ('submitted','confirmed','completed','cancelled'))
) ENGINE=InnoDB;
CREATE TABLE zhao_sample_reviews (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_order_id VARCHAR(64) NOT NULL UNIQUE,
  zhao_rating INT NOT NULL,
  zhao_content VARCHAR(1000) NOT NULL,
  CONSTRAINT zhao_sample_rating CHECK (zhao_rating BETWEEN 1 AND 5),
  FOREIGN KEY (zhao_order_id) REFERENCES zhao_sample_orders(zhao_id)
) ENGINE=InnoDB;
