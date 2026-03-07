# ApiHive — 技术规格文档 (Technical Specification)

> 版本：0.1.0 | 最后更新：2024-03

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈](#2-技术栈)
3. [Monorepo 结构](#3-monorepo-结构)
4. [架构设计](#4-架构设计)
5. [模块规格](#5-模块规格)
   - 5.1 [Electron 主进程](#51-electron-主进程)
   - 5.2 [Vue 3 渲染进程](#52-vue-3-渲染进程)
   - 5.3 [Pinia 状态层](#53-pinia-状态层)
   - 5.4 [本地存储引擎 (@apihive/storage)](#54-本地存储引擎-apihivestorage)
   - 5.5 [共享核心库 (@apihive/core)](#55-共享核心库-apihivecore)
   - 5.6 [插件系统 (@apihive/plugin-sdk)](#56-插件系统-apihiveplugin-sdk)
   - 5.7 [AI 服务 (Python FastAPI)](#57-ai-服务-python-fastapi)
   - 5.8 [CLI 工具 (@apihive/cli)](#58-cli-工具-apihivecli)
6. [IPC 通信协议](#6-ipc-通信协议)
7. [数据模型](#7-数据模型)
8. [路由设计](#8-路由设计)
9. [环境变量与配置](#9-环境变量与配置)
10. [构建与发布](#10-构建与发布)
11. [测试策略](#11-测试策略)
12. [开发规范](#12-开发规范)

---

## 1. 项目概述

ApiHive 是一个基于 Electron + Vue 3 + Python 的跨平台桌面 API 测试工具。

**核心设计原则：**

| 原则 | 说明 |
|------|------|
| Local-First | 所有用户数据写入本地 `~/.apihive/`，零云端上传 |
| Plugin-Native | 插件是一等公民，通过 SDK 扩展所有核心功能 |
| AI-Augmented | AI 辅助生成测试断言，非替代人工测试 |
| Zero-Bloat | 不引入非必要依赖，目标安装包 < 80MB |

---

## 2. 技术栈

### 前端

| 分类 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | Vue 3 | ^3.4 | 渲染进程 UI 框架 |
| 构建 | Vite / electron-vite | ^5.0 / ^2.0 | 构建 & HMR |
| 语言 | TypeScript | ^5.4 | 全栈类型安全 |
| 状态 | Pinia | ^2.1 | 全局状态管理 |
| 路由 | Vue Router 4 | ^4.3 | SPA 路由 |
| 编辑器 | Monaco Editor | ^0.46 | 代码/脚本编辑 |
| 工具函数 | @vueuse/core | ^10.9 | 组合式工具集 |
| 桌面容器 | Electron | ^29.0 | 跨平台桌面 Shell |
| 打包 | electron-builder | ^24.0 | 生成 .exe/.dmg/.AppImage |

### 后端（AI 服务，可选）

| 分类 | 技术 | 版本 | 用途 |
|------|------|------|------|
| 框架 | FastAPI | ^0.110 | 本地 HTTP 服务（仅 localhost） |
| 服务器 | Uvicorn | ^0.29 | ASGI 运行时 |
| HTTP 客户端 | httpx | ^0.27 | 支持 HTTP/2 的异步客户端 |
| 数据校验 | Pydantic v2 | ^2.6 | 请求/响应数据模型 |
| AI SDK | openai | ^1.14 | OpenAI / 兼容接口调用 |
| 本地 LLM | ollama | ^0.1 | Ollama 本地模型集成 |

### 工程化

| 工具 | 版本 | 用途 |
|------|------|------|
| pnpm | ^8.0 | 包管理器（Monorepo） |
| Turborepo | ^1.13 | Monorepo 构建加速 & 缓存 |
| Vitest | ^1.4 | 单元测试 |
| Playwright | ^1.43 | E2E 测试 |
| ESLint | ^9.0 | 代码检查 |
| Prettier | ^3.2 | 代码格式化 |

---

## 3. Monorepo 结构

```
apihive/
├── apps/
│   ├── desktop/                  # Electron 主应用（@apihive/desktop）
│   │   ├── electron/             # 主进程代码
│   │   │   ├── main.ts           # 应用入口，窗口生命周期
│   │   │   ├── preload.ts        # 预加载脚本，contextBridge 暴露 API
│   │   │   ├── ipc/              # IPC 处理器（每个模块一个文件）
│   │   │   │   ├── file.ipc.ts   # 文件读写
│   │   │   │   ├── http.ipc.ts   # HTTP 请求代理（绕过 CORS）
│   │   │   │   ├── plugin.ipc.ts # 插件加载/卸载
│   │   │   │   └── system.ipc.ts # 系统信息、托盘、更新
│   │   │   └── utils/
│   │   │       ├── http-client.ts    # 底层 HTTP 引擎（undici）
│   │   │       └── cert-manager.ts   # SSL/客户端证书管理
│   │   └── src/                  # 渲染进程（Vue 3 SPA）
│   │       ├── main.ts           # Vue 应用入口
│   │       ├── App.vue           # 根组件，布局骨架
│   │       ├── components/       # 可复用 UI 组件（见 5.2）
│   │       ├── views/            # 页面级组件（路由挂载点）
│   │       ├── stores/           # Pinia store（见 5.3）
│   │       ├── composables/      # Vue 组合式函数
│   │       ├── router/           # 路由配置（见 8）
│   │       ├── types/            # 渲染进程专用类型
│   │       ├── utils/            # 纯函数工具（解析器等）
│   │       └── styles/           # 全局 CSS & 主题变量
│   └── cli/                      # CLI 工具（@apihive/cli）
│       └── src/
│           ├── index.ts          # commander.js 入口
│           ├── commands/         # 子命令实现
│           └── runner/           # 无头 Collection 执行器
│
├── packages/
│   ├── core/                     # 共享类型 & 纯工具（@apihive/core）
│   ├── storage/                  # 本地 JSON 存储引擎（@apihive/storage）
│   └── plugin-sdk/               # 插件开发 SDK（@apihive/plugin-sdk）
│
├── services/
│   └── ai-service/               # Python FastAPI 本地服务（可选）
│
├── plugins/                      # 官方内置插件
│   ├── plugin-jwt-decoder/
│   ├── plugin-graphql-explorer/
│   ├── plugin-grpc/
│   └── plugin-aws-sig4/
│
├── docs/                         # 补充文档（架构图、插件开发指南）
├── tests/                        # E2E & 测试夹具
├── package.json                  # Monorepo 根配置
├── pnpm-workspace.yaml
├── turbo.json
├── eslint.config.js
├── .prettierrc
└── .gitignore
```

---

## 4. 架构设计

### 4.1 整体分层

```
┌─────────────────────────────────────────────────┐
│                  Electron Shell                  │
│                                                  │
│  ┌─────────────────┐    ┌─────────────────────┐  │
│  │ Renderer Process│    │    Main Process      │  │
│  │   (Vue 3 SPA)   │◄──►│  (Node.js / IPC)    │  │
│  │                 │IPC │                      │  │
│  │  Pinia Store    │    │  HTTP Engine         │  │
│  │  Vue Router     │    │  File I/O            │  │
│  │  Components     │    │  Plugin Loader       │  │
│  └─────────────────┘    │  Cert Manager        │  │
│                         └──────────┬────────────┘  │
│                                    │               │
│  ┌─────────────────────────────────▼───────────┐  │
│  │         Local Storage  (~/.apihive/)         │  │
│  │   collections/ · environments/ · history/   │  │
│  │   plugins/ · cookies/ · settings.json       │  │
│  └─────────────────────────────────────────────┘  │
│                                                  │
│  ┌─────────────────────────────────────────────┐  │
│  │   Python FastAPI  (localhost:57321, 可选)    │  │
│  │   AI 测试生成 · Mock 引擎 · CLI 接口         │  │
│  └─────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### 4.2 进程通信模型

应用内存在三条通信链路：

| 链路 | 技术 | 用途 |
|------|------|------|
| Renderer ↔ Main | Electron IPC（`ipcRenderer` / `ipcMain`） | 文件读写、HTTP 请求、插件操作 |
| Main → Internet | `undici`（Node.js HTTP 引擎） | 发送真实 API 请求，绑过浏览器 CORS |
| Renderer ↔ AI Service | `fetch` → `localhost:57321` | AI 生成测试、Mock 服务器管理 |

### 4.3 HTTP 请求流转

```
用户点击 Send
    │
    ▼
渲染进程 useRequest.ts
    │  ipcRenderer.invoke('http:send', requestConfig)
    ▼
主进程 http.ipc.ts
    │  解析变量、注入 Auth Header、执行 Pre-request Script
    ▼
http-client.ts (undici)
    │  发送真实网络请求
    ▼
响应返回 → 执行 Tests Script → 更新 History Store
    │
    ▼
渲染进程更新 ResponseViewer
```

---

## 5. 模块规格

### 5.1 Electron 主进程

**文件：** `apps/desktop/electron/`

#### main.ts 职责
- 创建 `BrowserWindow`，配置 `webPreferences.preload`
- 管理应用生命周期（`app.whenReady`、`window-all-closed`）
- 注册所有 IPC 处理器
- 系统托盘图标管理

#### preload.ts 职责
- 通过 `contextBridge.exposeInMainWorld` 向渲染进程暴露安全 API
- 暴露命名空间：`window.api.file`、`window.api.http`、`window.api.plugin`、`window.api.system`
- **不允许**暴露任何 Node.js 原生模块

#### IPC 处理器约定

每个 `.ipc.ts` 文件导出一个 `register(ipcMain)` 函数：

```
file.ipc.ts    →  file:read, file:write, file:delete, file:list, file:exists
http.ipc.ts    →  http:send, http:cancel, http:getCookies, http:clearCookies
plugin.ipc.ts  →  plugin:load, plugin:unload, plugin:list, plugin:getManifest
system.ipc.ts  →  system:getInfo, system:openExternal, system:showDialog
```

#### http-client.ts 规格
- 使用 `undici` 作为底层，支持 HTTP/1.1 & HTTP/2
- 支持代理（`HTTP_PROXY` / `HTTPS_PROXY` / 用户自定义）
- 支持客户端 mTLS 证书
- 支持请求超时（默认 30s）
- 响应体大小限制（默认 50MB）
- 返回完整 `ResponseData`：status、headers、body（Buffer）、timings

---

### 5.2 Vue 3 渲染进程

**文件：** `apps/desktop/src/`

#### 组件分层规则

| 层级 | 目录 | 规则 |
|------|------|------|
| 通用原子组件 | `components/common/` | 无业务逻辑，纯 UI，Props 驱动 |
| 业务功能组件 | `components/request/` `response/` 等 | 读取 Store，触发 composable |
| 页面组件 | `views/` | 一对一对应路由，负责布局组合 |

#### 关键组件说明

| 组件 | 职责 |
|------|------|
| `MonacoEditor.vue` | 封装 Monaco Editor，支持 JS/JSON/YAML 语法，受控模式 |
| `KeyValueEditor.vue` | 通用键值对编辑表格，支持启用/禁用、批量编辑、变量高亮 |
| `SplitPane.vue` | 可拖拽分栏容器，支持水平/垂直方向 |
| `JsonViewer.vue` | 树形 JSON 展示，支持折叠、搜索、复制节点 |
| `CollectionTree.vue` | 虚拟滚动树，支持拖拽排序、右键菜单、多选 |
| `RequestUrl.vue` | URL 输入栏 + 方法选择器 + Send 按钮，解析并高亮变量 |

#### composables 规格

| 文件 | 导出 | 说明 |
|------|------|------|
| `useRequest.ts` | `sendRequest(config)` | 调用 IPC 发送请求，更新 tab & history store |
| `useVariables.ts` | `interpolate(str, scope)` | 解析 `{{var}}` 语法，支持多作用域 |
| `useScriptRunner.ts` | `runScript(code, context)` | 在沙箱中执行 JS，注入 `pm.*` API |
| `useTheme.ts` | `theme`, `toggleTheme()` | 管理 CSS 变量主题切换，持久化到 settings |
| `useShortcut.ts` | `onShortcut(key, handler)` | 注册全局快捷键，读取用户配置映射 |

---

### 5.3 Pinia 状态层

**文件：** `apps/desktop/src/stores/`

#### Store 职责划分

| Store | State 核心字段 | 主要 Actions |
|-------|--------------|-------------|
| `collection.store.ts` | `collections[]`, `activeCollectionId` | `loadAll`, `save`, `delete`, `importFromPostman` |
| `environment.store.ts` | `environments[]`, `activeEnvId` | `loadAll`, `save`, `setActive`, `getVariable` |
| `history.store.ts` | `records[]`, `currentMonth` | `push`, `loadMonth`, `clear`, `search` |
| `tab.store.ts` | `tabs[]`, `activeTabId` | `openRequest`, `closeTab`, `updateTabState` |
| `settings.store.ts` | `theme`, `editor`, `request`, `ai`, `shortcuts` | `load`, `save`, `patch` |
| `plugin.store.ts` | `installedPlugins[]`, `activePlugins[]` | `install`, `uninstall`, `activate` |
| `ai.store.ts` | `isGenerating`, `provider`, `cache{}` | `generateTests`, `setProvider`, `clearCache` |

#### Store 持久化策略

- 所有 Store 的持久化**不使用** pinia-plugin-persistedstate
- 由 `@apihive/storage` 包统一管理读写
- Store 初始化时调用对应 Storage 类的 `load()` 方法
- 变更时调用 `save()` 方法（防抖 500ms，避免频繁写盘）

---

### 5.4 本地存储引擎 (@apihive/storage)

**文件：** `packages/storage/src/`

#### 存储根目录

| 系统 | 路径 |
|------|------|
| Windows | `%USERPROFILE%\.apihive\` |
| macOS / Linux | `~/.apihive/` |

#### 目录结构

```
~/.apihive/
├── settings.json               # 全局配置（单文件）
├── collections/
│   ├── index.json              # 集合 ID 列表 & 元数据索引
│   └── {uuid}.json             # 单个集合完整数据
├── environments/
│   ├── index.json
│   └── {uuid}.json
├── history/
│   └── {YYYY-MM}.json          # 按月分片，单文件最大约 5MB
├── cookies/
│   └── store.json
├── certificates/
│   └── index.json
├── plugins/
│   ├── installed.json          # 已安装插件注册表
│   └── {plugin-id}/            # 插件独立数据目录
└── ai-cache/
    └── {sha256-hash}.json      # 请求 hash → AI 生成结果缓存
```

#### StorageEngine 核心 API

```typescript
class StorageEngine {
  init(): Promise<void>                          // 创建目录结构
  read<T>(path: string): Promise<T | null>       // 读取 JSON
  write<T>(path: string, data: T): Promise<void> // 原子写（tmp → rename）
  delete(path: string): Promise<void>
  list(dir: string): Promise<string[]>           // 列出目录下 .json 文件
  exists(path: string): Promise<boolean>
}
```

#### 原子写入保证
写入时先写 `{file}.tmp`，再执行 `fs.rename`，防止写入中断导致文件损坏。

#### 各 Storage 类职责

| 类 | 对应文件 | 特殊逻辑 |
|---|---|---|
| `CollectionStorage` | `collections/{uuid}.json` | 维护 `index.json` 元数据 |
| `EnvironmentStorage` | `environments/{uuid}.json` | secret 类型变量不写入 initialValue |
| `HistoryStorage` | `history/{YYYY-MM}.json` | 超出 1000 条自动清理最旧月份 |
| `SettingsStorage` | `settings.json` | 深度合并默认值，防止缺字段 |

---

### 5.5 共享核心库 (@apihive/core)

**文件：** `packages/core/src/`

#### types/ — 全项目共享类型定义

```typescript
// 核心实体类型（所有包共用）
RequestConfig        // 请求配置
ResponseData         // 响应数据
Collection           // 集合
CollectionFolder     // 文件夹节点
CollectionRequest    // 请求节点
Environment          // 环境
EnvironmentVariable  // 环境变量
HistoryRecord        // 历史记录
Settings             // 全局配置
PluginManifest       // 插件元信息
```

#### constants/ — 全局常量

```typescript
HTTP_METHODS         // ['GET','POST','PUT','DELETE','PATCH','HEAD','OPTIONS']
AUTH_TYPES           // ['noauth','bearer','basic','oauth2','apikey','jwt']
DEFAULT_SETTINGS     // 默认配置对象
STORAGE_VERSION      // 数据格式版本号（用于迁移）
AI_PROVIDERS         // ['ollama','openai','anthropic','groq','custom']
```

#### utils/ — 纯函数工具

```typescript
generateId(prefix)           // 生成带前缀的唯一 ID（如 col_a1b2c3）
deepMerge(target, source)    // 深度合并对象
formatBytes(bytes)           // 字节数格式化（KB/MB）
formatDuration(ms)           // 毫秒格式化（ms/s）
sha256(str)                  // 字符串 SHA-256 hash（AI 缓存 key）
```

---

### 5.6 插件系统 (@apihive/plugin-sdk)

**文件：** `packages/plugin-sdk/src/`

#### 插件生命周期

```
install → activate → [运行时 hooks] → deactivate → uninstall
```

#### 插件包结构（强制要求）

```
{plugin-name}/
├── manifest.json    # 必须，插件元信息
├── index.js         # 必须，CommonJS 格式，导出 PluginFactory 函数
├── ui/              # 可选，Vue 组件（面板、认证配置 UI）
│   └── Panel.vue
└── README.md
```

#### manifest.json 必填字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 全局唯一，格式 `apihive-{name}` |
| `name` | string | 显示名称 |
| `version` | string | semver 格式 |
| `apiVersion` | string | 兼容的 SDK 版本范围（semver range） |
| `permissions` | string[] | 声明所需权限（见下） |

#### 权限声明表

| 权限 | 说明 |
|------|------|
| `request:read` | 读取当前请求数据 |
| `request:write` | 修改请求数据（Headers / Body） |
| `response:read` | 读取响应数据 |
| `ui:panel` | 注入自定义面板到 UI |
| `fs:read` | 读取用户指定文件（需弹框确认） |
| `variables:write` | 写入环境变量 |

#### PluginContext API（运行时注入）

```typescript
interface PluginContext {
  storage: {
    get(key: string): Promise<any>
    set(key: string, value: any): Promise<void>
    delete(key: string): Promise<void>
  }
  ui: {
    notify(message: string, type: 'info' | 'success' | 'warning' | 'error'): void
    openModal(component: string, props?: object): Promise<any>
  }
  request: {
    getCurrent(): RequestConfig
    getHeaders(): Record<string, string>
    getBody(): string | null
  }
  response: {
    getCurrent(): ResponseData | null
    getBody(): string | null
    getHeaders(): Record<string, string>
    getStatus(): number | null
  }
  variables: {
    get(key: string): string | undefined
    set(key: string, value: string): void
    getAll(): Record<string, string>
  }
}
```

#### 可用 Hooks

| Hook | 触发时机 | 返回值 |
|------|---------|-------|
| `onBeforeRequest(req)` | 请求发送前 | 修改后的 RequestConfig |
| `onAfterResponse(res)` | 响应接收后 | 修改后的 ResponseData |
| `onActivate()` | 插件激活时 | void |
| `onDeactivate()` | 插件停用时 | void |
| `onInstall()` | 首次安装时 | void |
| `onUninstall()` | 卸载时 | void |

---

### 5.7 AI 服务 (Python FastAPI)

**文件：** `services/ai-service/`

**运行方式：** Electron 主进程在需要时启动子进程，监听 `127.0.0.1:57321`，不对外网暴露。

#### API 端点

| Method | Path | 说明 |
|--------|------|------|
| GET | `/health` | 健康检查 |
| POST | `/ai/generate-tests` | 根据请求/响应生成测试断言 |
| POST | `/ai/generate-docs` | 根据集合生成 Markdown 文档 |
| POST | `/mock/start` | 启动 Mock 服务器 |
| POST | `/mock/stop` | 停止 Mock 服务器 |
| GET | `/mock/rules` | 获取所有 Mock 规则 |
| POST | `/mock/rules` | 新增 Mock 规则 |
| DELETE | `/mock/rules/{id}` | 删除 Mock 规则 |

#### AI Provider 路由逻辑

```python
# services/ai-service/services/ai_generator.py
provider → ollama    : 调用本地 Ollama API（http://localhost:11434）
provider → openai    : 调用 OpenAI API（支持 baseUrl 自定义）
provider → anthropic : 调用 Anthropic API
provider → groq      : 调用 Groq API（OpenAI 兼容）
provider → custom    : 调用用户配置的 OpenAI 兼容接口
```

#### 缓存策略

- 请求上下文（method + url + status + body 摘要）计算 SHA-256
- 命中缓存直接返回，不调用 LLM
- 缓存写入 `~/.apihive/ai-cache/{hash}.json`
- 缓存有效期 7 天，超期自动清理

#### routers/ 模块划分

| 文件 | 职责 |
|------|------|
| `health.py` | `/health` 端点，返回服务版本与 AI provider 状态 |
| `ai_test.py` | AI 测试生成接口，调用 `ai_generator.py` |
| `mock.py` | Mock 服务器管理接口，调用 `mock_engine.py` |

---

### 5.8 CLI 工具 (@apihive/cli)

**文件：** `apps/cli/src/`

#### 命令列表

```bash
apihive run <collection>          # 运行集合中所有请求
apihive run <collection> \
  --env <env.json>                # 指定环境变量文件
  --data <data.csv>               # 数据驱动（CSV / JSON）
  --iterations <n>                # 重复执行次数
  --delay <ms>                    # 请求间隔
  --reporter <console|junit|json> # 输出格式
  --output <file>                 # 报告输出文件

apihive export <collection> \
  --format <openapi|markdown>     # 导出格式

apihive mock <spec>               # 根据 OpenAPI spec 启动 Mock 服务器
  --port <port>                   # 监听端口（默认 3000）
```

#### collection-runner.ts 规格

- 顺序执行集合内请求（深度优先遍历 Collection 树）
- 每个请求执行 Pre-request Script → 发送 → 执行 Tests Script
- 收集每个请求的 pass/fail 统计
- 支持通过 `pm.environment.set` 在请求间传递变量

#### reporter.ts 规格

| 格式 | 说明 |
|------|------|
| `console` | 默认，彩色终端输出，显示每个请求的状态 |
| `junit` | JUnit XML 格式，适合 Jenkins / GitHub Actions |
| `json` | 机器可读 JSON，包含完整请求/响应数据 |

---

## 6. IPC 通信协议

所有 IPC 调用使用 `ipcRenderer.invoke`（异步，有返回值），统一返回格式：

```typescript
// 成功
{ success: true, data: T }

// 失败
{ success: false, error: string, code?: string }
```

### 完整 IPC 频道列表

#### file.*

| 频道 | 参数 | 返回 |
|------|------|------|
| `file:read` | `{ path: string }` | `{ data: string }` |
| `file:write` | `{ path: string, content: string }` | `void` |
| `file:delete` | `{ path: string }` | `void` |
| `file:list` | `{ dir: string }` | `{ files: string[] }` |
| `file:exists` | `{ path: string }` | `{ exists: boolean }` |
| `file:showDialog` | `{ type: 'open'\|'save', filters?: FileFilter[] }` | `{ filePath?: string }` |

#### http.*

| 频道 | 参数 | 返回 |
|------|------|------|
| `http:send` | `RequestConfig` | `ResponseData` |
| `http:cancel` | `{ requestId: string }` | `void` |
| `http:getCookies` | `{ url: string }` | `{ cookies: Cookie[] }` |
| `http:clearCookies` | `{ url?: string }` | `void` |

#### plugin.*

| 频道 | 参数 | 返回 |
|------|------|------|
| `plugin:load` | `{ pluginDir: string }` | `{ manifest: PluginManifest }` |
| `plugin:unload` | `{ pluginId: string }` | `void` |
| `plugin:list` | — | `{ plugins: PluginManifest[] }` |

---

## 7. 数据模型

### RequestConfig

```typescript
interface RequestConfig {
  id: string                      // 请求唯一 ID
  method: HttpMethod              // GET | POST | PUT | DELETE | PATCH | HEAD | OPTIONS
  url: string                     // 支持 {{variable}} 插值
  headers: KeyValuePair[]
  params: KeyValuePair[]
  auth: AuthConfig
  body: RequestBody | null
  preRequestScript?: string       // JavaScript 代码
  tests?: string                  // JavaScript 代码
  timeout?: number                // ms，覆盖全局设置
}

interface KeyValuePair {
  key: string
  value: string
  enabled: boolean
  description?: string
}

interface AuthConfig {
  type: 'noauth' | 'bearer' | 'basic' | 'oauth2' | 'apikey' | 'jwt'
  bearer?: { token: string }
  basic?: { username: string; password: string }
  oauth2?: OAuth2Config
  apikey?: { key: string; value: string; in: 'header' | 'query' }
}

interface RequestBody {
  mode: 'raw' | 'form-data' | 'urlencoded' | 'binary' | 'graphql'
  raw?: string
  options?: { raw: { language: 'json' | 'xml' | 'html' | 'text' } }
  formData?: KeyValuePair[]
  urlencoded?: KeyValuePair[]
  graphql?: { query: string; variables: string }
}
```

### ResponseData

```typescript
interface ResponseData {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string                    // UTF-8 字符串
  bodyBuffer?: ArrayBuffer        // 二进制原始数据
  size: number                    // bytes
  time: number                    // ms（Total 耗时）
  timings: {
    dns: number
    connect: number
    tls: number
    firstByte: number
    download: number
  }
}
```

### Collection

```typescript
interface Collection {
  id: string                      // 格式：col_{uuid}
  name: string
  description?: string
  version: string
  auth?: AuthConfig               // 集合级认证（可被子请求继承）
  variables: CollectionVariable[]
  items: (CollectionFolder | CollectionRequest)[]
  createdAt: string               // ISO 8601
  updatedAt: string
}

interface CollectionFolder {
  id: string                      // 格式：folder_{uuid}
  type: 'folder'
  name: string
  auth?: AuthConfig
  items: (CollectionFolder | CollectionRequest)[]
}

interface CollectionRequest {
  id: string                      // 格式：req_{uuid}
  type: 'request'
  name: string
  request: RequestConfig
  examples?: ResponseExample[]
  description?: string
}
```

### Environment

```typescript
interface Environment {
  id: string                      // 格式：env_{name}
  name: string
  color?: string                  // HEX 颜色，用于 UI 区分
  isActive: boolean
  variables: EnvironmentVariable[]
  createdAt: string
  updatedAt: string
}

interface EnvironmentVariable {
  key: string
  value: string                   // 当前值（运行时使用）
  initialValue: string            // 初始值（导出时使用，secret 类型为空）
  enabled: boolean
  type: 'default' | 'secret'
}
```

---

## 8. 路由设计

**文件：** `apps/desktop/src/router/index.ts`

| 路由 | 组件 | 说明 |
|------|------|------|
| `/` | 重定向至 `/request/new` | — |
| `/request/new` | `RequestView.vue` | 空白请求编辑器（新 Tab） |
| `/request/:requestId` | `RequestView.vue` | 打开已保存请求 |
| `/collection/:collectionId` | `CollectionView.vue` | 集合详情 & Runner |
| `/history` | `HistoryView.vue` | 请求历史浏览 |
| `/environment` | `EnvironmentView.vue` | 环境变量管理 |
| `/mock` | `MockView.vue` | Mock 服务器管理 |
| `/plugins` | `PluginView.vue` | 插件安装 & 管理 |
| `/settings` | `SettingsView.vue` | 全局设置 |

路由切换不影响 Tab 状态：Tab 由 `tab.store.ts` 独立管理，路由仅决定当前显示内容。

---

## 9. 环境变量与配置

### 应用级环境变量（开发时）

| 变量 | 说明 |
|------|------|
| `VITE_AI_SERVICE_PORT` | AI 服务端口，默认 `57321` |
| `VITE_APP_VERSION` | 由构建注入，取自 `package.json` |
| `ELECTRON_IS_DEV` | `true` 时开启 DevTools |

### 用户配置（settings.json）

全局配置通过 `SettingsStorage` 读写，结构见 PRD 第 5.2 节。关键字段：

```
theme            : 'dark' | 'light' | 'system'
language         : 'zh-CN' | 'en-US'
request.timeout  : number (ms)
request.proxy    : { enabled, host, port, username?, password? }
ai.provider      : 'ollama' | 'openai' | 'anthropic' | 'groq' | 'custom'
ai.apiKey        : string（存本地，不上传）
shortcuts        : Record<ActionName, string>
```

---

## 10. 构建与发布

### 构建命令

| 命令 | 产物 |
|------|------|
| `pnpm build:win` | `release/ApiHive-{version}-Setup.exe` |
| `pnpm build:mac` | `release/ApiHive-{version}-arm64.dmg` + `x64.dmg` |
| `pnpm build:linux` | `release/ApiHive-{version}.AppImage` + `.deb` |

### 构建流程

```
turbo build（packages/core → packages/storage → packages/plugin-sdk）
    ↓
electron-vite build（Electron main + preload + Vue 渲染进程）
    ↓
electron-builder（打包平台安装包，签名）
    ↓
GitHub Releases（自动上传构建产物）
```

### 版本号策略

遵循 semver：`MAJOR.MINOR.PATCH`

- PATCH：Bug 修复
- MINOR：向后兼容新功能
- MAJOR：破坏性变更（数据格式迁移需提供升级脚本）

---

## 11. 测试策略

### 单元测试（Vitest）

**目录：** `tests/unit/`，也可与源文件同目录（`*.test.ts`）

| 测试对象 | 覆盖重点 |
|---------|---------|
| `@apihive/core` utils | 纯函数，100% 覆盖 |
| `@apihive/storage` | 文件读写、原子写入、数据迁移 |
| `useVariables.ts` | 变量插值边界情况 |
| `useScriptRunner.ts` | pm.* API 沙箱隔离 |
| `variable-parser.ts` | 各种 URL / Body 格式解析 |

### E2E 测试（Playwright）

**目录：** `tests/e2e/`

| 测试场景 |
|---------|
| 发送 HTTP GET 请求并验证响应 |
| 创建集合 → 添加请求 → 保存 → 重新打开 |
| 环境变量切换后请求 URL 自动更新 |
| 导入 Postman Collection 文件 |
| 运行 Pre-request Script 并验证变量设置 |
| AI 测试生成（Mock AI Service 响应） |

### 测试夹具

**目录：** `tests/fixtures/`

存放测试用的 Collection JSON、Environment JSON、HAR 文件、OpenAPI Spec 等。

---

## 12. 开发规范

### 代码风格

- 统一使用 `prettier` 格式化，配置见 `.prettierrc`
- ESLint 规则见 `eslint.config.js`，CI 不通过则阻断合并
- Vue 组件使用 `<script setup>` + Composition API，禁用 Options API
- 所有公共函数和类型必须有 TypeScript 类型，禁用 `any`（除第三方库 shim）

### 命名规范

| 对象 | 规范 | 示例 |
|------|------|------|
| Vue 组件文件 | PascalCase | `RequestBody.vue` |
| TypeScript 文件 | kebab-case | `variable-parser.ts` |
| Store 文件 | `{name}.store.ts` | `collection.store.ts` |
| IPC 频道 | `{module}:{action}` | `http:send` |
| 数据 ID | `{prefix}_{uuid}` | `col_a1b2c3` |

### Git 工作流

- 主分支：`main`（保持可发布状态）
- 功能分支：`feat/{description}`
- 修复分支：`fix/{issue-number}`
- PR 需至少 1 名 Reviewer 批准方可合并
- commit 消息遵循 [Conventional Commits](https://www.conventionalcommits.org/)

### 禁止事项

- 禁止在渲染进程中直接调用 Node.js API（必须通过 IPC）
- 禁止向任何外部服务上传用户请求数据（AI 功能除外，需用户明确配置）
- 禁止在 `@apihive/core` 中引入任何运行时依赖（保持零依赖）
- 禁止插件访问未在 `permissions` 中声明的 API

---

*spec.md — ApiHive Technical Specification | MIT License*
