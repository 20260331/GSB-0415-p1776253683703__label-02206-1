# 电商联营商商品管理系统

## How to Run

```bash
# 克隆项目后，在根目录执行
docker-compose up --build -d

# 访问前端页面
http://localhost:8081
```

本地开发（不使用 Docker）：

```bash
cd frontend-admin
npm install
npm run dev
# 访问 http://localhost:8081
```

## Services

| 服务名 | 目录 | 端口 | 说明 |
|--------|------|------|------|
| frontend-admin | `./frontend-admin` | 8081 | 前端管理系统（Vue 3 + Vite + Element Plus） |


技术栈：
- Vue 3 + Composition API + Vite 5
- Vue Router 4 / Pinia
- Element Plus（UI 组件库）
- Sass（CSS 预处理器）
- Nginx 1.25 Alpine（生产静态服务）
- Docker 多阶段构建（支持 ARM64 + AMD64 跨平台）

 环境要求

| 依赖 | 最低版本 | 推荐版本 |
|------|---------|---------|
| Node.js | >= 16.0.0 | 18.x LTS 或 20.x LTS |
| npm | >= 7.0.0 | 9.x+ |
| Docker（可选） | >= 20.10 | 最新稳定版 |
| Docker Compose（可选） | >= 2.0 | 最新稳定版 |

> 建议使用 [nvm](https://github.com/nvm-sh/nvm) 管理 Node.js 版本。

## 测试账号

| 用户名 | 密码 | 角色 | 可见菜单 |
|--------|------|------|----------|
| admin | admin123 | 超级管理员 | 全部模块 |
| test | test123 | 店铺管理员 | 店铺管理、商品管理、唯品分销档案 |

## 数据存储说明

本项目为纯前端演示项目，**不依赖后端服务或数据库**。所有数据均通过浏览器 `localStorage` 进行持久化存储：

- **用户认证**：登录后生成的 token 和用户信息存储在 `localStorage`（key: `token`、`userInfo`），刷新页面后保持登录状态。
- **业务数据**：店铺、商品、分销档案、用户、角色等管理数据在首次加载时从 `mock/data.js` 初始化，后续的增删改操作会同步写入 `localStorage`（key 分别为 `cache_shops`、`cache_goods`、`cache_distributions`、`cache_users`、`cache_roles`）。
- **数据重置**：清除浏览器 `localStorage`（或使用浏览器开发者工具 Application → Local Storage → Clear）即可恢复为初始 Mock 数据。

> ⚠️ 注意：`localStorage` 数据仅存在于当前浏览器中，更换浏览器或清除浏览数据后将丢失。

## 题目内容

我想生成一个前端服务，新建一个网页 页面,用VUE技术搭建前端
1、页面名字叫 电商联营商商品管理系统
2、首页 有用户登录 密码输入
3、登录进去 页面 分为4大模块 系统管理 店铺管理 商品管理 唯品分销档案
4、 模块1：系统管理 有 用户管理 角色管理
5、 模块2：店铺管理：店铺名 店铺编码 sap店铺编码 品牌费提点 品牌 渠道 公司主体 简称 财务结算方式 结算说明  状态
6、模块3：商品管理： 品牌名称 商品条码 工厂名称 仓库名称
7、模块4：唯品分销档案：品牌名称 仓库 联营商名称 分成比例 分销比例 结算方式

## 功能模块

1. **系统管理**（仅管理员可见）：用户管理、角色管理
2. **店铺管理**：店铺名、店铺编码、SAP店铺编码、品牌费提点、品牌、渠道、公司主体、简称、财务结算方式、结算说明、状态
3. **商品管理**：品牌名称、商品条码、工厂名称、仓库名称
4. **唯品分销档案**：品牌名称、仓库、联营商名称、分成比例、分销比例、结算方式

## 项目结构

```
├── .gitignore                  # Git 忽略规则
├── README.md                   # 项目说明
├── docker-compose.yml          # Docker 编排
└── frontend-admin/             # 前端子项目
    ├── .dockerignore           # Docker 构建忽略
    ├── Dockerfile              # 前端 Docker 构建文件
    ├── index.html              # 入口 HTML
    ├── nginx.conf              # Nginx 配置
    ├── package.json            # 依赖配置
    ├── vite.config.js          # Vite 构建配置
    └── src/
        ├── App.vue             # 根组件
        ├── main.js             # 应用入口
        ├── __tests__/          # 单元测试
        │   ├── router.spec.js  # 路由守卫测试
        │   └── user.spec.js    # 用户 Store 测试
        ├── router/
        │   └── index.js        # 路由配置（含角色权限守卫）
        ├── store/
        │   └── user.js         # 用户状态管理（Pinia）
        ├── mock/
        │   └── data.js         # Mock 数据（用户/角色/店铺/商品/分销）
        ├── styles/             # 全局样式
        ├── layout/
        │   └── MainLayout.vue  # 主布局（侧边栏+顶栏，按角色显示菜单）
        └── views/
            ├── login/
            │   └── LoginView.vue       # 登录页
            ├── dashboard/
            │   └── DashboardView.vue   # 首页概览（按角色过滤卡片）
            ├── system/
            │   ├── UserManagement.vue  # 用户管理
            │   └── RoleManagement.vue  # 角色管理
            ├── shop/
            │   └── ShopManagement.vue  # 店铺管理
            ├── goods/
            │   └── GoodsManagement.vue # 商品管理
            └── distribution/
                └── DistributionManagement.vue  # 唯品分销档案
```

## 测试

项目使用 [Vitest](https://vitest.dev/) 作为单元测试框架。

```bash
cd frontend-admin

# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage
```

测试文件位于 `src/__tests__/` 目录下，覆盖以下核心逻辑：

- `user.spec.js` — 用户 Store（登录/登出/状态持久化）
- `router.spec.js` — 路由守卫（权限控制/未登录跳转）
