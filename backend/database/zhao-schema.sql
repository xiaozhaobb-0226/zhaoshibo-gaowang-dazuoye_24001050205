-- 姓名：赵士渤；学号：24001050205；时间：2026-12-14
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS zhao_categories (
  zhao_id TEXT PRIMARY KEY,
  zhao_name TEXT NOT NULL UNIQUE CHECK(length(zhao_name) BETWEEN 1 AND 40),
  zhao_sort INTEGER NOT NULL DEFAULT 0 CHECK(zhao_sort >= 0)
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_users (
  zhao_id TEXT PRIMARY KEY,
  zhao_username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  zhao_email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  zhao_display_name TEXT NOT NULL,
  zhao_password_salt TEXT NOT NULL,
  zhao_password_hash TEXT NOT NULL,
  zhao_role TEXT NOT NULL DEFAULT 'user' CHECK(zhao_role IN ('user', 'admin')),
  zhao_active INTEGER NOT NULL DEFAULT 1 CHECK(zhao_active IN (0, 1)),
  zhao_created_at TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_venues (
  zhao_id TEXT PRIMARY KEY,
  zhao_type TEXT NOT NULL CHECK(zhao_type IN ('cinema', 'venue')),
  zhao_name TEXT NOT NULL,
  zhao_city TEXT NOT NULL,
  zhao_district TEXT NOT NULL,
  zhao_brand TEXT NOT NULL,
  zhao_address TEXT NOT NULL,
  zhao_distance_m INTEGER NOT NULL CHECK(zhao_distance_m >= 0),
  zhao_price_cents INTEGER NOT NULL CHECK(zhao_price_cents >= 0),
  zhao_member_price_cents INTEGER CHECK(zhao_member_price_cents >= 0),
  zhao_recommended INTEGER NOT NULL DEFAULT 0 CHECK(zhao_recommended IN (0, 1)),
  zhao_offers TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(zhao_offers) AND json_type(zhao_offers) = 'array'),
  zhao_services TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(zhao_services) AND json_type(zhao_services) = 'array'),
  zhao_description TEXT NOT NULL,
  zhao_hours TEXT NOT NULL,
  zhao_created_at TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_events (
  zhao_id TEXT PRIMARY KEY,
  zhao_category_id TEXT NOT NULL REFERENCES zhao_categories(zhao_id) ON DELETE RESTRICT,
  zhao_venue_id TEXT REFERENCES zhao_venues(zhao_id) ON DELETE RESTRICT,
  zhao_kind TEXT NOT NULL DEFAULT 'event' CHECK(zhao_kind IN ('event', 'movie')),
  zhao_title TEXT NOT NULL,
  zhao_tag TEXT NOT NULL,
  zhao_image TEXT NOT NULL,
  zhao_price_cents INTEGER NOT NULL CHECK(zhao_price_cents >= 0),
  zhao_city TEXT NOT NULL,
  zhao_venue_text TEXT NOT NULL,
  zhao_date TEXT,
  zhao_description TEXT NOT NULL,
  zhao_badge TEXT NOT NULL DEFAULT '',
  zhao_extra TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(zhao_extra) AND json_type(zhao_extra) = 'object'),
  zhao_created_at TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_live_posts (
  zhao_id TEXT PRIMARY KEY,
  zhao_author_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE RESTRICT,
  zhao_event_id TEXT NOT NULL REFERENCES zhao_events(zhao_id) ON DELETE RESTRICT,
  zhao_category_id TEXT NOT NULL REFERENCES zhao_categories(zhao_id) ON DELETE RESTRICT,
  zhao_title TEXT NOT NULL,
  zhao_body TEXT NOT NULL,
  zhao_image TEXT NOT NULL,
  zhao_likes INTEGER NOT NULL DEFAULT 0 CHECK(zhao_likes >= 0),
  zhao_top INTEGER NOT NULL DEFAULT 0 CHECK(zhao_top IN (0, 1)),
  zhao_extra TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(zhao_extra) AND json_type(zhao_extra) = 'object'),
  zhao_created_at TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_favorites (
  zhao_user_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE CASCADE,
  zhao_event_id TEXT NOT NULL REFERENCES zhao_events(zhao_id) ON DELETE CASCADE,
  zhao_created_at TEXT NOT NULL,
  PRIMARY KEY (zhao_user_id, zhao_event_id)
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_sessions (
  zhao_token_hash TEXT PRIMARY KEY,
  zhao_user_id TEXT NOT NULL REFERENCES zhao_users(zhao_id) ON DELETE CASCADE,
  zhao_expires_at INTEGER NOT NULL CHECK(zhao_expires_at >= 0),
  zhao_created_at TEXT NOT NULL
) STRICT;
CREATE TABLE IF NOT EXISTS zhao_config (
  zhao_key TEXT PRIMARY KEY,
  zhao_value TEXT NOT NULL CHECK(json_valid(zhao_value))
) STRICT;
CREATE INDEX IF NOT EXISTS zhao_events_category_city ON zhao_events(zhao_category_id, zhao_city);
CREATE INDEX IF NOT EXISTS zhao_events_venue ON zhao_events(zhao_venue_id);
CREATE INDEX IF NOT EXISTS zhao_venues_city_type ON zhao_venues(zhao_city, zhao_type);
CREATE INDEX IF NOT EXISTS zhao_posts_author ON zhao_live_posts(zhao_author_id);
CREATE INDEX IF NOT EXISTS zhao_sessions_expiry ON zhao_sessions(zhao_expires_at);
