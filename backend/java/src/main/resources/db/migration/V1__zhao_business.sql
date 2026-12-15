-- 姓名：赵士渤；学号：24001050205；时间：2026-12-15
CREATE TABLE zhao_users (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_username VARCHAR(32) NOT NULL UNIQUE,
  zhao_email VARCHAR(100) UNIQUE,
  zhao_display_name VARCHAR(32) NOT NULL,
  zhao_password_hash VARCHAR(100) NOT NULL,
  zhao_role VARCHAR(10) NOT NULL DEFAULT 'user',
  zhao_active BOOLEAN NOT NULL DEFAULT TRUE,
  zhao_created_at DATETIME(3) NOT NULL,
  CONSTRAINT zhao_user_role CHECK (zhao_role IN ('user','admin'))
) ENGINE=InnoDB;
CREATE TABLE zhao_categories (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_name VARCHAR(40) NOT NULL UNIQUE,
  zhao_sort INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE zhao_venues (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_type VARCHAR(10) NOT NULL,
  zhao_name VARCHAR(150) NOT NULL,
  zhao_city VARCHAR(40) NOT NULL,
  zhao_district VARCHAR(40) NOT NULL DEFAULT '',
  zhao_brand VARCHAR(40) NOT NULL DEFAULT '',
  zhao_address VARCHAR(300) NOT NULL,
  zhao_hours VARCHAR(100) NOT NULL DEFAULT '',
  zhao_description TEXT NOT NULL,
  zhao_source_url VARCHAR(1000) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE zhao_events (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_category VARCHAR(64) NOT NULL,
  zhao_venue_id VARCHAR(64),
  zhao_kind VARCHAR(10) NOT NULL,
  zhao_title VARCHAR(200) NOT NULL,
  zhao_tag VARCHAR(30) NOT NULL,
  zhao_image VARCHAR(150) NOT NULL,
  zhao_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  zhao_city VARCHAR(40) NOT NULL DEFAULT '',
  zhao_venue VARCHAR(150) NOT NULL DEFAULT '',
  zhao_date DATE,
  zhao_description TEXT NOT NULL,
  zhao_badge VARCHAR(30) NOT NULL DEFAULT '',
  zhao_stock INT NOT NULL DEFAULT 0,
  zhao_sale_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  zhao_source_url VARCHAR(1000) NOT NULL,
  zhao_source_note VARCHAR(500) NOT NULL,
  zhao_created_at DATETIME(3) NOT NULL,
  FOREIGN KEY (zhao_category) REFERENCES zhao_categories(zhao_id),
  FOREIGN KEY (zhao_venue_id) REFERENCES zhao_venues(zhao_id),
  CONSTRAINT zhao_event_price CHECK (zhao_price >= 0),
  CONSTRAINT zhao_event_stock CHECK (zhao_stock >= 0),
  INDEX zhao_event_category (zhao_category, zhao_kind),
  INDEX zhao_event_city (zhao_city)
) ENGINE=InnoDB;
CREATE TABLE zhao_banners (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_title VARCHAR(100) NOT NULL,
  zhao_image VARCHAR(150) NOT NULL,
  zhao_event_id VARCHAR(64) NOT NULL,
  zhao_sort INT NOT NULL DEFAULT 0,
  zhao_active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (zhao_event_id) REFERENCES zhao_events(zhao_id)
) ENGINE=InnoDB;
CREATE TABLE zhao_orders (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_user_id VARCHAR(64) NOT NULL,
  zhao_event_id VARCHAR(64) NOT NULL,
  zhao_title VARCHAR(200) NOT NULL,
  zhao_image VARCHAR(150) NOT NULL,
  zhao_quantity INT NOT NULL,
  zhao_unit_price DECIMAL(10,2) NOT NULL,
  zhao_amount DECIMAL(12,2) NOT NULL,
  zhao_status VARCHAR(16) NOT NULL DEFAULT 'submitted',
  zhao_request_key VARCHAR(64) NOT NULL,
  zhao_note VARCHAR(500) NOT NULL DEFAULT '',
  zhao_created_at DATETIME(3) NOT NULL,
  zhao_updated_at DATETIME(3) NOT NULL,
  FOREIGN KEY (zhao_user_id) REFERENCES zhao_users(zhao_id),
  FOREIGN KEY (zhao_event_id) REFERENCES zhao_events(zhao_id),
  UNIQUE zhao_order_idempotency (zhao_user_id, zhao_request_key),
  CONSTRAINT zhao_order_quantity CHECK (zhao_quantity BETWEEN 1 AND 6),
  CONSTRAINT zhao_order_status CHECK (zhao_status IN ('submitted','confirmed','completed','cancelled')),
  INDEX zhao_order_user_time (zhao_user_id, zhao_created_at)
) ENGINE=InnoDB;
CREATE TABLE zhao_reviews (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_order_id VARCHAR(64) NOT NULL UNIQUE,
  zhao_user_id VARCHAR(64) NOT NULL,
  zhao_event_id VARCHAR(64) NOT NULL,
  zhao_rating INT NOT NULL,
  zhao_content VARCHAR(1000) NOT NULL,
  zhao_created_at DATETIME(3) NOT NULL,
  FOREIGN KEY (zhao_order_id) REFERENCES zhao_orders(zhao_id),
  FOREIGN KEY (zhao_user_id) REFERENCES zhao_users(zhao_id),
  FOREIGN KEY (zhao_event_id) REFERENCES zhao_events(zhao_id),
  CONSTRAINT zhao_review_rating CHECK (zhao_rating BETWEEN 1 AND 5),
  INDEX zhao_review_event (zhao_event_id, zhao_created_at)
) ENGINE=InnoDB;
CREATE TABLE zhao_favorites (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_user_id VARCHAR(64) NOT NULL,
  zhao_event_id VARCHAR(64) NOT NULL,
  FOREIGN KEY (zhao_user_id) REFERENCES zhao_users(zhao_id) ON DELETE CASCADE,
  FOREIGN KEY (zhao_event_id) REFERENCES zhao_events(zhao_id) ON DELETE CASCADE,
  UNIQUE zhao_favorite_pair (zhao_user_id, zhao_event_id)
) ENGINE=InnoDB;
CREATE TABLE zhao_files (
  zhao_id VARCHAR(64) PRIMARY KEY,
  zhao_user_id VARCHAR(64) NOT NULL,
  zhao_filename VARCHAR(150) NOT NULL UNIQUE,
  zhao_size BIGINT NOT NULL,
  zhao_created_at DATETIME(3) NOT NULL,
  FOREIGN KEY (zhao_user_id) REFERENCES zhao_users(zhao_id)
) ENGINE=InnoDB;
INSERT INTO zhao_categories (zhao_id,zhao_name,zhao_sort) VALUES
('concert','演唱会',1),('theater','话剧音乐剧',2),('movie','电影',3),('park','景点乐园',4),
('sport','体育电竞',5),('festival','音乐节',6),('live','Livehouse',7),('dance','舞蹈舞剧',8),
('comedy','喜剧脱口秀',9),('crosstalk','相声曲艺',10),('music','音乐会',11);
