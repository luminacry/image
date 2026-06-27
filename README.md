# Luminacry Image

中文 | [English](#english)

## 中文

Luminacry Image 是一个基于 React、TypeScript 和 Vite 的 AI 生图工作站。当前核心界面是 `/studio`：一个面向 API 生图结果的无限画布，用节点、分支和队列状态组织每一次生成，而不是传统画笔式绘图工具。

### 功能

- API 生图无限画布：生成结果会作为画布节点出现。
- 节点分支工作流：支持变体、放大、局部重绘、外扩等分支操作。
- 运行状态反馈：节点包含生成中、完成、失败状态。
- 安全本地代理：前端只请求本地 `/api/image/*`，API Key 不进入浏览器 bundle。
- 中英界面切换和浅色/深色主题。
- 登录/注册演示页和首页。

### 技术栈

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- lucide-react

### 本地开发

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

打开：

```text
http://127.0.0.1:5174/studio
```

### API 配置

项目使用 Vite 开发中间件提供本地图片生成代理。创建 `.env.local`：

```bash
MOUUBOX_API_KEY=your_api_key_here
MOUUBOX_BASE_URL=https://api.mouubox.com
```

当前代理兼容 OpenAI 风格接口：

- `GET /api/image/models`
- `POST /api/image/generate`

`.env.local` 已被 `.gitignore` 忽略，请不要把真实密钥提交到仓库。

### 常用命令

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### 项目结构

```text
src/
  App.tsx
  pages/
    home-page.tsx
    auth-page.tsx
    studio-page.tsx
  components/
    ui/
  lib/
vite.config.ts
```

---

## English

Luminacry Image is an AI image-generation workstation built with React, TypeScript, and Vite. Its main surface is `/studio`: an infinite canvas for API-generated images, where every output becomes a node that can be branched, inspected, and reused.

### Features

- Infinite canvas for API-generated image results.
- Node-based image workflow with variation, upscale, inpaint, and outpaint actions.
- Generation lifecycle states: running, complete, and failed.
- Local secure proxy: the browser calls `/api/image/*`, so API keys are not bundled into frontend code.
- Chinese/English language toggle and light/dark theme support.
- Home page plus login/register demo pages.

### Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- lucide-react

### Local Development

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 5174
```

Open:

```text
http://127.0.0.1:5174/studio
```

### API Configuration

The project uses a Vite dev middleware as a local image-generation proxy. Create `.env.local`:

```bash
MOUUBOX_API_KEY=your_api_key_here
MOUUBOX_BASE_URL=https://api.mouubox.com
```

The proxy is compatible with OpenAI-style image endpoints:

- `GET /api/image/models`
- `POST /api/image/generate`

`.env.local` is ignored by git. Do not commit real API keys.

### Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Structure

```text
src/
  App.tsx
  pages/
    home-page.tsx
    auth-page.tsx
    studio-page.tsx
  components/
    ui/
  lib/
vite.config.ts
```
