# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 Electron 的短剧制作 Agent 桌面客户端，使用 TypeScript 开发。项目通过智能体辅助用户完成从文案到视频的完整短剧制作流程，所有流程节点在可视化画布上呈现和操作。

## 技术栈

- **框架**: Electron
- **语言**: TypeScript
- **架构**: 主进程 (Node.js) + 渲染进程 (Chromium)
- **核心功能**: AI Agent 驱动的工作流引擎

## 核心模块

### 1. 项目模块 (Projects)
管理短剧项目的生命周期，每个项目包含完整的制作流程状态和资源引用。

### 2. 资产模块 (Assets)
- **角色 (Characters)**: AI 生成的角色设计和配置
- **道具 (Props)**: 场景道具的生成和管理
- **场景 (Scenes)**: 场景设计和配置

### 3. 技能模块 (Skills)
可扩展的 AI 技能系统，每个技能对应一个制作流程节点的能力（如角色生成、分镜设计等）。

### 4. 工作流引擎 (Workflow Engine)
智能体驱动的流程自动化引擎，负责：
- 流程节点状态管理
- 自动流程推进判断
- 用户确认机制（每步必须获得用户同意）

### 5. 画布系统 (Canvas)
可视化工作流画布，展示和操作所有制作流程节点。

## 短剧制作流程

标准工作流程（每个节点可独立执行、修改、替换）：

1. **文案设计剧本** → 
2. **根据剧本设计角色** → 
3. **根据剧本设计场景** → 
4. **根据剧本设计道具** → 
5. **根据剧本和资产设计分镜** → 
6. **根据分镜制作视频**

### 流程推进规则

- 智能体自动判断是否满足下一步条件
- **关键约束**: 每次流程推进前必须获得用户明确同意
- 支持非线性操作：用户可随时返回修改任何节点

## 架构设计原则

### Electron 进程分离
- **主进程**: 文件系统操作、AI 服务调用、状态持久化
- **渲染进程**: UI 渲染、画布交互、用户输入处理
- **IPC 通信**: 使用类型安全的 IPC 接口定义

### 状态管理
- 项目状态持久化到本地文件系统
- 工作流状态与项目数据分离存储
- 支持多项目并行工作

### AI 集成
- 抽象 AI 服务层，支持多种 AI 提供商
- Skills 系统通过插件化设计扩展 AI 能力
- 流程推进决策由 AI Agent 判断，但执行需用户授权

### 画布架构
- 基于节点-边的有向图结构
- 节点状态：未开始、进行中、已完成、需要修改
- 支持节点的增删改查和重新编排

## 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 类型检查
npm run typecheck

# 测试
npm test

# 打包应用
npm run package
```

## 重要约定

### 用户确认流程
所有自动流程推进必须实现以下模式：
```typescript
// ❌ 错误：直接执行下一步
await workflowEngine.proceedToNext();

// ✅ 正确：请求用户确认
const approved = await userConfirmation.request({
  currentStep: 'design-character',
  nextStep: 'design-scene',
  reason: 'AI判断角色设计已完成'
});
if (approved) {
  await workflowEngine.proceedToNext();
}
```

### 技能开发
新增技能时需要实现标准接口：
- `execute()`: 技能执行逻辑
- `validate()`: 输入验证
- `canProceed()`: 判断是否可进入下一步
- `metadata`: 技能元信息（名称、描述、依赖等）

### 资产管理
- 所有生成的资产必须关联到具体项目
- 资产支持版本控制（修改历史）
- 资产可在项目间复用（角色库、道具库）

## 项目结构建议

```
src/
├── main/           # Electron 主进程
│   ├── ipc/        # IPC 处理器
│   ├── services/   # 后端服务（文件、AI）
│   └── workflow/   # 工作流引擎
├── renderer/       # Electron 渲染进程
│   ├── canvas/     # 画布组件
│   ├── modules/    # 各功能模块 UI
│   │   ├── projects/
│   │   ├── assets/
│   │   └── skills/
│   └── components/ # 共享 UI 组件
├── shared/         # 共享代码
│   ├── types/      # TypeScript 类型定义
│   ├── constants/  # 常量
│   └── utils/      # 工具函数
└── skills/         # 技能插件
    ├── script-design/
    ├── character-gen/
    ├── scene-design/
    └── ...
```
