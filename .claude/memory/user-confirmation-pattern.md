---
name: user-confirmation-pattern
description: 用户确认流程的标准实现模式
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 744a4ad3-07ae-4597-8564-bf78a1eea26e
---

所有自动工作流推进必须遵循用户确认模式。

**错误示例** ❌:
```typescript
await workflowEngine.proceedToNext();
```

**正确示例** ✅:
```typescript
const approved = await userConfirmation.request({
  currentStep: 'design-character',
  nextStep: 'design-scene',
  reason: 'AI判断角色设计已完成'
});
if (approved) {
  await workflowEngine.proceedToNext();
}
```

**Why**: 这是产品的核心约束，确保用户始终掌控制作流程。直接推进会破坏用户信任。

**How to apply**: 
- 在 code review 时重点检查工作流推进代码
- 工作流引擎层面强制执行此模式
- UI 提供清晰的确认对话框，显示当前步骤、下一步骤和 AI 判断理由

相关记忆: [[architecture-decisions]], [[workflow-engine-design]]
