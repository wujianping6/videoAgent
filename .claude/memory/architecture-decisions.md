---
name: architecture-decisions
description: 核心架构设计决策和原因
metadata: 
  node_type: memory
  type: project
  originSessionId: 744a4ad3-07ae-4597-8564-bf78a1eea26e
---

**Electron 进程分离**:
- 主进程: 文件系统、AI服务、状态持久化
- 渲染进程: UI渲染、画布交互、用户输入
- 通过类型安全的 IPC 通信

**Why**: 进程隔离提高安全性和稳定性，UI卡顿不影响后台任务。

**类型系统设计**:
所有核心数据结构在 `src/shared/types/` 定义：
- Project.ts - 项目和剧本
- Asset.ts - 角色/道具/场景
- Workflow.ts - 工作流引擎
- Skill.ts - 技能插件系统
- IPC.ts - 进程通信

**Why**: 共享类型确保主进程和渲染进程的数据一致性，TypeScript 严格模式捕获错误。

**工作流节点设计**:
每个节点可独立执行、修改、替换。节点之间通过有向图连接，支持非线性操作。

**Why**: 灵活性最大化，用户可以随时调整任何步骤而不影响其他部分。

**用户确认机制**:
所有自动流程推进必须实现确认模式，代码中禁止直接调用 `workflowEngine.proceedToNext()`。

**Why**: 保证用户对制作过程的完全控制，这是核心产品价值。

**How to apply**: 
- 新增类型定义时优先放在 shared/types/
- IPC 通信必须使用 IPC.ts 中定义的类型
- 工作流推进代码必须包含用户确认逻辑

相关记忆: [[project-overview]], [[user-confirmation-pattern]]
