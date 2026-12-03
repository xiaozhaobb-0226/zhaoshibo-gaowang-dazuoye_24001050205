-- 文件：src/db/init.sql
-- 作者：zhaoshibo
-- 学号：24001050205
-- 创建时间：2026-12-03
-- 功能：大麦网课程项目 SQLite 建表脚本（导出用），包含 5 张业务表与全部索引

PRAGMA foreign_keys = OFF;

-- 按外键依赖倒序删除旧表，保证可重复初始化
DROP TABLE IF EXISTS shibo_favorites;
DROP TABLE IF EXISTS shibo_orders;
DROP TABLE IF EXISTS shibo_shows;
DROP TABLE IF EXISTS shibo_categories;
DROP TABLE IF EXISTS shibo_users;

PRAGMA foreign_keys = ON;

-- 1. 用户表
CREATE TABLE shibo_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  avatar TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. 分类表
CREATE TABLE shibo_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  icon TEXT DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 3. 演出表
CREATE TABLE shibo_shows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES shibo_categories(id),
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  show_time TEXT NOT NULL,
  price_min REAL NOT NULL,
  price_max REAL NOT NULL,
  cover TEXT DEFAULT '',
  description TEXT DEFAULT '',
  status INTEGER NOT NULL DEFAULT 1,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 4. 订单表
CREATE TABLE shibo_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES shibo_users(id),
  show_id INTEGER NOT NULL REFERENCES shibo_shows(id),
  session_time TEXT NOT NULL,
  ticket_type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled', 'refunded')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 5. 收藏表（用户与演出多对多，联合唯一防止重复收藏）
CREATE TABLE shibo_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES shibo_users(id) ON DELETE CASCADE,
  show_id INTEGER NOT NULL REFERENCES shibo_shows(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE (user_id, show_id)
);

-- 索引：列表筛选、我的订单、后台统计
CREATE INDEX idx_shows_category ON shibo_shows(category_id);
CREATE INDEX idx_shows_city ON shibo_shows(city);
CREATE INDEX idx_shows_status ON shibo_shows(status);
CREATE INDEX idx_orders_user ON shibo_orders(user_id);
CREATE INDEX idx_orders_show ON shibo_orders(show_id);
CREATE INDEX idx_orders_status ON shibo_orders(status);
CREATE INDEX idx_favorites_user ON shibo_favorites(user_id);
