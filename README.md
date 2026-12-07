# 大麦网移动端（课程作业）

> 作者：zhaoshibo　学号：24001050205　创建时间：2026-12-03

## 仓库地址

- Gitee：https://gitee.com/xiaozhaobb/zhaoshibo-gaowang-dazuoye_24001050205
- GitHub：https://github.com/xiaozhaobb-0226/zhaoshibo-gaowang-dazuoye_24001050205

## 项目概况

本项目模仿大麦网移动端 H5，实现一个演出票务网站：用户可以浏览演出、按分类与城市筛选、搜索、查看详情、选择场次票档下单，并在个人中心管理订单与收藏；管理员可在后台管理演出、订单、用户、分类，并通过仪表盘查看经营数据。

- 端：移动端（设计基准宽度 375px，容器最大 480px）
- 后端路径：路径 A（Node.js + Express + SQLite 真实数据库）
- 前台页面：10 页；后台管理：6 页（单独计算）

## 技术架构

| 层次 | 技术 |
|---|---|
| 表现层 | HTML5、CSS3（Flex/Grid、transition/animation）、原生 JavaScript（ES6+）、Canvas |
| 数据交互 | fetch + JSON、RESTful 接口、JWT 鉴权、localStorage 登录态 |
| 接口层 | Node.js 22+、Express 4 |
| 数据层 | SQLite（Node 内置 `node:sqlite`），bcryptjs 密码哈希，svg-captcha 图形验证码 |
| 可视化 | ECharts（本地文件，后台仪表盘） |
| 大模型 | 后端代理调用 OpenAI 兼容接口，实现 AI 智能客服（注入站点真实在售演出作 RAG 上下文；无 Key 时降级演示模式） |

> 不使用 Vue / React / jQuery / Bootstrap / UI 组件库 / CSS 框架，不使用任何 CDN，图片、图标、字体全部本地化。

## 目录结构

```
├── frontend/           # 前端页面与静态资源
│   ├── index.html      # 首页
│   ├── list.html       # 演出列表
│   ├── detail.html     # 演出详情
│   ├── search.html     # 搜索
│   ├── order.html      # 确认订单
│   ├── login.html      # 登录
│   ├── register.html   # 注册
│   ├── profile.html    # 个人中心
│   ├── about.html      # 关于/帮助
│   ├── ai.html         # AI 智能客服（阶段五）
│   ├── css/            # zhaoshibo.css（全站统一样式）
│   ├── js/             # config、common 与各页面脚本
│   ├── images/         # banners、covers、favicon（全部本地）
│   ├── fonts/          # Remix iconfont（本地 woff2 + css）
│   ├── data/           # 路径 C 预留
│   └── admin/          # 后台管理页面（阶段五）
├── backend/            # Express + SQLite 后端
│   ├── src/            # 应用、路由、控制器、中间件、数据库脚本
│   ├── data/           # SQLite 数据库文件（本地生成，不提交）
│   └── uploads/        # 后台上传图片
├── docs/               # 规划文档、原型截图、提示词记录
├── agents.md           # 命名、目录、代码风格规则
└── README.md
```

## 本地运行

### 环境要求

- Node.js 22 及以上
- 现代浏览器（Chrome / Edge）

### 启动步骤

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
npm install

# 3. 复制环境变量模板并填写（大模型 Key 可选）
copy .env.example .env

# 4. 初始化数据库并写入演示数据
npm run db:init

# 5. 启动服务（同时托管前端静态页面）
npm run dev
```

浏览器访问 `http://localhost:3000`，后台访问 `http://localhost:3000/admin/login.html`。

### 默认演示账号

| 角色 | 账号 | 密码 |
|---|---|---|
| 普通用户 | 13800000000 | 123456 |
| 管理员 | admin | 123456 |

> 首次启动若数据库不存在，`npm run db:init` 会自动建表并写入演示数据。

## 接口约定

- 统一前缀：`/api`
- 统一响应：`{ "code": 0, "message": "ok", "data": ... }`
- 鉴权方式：请求头 `Authorization: Bearer <token>`
- 未登录或 token 失效返回 `401`，前端统一跳转登录页并携带回跳地址。

详细接口见 [docs/03-接口文档.md](docs/03-接口文档.md)，数据库设计见 [docs/02-数据库设计.md](docs/02-数据库设计.md)，测试结果见 [docs/04-接口测试报告.md](docs/04-接口测试报告.md)，AI 大模型应用见 [docs/07-AI大模型应用.md](docs/07-AI大模型应用.md)，测试与发布见 [docs/08-测试与发布.md](docs/08-测试与发布.md)。

## 提交物（根目录，按指导书「学号-姓名」命名）

> 学号 24001050205，姓名 赵士渤（拼音 zhaoshibo）。为避免「汉字文件名」扣分，提交物文件名采用学号 + 姓名拼音。

| 文件 | 对应指导书要求 | 内容 |
|---|---|---|
| [24001050205-zhaoshibo-prompt.md](24001050205-zhaoshibo-prompt.md) | 提示词记录（≥10 条，含时间/模型/提示词） | 12 条，覆盖阶段二至阶段五 |
| [24001050205-zhaoshibo-interface.md](24001050205-zhaoshibo-interface.md) | 接口文档（含请求/响应示例） | 全部前端与后台接口、AI 接口、错误码 |
| [24001050205-zhaoshibo-database.md](24001050205-zhaoshibo-database.md) | 数据库文档 | 5 张表结构、关系、字段说明 |
| [24001050205-zhaoshibo.sql](24001050205-zhaoshibo.sql) | 数据库导出（可重建 + 测试数据） | 建表脚本 + 6 用户/7 分类/22 演出/10 订单/4 收藏种子数据 |

## 部署（Netlify）

- 线上地址：https://hilarious-tarsier-f9f4bd.netlify.app
- 发布目录：`frontend/`（配置见 `netlify.toml`），无构建命令
- 部署方式：Netlify CLI 手动发布，命令 `npx netlify-cli deploy --prod --dir=frontend --site=288e2d22-b6dc-49d3-8c17-703d37c2fc36`
- 说明：Netlify 仅托管前端静态页面；Express + SQLite 后端需在支持 Node.js 的平台单独部署（阶段七处理）。当前为临时占位首页，不依赖后端接口。

## 页面与规划

完整的选题说明、页面清单、实体设计与接口清单见 [docs/01-选题与页面规划.md](docs/01-选题与页面规划.md)。

## 开发进度

- [x] 阶段一：选题、端与后端路径、页面规划、Git 仓库、agents.md、README.md
- [x] 阶段二：数据库设计、接口设计、后端实现与接口测试（43/43 通过）
- [x] 阶段三：前台 9 个页面、7 个 JS 交互、3 处动画与页面截图
- [ ] 阶段四：后端接口与数据库
- [x] 阶段五：登录鉴权与后台管理（后台 6 页、ECharts 仪表盘、401/403 鉴权拦截、4 实体管理、12 张截图）
- [x] 阶段六：大模型能力接入（AI 智能客服：后端代理 + 真实演出 RAG 上下文 + 无 Key 演示模式兜底，密钥不出前端，10 页含 ai.html）
- [ ] 阶段七：测试、部署、项目报告与演示视频

## 声明

本项目仅用于课程学习与答辩，模仿大麦网的信息架构与视觉风格。演出封面与轮播图来自大麦网及公开演出宣传图，已下载到本地并使用，不用于商业用途。
