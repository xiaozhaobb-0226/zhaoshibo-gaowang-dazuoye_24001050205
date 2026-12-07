# 阶段二：数据库设计文档

> 作者：zhaoshibo　学号：24001050205　创建时间：2026-12-03

## 一、设计目标与选型

| 项目 | 说明 |
|---|---|
| 后端路径 | 路径 A（真实后端 + 真实数据库） |
| 数据库 | SQLite 3，数据库文件 `backend/data/shibo-damai.db` |
| 访问方式 | Node.js 内置 `node:sqlite` 的 `DatabaseSync`（无需原生编译依赖） |
| 建表脚本 | `backend/src/db/init.sql`（本项目的建表 SQL 导出文件） |
| 初始化命令 | `cd backend && npm run db:init` |
| 字符编码 | UTF-8 |
| 外键 | 已开启 `PRAGMA foreign_keys = ON` |

选择 SQLite 的原因：真实关系型数据库、支持事务与外键、单文件便于答辩演示和迁移；数据规模小，无需独立数据库服务。

## 二、实体关系（ER）

```mermaid
erDiagram
    shibo_users ||--o{ shibo_orders : "下单"
    shibo_users ||--o{ shibo_favorites : "收藏"
    shibo_categories ||--o{ shibo_shows : "归类"
    shibo_shows ||--o{ shibo_orders : "被购买"
    shibo_shows ||--o{ shibo_favorites : "被收藏"

    shibo_users {
        INTEGER id PK
        TEXT username UK
        TEXT password_hash
        TEXT nickname
        TEXT phone UK
        TEXT role
        INTEGER status
    }
    shibo_categories {
        INTEGER id PK
        TEXT name UK
        TEXT icon
        INTEGER sort
    }
    shibo_shows {
        INTEGER id PK
        TEXT title
        INTEGER category_id FK
        TEXT city
        TEXT venue
        TEXT show_time
        REAL price_min
        REAL price_max
        INTEGER status
        INTEGER views
    }
    shibo_orders {
        INTEGER id PK
        TEXT order_no UK
        INTEGER user_id FK
        INTEGER show_id FK
        TEXT session_time
        TEXT ticket_type
        INTEGER quantity
        REAL amount
        TEXT status
    }
    shibo_favorites {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER show_id FK
    }
```

关系说明：

- 一个分类包含多场演出（`shibo_categories` 1–N `shibo_shows`）。
- 一个用户可下多个订单，一场演出可被多个订单购买（`shibo_users` 1–N `shibo_orders`，`shibo_shows` 1–N `shibo_orders`）。
- 用户与演出是多对多收藏关系，通过 `shibo_favorites` 关联表实现，并用 `UNIQUE(user_id, show_id)` 防止重复收藏。

## 三、表结构明细

### 3.1 shibo_users（用户表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 用户 ID |
| username | TEXT | NOT NULL, UNIQUE | 登录用户名 |
| password_hash | TEXT | NOT NULL | bcrypt 加密后的密码，绝不存明文 |
| nickname | TEXT | NOT NULL | 昵称 |
| phone | TEXT | NOT NULL, UNIQUE | 手机号，可用于登录 |
| avatar | TEXT | DEFAULT '' | 头像路径 |
| role | TEXT | NOT NULL, DEFAULT 'user', CHECK(user/admin) | 角色，admin 可进后台 |
| status | INTEGER | NOT NULL, DEFAULT 1 | 1 正常，0 禁用 |
| created_at | TEXT | NOT NULL, DEFAULT 当前时间 | 注册时间 |

### 3.2 shibo_categories（分类表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 分类 ID |
| name | TEXT | NOT NULL, UNIQUE | 分类名（演唱会、话剧音乐剧等） |
| icon | TEXT | DEFAULT '' | 分类图标路径 |
| sort | INTEGER | NOT NULL, DEFAULT 0 | 排序值，越小越靠前 |
| created_at | TEXT | NOT NULL, DEFAULT 当前时间 | 创建时间 |

### 3.3 shibo_shows（演出表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 演出 ID，详情页 URL 参数 |
| title | TEXT | NOT NULL | 演出标题 |
| category_id | INTEGER | NOT NULL, FK → shibo_categories(id) | 所属分类 |
| city | TEXT | NOT NULL | 城市 |
| venue | TEXT | NOT NULL | 场馆 |
| show_time | TEXT | NOT NULL | 演出时间 |
| price_min | REAL | NOT NULL | 最低票价 |
| price_max | REAL | NOT NULL | 最高票价 |
| cover | TEXT | DEFAULT '' | 封面图本地路径 |
| description | TEXT | DEFAULT '' | 演出介绍 |
| status | INTEGER | NOT NULL, DEFAULT 1 | 1 在售，0 下架 |
| views | INTEGER | NOT NULL, DEFAULT 0 | 浏览量，详情接口原子递增 |
| created_at | TEXT | NOT NULL, DEFAULT 当前时间 | 创建时间 |

### 3.4 shibo_orders（订单表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 订单 ID |
| order_no | TEXT | NOT NULL, UNIQUE | 订单号 |
| user_id | INTEGER | NOT NULL, FK → shibo_users(id) | 下单用户 |
| show_id | INTEGER | NOT NULL, FK → shibo_shows(id) | 演出 |
| session_time | TEXT | NOT NULL | 场次时间 |
| ticket_type | TEXT | NOT NULL | 票档类型 |
| quantity | INTEGER | NOT NULL | 购买数量 |
| unit_price | REAL | NOT NULL | 下单时单价（快照） |
| amount | REAL | NOT NULL | 订单总金额 |
| status | TEXT | NOT NULL, DEFAULT 'pending', CHECK(pending/paid/cancelled/refunded) | 订单状态 |
| created_at | TEXT | NOT NULL, DEFAULT 当前时间 | 下单时间 |

> 单价与金额在下单时写入订单表，而不是只关联演出价格，保证演出调价后历史订单金额不变（价格快照）。

### 3.5 shibo_favorites（收藏表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 收藏 ID |
| user_id | INTEGER | NOT NULL, FK → shibo_users(id) ON DELETE CASCADE | 用户 |
| show_id | INTEGER | NOT NULL, FK → shibo_shows(id) ON DELETE CASCADE | 演出 |
| created_at | TEXT | NOT NULL, DEFAULT 当前时间 | 收藏时间 |

联合唯一约束：`UNIQUE(user_id, show_id)`，同一用户不能重复收藏同一演出。

## 四、索引设计

| 索引 | 字段 | 用途 |
|---|---|---|
| idx_shows_category | shibo_shows(category_id) | 按分类筛选列表 |
| idx_shows_city | shibo_shows(city) | 按城市筛选 |
| idx_shows_status | shibo_shows(status) | 只查在售演出 |
| idx_orders_user | shibo_orders(user_id) | 我的订单 |
| idx_orders_show | shibo_orders(show_id) | 按演出统计销量 |
| idx_orders_status | shibo_orders(status) | 后台按状态筛选 |
| idx_favorites_user | shibo_favorites(user_id) | 我的收藏 |

## 五、初始化与验证

```bash
cd backend
npm install
npm run db:init      # 执行 init.sql 并写入演示数据
npm run test:api     # 自动接口测试，报告输出到 docs/testing/
```

验证表与数据：

```bash
node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('backend/data/shibo-damai.db');for(const t of ['shibo_users','shibo_categories','shibo_shows','shibo_orders','shibo_favorites']){console.log(t, db.prepare('SELECT COUNT(*) c FROM '+t).get().c)}"
```

## 六、演示数据说明

| 表 | 数量 | 说明 |
|---|---|---|
| shibo_users | 6 | 1 个管理员 admin / 123456，5 个普通用户，含演示账号 13800000000 / 123456 |
| shibo_categories | 7 | 演唱会、音乐节、Livehouse、话剧音乐剧、脱口秀、展览、相声 |
| shibo_shows | 12 | 覆盖 7 个分类与北京/上海/广州/深圳/杭州，时间 2026-12 至 2027-03 |
| shibo_orders | 10 | 分布在最近 7 天，状态含 paid / pending / cancelled，供仪表盘聚合 |
| shibo_favorites | 4 | 演示个人中心收藏列表 |

## 七、答辩要点

1. **为什么用真实数据库**：路径 A 要求数据落库，列表、搜索、分页、统计都由 SQL 完成，而不是前端写死 JSON。
2. **为什么收藏单独建表**：用户与演出是多对多关系，需要关联表 + 联合唯一约束防止重复收藏。
3. **为什么订单存单价快照**：演出价格可能调整，历史订单必须保留下单时价格，避免金额被篡改或变动。
4. **外键与级联**：订单保留用户与演出外键，不允许随意删除；收藏表使用级联删除，删除用户或演出时自动清理收藏。
5. **鉴权数据流**：密码只存 bcrypt 哈希；登录签发 JWT，接口从 token 解析用户 ID，绝不信任前端传入的 userId。
