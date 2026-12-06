# agents.md — 项目开发规则

> 项目：大麦网移动端（课程作业）
> 作者：zhaoshibo　学号：24001050205　创建时间：2026-12-03
> 本文件约束所有开发与 AI 辅助生成代码的命名、目录与代码风格。

## 1. 技术栈与强制约束

- 前端：HTML5 + CSS3 + 原生 JavaScript（ES6+），使用 Flex / Grid 布局。
- 后端：Node.js + Express + SQLite（路径 A：真实后端 + 真实数据库）。
- 禁止使用 Vue、React、jQuery、Bootstrap、任何 UI 组件库与 CSS 框架。
- 禁止任何 CDN 链接；图片、图标、字体必须存放在 `frontend/images/`、`frontend/fonts/` 本地目录。
- 允许的第三方库（必须本地引入）：ECharts、Swiper、animate.css、iconfont 字体文件。
- 禁止使用带文字的截图充当页面图片。
- 每个文件头部必须包含作者、学号、创建时间注释。

## 2. 命名约定（本人拼音前缀）

统一使用姓名拼音前缀：CSS 类名用 `zhao-`，JS 变量与函数用 `zhao` 驼峰，数据库表名用 `shibo_`。

| 类型 | 规则 | 示例 |
|---|---|---|
| CSS 类名 | `zhao-` 前缀 + BEM 风格 | `.zhao-header`、`.zhao-card`、`.zhao-card__title`、`.zhao-btn--primary` |
| CSS 自定义属性 | `--zhao-` 前缀 | `--zhao-primary`、`--zhao-radius` |
| DOM id | `zhao` 驼峰 | `id="zhaoBanner"`、`id="zhaoShowList"` |
| JS 变量 | `zhao` 驼峰 | `zhaoTokens`、`zhaoCurrentPage` |
| JS 函数 | `zhao` + 动词驼峰 | `zhaoFetchShows()`、`zhaoRenderList()`、`zhaoCheckLogin()` |
| JS 常量 | `ZHAO_` 大写蛇形 | `ZHAO_API_BASE`、`ZHAO_PAGE_SIZE` |
| 数据库表 | `shibo_` 前缀 + 复数 | `shibo_users`、`shibo_shows`、`shibo_orders` |
| 数据库字段 | 小写下划线 | `password_hash`、`created_at` |
| HTML 文件名 | 小写，语义化 | `index.html`、`list.html`、`detail.html`、`order.html` |
| 资源文件 | 小写短横线 | `show-cover-01.jpg`、`icon-ticket.svg` |

> 说明：不得出现无前缀的业务类名、业务变量、业务函数与业务表名。

## 3. 目录约定

```
大麦网-赵士渤-24001050205/
├── frontend/                 # 前端（表现层）
│   ├── index.html            # 首页（一级）
│   ├── list.html             # 演出列表（二级）
│   ├── detail.html           # 演出详情（三级）
│   ├── search.html           # 搜索页
│   ├── order.html            # 确认订单（三级）
│   ├── login.html            # 登录
│   ├── register.html         # 注册
│   ├── profile.html          # 个人中心
│   ├── about.html            # 关于/帮助
│   ├── admin/                # 后台管理页面（单独计算）
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── shows.html
│   │   ├── orders.html
│   │   ├── users.html
│   │   └── categories.html
│   └── 静态资源
│       ├── css/zhaoshibo.css   # 全站唯一外部样式
│       ├── js/                 # config、common 与各页面脚本
│       ├── images/             # banners、covers、favicon
│       ├── fonts/              # Remix iconfont（本地 woff2 + css）
│       └── data/               # 路径 C 预留（本项目路径 A，不使用）
├── backend/                  # 后端（数据层 + 接口层）
│   ├── src/
│   │   ├── app.js            # Express 应用装配
│   │   ├── server.js         # 启动入口
│   │   ├── db/               # db.js、init.sql、seed.js
│   │   ├── routes/           # auth.js、shows.js、orders.js、favorites.js、admin.js
│   │   ├── controllers/      # 各路由处理函数
│   │   ├── middleware/       # auth.js、admin.js、error.js
│   │   └── utils/            # 响应封装、token、校验
│   ├── data/                 # SQLite 数据库文件（不提交）
│   ├── uploads/              # 后台上传的图片（本地存储）
│   ├── package.json
│   └── .env.example
├── docs/                     # 文档
│   ├── 01-选题与页面规划.md
│   ├── 02-数据库设计.md
│   ├── 03-接口文档.md
│   ├── 04-接口测试报告.md
│   ├── 05-前台页面开发.md
│   ├── frontend-screenshots/  # 页面与效果截图
│   ├── reference/            # 模仿对象截图
│   ├── prompts/              # AI 提示词记录
│   └── testing/              # 接口测试结果与报告
├── agents.md                 # 本文件
├── README.md
└── .gitignore
```

## 4. 代码风格

### 4.1 HTML

- 使用 HTML5 语义标签：`header`、`nav`、`main`、`section`、`article`、`footer`。
- 必须有 `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">`。
- 缩进 2 个空格；属性使用双引号；图片必须有 `alt`。
- 每页结构完整：页头、主体、页脚。
- 脚本统一使用 `<script type="module" src="...">`，禁止内联大段脚本。

### 4.2 CSS

- 使用 CSS 自定义属性定义主题色、圆角、阴影。
- 布局优先 Flex / Grid，禁止使用 `float` 做布局。
- 移动端宽高、字号使用 `rem` / `vw` 等相对单位；容器最大宽度 480px 居中。
- 类名遵循 `zhao-` 前缀 + BEM；禁止使用标签选择器做业务样式（重置样式除外）。

### 4.3 JavaScript

- 使用 `const` / `let`，禁止 `var`。
- 异步请求统一使用 `async/await` + `fetch`。
- 字符串使用单引号，语句末尾加分号。
- 变量、函数必须带 `zhao` 前缀；模块内私有工具函数同样遵守。
- 统一封装请求函数，自动附带 token，统一处理 401 跳转登录。
- 所有 DOM 操作使用 `querySelector` / `classList` / `dataset` / `innerHTML`，事件使用 `addEventListener`。

### 4.4 后端

- 统一响应结构 `{ code, message, data }`；错误场景返回正确的 HTTP 状态码（400/401/403/404/500）。
- 路由、控制器、数据库访问分层，禁止在路由中直接拼接 SQL。
- 所有 SQL 使用参数化查询，禁止字符串拼接，防止 SQL 注入。
- 用户身份一律从 token 解析，禁止从请求参数读取 `userId`。
- 密码使用 bcryptjs 哈希；日志与响应中不得出现密码、token 明文。

## 5. 文件头注释模板

HTML：

```html
<!--
  文件：index.html
  功能：首页
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
-->
```

CSS / JavaScript：

```css
/*
  文件：base.css
  功能：全局基础样式
  作者：zhaoshibo
  学号：24001050205
  创建时间：2026-12-03
*/
```

SQL：

```sql
-- 文件：init.sql
-- 功能：数据库建表与初始化
-- 作者：zhaoshibo
-- 学号：24001050205
-- 创建时间：2026-12-03
```

## 6. Git 规范

- 主分支 `main`，每完成一个可运行功能提交一次。
- 提交信息格式：`类型(范围): 描述`，类型取 `feat` / `fix` / `docs` / `style` / `refactor` / `chore`。
- 示例：`feat(frontend): 完成首页轮播与推荐列表`、`fix(auth): 修复 token 过期未跳转登录`。
- 禁止一次性提交全部代码；禁止提交 `node_modules/`、`.env`、数据库文件。

## 7. AI 辅助开发约定

- 每次使用 AI 生成代码，须在 `docs/prompts/` 记录提示词、生成内容摘要与人工修改说明。
- AI 生成代码必须经过人工验证：浏览器实际运行、F12 检查、接口联调通过后方可提交。
- 对 AI 生成的关键代码，在项目报告中说明验证与修改过程。
