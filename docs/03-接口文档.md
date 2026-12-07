# 阶段二：接口文档

> 作者：zhaoshibo　学号：24001050205　创建时间：2026-12-03

## 一、基础约定

| 项目 | 说明 |
|---|---|
| 本地地址 | `http://localhost:3000` |
| 接口前缀 | `/api` |
| 数据格式 | 请求与响应均为 `application/json`（验证码接口返回 SVG 字符串） |
| 字符编码 | UTF-8 |
| 跨域 | 后端已开启 CORS，允许前端独立部署 |
| 鉴权方式 | 请求头 `Authorization: Bearer <token>` |
| 分页参数 | `page` 默认 1，`size` 默认 10（最大 50） |
| 分页响应 | `{ total, page, size, list }` |

### 1.1 统一响应格式

成功：

```json
{ "code": 0, "message": "ok", "data": { } }
```

失败（`code` 与 HTTP 状态码一致）：

```json
{ "code": 400, "message": "参数错误", "data": null }
{ "code": 401, "message": "未登录或登录已过期", "data": null }
{ "code": 403, "message": "无权限访问", "data": null }
{ "code": 404, "message": "资源不存在", "data": null }
{ "code": 500, "message": "服务器内部错误", "data": null }
```

### 1.2 鉴权说明

- 登录 / 注册成功后返回 `token`，前端存入 `localStorage`。
- 需要登录的接口未携带 token 或 token 失效：返回 **401**，前端统一跳转登录页。
- 普通用户访问 `/api/admin/*`：返回 **403**（未登录返回 401）。

### 1.3 测试模式验证码

登录接口需要图形验证码。自动化接口测试时设置环境变量 `ZHAO_TEST_CAPTCHA=1`，此时固定使用 `captchaCode = "1234"`、`captchaId` 任意非空字符串即可通过；正常演示环境不设置该变量，必须使用 `/api/auth/captcha` 返回的真实验证码。

## 二、接口总览

| 模块 | 方法 | 路径 | 说明 | 鉴权 |
|---|---|---|---|---|
| 认证 | GET | /api/auth/captcha | 获取图形验证码 | 否 |
| 认证 | POST | /api/auth/register | 注册 | 否 |
| 认证 | POST | /api/auth/login | 登录，返回 token | 否 |
| 认证 | GET | /api/auth/me | 当前用户信息 | 是 |
| 认证 | POST | /api/auth/logout | 退出登录 | 是 |
| 分类 | GET | /api/categories | 分类列表 | 否 |
| 演出 | GET | /api/shows | 演出列表（分页/筛选/排序） | 否 |
| 演出 | GET | /api/shows/:id | 演出详情 | 否 |
| 演出 | GET | /api/shows/search | 关键词搜索 | 否 |
| 演出 | GET | /api/shows/:id/related | 相关推荐 | 否 |
| 订单 | POST | /api/orders | 创建订单 | 是 |
| 订单 | GET | /api/orders | 我的订单（分页） | 是 |
| 订单 | GET | /api/orders/:id | 订单详情 | 是 |
| 收藏 | GET | /api/favorites | 我的收藏 | 是 |
| 收藏 | POST | /api/favorites | 添加收藏 | 是 |
| 收藏 | DELETE | /api/favorites/:showId | 取消收藏 | 是 |
| 后台 | GET | /api/admin/stats | 仪表盘统计 | 管理员 |
| 后台 | GET | /api/admin/shows | 演出列表（搜索/分页） | 管理员 |
| 后台 | POST | /api/admin/shows | 新增演出 | 管理员 |
| 后台 | PUT | /api/admin/shows/:id | 修改演出 | 管理员 |
| 后台 | DELETE | /api/admin/shows/:id | 删除演出 | 管理员 |
| 后台 | GET | /api/admin/orders | 订单列表（搜索/分页） | 管理员 |
| 后台 | PUT | /api/admin/orders/:id | 修改订单状态 | 管理员 |
| 后台 | DELETE | /api/admin/orders/:id | 删除订单 | 管理员 |
| 后台 | GET | /api/admin/users | 用户列表（搜索/分页） | 管理员 |
| 后台 | PUT | /api/admin/users/:id | 启用/禁用用户 | 管理员 |
| 后台 | DELETE | /api/admin/users/:id | 删除用户 | 管理员 |
| 后台 | GET | /api/admin/categories | 分类列表 | 管理员 |
| 后台 | POST | /api/admin/categories | 新增分类 | 管理员 |
| 后台 | PUT | /api/admin/categories/:id | 修改分类 | 管理员 |
| 后台 | DELETE | /api/admin/categories/:id | 删除分类 | 管理员 |
| AI | POST | /api/ai/chat | AI 智能客服对话（注入真实在售演出上下文） | 否 |

## 三、认证接口

### 3.1 获取图形验证码

`GET /api/auth/captcha`

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "captchaId": "0f7c2c4e-6b1a-4f5e-9c2d-3a8b7c1d2e3f",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" ...>...</svg>"
  }
}
```

前端将 `svg` 直接插入登录页容器，5 分钟有效，刷新即重新获取。

### 3.2 注册

`POST /api/auth/register`

请求：

```json
{
  "username": "xiaozhao",
  "phone": "13800000001",
  "password": "123456",
  "nickname": "小赵"
}
```

响应 `200`：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 7,
      "username": "xiaozhao",
      "nickname": "小赵",
      "phone": "13800000001",
      "avatar": "",
      "role": "user",
      "status": 1,
      "created_at": "2026-12-03 15:20:00"
    }
  }
}
```

失败示例：用户名或手机号已存在返回 `400`。

```json
{ "code": 400, "message": "用户名已存在", "data": null }
```

### 3.3 登录

`POST /api/auth/login`

请求（`account` 支持用户名或手机号）：

```json
{
  "account": "13800000000",
  "password": "123456",
  "captchaId": "0f7c2c4e-6b1a-4f5e-9c2d-3a8b7c1d2e3f",
  "captchaCode": "a3k9"
}
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 2,
      "username": "13800000000",
      "nickname": "小赵",
      "phone": "13800000000",
      "avatar": "",
      "role": "user",
      "status": 1,
      "created_at": "2026-12-01 10:00:00"
    }
  }
}
```

失败：验证码错误 `400`；账号或密码错误 `400`；账号被禁用 `403`。

### 3.4 当前用户

`GET /api/auth/me`（需登录）

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 2,
    "username": "13800000000",
    "nickname": "小赵",
    "phone": "13800000000",
    "avatar": "",
    "role": "user",
    "status": 1,
    "created_at": "2026-12-01 10:00:00"
  }
}
```

### 3.5 退出登录

`POST /api/auth/logout`（需登录）

```json
{ "code": 0, "message": "ok", "data": null }
```

> JWT 为无状态 token，退出由前端清除本地 token；后端接口用于统一流程与日志。

## 四、演出与分类接口

### 4.1 演出列表

`GET /api/shows?page=1&size=8&categoryId=1&city=北京&sort=latest`

| 参数 | 必填 | 说明 |
|---|---|---|
| page | 否 | 页码，默认 1 |
| size | 否 | 每页条数，默认 8 |
| categoryId | 否 | 分类 ID |
| city | 否 | 城市 |
| sort | 否 | `latest`（默认）/ `priceAsc` / `priceDesc` |

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 12,
    "page": 1,
    "size": 8,
    "list": [
      {
        "id": 1,
        "title": "陈粒「一粒」十周年演唱会-北京站",
        "category_id": 1,
        "categoryName": "演唱会",
        "city": "北京",
        "venue": "国家体育馆",
        "show_time": "2026-12-20 19:30",
        "price_min": 380,
        "price_max": 1280,
        "cover": "/images/covers/damai/show-01.jpg",
        "status": 1,
        "views": 126
      }
    ]
  }
}
```

### 4.2 演出详情

`GET /api/shows/1`

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 1,
    "title": "陈粒「一粒」十周年演唱会-北京站",
    "category_id": 1,
    "categoryName": "演唱会",
    "city": "北京",
    "venue": "国家体育馆",
    "show_time": "2026-12-20 19:30",
    "price_min": 380,
    "price_max": 1280,
    "cover": "/images/covers/damai/show-01.jpg",
    "description": "陈粒十周年巡回演唱会，精选历年代表作与全新舞台。",
    "status": 1,
    "views": 127,
    "created_at": "2026-12-01 10:00:00"
  }
}
```

不存在返回 `404`。

### 4.3 搜索

`GET /api/shows/search?kw=演唱会&page=1&size=8`

按标题、场馆、城市模糊匹配，响应结构同 4.1。

### 4.4 相关推荐

`GET /api/shows/1/related`

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 3,
      "title": "林俊杰 JJ20 世界巡回演唱会-北京站",
      "cover": "/images/covers/damai/show-03.jpg",
      "price_min": 480,
      "city": "北京"
    }
  ]
}
```

### 4.5 分类列表

`GET /api/categories`

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "id": 1, "name": "演唱会", "icon": "/assets/img/icons/cat-1.svg", "sort": 1 },
    { "id": 2, "name": "音乐节", "icon": "/assets/img/icons/cat-2.svg", "sort": 2 }
  ]
}
```

## 五、订单接口（需登录）

### 5.1 创建订单

`POST /api/orders`

请求：

```json
{
  "showId": 1,
  "sessionTime": "2026-12-20 19:30",
  "ticketType": "看台 380 元",
  "quantity": 2
}
```

服务端根据演出价格计算单价与总额，生成订单号，初始状态 `pending`。

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "id": 11,
    "order_no": "ZS202612031530001234",
    "user_id": 2,
    "show_id": 1,
    "session_time": "2026-12-20 19:30",
    "ticket_type": "看台 380 元",
    "quantity": 2,
    "unit_price": 380,
    "amount": 760,
    "status": "pending",
    "created_at": "2026-12-03 15:30:00"
  }
}
```

### 5.2 我的订单

`GET /api/orders?page=1&size=10`（需登录）

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 2,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 11,
        "order_no": "ZS202612031530001234",
        "show_id": 1,
        "showTitle": "陈粒「一粒」十周年演唱会-北京站",
        "cover": "/images/covers/damai/show-01.jpg",
        "session_time": "2026-12-20 19:30",
        "ticket_type": "看台 380 元",
        "quantity": 2,
        "amount": 760,
        "status": "pending",
        "created_at": "2026-12-03 15:30:00"
      }
    ]
  }
}
```

### 5.3 订单详情

`GET /api/orders/11`（需登录，只能查看自己的订单）

响应结构同 5.2 的单条数据。

## 六、收藏接口（需登录）

### 6.1 我的收藏

`GET /api/favorites`

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": 1,
      "show_id": 1,
      "title": "陈粒「一粒」十周年演唱会-北京站",
      "cover": "/images/covers/damai/show-01.jpg",
      "city": "北京",
      "price_min": 380,
      "created_at": "2026-12-02 09:00:00"
    }
  ]
}
```

### 6.2 添加收藏

`POST /api/favorites`

```json
{ "showId": 1 }
```

成功 `{ "code": 0, "message": "ok", "data": null }`；重复收藏返回 `400 已收藏该演出`。

### 6.3 取消收藏

`DELETE /api/favorites/1`

成功 `{ "code": 0, "message": "ok", "data": null }`。

## 七、后台接口（需管理员）

### 7.1 仪表盘统计

`GET /api/admin/stats`

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "totals": { "users": 6, "shows": 12, "orders": 10, "sales": 12860 },
    "orderTrend": [
      { "date": "2026-11-27", "count": 1, "amount": 760 },
      { "date": "2026-11-28", "count": 2, "amount": 1560 }
    ],
    "categorySales": [
      { "name": "演唱会", "count": 4, "amount": 6200 }
    ],
    "userGrowth": [
      { "date": "2026-11-27", "count": 0 },
      { "date": "2026-11-28", "count": 1 }
    ]
  }
}
```

> 图表数据全部来自真实 SQL 聚合，前端 ECharts 直接使用。

### 7.2 演出管理

| 操作 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 列表 | GET | /api/admin/shows?page=1&size=10&kw= | 含下架演出，标题模糊搜索 |
| 新增 | POST | /api/admin/shows | 请求体见下 |
| 修改 | PUT | /api/admin/shows/:id | 字段同新增 |
| 删除 | DELETE | /api/admin/shows/:id | 有关联订单时返回 400 |

新增 / 修改请求体：

```json
{
  "title": "新演出测试",
  "categoryId": 1,
  "city": "北京",
  "venue": "测试场馆",
  "showTime": "2027-01-01 19:30",
  "priceMin": 180,
  "priceMax": 680,
  "cover": "/images/covers/show-12.svg",
  "description": "用于接口测试的演出。",
  "status": 1
}
```

新增响应：

```json
{ "code": 0, "message": "ok", "data": { "id": 13 } }
```

### 7.3 订单管理

| 操作 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 列表 | GET | /api/admin/orders?page=1&size=10&kw=&status=paid | 订单号/演出名搜索，状态筛选 |
| 改状态 | PUT | /api/admin/orders/:id | 请求体 `{ "status": "paid" }` |
| 删除 | DELETE | /api/admin/orders/:id | — |

### 7.4 用户管理

| 操作 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 列表 | GET | /api/admin/users?page=1&size=10&kw= | 昵称/手机号搜索 |
| 启用禁用 | PUT | /api/admin/users/:id | 请求体 `{ "status": 0 }`，不能修改角色 |
| 删除 | DELETE | /api/admin/users/:id | 不能删除当前登录管理员 |

### 7.5 分类管理

| 操作 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 列表 | GET | /api/admin/categories?page=1&size=10&kw= | 分类名 / 图标模糊搜索，分页返回，每项含 `showCount`（该分类下演出数量） |
| 新增 | POST | /api/admin/categories | `{ "name": "儿童剧", "icon": "", "sort": 8 }` |
| 修改 | PUT | /api/admin/categories/:id | 字段同新增 |
| 删除 | DELETE | /api/admin/categories/:id | 分类下有演出时返回 400 |

> 列表响应结构（与演出/订单/用户列表一致）：
> ```json
> { "code": 0, "message": "ok", "data": { "total": 7, "page": 1, "size": 10, "list": [ { "id": 1, "name": "演唱会", "icon": "icon-concert", "sort": 1, "createdAt": "2026-12-07 11:25:11", "showCount": 12 } ] } }
> ```

## 八、AI 智能客服接口

### 8.1 智能客服对话

`POST /api/ai/chat`

无需鉴权。后端将站点当前真实在售演出（`shibo_shows` 中 `status=1`，按开演时间升序取前 8 条）作为上下文注入 system prompt，再调用大模型（或未配置 Key 时走演示模式本地规则引擎）回答购票相关问题。前端密钥零接触，Key 仅在后端 `process.env` 读取。

请求：

```json
{
  "message": "最近有什么演唱会？",
  "history": [
    { "role": "user", "content": "怎么买票？" },
    { "role": "assistant", "content": "登录后进入演出详情页……" }
  ]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| message | 是 | 用户问题，trim 后 1–500 字符，空返回 400 |
| history | 否 | 历史对话，仅保留最近 10 条 user/assistant，单条截断 800 字符 |

响应 `200`：

```json
{
  "code": 0,
  "message": "AI 回复成功",
  "data": {
    "reply": "为你整理了当前正在热卖的演出：\n1. 《敦煌数字艺术展……》……",
    "provider": "demo",
    "model": "本地规则引擎（未配置大模型）",
    "configured": false,
    "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 },
    "shows": [
      { "id": 11, "title": "敦煌数字艺术展「文明的印记」· 杭州", "categoryName": "展览", "city": "杭州", "venue": "杭州美术馆", "showTime": "2026-12-05 10:00", "priceMin": 68 }
    ]
  }
}
```

| 字段 | 说明 |
|---|---|
| reply | AI 回答文本 |
| provider | `llm`（真实大模型）/ `demo`（演示模式） |
| model | 实际使用的模型名；演示模式为「本地规则引擎（未配置大模型）」 |
| configured | 是否已配置 `LLM_API_KEY`（前端据此显示徽标） |
| usage | token 消耗统计（演示模式为 0） |
| shows | 前 3 条真实在售演出，供前端渲染上下文卡片 |

**限流**：每 IP 每分钟最多 30 次，超限返回 `429 提问过于频繁，请 N 秒后再试`。后端异常返回 `502`。

> 大模型配置见 `backend/.env.example`：`LLM_API_KEY`、`LLM_BASE_URL`（默认硅基流动，兼容阿里云百炼 / 火山引擎 Ark）、`LLM_MODEL`、`LLM_TIMEOUT`。留空自动进入演示模式，填入 Key 即切换真实大模型，前端无需改动。

## 九、错误码汇总

| HTTP / code | 场景 |
|---|---|
| 400 | 参数缺失、格式错误、验证码错误、重复收藏、关联数据存在 |
| 401 | 未携带 token、token 失效、账号不存在 |
| 403 | 账号被禁用、普通用户访问后台 |
| 404 | 演出 / 订单 / 用户 / 分类不存在 |
| 429 | AI 接口每 IP 每分钟请求超限（限流） |
| 500 | 未捕获的服务器异常 |
| 502 | AI 大模型调用失败或超时 |

## 十、接口测试

- 自动化测试脚本：`backend/scripts/api-test.js`
- 执行：`cd backend && npm run test:api`
- 测试结果 JSON：`docs/testing/api-test-result.json`
- 可视化报告：`docs/testing/接口测试报告.html`
- 测试截图与 Apifox / Postman 复现步骤见 `docs/04-接口测试报告.md`
