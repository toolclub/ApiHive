# 🦊 ApiHive — 完全免费的 Postman 替代品

> **"Your APIs, Your Data, Your Machine."**  
> 100% 本地存储 · 零订阅费 · 插件生态 · AI 驱动测试 · 完全开源

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Stars](https://img.shields.io/github/stars/your-org/apihive?style=social)](https://github.com/your-org/apihive)
[![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883)](https://vuejs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![Electron](https://img.shields.io/badge/Desktop-Electron-47848F)](https://www.electronjs.org/)

---

## 📋 目录

1. [项目背景与愿景](#1-项目背景与愿景)
2. [核心功能需求 (PRD)](#2-核心功能需求-prd)
3. [系统架构设计](#3-系统架构设计)
4. [完整项目目录结构](#4-完整项目目录结构)
5. [数据存储设计 (本地 JSON)](#5-数据存储设计-本地-json)
6. [插件系统设计](#6-插件系统设计)
7. [AI 自动生成 API 测试](#7-ai-自动生成-api-测试)
8. [技术栈详解](#8-技术栈详解)
9. [路线图 (Roadmap)](#9-路线图-roadmap)
10. [GitHub README 模板](#10-github-readme-模板)
11. [如何让项目在 GitHub 上爆火](#11-如何让项目在-github-上爆火)

---

## 1. 项目背景与愿景

### 1.1 为什么要做 ApiHive？

| 痛点 | Postman 现状 | ApiHive 解法 |
|------|-------------|-------------|
| 💸 收费问题 | 团队版 $49/人/月，强制同步 | 永久免费，MIT 协议 |
| 🔒 数据隐私 | 请求历史上传云端 | 100% 本地 JSON 存储 |
| 🌐 网络依赖 | 离线功能受限 | 完全离线可用 |
| 🧩 扩展性差 | 插件生态封闭 | 开放插件 API |
| 🤖 AI 功能贫弱 | AI 功能收费 | 内置免费 AI 测试生成 |
| 📦 体积臃肿 | 安装包 >200MB | 目标 <80MB |

### 1.2 目标用户

- **个人开发者**：需要免费、隐私安全的 API 调试工具
- **小型团队**：不想为 SaaS 订阅付费的初创公司
- **企业内网**：数据不能出内网的金融/医疗/政府场景
- **开源贡献者**：希望参与一个有价值开源项目的工程师

### 1.3 核心设计原则

```
1. Local-First     — 所有数据存本地，用户完全掌控
2. Plugin-Native   — 插件是一等公民，不是附加功能
3. AI-Augmented    — AI 辅助测试，不是 AI 替代测试
4. Dev-Friendly    — CLI + GUI 双模式，满足不同工作流
5. Zero-Bloat      — 不引入不必要的依赖
```

---

## 2. 核心功能需求 (PRD)

### 2.1 功能优先级矩阵

| 功能模块 | 优先级 | 说明 |
|---------|-------|------|
| HTTP 请求发送 | P0 | GET/POST/PUT/DELETE/PATCH/OPTIONS/HEAD |
| 请求集合管理 | P0 | Collections / Folders / Requests 树形结构 |
| 环境变量管理 | P0 | 多环境切换，变量插值 `{{baseUrl}}` |
| 响应查看器 | P0 | JSON / XML / HTML / Raw / Preview 多视图 |
| 本地历史记录 | P1 | 自动保存最近 1000 条请求历史 |
| 认证管理 | P1 | Bearer / Basic / OAuth2 / API Key / JWT |
| 脚本测试 | P1 | Pre-request Script + Tests Script (JS) |
| WebSocket 支持 | P1 | WS / WSS 实时连接测试 |
| GraphQL 支持 | P1 | Schema 浏览 + Query 自动补全 |
| gRPC 支持 | P2 | .proto 文件导入，方法调用 |
| Mock 服务器 | P2 | 本地 Mock API，支持规则配置 |
| AI 测试生成 | P2 | 基于响应自动生成断言和测试用例 |
| 插件系统 | P2 | 支持第三方插件扩展 |
| CLI 模式 | P2 | `apihive run collection.json` |
| 团队同步 | P3 | 可选的 Git-based 协作（非云端） |

### 2.2 HTTP 请求模块详细需求

```
请求编辑器
├── URL 栏
│   ├── Method 选择器（GET/POST/PUT/DELETE/PATCH/HEAD/OPTIONS）
│   ├── URL 输入（支持变量插值、自动补全历史）
│   └── Send / Cancel 按钮
├── Tabs 区域
│   ├── Params        — Query 参数 Key-Value 编辑器
│   ├── Authorization — 认证方式选择器
│   ├── Headers       — 请求头 Key-Value 编辑器（预设常用头）
│   ├── Body          — none / form-data / x-www-form-urlencoded / raw / binary / GraphQL
│   ├── Pre-request   — JavaScript 脚本编辑器（Monaco Editor）
│   └── Tests         — 测试断言脚本（Monaco Editor）
└── 响应区域
    ├── Status / Time / Size 状态栏
    ├── Body Viewer    — Pretty / Raw / Preview / Hex
    ├── Headers Viewer — 响应头列表
    ├── Cookies        — Cookie 管理
    └── Test Results   — 测试通过/失败结果
```

### 2.3 集合管理需求

```
Collection 结构
├── Collection（根节点）
│   ├── 名称、描述、变量、认证（可继承）
│   └── Folder（可嵌套）
│       └── Request（叶节点）
│           ├── 请求配置
│           ├── 示例响应（Examples）
│           └── 文档注释

操作
├── 创建 / 重命名 / 删除 / 复制
├── 拖拽排序
├── 导入（Postman v2.1 / OpenAPI 3.0 / Swagger 2.0 / HAR / cURL）
├── 导出（JSON / OpenAPI 3.0 / Markdown Doc）
└── 运行（Collection Runner，支持数据文件驱动）
```

---

## 3. 系统架构设计

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      ApiHive Desktop App                     │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                   Electron Shell                         │ │
│  │  ┌─────────────────────┐  ┌──────────────────────────┐  │ │
│  │  │   Renderer Process  │  │     Main Process         │  │ │
│  │  │  ┌───────────────┐  │  │  ┌────────────────────┐  │  │ │
│  │  │  │  Vue 3 + Vite │  │  │  │  Native File I/O   │  │  │ │
│  │  │  │  Pinia Store  │  │  │  │  HTTP Client       │  │  │ │
│  │  │  │  Vue Router   │  │  │  │  Plugin Loader     │  │  │ │
│  │  │  └───────────────┘  │  │  │  IPC Bridge        │  │  │ │
│  │  └─────────────────────┘  │  └────────────────────┘  │  │ │
│  │         │  IPC (ipcRenderer/ipcMain)  │               │  │ │
│  └─────────────────────────────────────────────────────────┘ │
│                              │                               │
│  ┌───────────────────────────▼──────────────────────────┐   │
│  │              Python FastAPI Local Server              │   │
│  │   (Optional: runs on localhost:57321 for extensions)  │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │   │
│  │  │  HTTP Engine │  │  AI Module   │  │ Mock Server│  │   │
│  │  │  (httpx)     │  │  (LLM API)   │  │  (FastAPI) │  │   │
│  │  └──────────────┘  └──────────────┘  └────────────┘  │   │
│  └───────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐   │
│  │              Local Storage Layer (JSON Files)          │   │
│  │  ~/.apihive/                                           │   │
│  │  ├── collections/     ├── environments/               │   │
│  │  ├── history/         ├── plugins/                    │   │
│  │  ├── settings.json    └── ai-cache/                   │   │
│  └───────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 前端架构（Vue 3）

```
Vue 3 Application
├── Composition API + <script setup>
├── Pinia（状态管理，替代 Vuex）
│   ├── useCollectionStore   — 集合/请求树
│   ├── useEnvironmentStore  — 环境变量
│   ├── useHistoryStore      — 请求历史
│   ├── useTabStore          — 多 Tab 管理
│   ├── useSettingsStore     — 全局设置
│   └── usePluginStore       — 插件注册表
├── Vue Router 4（单页路由）
│   ├── /request/:id         — 请求编辑器
│   ├── /collection/:id      — 集合视图
│   ├── /history             — 历史记录
│   ├── /environment         — 环境管理
│   ├── /mock                — Mock 服务器
│   └── /settings            — 设置页
└── 核心 UI 组件
    ├── Monaco Editor        — 代码/脚本编辑
    ├── Split Pane           — 可拖拽分栏
    ├── Virtual Tree         — 集合树（虚拟滚动）
    └── JSON Viewer          — 响应体可视化
```

### 3.3 通信机制

```
前后端通信（三层）：

1. IPC Layer（Electron 主进程 ↔ 渲染进程）
   └── 用于：文件读写、原生对话框、系统托盘

2. HTTP Engine（直接发请求，无需后端代理）
   └── 使用 Electron 主进程发送请求，绕过 CORS 限制
   └── 支持客户端证书、代理配置

3. Local FastAPI（可选，127.0.0.1:57321）
   └── 用于：AI 模块、复杂 Mock 逻辑、CLI 接口
   └── 仅在本机运行，不对外暴露
```

---

## 4. 完整项目目录结构

```
apihive/
├── 📁 apps/
│   ├── 📁 desktop/                    # Electron 主应用
│   │   ├── 📁 electron/               # Electron 主进程
│   │   │   ├── main.ts                # 应用入口，窗口管理
│   │   │   ├── preload.ts             # 预加载脚本，安全桥接
│   │   │   ├── ipc/
│   │   │   │   ├── file.ipc.ts        # 文件读写 IPC
│   │   │   │   ├── http.ipc.ts        # HTTP 请求发送 IPC
│   │   │   │   ├── plugin.ipc.ts      # 插件加载 IPC
│   │   │   │   └── system.ipc.ts      # 系统信息 IPC
│   │   │   └── utils/
│   │   │       ├── http-client.ts     # 底层 HTTP 客户端（node-fetch/undici）
│   │   │       └── cert-manager.ts    # SSL 证书管理
│   │   │
│   │   ├── 📁 src/                    # Vue 3 渲染进程
│   │   │   ├── main.ts                # Vue 应用入口
│   │   │   ├── App.vue                # 根组件
│   │   │   │
│   │   │   ├── 📁 components/         # 通用 UI 组件
│   │   │   │   ├── common/
│   │   │   │   │   ├── SplitPane.vue
│   │   │   │   │   ├── TabBar.vue
│   │   │   │   │   ├── JsonViewer.vue
│   │   │   │   │   ├── MonacoEditor.vue
│   │   │   │   │   ├── KeyValueEditor.vue
│   │   │   │   │   └── StatusBadge.vue
│   │   │   │   ├── request/
│   │   │   │   │   ├── RequestUrl.vue
│   │   │   │   │   ├── RequestParams.vue
│   │   │   │   │   ├── RequestHeaders.vue
│   │   │   │   │   ├── RequestBody.vue
│   │   │   │   │   ├── RequestAuth.vue
│   │   │   │   │   ├── RequestScript.vue
│   │   │   │   │   └── RequestTests.vue
│   │   │   │   ├── response/
│   │   │   │   │   ├── ResponseViewer.vue
│   │   │   │   │   ├── ResponseBody.vue
│   │   │   │   │   ├── ResponseHeaders.vue
│   │   │   │   │   ├── ResponseTimeline.vue
│   │   │   │   │   └── TestResults.vue
│   │   │   │   ├── collection/
│   │   │   │   │   ├── CollectionTree.vue
│   │   │   │   │   ├── CollectionItem.vue
│   │   │   │   │   ├── CollectionRunner.vue
│   │   │   │   │   └── ImportDialog.vue
│   │   │   │   ├── environment/
│   │   │   │   │   ├── EnvSelector.vue
│   │   │   │   │   └── EnvEditor.vue
│   │   │   │   └── ai/
│   │   │   │       ├── AiTestGenerator.vue
│   │   │   │       ├── AiSuggestion.vue
│   │   │   │       └── AiChatPanel.vue
│   │   │   │
│   │   │   ├── 📁 views/              # 页面级组件
│   │   │   │   ├── RequestView.vue
│   │   │   │   ├── CollectionView.vue
│   │   │   │   ├── HistoryView.vue
│   │   │   │   ├── MockView.vue
│   │   │   │   ├── EnvironmentView.vue
│   │   │   │   ├── PluginView.vue
│   │   │   │   └── SettingsView.vue
│   │   │   │
│   │   │   ├── 📁 stores/             # Pinia 状态管理
│   │   │   │   ├── collection.store.ts
│   │   │   │   ├── environment.store.ts
│   │   │   │   ├── history.store.ts
│   │   │   │   ├── tab.store.ts
│   │   │   │   ├── plugin.store.ts
│   │   │   │   ├── settings.store.ts
│   │   │   │   └── ai.store.ts
│   │   │   │
│   │   │   ├── 📁 composables/        # Vue 组合式函数
│   │   │   │   ├── useRequest.ts      # 发送请求逻辑
│   │   │   │   ├── useVariables.ts    # 变量插值解析
│   │   │   │   ├── useScriptRunner.ts # 脚本执行沙箱
│   │   │   │   ├── useTheme.ts        # 主题切换
│   │   │   │   └── useShortcut.ts     # 快捷键绑定
│   │   │   │
│   │   │   ├── 📁 router/
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── 📁 types/              # TypeScript 类型定义
│   │   │   │   ├── request.types.ts
│   │   │   │   ├── collection.types.ts
│   │   │   │   ├── environment.types.ts
│   │   │   │   ├── plugin.types.ts
│   │   │   │   └── storage.types.ts
│   │   │   │
│   │   │   ├── 📁 utils/
│   │   │   │   ├── variable-parser.ts # {{var}} 解析器
│   │   │   │   ├── curl-parser.ts     # cURL 导入解析
│   │   │   │   ├── openapi-parser.ts  # OpenAPI 导入
│   │   │   │   └── postman-importer.ts
│   │   │   │
│   │   │   └── 📁 styles/
│   │   │       ├── main.css
│   │   │       ├── themes/
│   │   │       │   ├── dark.css
│   │   │       │   └── light.css
│   │   │       └── variables.css
│   │   │
│   │   ├── vite.config.ts
│   │   ├── electron-builder.config.ts
│   │   └── tsconfig.json
│   │
│   └── 📁 cli/                        # CLI 工具（TypeScript）
│       ├── src/
│       │   ├── index.ts               # CLI 入口（commander.js）
│       │   ├── commands/
│       │   │   ├── run.ts             # apihive run <collection>
│       │   │   ├── export.ts          # apihive export
│       │   │   └── mock.ts            # apihive mock <spec>
│       │   └── runner/
│       │       ├── collection-runner.ts
│       │       └── reporter.ts
│       └── package.json
│
├── 📁 packages/                       # 共享包（Monorepo）
│   ├── 📁 core/                       # 核心类型和工具（共享）
│   │   ├── src/
│   │   │   ├── types/                 # 共享 TypeScript 类型
│   │   │   ├── utils/
│   │   │   └── constants/
│   │   └── package.json
│   │
│   ├── 📁 storage/                    # 本地 JSON 存储引擎
│   │   ├── src/
│   │   │   ├── StorageEngine.ts       # 核心读写引擎
│   │   │   ├── CollectionStorage.ts
│   │   │   ├── EnvironmentStorage.ts
│   │   │   ├── HistoryStorage.ts
│   │   │   └── SettingsStorage.ts
│   │   └── package.json
│   │
│   └── 📁 plugin-sdk/                 # 插件开发 SDK
│       ├── src/
│       │   ├── PluginContext.ts        # 插件上下文 API
│       │   ├── hooks.ts               # 生命周期钩子定义
│       │   └── types.ts
│       └── package.json
│
├── 📁 services/                       # Python 后端服务
│   └── 📁 ai-service/                 # AI 模块（Python + FastAPI）
│       ├── main.py                    # FastAPI 应用入口
│       ├── routers/
│       │   ├── ai_test.py             # AI 测试生成接口
│       │   ├── mock.py                # Mock 服务器接口
│       │   └── health.py
│       ├── services/
│       │   ├── ai_generator.py        # LLM 调用逻辑
│       │   ├── test_analyzer.py       # 响应分析器
│       │   └── mock_engine.py         # Mock 规则引擎
│       ├── models/
│       │   └── schemas.py             # Pydantic 数据模型
│       ├── requirements.txt
│       └── pyproject.toml
│
├── 📁 plugins/                        # 官方插件仓库
│   ├── 📁 plugin-jwt-decoder/         # JWT 解码插件
│   ├── 📁 plugin-graphql-explorer/    # GraphQL 浏览器插件
│   ├── 📁 plugin-grpc/                # gRPC 插件
│   └── 📁 plugin-aws-sig4/            # AWS Signature v4 插件
│
├── 📁 docs/                           # 文档
│   ├── architecture.md
│   ├── plugin-development.md
│   ├── contributing.md
│   └── api-reference.md
│
├── 📁 tests/
│   ├── e2e/                           # Playwright E2E 测试
│   ├── unit/                          # Vitest 单元测试
│   └── fixtures/                      # 测试数据
│
├── package.json                       # Monorepo 根（pnpm workspaces）
├── pnpm-workspace.yaml
├── turbo.json                         # Turborepo 构建配置
├── .eslintrc.js
├── .prettierrc
└── README.md
```

---

## 5. 数据存储设计 (本地 JSON)

> **设计原则：所有数据写入 `~/.apihive/` 目录，无任何网络上传，无 SQL 依赖。**

### 5.1 存储目录结构

```
~/.apihive/
├── settings.json               # 全局配置
├── collections/
│   ├── index.json              # 集合索引（ID 列表）
│   ├── {uuid}.json             # 单个集合完整数据
│   └── {uuid}.json
├── environments/
│   ├── index.json
│   └── {uuid}.json
├── history/
│   ├── 2024-01.json            # 按月分片存储
│   ├── 2024-02.json
│   └── ...
├── cookies/
│   └── store.json              # Cookie Jar
├── certificates/
│   └── index.json              # 客户端证书配置
├── plugins/
│   ├── installed.json          # 已安装插件注册表
│   └── {plugin-name}/          # 插件数据目录
└── ai-cache/
    └── {request-hash}.json     # AI 生成结果缓存
```

### 5.2 数据模型定义

#### Collection JSON Schema

```json
{
  "id": "col_a1b2c3d4",
  "name": "User Service API",
  "description": "用户服务接口集合",
  "version": "1.0.0",
  "createdAt": "2024-01-15T08:00:00Z",
  "updatedAt": "2024-01-20T14:30:00Z",
  "auth": {
    "type": "bearer",
    "bearer": { "token": "{{ACCESS_TOKEN}}" }
  },
  "variables": [
    { "key": "baseUrl", "value": "https://api.example.com", "enabled": true }
  ],
  "items": [
    {
      "id": "folder_x1y2z3",
      "type": "folder",
      "name": "Authentication",
      "items": [
        {
          "id": "req_001",
          "type": "request",
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/login",
            "headers": [
              { "key": "Content-Type", "value": "application/json", "enabled": true }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"{{USERNAME}}\",\n  \"password\": \"{{PASSWORD}}\"\n}",
              "options": { "raw": { "language": "json" } }
            },
            "auth": { "type": "noauth" }
          },
          "preRequestScript": "pm.variables.set('timestamp', Date.now());",
          "tests": "pm.test('Status is 200', () => pm.response.to.have.status(200));\npm.test('Has token', () => pm.expect(pm.response.json().token).to.be.a('string'));",
          "examples": [
            {
              "id": "ex_001",
              "name": "Success Response",
              "response": {
                "status": 200,
                "headers": [{ "key": "Content-Type", "value": "application/json" }],
                "body": "{\"token\": \"eyJhbGci...\", \"expiresIn\": 3600}"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

#### Environment JSON Schema

```json
{
  "id": "env_production",
  "name": "Production",
  "color": "#ef4444",
  "isActive": false,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-15T00:00:00Z",
  "variables": [
    {
      "key": "baseUrl",
      "value": "https://api.prod.example.com",
      "initialValue": "https://api.prod.example.com",
      "enabled": true,
      "type": "default"
    },
    {
      "key": "ACCESS_TOKEN",
      "value": "",
      "initialValue": "",
      "enabled": true,
      "type": "secret"
    }
  ]
}
```

#### History JSON Schema（按月分片）

```json
{
  "month": "2024-01",
  "records": [
    {
      "id": "hist_ts1705123456789",
      "timestamp": "2024-01-13T10:30:56.789Z",
      "request": {
        "method": "GET",
        "url": "https://api.example.com/users/123",
        "headers": {},
        "body": null
      },
      "response": {
        "status": 200,
        "statusText": "OK",
        "time": 342,
        "size": 1024,
        "headers": {},
        "body": "{\"id\": 123, \"name\": \"Alice\"}"
      },
      "collectionId": "col_a1b2c3d4",
      "requestId": "req_001",
      "environmentId": "env_development"
    }
  ]
}
```

#### Settings JSON Schema

```json
{
  "version": "1.0.0",
  "theme": "dark",
  "language": "zh-CN",
  "fontSize": 13,
  "editor": {
    "fontFamily": "JetBrains Mono",
    "tabSize": 2,
    "wordWrap": true,
    "autoFormat": true
  },
  "request": {
    "timeout": 30000,
    "followRedirects": true,
    "verifySsl": true,
    "proxy": {
      "enabled": false,
      "host": "",
      "port": 0
    },
    "maxHistorySize": 1000
  },
  "ai": {
    "enabled": true,
    "provider": "openai",
    "model": "gpt-4o-mini",
    "apiKey": "",
    "baseUrl": "",
    "localModel": ""
  },
  "shortcuts": {
    "sendRequest": "Ctrl+Enter",
    "newTab": "Ctrl+T",
    "closeTab": "Ctrl+W",
    "saveRequest": "Ctrl+S"
  },
  "updatedAt": "2024-01-20T00:00:00Z"
}
```

### 5.3 存储引擎实现（TypeScript）

```typescript
// packages/storage/src/StorageEngine.ts

import fs from 'fs/promises'
import path from 'path'
import os from 'os'

export class StorageEngine {
  private baseDir: string

  constructor() {
    this.baseDir = path.join(os.homedir(), '.apihive')
  }

  async init(): Promise<void> {
    const dirs = ['collections', 'environments', 'history', 'cookies', 'plugins', 'ai-cache']
    await Promise.all(
      dirs.map(dir => fs.mkdir(path.join(this.baseDir, dir), { recursive: true }))
    )
  }

  async read<T>(filePath: string): Promise<T | null> {
    try {
      const fullPath = path.join(this.baseDir, filePath)
      const raw = await fs.readFile(fullPath, 'utf-8')
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  }

  async write<T>(filePath: string, data: T): Promise<void> {
    const fullPath = path.join(this.baseDir, filePath)
    await fs.writeFile(fullPath, JSON.stringify(data, null, 2), 'utf-8')
  }

  async delete(filePath: string): Promise<void> {
    const fullPath = path.join(this.baseDir, filePath)
    await fs.unlink(fullPath)
  }

  async list(dir: string): Promise<string[]> {
    const fullPath = path.join(this.baseDir, dir)
    const files = await fs.readdir(fullPath)
    return files.filter(f => f.endsWith('.json'))
  }

  // 原子写入（先写临时文件，再重命名，防止写入中断损坏数据）
  async atomicWrite<T>(filePath: string, data: T): Promise<void> {
    const fullPath = path.join(this.baseDir, filePath)
    const tmpPath = `${fullPath}.tmp`
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8')
    await fs.rename(tmpPath, fullPath)
  }
}
```

---

## 6. 插件系统设计

### 6.1 插件架构概览

```
插件系统核心设计：沙箱隔离 + Hook 机制 + Vue 组件注入

┌─────────────────────────────────────┐
│            Plugin Registry          │
│  ┌─────────┐ ┌─────────┐ ┌───────┐ │
│  │Plugin A │ │Plugin B │ │Plugin │ │
│  │JWT Tool │ │AWS SigV4│ │  ...  │ │
│  └────┬────┘ └────┬────┘ └───┬───┘ │
│       └───────────┼──────────┘     │
│                   │                │
│         Plugin Manager             │
│    (加载、卸载、版本管理)           │
└───────────────────┼────────────────┘
                    │
         ┌──────────▼──────────┐
         │    Plugin SDK API    │
         │  ┌────────────────┐  │
         │  │  Hooks System  │  │
         │  │ onRequest      │  │
         │  │ onResponse     │  │
         │  │ onPreScript    │  │
         │  │ registerPanel  │  │
         │  │ registerAuth   │  │
         │  └────────────────┘  │
         └─────────────────────┘
```

### 6.2 插件包结构

```
my-plugin/
├── manifest.json          # 插件元信息（必须）
├── index.js               # 插件入口（CommonJS）
├── ui/                    # Vue 组件（可选）
│   └── Panel.vue
└── README.md
```

### 6.3 插件 Manifest

```json
{
  "id": "apihive-jwt-decoder",
  "name": "JWT Decoder",
  "version": "1.2.0",
  "description": "自动解码响应中的 JWT Token，可视化 Header 和 Payload",
  "author": "Your Name",
  "homepage": "https://github.com/you/apihive-jwt-decoder",
  "apiVersion": "^1.0.0",
  "permissions": ["response:read", "ui:panel"],
  "contributes": {
    "panels": [
      {
        "id": "jwt-panel",
        "title": "JWT",
        "position": "response-tabs",
        "component": "ui/Panel.vue"
      }
    ],
    "authTypes": [],
    "scriptHelpers": ["jwtDecode"]
  }
}
```

### 6.4 插件 API（Plugin SDK）

```typescript
// packages/plugin-sdk/src/PluginContext.ts

export interface PluginContext {
  // === 存储 API ===
  storage: {
    get(key: string): Promise<any>
    set(key: string, value: any): Promise<void>
    delete(key: string): Promise<void>
  }

  // === 通知 API ===
  ui: {
    notify(message: string, type: 'info' | 'success' | 'warning' | 'error'): void
    openModal(component: string, props?: object): Promise<any>
  }

  // === 请求 API（只读）===
  request: {
    getCurrent(): RequestData
    getHeaders(): Record<string, string>
    getBody(): string | null
  }

  // === 响应 API（只读）===
  response: {
    getCurrent(): ResponseData | null
    getBody(): string | null
    getHeaders(): Record<string, string>
    getStatus(): number | null
  }

  // === 环境变量 ===
  variables: {
    get(key: string): string | undefined
    set(key: string, value: string): void
    getAll(): Record<string, string>
  }
}

// 插件入口函数签名
export type PluginFactory = (context: PluginContext) => Plugin

export interface Plugin {
  // 生命周期钩子
  onInstall?(): Promise<void>
  onUninstall?(): Promise<void>
  onActivate?(): void
  onDeactivate?(): void

  // 请求/响应拦截
  onBeforeRequest?(request: RequestData): Promise<RequestData>
  onAfterResponse?(response: ResponseData): Promise<ResponseData>

  // 脚本沙箱注入（在 pm.* 环境中可用）
  scriptHelpers?: Record<string, Function>
}
```

### 6.5 示例插件：JWT Decoder

```javascript
// plugins/plugin-jwt-decoder/index.js

module.exports = function(context) {
  return {
    async onAfterResponse(response) {
      // 自动检测响应中的 JWT，存入变量供面板读取
      const body = response.getBody()
      try {
        const json = JSON.parse(body)
        const token = json.token || json.access_token || json.jwt
        if (token && token.split('.').length === 3) {
          context.variables.set('__jwt_token__', token)
        }
      } catch {}
      return response
    },
    scriptHelpers: {
      jwtDecode: (token) => {
        const [, payload] = token.split('.')
        return JSON.parse(atob(payload))
      }
    }
  }
}
```

---

## 7. AI 自动生成 API 测试

### 7.1 AI 模块架构

```
AI 测试生成流程：

用户点击 "AI Generate Tests"
        │
        ▼
┌───────────────────┐
│  收集上下文信息   │
│  · 请求方法/URL   │
│  · 响应状态码     │
│  · 响应 Body      │
│  · 响应 Headers   │
│  · 已有测试脚本   │
└────────┬──────────┘
         │
         ▼
┌───────────────────┐     ┌──────────────────┐
│  本地缓存检查     │──命中│  返回缓存结果    │
│  (hash 比对)      │     └──────────────────┘
└────────┬──────────┘
         │未命中
         ▼
┌───────────────────┐
│  构建 Prompt      │
│  (模板引擎)       │
└────────┬──────────┘
         │
    ┌────▼────┐
    │ 选择 LLM │
    └────┬────┘
         │
   ┌─────┴──────┐
   │            │
   ▼            ▼
本地 Ollama   OpenAI/Claude
(完全离线)    (需要 API Key)
   │            │
   └─────┬──────┘
         │
         ▼
┌───────────────────┐
│  解析生成结果      │
│  提取 JS 代码     │
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│  写入 Tests 编辑器 │
│  用户可预览/修改  │
└───────────────────┘
```

### 7.2 Prompt 模板设计

```python
# services/ai-service/services/ai_generator.py

TEST_GENERATION_PROMPT = """
你是一个 API 测试专家。根据以下 API 请求和响应信息，生成 JavaScript 测试断言代码。

## 请求信息
- Method: {method}
- URL: {url}
- Status Code: {status_code}

## 响应 Body（前 2000 字符）
```json
{response_body}
```

## 响应 Headers
{response_headers}

## 要求
1. 使用 pm.test() 和 pm.expect() 语法（兼容 Postman/ApiHive）
2. 生成 5-10 个有意义的测试断言，覆盖：
   - 状态码验证
   - 响应时间验证（< 2000ms）
   - 响应体结构验证（字段存在性）
   - 关键字段类型验证
   - 业务逻辑验证（如 ID > 0、数组非空等）
3. 只输出 JavaScript 代码，不要任何解释

## 输出格式
```javascript
// 你的测试代码
```
"""

async def generate_tests(request_context: dict, settings: AISettings) -> str:
    prompt = TEST_GENERATION_PROMPT.format(**request_context)
    
    if settings.provider == "ollama":
        return await call_ollama(prompt, settings.local_model)
    elif settings.provider == "openai":
        return await call_openai(prompt, settings.api_key, settings.model)
    elif settings.provider == "anthropic":
        return await call_claude(prompt, settings.api_key, settings.model)
```

### 7.3 AI 生成效果示例

**输入：** `POST /auth/login` 返回 `{"token": "eyJ...", "user": {"id": 123, "name": "Alice"}, "expiresIn": 3600}`

**AI 生成输出：**

```javascript
// ✅ AI 自动生成的测试用例（可编辑）

pm.test("状态码为 200", () => {
    pm.response.to.have.status(200);
});

pm.test("响应时间小于 2000ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

pm.test("返回 token 字段", () => {
    const json = pm.response.json();
    pm.expect(json).to.have.property('token');
    pm.expect(json.token).to.be.a('string').and.not.empty;
});

pm.test("用户信息完整", () => {
    const { user } = pm.response.json();
    pm.expect(user.id).to.be.a('number').and.greaterThan(0);
    pm.expect(user.name).to.be.a('string').and.not.empty;
});

pm.test("设置 token 到环境变量", () => {
    const { token } = pm.response.json();
    pm.environment.set("ACCESS_TOKEN", token);
    pm.test("token 已保存", () => {
        pm.expect(pm.environment.get("ACCESS_TOKEN")).to.equal(token);
    });
});
```

### 7.4 支持的 AI Provider

| Provider | 是否需要网络 | 费用 | 推荐场景 |
|---------|------------|------|---------|
| **Ollama (本地)** | ❌ 完全离线 | 免费 | 企业内网、隐私敏感 |
| **OpenAI GPT-4o-mini** | ✅ 需要网络 | ~$0.0001/次 | 个人开发者 |
| **Anthropic Claude** | ✅ 需要网络 | ~$0.0002/次 | 高质量测试生成 |
| **Groq (免费额度)** | ✅ 需要网络 | 免费额度 | 速度快，适合实时 |
| **自定义 OpenAI 兼容** | 可配置 | 自定义 | 私有部署 LLM |

---

## 8. 技术栈详解

### 8.1 前端技术栈（Vue 3）

```
框架层
├── Vue 3.4+          — Composition API, <script setup>, Suspense
├── Vite 5            — 构建工具，HMR 极速开发
├── TypeScript 5      — 完整类型覆盖
├── Pinia 2           — 状态管理（Vue 官方推荐）
└── Vue Router 4      — SPA 路由

UI 组件
├── 自研组件库        — 不依赖 Element Plus（减小体积）
├── Monaco Editor     — VS Code 同款代码编辑器
├── @vueuse/core      — Vue 组合式工具函数集合
└── VueVirtualScroller — 大数据列表虚拟滚动

桌面层
├── Electron 29       — 跨平台桌面容器
├── electron-vite     — Electron + Vite 集成
└── electron-builder  — 打包 Mac/Windows/Linux

工具链
├── pnpm             — 包管理（Monorepo）
├── Turborepo        — Monorepo 构建加速
├── Vitest           — 单元测试
└── Playwright       — E2E 测试
```

### 8.2 后端技术栈（Python）

```
Python 3.11+
├── FastAPI           — 高性能 Web 框架（仅本地运行）
├── httpx             — 现代 HTTP 客户端（支持 HTTP/2）
├── pydantic v2       — 数据验证
├── uvicorn           — ASGI 服务器
├── openai SDK        — OpenAI/兼容接口调用
└── ollama            — 本地 LLM 集成
```

### 8.3 为什么选择这个技术栈？

| 选择 | 理由 |
|------|------|
| **Vue 3** vs React | 学习曲线低，中文社区大，GitHub Star 增长快 |
| **Electron** vs Tauri | 生态成熟，更多贡献者可入门 |
| **Python** for AI | AI/ML 库生态最成熟，开发效率高 |
| **Pinia** vs Vuex | 官方推荐，TypeScript 支持完美 |
| **JSON** vs SQLite | 无依赖，人类可读，Git 友好，易于调试 |
| **pnpm Monorepo** | 插件、CLI、桌面端代码复用最大化 |

---

## 9. 路线图 (Roadmap)

### v0.1 — MVP（第 1-2 个月）

- [x] HTTP 请求发送（GET/POST/PUT/DELETE）
- [x] 请求集合管理（增删改查）
- [x] 本地 JSON 存储
- [x] 环境变量基础支持
- [x] JSON 响应格式化查看器
- [x] Postman Collection v2.1 导入
- [x] 暗色/亮色主题

### v0.2 — 核心完善（第 3-4 个月）

- [ ] 完整认证支持（OAuth2 PKCE）
- [ ] Pre-request & Tests 脚本
- [ ] WebSocket 支持
- [ ] 请求历史记录
- [ ] cURL 导入/导出
- [ ] Collection Runner

### v0.3 — 生态扩展（第 5-6 个月）

- [ ] 插件系统 v1（加载/卸载）
- [ ] GraphQL 支持
- [ ] Mock 服务器
- [ ] OpenAPI 3.0 导入/导出
- [ ] CLI 工具 (`apihive run`)

### v0.4 — AI 集成（第 7-8 个月）

- [ ] AI 自动生成测试断言
- [ ] AI API 文档生成
- [ ] Ollama 本地模型支持
- [ ] AI 智能变量提取

### v1.0 — 正式发布

- [ ] gRPC 支持
- [ ] Git-based 团队协作（可选）
- [ ] 插件市场
- [ ] 性能优化 & 稳定性

---

## 10. GitHub README 模板

> 以下是为 GitHub 爆火优化的 README 完整模板：

---

```markdown
<div align="center">
  <img src="docs/assets/logo.svg" width="120" />
  <h1>ApiHive 🦊</h1>
  <p><strong>Free forever. Local first. AI powered.</strong></p>
  <p>Postman 的开源替代品 — 所有数据存本地，永不收费，内置 AI 测试生成</p>

  <a href="https://github.com/your-org/apihive/releases">Download</a> ·
  <a href="https://apihive.dev/docs">文档</a> ·
  <a href="https://github.com/your-org/apihive/issues">反馈</a>

  <br/><br/>

  ![Downloads](https://img.shields.io/github/downloads/your-org/apihive/total)
  ![Stars](https://img.shields.io/github/stars/your-org/apihive)
  ![License](https://img.shields.io/badge/license-MIT-blue)
  ![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Mac%20%7C%20Linux-lightgrey)
</div>

---

## 为什么要用 ApiHive？

> Postman 开始强制收费和要求登录，我们的 API 数据被上传到他们的服务器。ApiHive 是答案。

| | Postman | **ApiHive** |
|---|---|---|
| 价格 | $49/人/月（团队版）| **永久免费** |
| 数据存储 | 云端（美国服务器）| **本地 JSON** |
| 离线使用 | 受限 | **完全支持** |
| AI 功能 | 付费 | **内置免费** |
| 开源 | ❌ | **MIT 开源** |
| 插件扩展 | 封闭 | **开放 SDK** |

## ✨ 功能特性

- 🚀 **完整 HTTP 测试** — GET/POST/PUT/DELETE/PATCH，支持所有认证方式
- 📁 **本地集合管理** — 树形结构，拖拽排序，Postman 一键导入
- 🌍 **多环境变量** — 开发/测试/生产环境秒切换
- 🤖 **AI 测试生成** — 一键生成测试断言，支持 Ollama 本地模型（完全离线）
- 🧩 **插件生态** — 开放 SDK，JWT 解码、AWS 签名等官方插件
- 🌐 **WebSocket & GraphQL** — 一个工具搞定所有协议
- 🖥️ **Mock 服务器** — 本地 Mock API，前后端并行开发
- 📤 **CLI 工具** — `apihive run` 集成 CI/CD 流水线

## 📸 截图

[截图区域]

## ⚡ 快速开始

```bash
# 下载安装包（推荐）
# 访问 Releases 页面下载对应平台版本

# 或者从源码构建
git clone https://github.com/your-org/apihive
cd apihive
pnpm install
pnpm dev
```

## 🤝 贡献

欢迎 PR！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)

## 📄 License

MIT © ApiHive Contributors
```

---

## 11. 如何让项目在 GitHub 上爆火

### 11.1 发布策略

```
Week 1: 发布预告
├── 在 Reddit r/programming, r/webdev 发帖讲故事
├── 标题: "Postman is paywalling features, so I built a free alternative"
├── 内容: 强调"数据不离开你的机器"
└── Hacker News Show HN 发布

Week 2-4: 功能视频
├── 录制 2 分钟功能演示视频（YouTube + Bilibili）
├── 对比 Postman 的强制登录 vs ApiHive 离线使用
└── Twitter/X 技术社区传播

Month 2+: 社区建设
├── 建立 Discord 社区
├── 征集插件开发者
└── 每月发布 Changelog
```

### 11.2 README 优化要点

```
爆火 README 的核心要素：

1. Hero Section     — 清晰的一句话介绍 + 截图/GIF
2. 对比表格         — 直接 PK Postman（用户最关心）
3. 快速开始         — 3 分钟内运行起来
4. Star 增长        — 用 star-history.com 嵌入 Star 趋势图
5. 徽章             — 下载量、Star 数、活跃度徽章
6. 贡献指南         — 降低 PR 门槛，good first issue 标签
```

### 11.3 关键差异化卖点传播

```
核心信息（每次发布都要强调）：
✅ "Your API data never leaves your machine"
✅ "No account required, no login, no telemetry"  
✅ "Works offline, forever free, MIT licensed"
✅ "AI test generation with local Ollama support"
```

### 11.4 社区运营计划

| 渠道 | 内容策略 | 频率 |
|------|---------|------|
| GitHub Discussions | 需求讨论、Bug 追踪 | 每日响应 |
| Twitter/X | 功能演示 GIF、开发日志 | 每周 2-3 次 |
| Reddit | 功能发布帖、用户故事 | 每个版本发布 |
| Hacker News | Show HN 重大版本 | 每季度 |
| YouTube/Bilibili | 详细教程视频 | 每月 1 次 |

---

## 附录：核心依赖版本

```json
{
  "frontend": {
    "vue": "^3.4.0",
    "vite": "^5.0.0",
    "pinia": "^2.1.0",
    "vue-router": "^4.3.0",
    "electron": "^29.0.0",
    "@vueuse/core": "^10.0.0",
    "monaco-editor": "^0.46.0"
  },
  "backend": {
    "python": ">=3.11",
    "fastapi": ">=0.110.0",
    "httpx": ">=0.27.0",
    "pydantic": ">=2.6.0",
    "openai": ">=1.14.0"
  },
  "build": {
    "pnpm": ">=8.0.0",
    "turborepo": ">=1.13.0",
    "electron-builder": ">=24.0.0"
  }
}
```

---

<div align="center">
  <sub>Built with ❤️ — Free forever, for every developer.</sub>
</div>
