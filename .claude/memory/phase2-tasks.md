---
name: phase2-tasks
description: 第二阶段核心服务层开发任务清单
metadata: 
  node_type: memory
  type: project
  originSessionId: 744a4ad3-07ae-4597-8564-bf78a1eea26e
---

第二阶段是整个项目的核心基础，需要实现所有底层服务。

**时间范围**: 第 3-5 周  
**当前状态**: 🟡 准备开始

## 核心任务

### 1. 文件系统服务 📁
**文件**: `src/main/services/file-system.ts`

核心功能：
- 项目 CRUD 操作
- 资产文件管理
- 数据序列化/反序列化
- 自动保存机制

**Why**: 所有数据持久化的基础，必须稳定可靠。

**How to apply**: 
- 使用 Node.js fs 模块
- 设计清晰的目录结构
- 实现原子写入，避免数据损坏
- 添加完善的错误处理

### 2. AI 服务抽象层 🤖
**目录**: `src/main/services/ai/`

核心文件：
- AIServiceBase.ts - 基类
- OpenAIProvider.ts - OpenAI 适配器
- ClaudeProvider.ts - Claude 适配器

**Why**: 支持多 AI 提供商，降低单一服务依赖风险。

**How to apply**:
- 定义统一的接口
- 实现请求队列和重试
- 添加 Token 计数和成本追踪
- 实现请求缓存减少调用

### 3. 工作流引擎 🔄
**目录**: `src/main/workflow/`

核心文件：
- WorkflowEngine.ts - 引擎核心
- NodeStateManager.ts - 状态管理
- ProgressEvaluator.ts - AI 进度判断
- UserConfirmation.ts - 用户确认

**Why**: 这是整个系统的心脏，控制所有流程自动化。

**How to apply**:
- 严格实现用户确认机制（见 [[user-confirmation-pattern]]）
- 确保状态持久化
- 支持流程回退和重做
- 添加详细的执行日志

### 4. IPC 处理器 📡
**目录**: `src/main/ipc/`

核心文件：
- project-handler.ts
- asset-handler.ts
- workflow-handler.ts
- skill-handler.ts

**Why**: 连接前端和后端的桥梁，必须类型安全。

**How to apply**:
- 使用 IPC.ts 中定义的类型
- 统一错误处理格式
- 添加请求日志
- 实现参数验证

## 里程碑 2 目标

- [ ] 通过 IPC 创建项目
- [ ] 数据保存到本地
- [ ] 调用 AI 服务
- [ ] 执行简单工作流
- [ ] 用户确认机制工作

**验收标准**: 能够创建一个项目，保存剧本数据，调用 AI 生成一个角色，并在控制台看到完整的执行流程。

相关记忆: [[architecture-decisions]], [[user-confirmation-pattern]]
