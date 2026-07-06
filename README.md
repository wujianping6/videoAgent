# Manju - 短剧制作 AI 助手

基于 Electron + TypeScript 的智能短剧制作桌面客户端，使用 AI Agent 辅助完成从文案到视频的完整制作流程。

## ✨ 功能特性

- 📝 **智能剧本设计** - AI 辅助编写和优化剧本
- 👤 **角色生成** - 自动生成角色设计和外观
- 🏞️ **场景设计** - 智能场景规划和视觉设计
- 🎨 **道具制作** - 识别和生成所需道具
- 🎞️ **分镜设计** - 自动分镜和镜头规划
- 🎥 **视频生成** - 一键生成完整视频
- 🔄 **可视化工作流** - 画布式流程管理
- ✅ **用户确认机制** - 每步推进需用户授权

## 🚀 开发状态

当前阶段：**第一阶段 - 基础架构搭建** ✅

- [x] 项目初始化
- [x] TypeScript 配置
- [x] 核心类型定义
- [x] Electron 基础框架
- [x] 构建工具配置
- [ ] IPC 通信实现
- [ ] 服务层开发

## 🛠️ 技术栈

- **框架**: Electron 28
- **语言**: TypeScript 5
- **UI**: React 18
- **构建**: Vite
- **代码规范**: ESLint + Prettier

## 📦 安装与运行

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 启动渲染进程（Vite 开发服务器）
npm run dev:renderer

# 另一个终端：编译主进程
npm run dev:main

# 另一个终端：启动 Electron
npm start
```

或者简单运行：

```bash
npm run dev  # 启动渲染进程
# 然后在另一个终端运行 npm start
```

### 构建应用

```bash
# 编译代码
npm run build

# 打包应用
npm run package
```

### 代码检查

```bash
# 类型检查
npm run typecheck

# ESLint 检查
npm run lint

# 代码格式化
npm run format
```

## 📁 项目结构

```
src/
├── main/              # Electron 主进程
│   ├── ipc/           # IPC 处理器
│   ├── services/      # 后端服务
│   ├── workflow/      # 工作流引擎
│   ├── index.ts       # 主进程入口
│   └── preload.ts     # Preload 脚本
├── renderer/          # 渲染进程（React）
│   ├── canvas/        # 画布组件
│   ├── modules/       # 功能模块
│   ├── components/    # 共享组件
│   ├── App.tsx        # 主应用组件
│   └── index.tsx      # 渲染进程入口
├── shared/            # 共享代码
│   ├── types/         # TypeScript 类型
│   ├── constants/     # 常量
│   └── utils/         # 工具函数
└── skills/            # 技能插件
    ├── script-design/
    ├── character-gen/
    └── ...
```

## 📚 核心概念

### 工作流

短剧制作流程分为 6 个步骤，每个步骤可独立执行、修改或替换：

1. 文案设计剧本
2. 根据剧本设计角色
3. 根据剧本设计场景
4. 根据剧本设计道具
5. 根据剧本和资产设计分镜
6. 根据分镜制作视频

### 技能系统

每个制作步骤对应一个技能插件，实现标准接口：

- `execute()` - 执行逻辑
- `validate()` - 输入验证
- `canProceed()` - 判断是否可进入下一步
- `metadata` - 技能元信息

### 用户确认

所有自动流程推进必须获得用户明确同意，确保用户对制作过程的完全控制。

## 🔧 配置

- `tsconfig.json` - 通用 TypeScript 配置
- `tsconfig.main.json` - 主进程 TypeScript 配置
- `tsconfig.renderer.json` - 渲染进程 TypeScript 配置
- `vite.config.ts` - Vite 构建配置
- `electron-builder.config.js` - Electron 打包配置
- `.eslintrc.json` - ESLint 规则
- `.prettierrc.json` - Prettier 格式化规则

## 📖 开发指南

详细的开发计划和架构设计请参考：

- [CLAUDE.md](./CLAUDE.md) - 项目架构和开发规范
- [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) - 完整开发计划

## 📄 许可证

MIT
