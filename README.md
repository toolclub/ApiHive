<div align="center">

<img src="docs/assets/logo.svg" width="120" alt="ApiHive Logo" />

# ApiHive 🐝

**Free forever. Local first. AI powered.**

Postman 的完全免费开源替代品 — 所有数据存本地，无需登录，内置 AI 测试生成
<img width="1784" height="1108" alt="image" src="https://github.com/user-attachments/assets/b282f633-7e76-48a6-b396-f0cbd73eec20" />

*A completely free, open-source alternative to Postman — all data stays local, no account required, with built-in AI test generation*

<br/>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)](#download--installation)
[![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883)](https://vuejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Stars](https://img.shields.io/github/stars/toolclub/ApiHive?style=social)](https://github.com/toolclub/ApiHive)

<br/>

[**下载安装包 / Download**](#-download--installation-下载安装) ·
[**快速上手 / Quick Start**](#-quick-start-快速上手) ·
[**用户指南 / User Guide**](#-user-guide-用户指南) ·
[**从源码构建 / Build from Source**](#-build-from-source-从源码构建) ·
[**参与贡献 / Contributing**](#-contributing-参与贡献)

</div>

---

## Why ApiHive? / 为什么选择 ApiHive？

> Postman 开始强制要求登录、将请求历史上传至云端，并对核心功能收费。ApiHive 是我们的答案。
>
> *Postman began requiring mandatory login, uploading request history to the cloud, and paywalling core features. ApiHive is our answer.*

|  | Postman | **ApiHive** |
|---|---|---|
| 价格 / Price | $49/人/月（团队版）/ $49 per user/month | **永久免费 / Forever free** |
| 数据存储 / Data Storage | 云端（美国服务器）/ Cloud (US servers) | **本地 JSON / Local JSON files** |
| 账号要求 / Account Required | 必须登录 / Mandatory login | **无需账号 / No account needed** |
| 离线使用 / Offline Support | 受限 / Limited | **完全支持 / Full support** |
| AI 功能 / AI Features | 付费 / Paid | **内置免费 / Built-in & free** |
| 遥测 / Telemetry | 有 / Yes | **无 / Zero** |
| 开源 / Open Source | ❌ | **✅ MIT License** |
| 插件扩展 / Plugin SDK | 封闭 / Closed | **开放 / Open SDK** |

---

## ✨ Features / 功能特性

- **完整 HTTP 测试 / Full HTTP Testing** — 支持 GET / POST / PUT / DELETE / PATCH / HEAD / OPTIONS，涵盖所有认证方式（Bearer、Basic、OAuth2、API Key、JWT）
- **本地集合管理 / Local Collection Management** — 树形结构，拖拽排序，支持嵌套文件夹，一键从 Postman 导入
- **多环境变量 / Multi-Environment Variables** — 开发 / 测试 / 生产环境一键切换，支持 `{{baseUrl}}` 变量插值
- **AI 测试生成 / AI Test Generation** — 发送请求后一键生成测试断言；支持 Ollama 本地模型（完全离线），也支持 OpenAI / Claude / Groq
- **请求历史 / Request History** — 自动保存最近 1000 条请求，按时间浏览，一键重放
- **脚本支持 / Script Support** — Pre-request Script 和 Tests Script，兼容 Postman `pm.*` 语法
- **WebSocket 支持 / WebSocket Support** — 实时连接测试，支持 WS / WSS
- **GraphQL 支持 / GraphQL Support** — Schema 浏览 + Query 自动补全
- **Mock 服务器 / Local Mock Server** — 本地启动 Mock API，支持规则配置，前后端并行开发
- **插件生态 / Plugin Ecosystem** — 开放插件 SDK，官方提供 JWT Decoder、GraphQL Explorer、AWS Signature v4 等插件
- **CLI 工具 / CLI Tool** — `apihive run` 命令集成 CI/CD 流水线
- **导入 / 导出 / Import & Export** — 支持 Postman v2.1、OpenAPI 3.0、Swagger 2.0、HAR、cURL
- **主题 / Themes** — 内置暗色和亮色主题

---

## 📥 Download & Installation / 下载安装

### Option 1 — 直接下载安装包（推荐）/ Download Pre-built Installer (Recommended)

访问 [**Releases 页面**](https://github.com/toolclub/ApiHive/releases) 下载对应平台的安装包。

*Visit the [**Releases page**](https://github.com/toolclub/ApiHive/releases) to download the installer for your platform.*

| 平台 / Platform | 文件 / File | 说明 / Notes |
|---|---|---|
| **Windows** | `ApiHive-x.x.x-Setup.exe` | Windows 10/11，64位 / 64-bit |
| **macOS (Apple Silicon)** | `ApiHive-x.x.x-arm64.dmg` | M1 / M2 / M3 芯片 |
| **macOS (Intel)** | `ApiHive-x.x.x-x64.dmg` | Intel 芯片 |
| **Linux** | `ApiHive-x.x.x.AppImage` | 通用 Linux，免安装 / Universal, portable |
| **Linux (Debian/Ubuntu)** | `ApiHive-x.x.x.deb` | Debian 系发行版 |

#### Windows 安装步骤 / Windows Installation

1. 下载 `ApiHive-x.x.x-Setup.exe`
2. 双击运行安装程序，按向导完成安装
3. 从桌面快捷方式或开始菜单启动 ApiHive

*1. Download `ApiHive-x.x.x-Setup.exe`*
*2. Double-click to run the installer and follow the wizard*
*3. Launch ApiHive from the desktop shortcut or Start Menu*

#### macOS 安装步骤 / macOS Installation

1. 下载对应芯片的 `.dmg` 文件
2. 打开 `.dmg`，将 ApiHive 拖拽至 Applications 文件夹
3. 首次启动时，在"系统偏好设置 → 安全性与隐私"中点击"仍要打开"

*1. Download the `.dmg` for your chip*
*2. Open the `.dmg` and drag ApiHive to Applications*
*3. On first launch, go to System Preferences → Security & Privacy and click "Open Anyway"*

#### Linux 安装步骤 / Linux Installation

```bash
# AppImage（无需安装，直接运行）/ AppImage (portable, no install needed)
chmod +x ApiHive-x.x.x.AppImage
./ApiHive-x.x.x.AppImage

# Debian / Ubuntu
sudo dpkg -i ApiHive-x.x.x.deb
```

---

## 🚀 Quick Start / 快速上手

### 第一步：发送你的第一个请求 / Step 1: Send Your First Request

1. 打开 ApiHive，点击顶部工具栏的 **"+"** 新建标签页
2. 在 URL 栏左侧选择请求方法（默认 `GET`）
3. 在 URL 输入框中填入接口地址，例如 `https://httpbin.org/get`
4. 点击 **Send** 按钮（或按 `Ctrl+Enter` / `Cmd+Enter`）
5. 在右侧响应区域查看返回结果

*1. Open ApiHive, click **"+"** in the top toolbar to open a new tab*
*2. Select the HTTP method (default: `GET`) on the left of the URL bar*
*3. Enter the API URL, e.g., `https://httpbin.org/get`*
*4. Click **Send** or press `Ctrl+Enter` / `Cmd+Enter`*
*5. View the response in the right panel*

### 第二步：创建集合保存请求 / Step 2: Create a Collection to Save Requests

1. 点击左侧边栏的 **Collections** 图标
2. 点击 **"New Collection"** 创建集合，输入名称
3. 在请求编辑器中，点击右上角 **"Save"** 按钮，选择目标集合保存当前请求
4. 已保存的请求可在左侧集合树中点击快速打开

*1. Click the **Collections** icon in the left sidebar*
*2. Click **"New Collection"**, enter a name*
*3. In the request editor, click **"Save"** in the top-right corner and choose a collection*
*4. Saved requests can be reopened by clicking them in the left collection tree*

### 第三步：配置环境变量 / Step 3: Set Up Environment Variables

1. 点击右上角的 **Environments** 下拉菜单，选择 **"Manage Environments"**
2. 点击 **"Add Environment"**，输入名称（如 `Development`）
3. 添加变量，例如 `baseUrl` = `https://api.dev.example.com`
4. 在请求 URL 中使用 `{{baseUrl}}/users` 引用变量
5. 通过右上角下拉菜单切换环境，变量自动替换

*1. Click **Environments** dropdown in the top-right, select **"Manage Environments"***
*2. Click **"Add Environment"**, enter a name (e.g., `Development`)*
*3. Add variables, e.g., `baseUrl` = `https://api.dev.example.com`*
*4. Use `{{baseUrl}}/users` in your request URL to reference variables*
*5. Switch environments via the dropdown — variables update automatically*

---

## 📖 User Guide / 用户指南

### 请求编辑器 / Request Editor

请求编辑器分为以下几个 Tab：

*The request editor is organized into the following tabs:*

| Tab | 功能 / Function |
|---|---|
| **Params** | Query 参数键值对编辑 / Query string key-value editor |
| **Authorization** | 认证方式（Bearer / Basic / OAuth2 / API Key / JWT）/ Auth types |
| **Headers** | 请求头键值对 / Request headers |
| **Body** | 请求体（raw JSON / form-data / x-www-form-urlencoded / binary / GraphQL）|
| **Pre-request Script** | 请求前执行的 JavaScript 脚本 / JS script executed before the request |
| **Tests** | 请求后执行的测试断言脚本 / Test assertion scripts executed after the response |

响应区域包含：

*The response panel includes:*

| 区域 / Section | 说明 / Description |
|---|---|
| **Status / Time / Size** | 状态码、耗时、响应大小 / Status code, response time, size |
| **Body** | Pretty / Raw / Preview / Hex 多种查看模式 |
| **Headers** | 响应头列表 / Response headers |
| **Cookies** | 响应 Cookie 管理 |
| **Test Results** | 测试用例通过 / 失败结果 / Pass/Fail results |

---

### 认证配置 / Authentication

ApiHive 支持以下认证方式，在请求编辑器的 **Authorization** Tab 中配置：

*ApiHive supports the following auth types, configured in the **Authorization** tab:*

- **No Auth** — 无认证 / No authentication
- **Bearer Token** — 填入 Token，自动添加 `Authorization: Bearer <token>` 请求头
- **Basic Auth** — 填入用户名和密码，自动 Base64 编码
- **API Key** — 以请求头或 Query 参数方式附加 Key
- **OAuth 2.0** — 支持 PKCE 授权流程，自动获取 Access Token
- **JWT Bearer** — 填入密钥，自动生成并签名 JWT

> **提示 / Tip：** 在 Collection 层级配置认证后，该集合下所有请求默认继承，无需逐个配置。
>
> *Configure auth at the Collection level and all requests inside will inherit it by default.*

---

### 环境变量与变量插值 / Environment Variables & Interpolation

- 使用 `{{variableName}}` 语法在 URL、Headers、Body、脚本中引用变量
- 变量作用域：`Global` > `Environment` > `Collection` > `Local`（低作用域覆盖高作用域）
- 在测试脚本中通过 `pm.environment.set("key", value)` 动态设置变量（例如登录后保存 Token）

*Use `{{variableName}}` syntax in URLs, Headers, Body, and scripts to reference variables.*
*Scope priority: `Global` > `Environment` > `Collection` > `Local` (lower scope overrides higher).*
*In test scripts, use `pm.environment.set("key", value)` to dynamically save values (e.g., save a token after login).*

---

### 脚本系统 / Scripting

ApiHive 兼容 Postman 的 `pm.*` 脚本 API，已有脚本可直接迁移使用。

*ApiHive is compatible with Postman's `pm.*` scripting API — your existing scripts work without changes.*

**Pre-request Script 常用示例 / Common pre-request script examples:**

```javascript
// 设置当前时间戳 / Set current timestamp
pm.variables.set('timestamp', Date.now());

// 生成随机 UUID / Generate a random UUID
pm.variables.set('requestId', pm.utils.uuid());
```

**Tests Script 常用示例 / Common test script examples:**

```javascript
// 验证状态码 / Assert status code
pm.test("Status is 200", () => {
    pm.response.to.have.status(200);
});

// 从响应中提取 token 存入环境变量 / Extract token and save to environment
pm.test("Save token", () => {
    const token = pm.response.json().token;
    pm.environment.set("ACCESS_TOKEN", token);
});

// 验证响应时间 / Assert response time
pm.test("Response time < 2000ms", () => {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});
```

---

### AI 测试生成 / AI Test Generation

AI 功能可根据请求和响应自动生成测试断言脚本，无需手动编写。

*The AI feature automatically generates test assertion scripts based on your request and response — no manual writing needed.*

#### 配置 AI Provider / Configure AI Provider

进入 **Settings → AI** 配置 AI 提供商：

*Go to **Settings → AI** to configure your AI provider:*

| Provider | 网络要求 / Network | 费用 / Cost | 适用场景 / Use Case |
|---|---|---|---|
| **Ollama（本地）** | 无需网络 / Offline | 完全免费 / Free | 企业内网 / 隐私敏感 / Intranet & privacy-sensitive |
| **OpenAI GPT-4o-mini** | 需要网络 / Online | 极低 / Very low | 个人开发者 / Individual developers |
| **Anthropic Claude** | 需要网络 / Online | 极低 / Very low | 高质量测试生成 / High-quality test generation |
| **Groq** | 需要网络 / Online | 免费额度 / Free tier | 速度快 / Fast responses |
| **自定义 OpenAI 兼容 / Custom** | 可配置 / Configurable | 自定义 / Custom | 私有部署 LLM / Self-hosted LLM |

#### 使用 Ollama 实现完全离线 AI / Using Ollama for Fully Offline AI

1. 从 [ollama.com](https://ollama.com) 下载并安装 Ollama
2. 在终端运行 `ollama pull qwen2.5-coder:7b` 拉取模型
3. 在 ApiHive **Settings → AI** 中选择 `Ollama`，填入模型名称 `qwen2.5-coder:7b`
4. 所有 AI 功能在本地运行，数据不出机器

*1. Download and install Ollama from [ollama.com](https://ollama.com)*
*2. Run `ollama pull qwen2.5-coder:7b` in your terminal to pull a model*
*3. In ApiHive **Settings → AI**, select `Ollama` and enter the model name `qwen2.5-coder:7b`*
*4. All AI features run locally — your data never leaves your machine*

#### 生成测试用例 / Generate Tests

1. 发送一个请求并收到响应
2. 切换到请求编辑器的 **Tests** Tab
3. 点击 **"AI Generate"** 按钮
4. AI 自动分析响应结构，生成 5-10 条测试断言，插入编辑器
5. 查看并按需修改，点击 **Send** 重新运行请求即可执行测试

*1. Send a request and receive a response*
*2. Switch to the **Tests** tab in the request editor*
*3. Click the **"AI Generate"** button*
*4. AI analyzes the response structure and generates 5-10 assertions, inserted into the editor*
*5. Review, edit as needed, then click **Send** again to run the tests*

---

### 导入与导出 / Import & Export

#### 从 Postman 迁移 / Migrating from Postman

1. 在 Postman 中导出集合：选择集合 → **Export** → 选择 **Collection v2.1** 格式 → 保存为 `.json`
2. 在 ApiHive 左侧边栏点击 **Import** 按钮
3. 选择导出的 `.json` 文件，点击 **Import**
4. 集合、请求、环境变量、认证配置全部导入完成

*1. Export from Postman: select a collection → **Export** → choose **Collection v2.1** format → save as `.json`*
*2. Click the **Import** button in ApiHive's left sidebar*
*3. Select the exported `.json` file and click **Import***
*4. Collections, requests, environments, and auth configs are all imported*

#### 支持的导入格式 / Supported Import Formats

- Postman Collection v2.1
- OpenAPI 3.0 (JSON / YAML)
- Swagger 2.0
- HAR (HTTP Archive)
- cURL 命令 / cURL command

#### 支持的导出格式 / Supported Export Formats

- ApiHive JSON（完整导出 / Full export）
- OpenAPI 3.0
- Markdown 文档 / Markdown Documentation
- cURL 命令 / cURL command

---

### Collection Runner

Collection Runner 可批量运行集合中所有请求，适用于接口回归测试和 CI/CD 集成。

*Collection Runner executes all requests in a collection in sequence — ideal for regression testing and CI/CD integration.*

1. 右键点击集合 → **Run Collection**
2. 配置运行参数：
   - **Iterations** — 运行次数 / Number of iterations
   - **Delay** — 请求间隔（毫秒）/ Delay between requests (ms)
   - **Data File** — CSV / JSON 数据文件驱动多组参数 / Data-driven testing with CSV/JSON
3. 点击 **Run** 开始执行，查看每个请求的通过 / 失败结果
4. 运行完成后可导出测试报告

*1. Right-click a collection → **Run Collection***
*2. Configure run options: Iterations, Delay, and optional Data File for data-driven testing*
*3. Click **Run** and review pass/fail results for each request*
*4. Export a test report when done*

---

### Mock 服务器 / Mock Server

在左侧边栏点击 **Mock** 进入 Mock 服务器管理界面：

*Click **Mock** in the left sidebar to open the Mock Server management UI:*

1. 点击 **"New Mock"** 创建 Mock 规则
2. 配置匹配条件：Method + URL 路径（支持通配符）
3. 配置响应：状态码、Headers、响应体（支持模板语法动态生成数据）
4. 点击 **"Start Server"** 启动本地 Mock 服务（默认端口 `57321`）
5. 将前端请求地址改为 `http://localhost:57321`，即可使用 Mock 数据

*1. Click **"New Mock"** to create a mock rule*
*2. Configure match conditions: Method + URL path (wildcards supported)*
*3. Configure the response: status code, headers, and response body (template syntax supported for dynamic data)*
*4. Click **"Start Server"** to start the local mock server (default port `57321`)*
*5. Point your frontend requests to `http://localhost:57321` to use mock data*

---

### 插件管理 / Plugin Management

在左侧边栏点击 **Plugins** 进入插件管理界面：

*Click **Plugins** in the left sidebar to open the Plugin Manager:*

#### 安装官方插件 / Install Official Plugins

| 插件 / Plugin | 功能 / Function |
|---|---|
| **JWT Decoder** | 自动解码响应中的 JWT，可视化 Header 和 Payload / Decode JWTs in responses, visualize Header & Payload |
| **GraphQL Explorer** | GraphQL Schema 浏览器，支持 Query 自动补全 / GraphQL Schema browser with Query autocomplete |
| **gRPC** | 导入 `.proto` 文件，测试 gRPC 接口 / Import `.proto` files and test gRPC methods |
| **AWS Signature v4** | 自动生成 AWS SigV4 签名请求头 / Auto-generate AWS SigV4 signed request headers |

安装方法：

*Installation:*

1. 在插件管理界面点击 **"Browse Plugins"**
2. 找到目标插件，点击 **"Install"**
3. 安装完成后重启 ApiHive 生效

*1. Click **"Browse Plugins"** in the Plugin Manager*
*2. Find the plugin you want and click **"Install"***
*3. Restart ApiHive for the plugin to take effect*

#### 手动安装插件 / Manual Plugin Installation

1. 下载插件文件夹（包含 `manifest.json`）
2. 在插件管理界面点击 **"Load from folder"**
3. 选择插件文件夹即可

*1. Download the plugin folder (must contain `manifest.json`)*
*2. Click **"Load from folder"** in the Plugin Manager*
*3. Select the plugin folder*

---

### CLI 工具 / CLI Tool

ApiHive 提供命令行工具，可在 CI/CD 环境中无界面运行集合测试。

*ApiHive provides a CLI tool to run collection tests headlessly in CI/CD environments.*

```bash
# 安装 CLI / Install CLI
npm install -g @apihive/cli

# 运行集合 / Run a collection
apihive run my-collection.json

# 指定环境变量文件运行 / Run with an environment file
apihive run my-collection.json --env production.json

# 数据驱动运行（CSV）/ Data-driven run (CSV)
apihive run my-collection.json --data test-data.csv

# 输出 JUnit 报告（适用于 CI）/ Output JUnit report (for CI)
apihive run my-collection.json --reporter junit --output report.xml

# 启动 Mock 服务器 / Start mock server
apihive mock openapi-spec.yaml --port 3000
```

---

### 键盘快捷键 / Keyboard Shortcuts

| 操作 / Action | Windows / Linux | macOS |
|---|---|---|
| 发送请求 / Send request | `Ctrl+Enter` | `Cmd+Enter` |
| 新建标签页 / New tab | `Ctrl+T` | `Cmd+T` |
| 关闭标签页 / Close tab | `Ctrl+W` | `Cmd+W` |
| 保存请求 / Save request | `Ctrl+S` | `Cmd+S` |
| 搜索请求 / Search requests | `Ctrl+P` | `Cmd+P` |
| 切换主题 / Toggle theme | `Ctrl+Shift+T` | `Cmd+Shift+T` |
| 打开设置 / Open settings | `Ctrl+,` | `Cmd+,` |
| 导入 / Import | `Ctrl+I` | `Cmd+I` |

---

### 数据存储位置 / Data Storage Location

ApiHive 所有数据存储在本地，位于以下目录：

*All ApiHive data is stored locally at:*

| 操作系统 / OS | 路径 / Path |
|---|---|
| **Windows** | `C:\Users\<用户名>\.apihive\` |
| **macOS** | `~/.apihive/` |
| **Linux** | `~/.apihive/` |

目录结构 / Directory structure:

```
~/.apihive/
├── collections/      # 请求集合 / Request collections
├── environments/     # 环境变量 / Environments
├── history/          # 请求历史（按月分片）/ Request history (monthly)
├── cookies/          # Cookie 存储 / Cookie store
├── plugins/          # 插件数据 / Plugin data
├── settings.json     # 全局配置 / Global settings
└── ai-cache/         # AI 生成结果缓存 / AI generation cache
```

> **数据备份 / Backup：** 直接复制 `~/.apihive/` 文件夹即可完整备份所有数据。
>
> *Simply copy the `~/.apihive/` folder to fully back up all your data.*

---

## 🔨 Build from Source / 从源码构建

如果你想自行编译，或参与开发，请按以下步骤操作。

*Follow these steps if you want to build from source or contribute to development.*

### 环境要求 / Prerequisites

| 工具 / Tool | 版本要求 / Required Version |
|---|---|
| [Node.js](https://nodejs.org) | >= 20.x |
| [pnpm](https://pnpm.io) | >= 8.x |
| [Python](https://python.org) | >= 3.11（AI 功能可选 / Optional for AI features）|
| [Git](https://git-scm.com) | 任意版本 / Any |

### 克隆仓库 / Clone the Repository

```bash
git clone https://github.com/toolclub/ApiHive.git
cd apihive
```

### 安装依赖 / Install Dependencies

```bash
# 安装前端依赖 / Install frontend dependencies
pnpm install

# （可选）安装 AI 服务依赖 / (Optional) Install AI service dependencies
cd services/ai-service
pip install -r requirements.txt
cd ../..
```

### 启动开发模式 / Start Development Mode

```bash
# 启动 Electron 桌面应用（热重载）/ Start Electron desktop app (with hot reload)
pnpm dev

# （可选）同时启动 AI 服务 / (Optional) Also start the AI service
pnpm dev:ai
```

### 打包构建 / Build for Distribution

```bash
# 构建当前平台安装包 / Build installer for current platform
pnpm build

# 构建指定平台 / Build for a specific platform
pnpm build:win    # Windows .exe
pnpm build:mac    # macOS .dmg
pnpm build:linux  # Linux .AppImage / .deb
```

构建产物位于 `apps/desktop/dist/` 目录。

*Build output is in `apps/desktop/dist/`.*

---

## 🗺️ Roadmap / 路线图

| 版本 / Version | 状态 / Status | 主要功能 / Key Features |
|---|---|---|
| **v0.1 MVP** | ✅ 已完成 / Done | HTTP 请求、集合管理、本地存储、Postman 导入、暗色主题 |
| **v0.2** | 🚧 开发中 / In Progress | OAuth2、脚本系统、WebSocket、请求历史、Collection Runner |
| **v0.3** | 📋 计划中 / Planned | 插件系统、GraphQL、Mock 服务器、OpenAPI 导入导出、CLI |
| **v0.4** | 📋 计划中 / Planned | AI 测试生成、Ollama 支持、AI 文档生成 |
| **v1.0** | 📋 计划中 / Planned | gRPC、插件市场、Git 协作（可选）、性能优化 |

---

## 🤝 Contributing / 参与贡献

我们欢迎任何形式的贡献，包括 Bug 报告、功能建议、文档改进和代码 PR。

*We welcome all forms of contribution: bug reports, feature requests, documentation improvements, and code PRs.*

- 阅读 [**贡献指南 / Contributing Guide**](CONTRIBUTING.md) 了解开发流程
- 查看 [**Good First Issues**](https://github.com/toolclub/ApiHive/issues?q=label%3A%22good+first+issue%22) 找到适合新手的任务
- 加入 [**Discord 社区**](https://discord.gg/apihive) 参与讨论

---

## 📄 License

MIT © ApiHive Contributors

本项目基于 MIT 协议开源，你可以自由使用、修改和分发，包括商业用途。

*This project is open-sourced under the MIT License — free to use, modify, and distribute, including for commercial purposes.*

---

<div align="center">

**Built with ❤️ — Your APIs, Your Data, Your Machine.**

如果 ApiHive 对你有帮助，请给我们一个 ⭐ Star，这是对我们最大的支持！

*If ApiHive helps you, please give us a ⭐ Star — it means the world to us!*

</div>
